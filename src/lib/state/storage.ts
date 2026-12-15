// localStorage adapter with a versioned schema: every record is `{ version, session }`, older records go
// through `MIGRATIONS`, nothing the player saved is thrown away silently.
// The store is injected (`KeyValueStore`), so it can later be swapped for @capacitor/preferences and the
// pure helpers are tested in node without a DOM. Nothing here touches globals at import time.
import { createSession, normalizeSession } from '../core/session';
import type { Session, WordBank } from '../core/types';

export const SCHEMA_VERSION = 1;
export const SESSION_KEY = 'impostor.session';
/** The last unreadable record (bad JSON, unknown shape, failed migration), kept before it is replaced. */
export const BACKUP_KEY = 'impostor.session.unreadable';

/** The subset of the Web Storage API the adapter needs. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Upgrades the `session` payload of a record from version `n` (the map key) to `n + 1`. */
export type Migration = (session: unknown) => unknown;
export type Migrations = Readonly<Record<number, Migration>>;

/** Empty for v1. When SCHEMA_VERSION becomes 2, add `1: (s) => ...` here (never drop old data). */
export const MIGRATIONS: Migrations = {};

export type ParsedRecord =
  /** Nothing stored yet. */
  | { readonly kind: 'empty' }
  /** Readable and migrated to SCHEMA_VERSION; still unchecked, goes through normalizeSession. */
  | { readonly kind: 'ok'; readonly session: unknown }
  /** Written by a newer app version: must not be overwritten. */
  | { readonly kind: 'newer'; readonly version: number }
  /** Not JSON, unknown shape, missing migration or a migration threw. */
  | { readonly kind: 'unreadable' };

/**
 * - `ok`: saves after every change.
 * - `readOnly`: nothing is written during this app run (a newer-version record is stored, or an unreadable
 *   record could not be backed up). The game works in memory only.
 * - `unavailable`: no storage at all (private mode, blocked); in memory only.
 */
export type StorageStatus = 'ok' | 'readOnly' | 'unavailable';

function isRecordObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Pure: raw string from the store → migrated payload. */
export function parseRecord(
  raw: string | null,
  migrations: Migrations = MIGRATIONS,
  currentVersion: number = SCHEMA_VERSION,
): ParsedRecord {
  if (raw === null) {
    return { kind: 'empty' };
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { kind: 'unreadable' };
  }
  if (!isRecordObject(data) || !Object.hasOwn(data, 'session')) {
    return { kind: 'unreadable' };
  }
  const version = data['version'];
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { kind: 'unreadable' };
  }
  if (version > currentVersion) {
    return { kind: 'newer', version };
  }
  let session: unknown = data['session'];
  for (let v = version; v < currentVersion; v += 1) {
    const migrate = Object.hasOwn(migrations, v) ? migrations[v] : undefined;
    if (migrate === undefined) {
      return { kind: 'unreadable' };
    }
    try {
      session = migrate(session);
    } catch {
      return { kind: 'unreadable' };
    }
  }
  return { kind: 'ok', session };
}

/** Pure: the stored form. Session is plain JSON by contract (spec section 0), so no conversion. */
export function serializeSession(session: Session, version: number = SCHEMA_VERSION): string {
  return JSON.stringify({ version, session });
}

export interface SessionStorage {
  readonly status: StorageStatus;
  /** Never throws; a no-op unless status is `ok`. */
  save(session: Session): void;
}

export interface LoadedSession {
  readonly session: Session;
  readonly storage: SessionStorage;
}

function warn(message: string, error?: unknown): void {
  console.warn(`[storage] ${message}`, error ?? '');
}

/**
 * Reads the saved session and returns a saver bound to the outcome:
 * - missing record → new session, saving on;
 * - unreadable record → its raw text is copied to BACKUP_KEY, then new session, saving on
 *   (if the backup cannot be written, saving stays off so the original is not lost);
 * - newer-version record → new in-memory session, saving off for this run (the record stays intact);
 * - otherwise → migrated and passed through normalizeSession.
 * `store` null means storage is unavailable.
 */
export function loadSession(store: KeyValueStore | null, bank: WordBank): LoadedSession {
  if (store === null) {
    return { session: createSession(), storage: createSaver(null, 'unavailable') };
  }
  let raw: string | null;
  try {
    raw = store.getItem(SESSION_KEY);
  } catch (error) {
    warn('read failed', error);
    return { session: createSession(), storage: createSaver(null, 'unavailable') };
  }
  const parsed = parseRecord(raw);
  switch (parsed.kind) {
    case 'empty':
      return { session: createSession(), storage: createSaver(store, 'ok') };
    case 'ok':
      return { session: normalizeSession(parsed.session as Session, bank), storage: createSaver(store, 'ok') };
    case 'newer':
      warn(`record has version ${parsed.version} > ${SCHEMA_VERSION}; not saving during this run`);
      return { session: createSession(), storage: createSaver(null, 'readOnly') };
    case 'unreadable':
      // Never overwrite an earlier backup: a second unreadable record goes under a timestamped key.
      let backupKey = BACKUP_KEY;
      try {
        if (store.getItem(BACKUP_KEY) !== null) {
          backupKey = `${BACKUP_KEY}.${Date.now()}`;
        }
        store.setItem(backupKey, raw ?? '');
      } catch (error) {
        warn('unreadable record could not be backed up; not saving during this run', error);
        return { session: createSession(), storage: createSaver(null, 'readOnly') };
      }
      warn(`unreadable record moved to ${backupKey}`);
      return { session: createSession(), storage: createSaver(store, 'ok') };
  }
}

function createSaver(store: KeyValueStore | null, status: StorageStatus): SessionStorage {
  return {
    status,
    save(session) {
      if (store === null || status !== 'ok') {
        return;
      }
      try {
        store.setItem(SESSION_KEY, serializeSession(session));
      } catch (error) {
        // Quota or a revoked permission: the game goes on in memory, the next change tries again.
        warn('write failed', error);
      }
    },
  };
}

/** window.localStorage, or null when it is missing or blocked (even reading the property can throw). */
export function browserStore(): KeyValueStore | null {
  try {
    const store = globalThis.localStorage;
    return store ?? null;
  } catch {
    return null;
  }
}
