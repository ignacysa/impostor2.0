// T13–T18, T43–T48: docs/plan/02-logika.md, section 5 ("Gracze i ustawienia", "Start rundy", "Przepływ sesji").
// T17 (startRound part: check order, no RNG use) is in round.test.ts; this file covers startBlockers and play.
import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../random';
import {
  abortRound,
  addPlayer,
  backToMenu,
  beginVoting,
  createSession,
  finishVotingEarly,
  nextRound,
  normalizeSession,
  phaseOf,
  play,
  removePlayer,
  resetScores,
  reveal,
  setAllCategories,
  setChaos,
  setImpostorCount,
  setJester,
  startBlockers,
  toggleCategory,
  vote,
} from '../session';
import type { Phase, Result, Session, WordBank } from '../types';
import { availableCategories } from '../words-pool';
import { BANK, cid, EMPTY, KR, ONE, onlyCategories, pid, S, XX, ZW } from './fixtures';
import { deepFreeze, seq } from './helpers';
import {
  byPlayer,
  castAll,
  codeOf,
  drawRound,
  ids,
  noRng,
  roundOf,
  sessionWith,
  toVoting,
  votingRound,
} from './scenarios';

/** The session of a successful Result; fails the test otherwise. */
function unwrap<T, E>(result: Result<T, E>): T {
  if (!result.ok) {
    throw new Error(`expected ok, got error ${String(result.error)}`);
  }
  return result.value;
}

const withScores = (s: Session, scores: Record<string, number>): Session =>
  deepFreeze({ ...s, scores: byPlayer(scores) });

/** One frozen session per phase, 5 players (so k can go up to 2), a is the Impostor. */
const SETUP = withScores(S(5), { a: 4, b: 3, c: 2, d: 1, e: 0 });
const DRAW = sessionWith(drawRound({ players: 5, impostors: 'a' }, 'b'));
const VOTING = sessionWith(votingRound({ players: 5, impostors: 'a' }, ['b']));
const RESULTS = deepFreeze(finishVotingEarly(VOTING));
const PHASES: Readonly<Record<Phase, Session>> = { setup: SETUP, draw: DRAW, voting: VOTING, results: RESULTS };

/** Every setup reducer from table 1.2, with arguments that would change a setup session. */
const SETUP_REDUCERS: readonly (readonly [string, (s: Session) => unknown])[] = [
  ['addPlayer', (s) => unwrap(addPlayer(s, 'Nowy', pid('new')))],
  ['removePlayer', (s) => removePlayer(s, pid('e'))],
  ['setImpostorCount', (s) => setImpostorCount(s, 2)],
  ['toggleCategory', (s) => toggleCategory(s, ZW)],
  ['setAllCategories', (s) => setAllCategories(s, BANK, false)],
  ['setJester', (s) => setJester(s, true)],
  ['setChaos', (s) => setChaos(s, true)],
  ['resetScores', (s) => resetScores(s)],
];

describe('session.ts: players and settings', () => {
  it('T13: removing players lowers k permanently; adding players back does not raise it', () => {
    let s = S(7, { impostorCount: 3 });
    s = deepFreeze(removePlayer(s, pid('g')));
    s = deepFreeze(removePlayer(s, pid('f')));
    expect(s.settings.impostorCount).toBe(2);
    s = deepFreeze(removePlayer(s, pid('e')));
    expect(s.settings.impostorCount).toBe(1);
    for (const id of ['e', 'f', 'g']) {
      s = deepFreeze(unwrap(addPlayer(s, id.toUpperCase(), pid(id))));
    }
    expect(s.players).toHaveLength(7);
    expect(s.settings.impostorCount).toBe(1);
    expect(setImpostorCount(S(7), 99).settings.impostorCount).toBe(3);
  });

  it('T13 (extra): setImpostorCount clamps to [1, maxImpostors(n)]', () => {
    const seven = S(7);
    expect(setImpostorCount(seven, 2).settings.impostorCount).toBe(2);
    expect(setImpostorCount(seven, 2.9).settings.impostorCount).toBe(2);
    expect(setImpostorCount(seven, 0).settings.impostorCount).toBe(1);
    expect(setImpostorCount(seven, Number.NaN).settings.impostorCount).toBe(1);
    expect(setImpostorCount(S(4), 2).settings.impostorCount).toBe(1);
  });

  it('T14: removing a player removes only their points; adding them back starts from 0', () => {
    const s = withScores(S(4), { a: 5, b: 3, c: 2, d: 0 });
    const removed = deepFreeze(removePlayer(s, pid('b')));
    expect(removed.players.map((p) => p.id)).toEqual(['a', 'c', 'd']);
    expect(removed.scores).toStrictEqual({ a: 5, c: 2, d: 0 });

    const readded = unwrap(addPlayer(removed, 'B', pid('b2')));
    expect(readded.players.at(-1)).toStrictEqual({ id: 'b2', name: 'B' });
    expect(readded.scores).toStrictEqual({ a: 5, c: 2, d: 0, b2: 0 });
    // Even with the old id the points are gone.
    expect(unwrap(addPlayer(removed, 'B', pid('b'))).scores).toStrictEqual({ a: 5, c: 2, d: 0, b: 0 });
  });

  it('T14 (extra): addPlayer normalizes the name, appends with 0 points and reports name errors as a Result', () => {
    const s = S(3);
    const added = unwrap(addPlayer(s, '  Ola   Nowak ', pid('x')));
    expect(added.players.map((p) => p.id)).toEqual(['a', 'b', 'c', 'x']);
    expect(added.players.at(-1)).toStrictEqual({ id: 'x', name: 'Ola Nowak' });
    expect(added.scores).toStrictEqual({ a: 0, b: 0, c: 0, x: 0 });

    expect(addPlayer(s, ' a ', pid('x'))).toStrictEqual({ ok: false, error: 'duplicate' });
    expect(addPlayer(s, '   ', pid('x'))).toStrictEqual({ ok: false, error: 'empty' });
    expect(addPlayer(s, 'x'.repeat(21), pid('x'))).toStrictEqual({ ok: false, error: 'tooLong' });
    expect(codeOf(() => removePlayer(s, pid('z')))).toBe('unknownPlayer');
  });

  it('T15: setup reducers outside setup throw wrongPhase and leave the state unchanged', () => {
    for (const phase of ['draw', 'voting', 'results'] as const) {
      const s = PHASES[phase];
      expect(phaseOf(s)).toBe(phase);
      for (const [name, reducer] of SETUP_REDUCERS) {
        const before = structuredClone(s);
        expect(codeOf(() => reducer(s)), `${name} in ${phase}`).toBe('wrongPhase');
        expect(s).toStrictEqual(before);
      }
    }
  });

  it('T15 (extra): addPlayer with a taken id throws duplicatePlayerId; the phase is checked first', () => {
    expect(codeOf(() => addPlayer(SETUP, 'Nowy', pid('a')))).toBe('duplicatePlayerId');
    expect(codeOf(() => addPlayer(DRAW, 'Nowy', pid('a')))).toBe('wrongPhase');
  });

  it('T16: createSession starts in setup with k = 1, every category enabled, no Jester, no Chaos, no points', () => {
    const s = createSession();
    expect(phaseOf(s)).toBe('setup');
    expect(s).toStrictEqual({
      players: [],
      settings: { impostorCount: 1, disabledCategoryIds: [], jester: false, chaos: false },
      scores: {},
      usedWords: {},
      round: null,
    });
    expect(availableCategories(BANK, s.settings).map((c) => c.id)).toEqual([ZW, KR, ONE]);
    expect(createSession()).not.toBe(s);
  });

  it('T16 (extra): category toggles and flags', () => {
    const s = S(3);
    const off = deepFreeze(toggleCategory(s, KR));
    expect(off.settings.disabledCategoryIds).toEqual([KR]);
    expect(toggleCategory(off, KR).settings.disabledCategoryIds).toEqual([]);
    expect(setAllCategories(off, BANK, false).settings.disabledCategoryIds).toEqual([ZW, KR, ONE, EMPTY]);
    expect(setAllCategories(off, BANK, true).settings.disabledCategoryIds).toEqual([]);
    expect(setJester(s, true).settings).toStrictEqual({ ...s.settings, jester: true });
    expect(setChaos(s, true).settings).toStrictEqual({ ...s.settings, chaos: true });
    expect(resetScores(SETUP).scores).toStrictEqual({ a: 0, b: 0, c: 0, d: 0, e: 0 });
    expect(resetScores(SETUP).players).toEqual(SETUP.players);
  });
});

describe('session.ts: round start', () => {
  it('T17: startBlockers lists every blocker in order; play throws the matching code', () => {
    const two = deepFreeze(setAllCategories(S(2), BANK, false));
    expect(startBlockers(two, BANK)).toStrictEqual([
      { kind: 'notEnoughPlayers', missing: 1 },
      { kind: 'noCategories' },
    ]);
    expect(startBlockers(createSession(), BANK)).toStrictEqual([{ kind: 'notEnoughPlayers', missing: 3 }]);

    const three = S(3, { disabledCategoryIds: onlyCategories(ONE) });
    expect(startBlockers(three, BANK)).toStrictEqual([]);
    const rng = seq(0, 0, 0, 0);
    expect(roundOf(play(three, BANK, rng))).toMatchObject({ phase: 'draw', categoryId: ONE, word: 'Jedyne' });
    expect(rng.remaining()).toBe(0);

    expect(codeOf(() => play(two, BANK, noRng))).toBe('notEnoughPlayers');
    expect(codeOf(() => play(S(2), BANK, noRng))).toBe('notEnoughPlayers');
    expect(codeOf(() => play(deepFreeze(setAllCategories(S(3), BANK, false)), BANK, noRng))).toBe('noCategories');
  });

  it('T17 (extra): startBlockers works in any phase; nextRound throws the blocker code', () => {
    expect(startBlockers(DRAW, BANK)).toStrictEqual([]);
    const disabledCategoryIds = onlyCategories();
    const blocked = deepFreeze({ ...RESULTS, settings: { ...RESULTS.settings, disabledCategoryIds } });
    expect(startBlockers(blocked, BANK)).toStrictEqual([{ kind: 'noCategories' }]);
    expect(codeOf(() => nextRound(blocked, BANK, noRng))).toBe('noCategories');
  });

  it('T18: only empty and unknown categories → noCategories; a new bank category is enabled right away', () => {
    const s = S(3, { disabledCategoryIds: [...onlyCategories(EMPTY), XX] });
    expect(startBlockers(s, BANK)).toStrictEqual([{ kind: 'noCategories' }]);
    expect(codeOf(() => play(s, BANK, noRng))).toBe('noCategories');

    const NEW = cid('new');
    const extended: WordBank = deepFreeze([...BANK, { id: NEW, words: [{ text: 'Nowe' }] }]);
    expect(startBlockers(s, extended)).toStrictEqual([]);
    const started = play(s, extended, seq(0, 0, 0, 0));
    expect(roundOf(started)).toMatchObject({ categoryId: NEW, word: 'Nowe' });
    expect(started.usedWords).toStrictEqual({ [NEW]: ['Nowe'] });
    // "Disable all" disables the categories of the bank it was given, not the ones added later.
    expect(startBlockers(deepFreeze(setAllCategories(S(3), BANK, false)), extended)).toStrictEqual([]);
  });
});

describe('session.ts: flow', () => {
  it('T43: the last vote moves to results and applies the points once; later votes throw wrongPhase', () => {
    const start = sessionWith(votingRound({ players: 4, impostors: 'a' }, ['b', 'a']), { a: 1, b: 1, c: 1, d: 1 });
    const almost = castAll(start, ['a']);
    expect(phaseOf(almost)).toBe('voting');
    expect(almost.scores).toStrictEqual(start.scores);

    const done = deepFreeze(vote(almost, pid('d'), ids('a')));
    expect(phaseOf(done)).toBe('results');
    expect(roundOf(done)).toMatchObject({
      result: { topka: ['a'], outcome: { kind: 'decided', winner: 'players' }, deltas: { a: 0, b: 2, c: 2, d: 2 } },
    });
    expect(done.scores).toStrictEqual({ a: 1, b: 3, c: 3, d: 3 });

    expect(codeOf(() => vote(done, pid('a'), []))).toBe('wrongPhase');
    expect(codeOf(() => vote(done, pid('d'), ids('a')))).toBe('wrongPhase');
    expect(codeOf(() => finishVotingEarly(done))).toBe('wrongPhase');
    expect(done.scores).toStrictEqual({ a: 1, b: 3, c: 3, d: 3 });
  });

  it('T43 (extra): an invalid vote throws the castVote code and leaves the session unchanged', () => {
    const before = structuredClone(VOTING);
    expect(codeOf(() => vote(VOTING, pid('c'), []))).toBe('notCurrentVoter');
    expect(codeOf(() => vote(VOTING, pid('b'), ids('b')))).toBe('selfVote');
    expect(VOTING).toStrictEqual(before);
  });

  it('T44: two rounds add up; nextRound keeps order and settings; points survive the menu until resetScores', () => {
    const start = S(4, { jester: true });

    const firstRng = seq(0, 0, 0, 0, 0);
    const first = deepFreeze(play(start, BANK, firstRng));
    expect(firstRng.remaining()).toBe(0);
    expect(roundOf(first)).toMatchObject({
      word: 'Kot',
      roles: { a: 'player', b: 'impostor', c: 'jester', d: 'player' },
    });
    // Caught: a and d (Players) +2, the Jester outside the topka gets nothing.
    const firstDone = castAll(toVoting(first), ['b', 'a', 'b', 'b']);
    expect(firstDone.scores).toStrictEqual({ a: 2, b: 0, c: 0, d: 2 });

    const secondRng = seq(0, 0, 1, 1, 1);
    const second = deepFreeze(nextRound(firstDone, BANK, secondRng));
    expect(secondRng.remaining()).toBe(0);
    const secondRound = roundOf(second);
    expect(secondRound).toMatchObject({ phase: 'draw', seen: [], word: 'Pies' });
    expect(secondRound.roles).toEqual({ a: 'impostor', b: 'player', c: 'jester', d: 'player' });
    expect(secondRound.order).toEqual(roundOf(first).order);
    expect(second.settings).toStrictEqual(start.settings);
    expect(second.players).toStrictEqual(start.players);
    expect(second.scores).toStrictEqual(firstDone.scores);
    expect(second.usedWords).toStrictEqual({ [ZW]: ['Kot', 'Pies'] });

    // Everyone votes for the Jester: the Jester wins, the Impostor escapes.
    const secondDone = castAll(toVoting(second), ['c', 'c', 'a', 'c']);
    expect(roundOf(secondDone)).toMatchObject({ phase: 'results', result: { deltas: { a: 3, b: 0, c: 3, d: 0 } } });
    expect(secondDone.scores).toStrictEqual({ a: 5, b: 0, c: 3, d: 2 });

    const menu = deepFreeze(backToMenu(secondDone));
    expect(phaseOf(menu)).toBe('setup');
    expect(menu.scores).toStrictEqual({ a: 5, b: 0, c: 3, d: 2 });
    expect(menu.players).toStrictEqual(start.players);
    expect(menu.usedWords).toStrictEqual(second.usedWords);

    const reset = resetScores(menu);
    expect(reset.scores).toStrictEqual({ a: 0, b: 0, c: 0, d: 0 });
    expect(reset.players).toStrictEqual(start.players);
  });

  it('T45: abortRound in draw and in voting returns to setup without points; the word stays used', () => {
    const scores = { a: 4, b: 2, c: 0 };
    const start = withScores(S(3), scores);
    const drawing = deepFreeze(reveal(deepFreeze(play(start, BANK, seq(0, 0, 0, 0))), pid('a')));
    const voting = castAll(toVoting(deepFreeze(play(start, BANK, seq(1, 0, 0, 0)))), ['b']);
    expect(roundOf(voting)).toMatchObject({ phase: 'voting', categoryId: KR, word: 'Polska' });

    for (const s of [drawing, voting]) {
      const aborted = abortRound(s);
      expect(phaseOf(aborted)).toBe('setup');
      expect(aborted.scores).toStrictEqual(scores);
      expect(aborted.players).toStrictEqual(start.players);
      expect(aborted.settings).toStrictEqual(start.settings);
      const { categoryId, word } = roundOf(s);
      expect(aborted.usedWords[categoryId]).toEqual([word]);
    }
  });
});

describe('session.ts: transition table', () => {
  /** Every event of table 1.2 (setup reducers included) with arguments valid in its own phase. */
  const EVENTS: readonly (readonly [string, (s: Session) => unknown])[] = [
    ...SETUP_REDUCERS,
    ['play', (s) => play(s, BANK, createSeededRng(46))],
    ['reveal', (s) => reveal(s, pid('c'))],
    ['beginVoting', (s) => beginVoting(s)],
    ['abortRound', (s) => abortRound(s)],
    ['vote', (s) => vote(s, pid('b'), [])],
    ['finishVotingEarly', (s) => finishVotingEarly(s)],
    ['nextRound', (s) => nextRound(s, BANK, createSeededRng(46))],
    ['backToMenu', (s) => backToMenu(s)],
  ];

  /** Table 1.2: event → target phases, per source phase. */
  const ALLOWED: Readonly<Record<Phase, Readonly<Record<string, readonly Phase[]>>>> = {
    setup: { ...Object.fromEntries(SETUP_REDUCERS.map(([name]) => [name, ['setup']])), play: ['draw'] },
    draw: { reveal: ['draw'], beginVoting: ['voting'], abortRound: ['setup'] },
    voting: { vote: ['voting', 'results'], finishVotingEarly: ['results'], abortRound: ['setup'] },
    results: { nextRound: ['draw'], backToMenu: ['setup'] },
  };

  it('T46: every (phase, event) pair outside table 1.2 throws wrongPhase and leaves the state unchanged', () => {
    let rejected = 0;
    for (const [phase, s] of Object.entries(PHASES) as [Phase, Session][]) {
      for (const [name, event] of EVENTS) {
        if (ALLOWED[phase][name] !== undefined) {
          continue;
        }
        const before = structuredClone(s);
        expect(codeOf(() => event(s)), `${name} in ${phase}`).toBe('wrongPhase');
        expect(s, `${name} in ${phase}`).toStrictEqual(before);
        rejected += 1;
      }
    }
    // 4 phases × 16 events − 17 allowed pairs.
    expect(rejected).toBe(47);
  });

  it('T46 (extra): every pair in table 1.2 is accepted and lands in its target phase', () => {
    // A draw session with every card seen, so beginVoting is valid too.
    const allSeen = sessionWith(drawRound({ players: 5, impostors: 'a' }, 'abcde'));
    const sources: Readonly<Record<Phase, readonly Session[]>> = {
      setup: [SETUP],
      draw: [DRAW, allSeen],
      voting: [VOTING],
      results: [RESULTS],
    };
    let accepted = 0;
    for (const [phase, events] of Object.entries(ALLOWED) as [Phase, Record<string, readonly Phase[]>][]) {
      for (const [name, targets] of Object.entries(events)) {
        const event = EVENTS.find(([other]) => other === name)?.[1];
        // reveal(c) needs c unseen, beginVoting needs all seen: one of the draw sessions fits.
        const source = sources[phase].find((s) => {
          try {
            event?.(s);
            return true;
          } catch {
            return false;
          }
        });
        expect(source, `${name} in ${phase}`).toBeDefined();
        if (event !== undefined && source !== undefined) {
          expect(targets, `${name} in ${phase}`).toContain(phaseOf(event(source) as Session));
          accepted += 1;
        }
      }
    }
    expect(accepted).toBe(17);
  });
});

describe('session.ts: normalizeSession', () => {
  const parse = (value: unknown): Session => JSON.parse(JSON.stringify(value)) as Session;

  it('T47: the spec case: k, unknown category, foreign score, NaN, duplicate id, inconsistent round', () => {
    const raw = {
      players: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
        { id: 'a', name: 'Duplikat' },
        { id: 'c', name: 'C' },
        { id: 'd', name: 'D' },
      ],
      settings: { impostorCount: 9, disabledCategoryIds: [KR, XX], jester: true, chaos: false },
      scores: { a: 5, b: Number.NaN, c: 2, d: 1, z: 7 },
      usedWords: { [ZW]: ['Kot'] },
      round: drawRound({ players: 3 }),
    };
    expect(normalizeSession(deepFreeze(raw) as unknown as Session, BANK)).toStrictEqual({
      players: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
        { id: 'c', name: 'C' },
        { id: 'd', name: 'D' },
      ],
      settings: { impostorCount: 1, disabledCategoryIds: [KR], jester: true, chaos: false },
      scores: { a: 5, b: 0, c: 2, d: 1 },
      usedWords: { [ZW]: ['Kot'] },
      round: null,
    });
  });

  it('T47 (players): invalid entries are dropped, names normalized, nameKey duplicates kept', () => {
    const raw = deepFreeze({
      players: [
        null,
        'a',
        { id: 5, name: 'Liczba' },
        { id: '', name: 'Pusty' },
        { id: 'x' },
        { id: 'y', name: '   ' },
        { id: 'o', name: '  Ola   Nowak ' },
        { id: 'z1', name: 'Zośka' },
        { id: 'z2', name: 'zoska' },
      ],
    }) as unknown as Session;
    expect(normalizeSession(raw, BANK).players).toStrictEqual([
      { id: 'o', name: 'Ola Nowak' },
      { id: 'z1', name: 'Zośka' },
      { id: 'z2', name: 'zoska' },
    ]);
    expect(normalizeSession(deepFreeze({ players: { a: 'A' } }) as unknown as Session, BANK).players).toEqual([]);
  });

  it('T47 (scores and settings): missing → 0, non-finite → 0; flags default to false; categories ∩ bank', () => {
    const raw = deepFreeze({
      players: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
        { id: 'c', name: 'C' },
        { id: 'd', name: 'D' },
      ],
      settings: { impostorCount: '2', disabledCategoryIds: [XX, ONE, ZW, ZW, 7], jester: 'yes' },
      scores: { a: Number.POSITIVE_INFINITY, b: '3', c: null },
    }) as unknown as Session;
    const s = normalizeSession(raw, BANK);
    expect(s.scores).toStrictEqual({ a: 0, b: 0, c: 0, d: 0 });
    expect(s.settings).toStrictEqual({ impostorCount: 1, disabledCategoryIds: [ZW, ONE], jester: false, chaos: false });
    // A valid k is kept.
    const five = { players: S(5).players, settings: { impostorCount: 2 } } as unknown as Session;
    expect(normalizeSession(deepFreeze(five), BANK).settings.impostorCount).toBe(2);
  });

  it('T47 (usedWords): unknown categories, unknown words and duplicates are pruned', () => {
    const raw = deepFreeze({
      ...S(3),
      usedWords: { [ZW]: ['Kot', 'Stare', 'Kot', 'Lis'], [XX]: ['Kot'], [KR]: 'Polska' },
    }) as unknown as Session;
    expect(normalizeSession(raw, BANK).usedWords).toStrictEqual({ [ZW]: ['Kot', 'Lis'] });
  });

  it('T47 (garbage): anything that is not a session object becomes an empty session', () => {
    for (const raw of [null, undefined, 42, 'session', [], {}]) {
      expect(normalizeSession(raw as unknown as Session, BANK), JSON.stringify(raw)).toStrictEqual(createSession());
    }
  });

  it('T47 (round kept): a consistent round in every phase survives a JSON round trip (resumed, Q3)', () => {
    const start = S(4, { jester: true });
    const drawing = deepFreeze(reveal(deepFreeze(play(start, BANK, createSeededRng(47))), pid('b')));
    const voting = castAll(toVoting(deepFreeze(play(start, BANK, createSeededRng(48)))), ['b', '']);
    const results = castAll(voting, ['a', 'a']);
    const early = deepFreeze(finishVotingEarly(voting));
    const chaos = deepFreeze(play(S(3, { chaos: true }), BANK, seq(0, 0, 0)));
    for (const s of [drawing, voting, results, early, chaos]) {
      expect(normalizeSession(parse(s), BANK), phaseOf(s)).toStrictEqual(s);
    }
    // A duplicate player entry is dropped, but the round still matches the remaining players.
    const duplicated = parse({ ...voting, players: [...voting.players, { id: 'a', name: 'Duplikat' }] });
    expect(normalizeSession(duplicated, BANK)).toStrictEqual(voting);
  });

  it('T47 (round dropped): an inconsistent round becomes null, everything else is kept', () => {
    const base = sessionWith(votingRound({ players: 4, impostors: 'a', jester: 'b' }, ['c', 'a']), {
      a: 3,
      b: 2,
      c: 1,
      d: 0,
    });
    const round = roundOf(base) as unknown as Record<string, unknown>;
    const roles = { a: 'impostor', b: 'jester', c: 'player', d: 'player' };
    const results = roundOf(castAll(base, ['a', 'a'])) as unknown as Record<string, unknown>;
    const ballots = round['ballots'] as readonly unknown[];
    const result = results['result'] as object;
    const broken: readonly (readonly [string, unknown])[] = [
      ['not an object', 'voting'],
      ['order ≠ players', { ...round, order: ids('bacd') }],
      ['order too short', { ...round, order: ids('abc') }],
      ['missing role', { ...round, roles: { a: 'impostor', b: 'jester', c: 'player' } }],
      ['unknown role', { ...round, roles: { ...roles, d: 'king' } }],
      ['two Impostors with k = 1', { ...round, roles: { ...roles, d: 'impostor' } }],
      ['two Jesters', { ...round, roles: { ...roles, c: 'jester' } }],
      ['mixed Chaos roles', { ...round, chaos: true }],
      ['k = 0', { ...round, impostorCount: 0 }],
      ['k above maxImpostors', { ...round, impostorCount: 2, roles: { ...roles, b: 'impostor' } }],
      ['unknown category', { ...round, categoryId: XX }],
      ['word not a string', { ...round, word: 7 }],
      ['chaos not a boolean', { ...round, chaos: 'no' }],
      ['unknown phase', { ...round, phase: 'discussion' }],
      [
        'voting with every ballot',
        { ...round, ballots: [...ballots, { voter: 'c', targets: [] }, { voter: 'd', targets: [] }] },
      ],
      ['ballots out of order', { ...round, ballots: [{ voter: 'b', targets: ['a'] }] }],
      ['ballots not an array', { ...round, ballots: {} }],
      ['self vote', { ...round, ballots: [{ voter: 'a', targets: ['a'] }] }],
      ['too many targets', { ...round, ballots: [{ voter: 'a', targets: ['b', 'c'] }] }],
      ['draw without seen', { ...round, phase: 'draw' }],
      ['draw with an unknown seen player', { ...round, phase: 'draw', seen: ['z'] }],
      ['results without result', { ...round, phase: 'results' }],
      ['results with an unknown outcome', { ...results, result: { ...result, outcome: { kind: '?' } } }],
      ['results with a missing tally entry', { ...results, result: { ...result, tally: { a: 2 } } }],
    ];
    expect(normalizeSession(parse(base), BANK)).toStrictEqual(base);
    for (const [label, value] of broken) {
      const s = normalizeSession(deepFreeze(parse({ ...base, round: value })), BANK);
      expect(s, label).toStrictEqual({ ...base, round: null });
    }
  });

  it('T47 (extra): normalizeSession is idempotent', () => {
    const raw = deepFreeze({
      players: [{ id: 'a', name: ' A ' }, { id: 'b', name: 'B' }],
      settings: { impostorCount: 3, disabledCategoryIds: [XX, KR] },
      scores: { a: 1, z: 2 },
      usedWords: { [ZW]: ['Kot', 'Kot'] },
      round: { phase: 'draw' },
    }) as unknown as Session;
    const once = deepFreeze(normalizeSession(raw, BANK));
    expect(normalizeSession(once, BANK)).toStrictEqual(once);
  });
});

describe('session.ts: immutability', () => {
  it('T48: every function works on deep-frozen input, leaves it unchanged and returns a new object on change', () => {
    const lastVoter = sessionWith(votingRound({ players: 3, impostors: 'a' }, ['b', 'a']));
    const allSeen = sessionWith(drawRound({ players: 3, impostors: 'a' }, 'abc'));
    // [name, frozen input, call, does the call change the state?]
    const calls: readonly (readonly [string, Session, (s: Session) => unknown, boolean])[] = [
      ['phaseOf', RESULTS, phaseOf, false],
      ['startBlockers', SETUP, (s) => startBlockers(s, BANK), false],
      ['addPlayer', SETUP, (s) => unwrap(addPlayer(s, 'Nowy', pid('new'))), true],
      ['addPlayer (name error)', SETUP, (s) => addPlayer(s, 'a', pid('new')), false],
      ['removePlayer', SETUP, (s) => removePlayer(s, pid('a')), true],
      ['setImpostorCount', SETUP, (s) => setImpostorCount(s, 2), true],
      ['toggleCategory', SETUP, (s) => toggleCategory(s, KR), true],
      ['setAllCategories', SETUP, (s) => setAllCategories(s, BANK, false), true],
      ['setJester', SETUP, (s) => setJester(s, true), true],
      ['setChaos', SETUP, (s) => setChaos(s, true), true],
      ['resetScores', SETUP, resetScores, true],
      ['play', SETUP, (s) => play(s, BANK, createSeededRng(48)), true],
      ['reveal', DRAW, (s) => reveal(s, pid('c')), true],
      ['beginVoting', allSeen, beginVoting, true],
      ['vote', VOTING, (s) => vote(s, pid('b'), ids('a')), true],
      ['vote (last)', lastVoter, (s) => vote(s, pid('c'), ids('a')), true],
      ['finishVotingEarly', VOTING, finishVotingEarly, true],
      ['abortRound (draw)', DRAW, abortRound, true],
      ['abortRound (voting)', VOTING, abortRound, true],
      ['nextRound', RESULTS, (s) => nextRound(s, BANK, createSeededRng(48)), true],
      ['backToMenu', RESULTS, backToMenu, true],
      ['normalizeSession', RESULTS, (s) => normalizeSession(s, BANK), true],
    ];
    for (const [name, input, call, changes] of calls) {
      const before = structuredClone(input);
      let output: unknown;
      expect(() => {
        output = call(input);
      }, name).not.toThrow();
      expect(input, name).toStrictEqual(before);
      if (changes) {
        expect(output, name).not.toBe(input);
      }
    }
    // createSession has no input: every call gives fresh objects.
    const [one, two] = [createSession(), createSession()];
    expect(one).not.toBe(two);
    expect(one.settings).not.toBe(two.settings);
    expect(one.players).not.toBe(two.players);
  });
});
