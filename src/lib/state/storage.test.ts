import { describe, expect, it } from 'vitest';
import { addPlayer, createSession, play } from '../core/session';
import { createSeededRng } from '../core/random';
import type { CategoryId, PlayerId, Session, WordBank } from '../core/types';
import {
  BACKUP_KEY,
  type KeyValueStore,
  loadSession,
  parseRecord,
  SCHEMA_VERSION,
  serializeSession,
  SESSION_KEY,
} from './storage';

const BANK: WordBank = [
  { id: 'a' as CategoryId, words: [{ text: 'Arbuz' }, { text: 'Banan' }] },
  { id: 'b' as CategoryId, words: [{ text: 'Kot' }] },
];

class FakeStore implements KeyValueStore {
  readonly data = new Map<string, string>();
  failReads = false;
  failWrites = false;
  writes = 0;

  constructor(entries: Record<string, string> = {}) {
    for (const [key, value] of Object.entries(entries)) {
      this.data.set(key, value);
    }
  }
  getItem(key: string): string | null {
    if (this.failReads) throw new Error('SecurityError');
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.failWrites) throw new Error('QuotaExceededError');
    this.writes += 1;
    this.data.set(key, value);
  }
}

function sessionWithPlayers(...names: string[]): Session {
  let s = createSession();
  names.forEach((name, i) => {
    const result = addPlayer(s, name, `p${i}` as PlayerId);
    if (!result.ok) throw new Error(result.error);
    s = result.value;
  });
  return s;
}

describe('parseRecord', () => {
  it('reports a missing record as empty', () => {
    expect(parseRecord(null)).toEqual({ kind: 'empty' });
  });

  it('round-trips serializeSession', () => {
    const s = sessionWithPlayers('Ala', 'Ola');
    expect(parseRecord(serializeSession(s))).toEqual({ kind: 'ok', session: s });
    expect(JSON.parse(serializeSession(s))).toEqual({ version: SCHEMA_VERSION, session: s });
  });

  it.each([
    ['not JSON', '{oops'],
    ['JSON null', 'null'],
    ['an array', '[1,2]'],
    ['no session field', '{"version":1}'],
    ['no version', '{"session":{}}'],
    ['version as string', '{"version":"1","session":{}}'],
    ['version 0', '{"version":0,"session":{}}'],
    ['fractional version', '{"version":1.5,"session":{}}'],
  ])('rejects %s as unreadable', (_label, raw) => {
    expect(parseRecord(raw)).toEqual({ kind: 'unreadable' });
  });

  it('reports a newer version without touching it', () => {
    expect(parseRecord('{"version":7,"session":{}}')).toEqual({ kind: 'newer', version: 7 });
  });

  it('applies migrations in order up to the current version', () => {
    const migrations = {
      1: (s: unknown) => ({ ...(s as object), step1: true }),
      2: (s: unknown) => ({ ...(s as object), step2: true }),
    };
    expect(parseRecord('{"version":1,"session":{"x":1}}', migrations, 3)).toEqual({
      kind: 'ok',
      session: { x: 1, step1: true, step2: true },
    });
    expect(parseRecord('{"version":2,"session":{"x":1}}', migrations, 3)).toEqual({
      kind: 'ok',
      session: { x: 1, step2: true },
    });
  });

  it('treats a missing or throwing migration as unreadable', () => {
    expect(parseRecord('{"version":1,"session":{}}', {}, 2)).toEqual({ kind: 'unreadable' });
    const throwing = {
      1: () => {
        throw new Error('bad');
      },
    };
    expect(parseRecord('{"version":1,"session":{}}', throwing, 2)).toEqual({ kind: 'unreadable' });
  });
});

describe('loadSession', () => {
  it('starts a new session when nothing is stored, and saves', () => {
    const store = new FakeStore();
    const { session, storage } = loadSession(store, BANK);
    expect(session).toEqual(createSession());
    expect(storage.status).toBe('ok');
    const next = sessionWithPlayers('Ala');
    storage.save(next);
    expect(store.data.get(SESSION_KEY)).toBe(serializeSession(next));
  });

  it('restores a saved session, including a round in progress', () => {
    const s = play(sessionWithPlayers('Ala', 'Ola', 'Ela'), BANK, createSeededRng(1));
    const store = new FakeStore({ [SESSION_KEY]: serializeSession(s) });
    const { session, storage } = loadSession(store, BANK);
    expect(session).toEqual(s);
    expect(storage.status).toBe('ok');
  });

  it('passes loaded data through normalizeSession', () => {
    const raw = JSON.stringify({
      version: 1,
      session: { players: [{ id: 'x', name: '  Ala ' }], scores: { x: 'NaN', ghost: 5 }, settings: {} },
    });
    const { session } = loadSession(new FakeStore({ [SESSION_KEY]: raw }), BANK);
    expect(session.players).toEqual([{ id: 'x', name: 'Ala' }]);
    expect(session.scores).toEqual({ x: 0 });
    expect(session.round).toBeNull();
  });

  it('backs up an unreadable record before replacing it', () => {
    const store = new FakeStore({ [SESSION_KEY]: '{broken' });
    const { session, storage } = loadSession(store, BANK);
    expect(session).toEqual(createSession());
    expect(store.data.get(BACKUP_KEY)).toBe('{broken');
    expect(storage.status).toBe('ok');
    storage.save(session);
    expect(store.data.get(SESSION_KEY)).toBe(serializeSession(session));
    expect(store.data.get(BACKUP_KEY)).toBe('{broken');
  });

  it('keeps an earlier backup when a second unreadable record is backed up', () => {
    const store = new FakeStore({ [SESSION_KEY]: '{second', [BACKUP_KEY]: '{first' });
    loadSession(store, BANK);
    expect(store.data.get(BACKUP_KEY)).toBe('{first');
    const extra = [...store.data.entries()].filter(([key]) => key.startsWith(`${BACKUP_KEY}.`));
    expect(extra.map(([, value]) => value)).toEqual(['{second']);
  });

  it('never overwrites an unreadable record it could not back up', () => {
    const store = new FakeStore({ [SESSION_KEY]: '{broken' });
    store.failWrites = true;
    const { storage } = loadSession(store, BANK);
    expect(storage.status).toBe('readOnly');
    store.failWrites = false;
    storage.save(sessionWithPlayers('Ala'));
    expect(store.data.get(SESSION_KEY)).toBe('{broken');
  });

  it('keeps a newer-version record intact and does not save during the run', () => {
    const newer = '{"version":99,"session":{"future":true}}';
    const store = new FakeStore({ [SESSION_KEY]: newer });
    const { session, storage } = loadSession(store, BANK);
    expect(session).toEqual(createSession());
    expect(storage.status).toBe('readOnly');
    storage.save(sessionWithPlayers('Ala'));
    expect(store.data.get(SESSION_KEY)).toBe(newer);
    expect(store.writes).toBe(0);
  });

  it('works in memory when storage is missing or reading throws', () => {
    expect(loadSession(null, BANK).storage.status).toBe('unavailable');
    const store = new FakeStore();
    store.failReads = true;
    const { session, storage } = loadSession(store, BANK);
    expect(session).toEqual(createSession());
    expect(storage.status).toBe('unavailable');
    storage.save(session);
    expect(store.writes).toBe(0);
  });

  it('swallows write errors (quota) and retries on the next save', () => {
    const store = new FakeStore();
    const { storage } = loadSession(store, BANK);
    store.failWrites = true;
    expect(() => storage.save(sessionWithPlayers('Ala'))).not.toThrow();
    store.failWrites = false;
    const next = sessionWithPlayers('Ala', 'Ola');
    storage.save(next);
    expect(store.data.get(SESSION_KEY)).toBe(serializeSession(next));
  });
});
