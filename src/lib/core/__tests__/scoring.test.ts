// T37–T42: docs/plan/02-logika.md, section 5 ("Rozstrzygnięcie i punkty"). T43 is in session.test.ts.
import { describe, expect, it } from 'vitest';
import { applyDeltas, CHAOS_CHANCE, POINTS, resolveOutcome, resolveRound, scoreDeltas } from '../scoring';
import { finishVotingEarly } from '../session';
import type { VotingRound } from '../types';
import { deepFreeze } from './helpers';
import { byPlayer, castAll, codeOf, drawRound, ids, roundOf, sessionWith, votingRound } from './scenarios';

describe('scoring.ts', () => {
  it('constants', () => {
    expect(POINTS).toEqual({ playersWin: 2, impostorWin: 3, jesterWin: 3 });
    expect(CHAOS_CHANCE).toEqual({ num: 1, den: 5 });
  });

  it('T37: with k = 2, catching one Impostor is a win for both; a tie that catches both is a Players win', () => {
    const one = resolveRound(votingRound({ players: 6, impostors: 'ab' }, ['c', 'c', 'a', 'a', '', ''])).result;
    expect(one.topka).toEqual(['a', 'c']);
    expect(one.outcome).toStrictEqual({
      kind: 'decided',
      winner: 'impostors',
      jesterWins: false,
      escapedImpostors: ['b'],
    });
    expect(one.deltas).toStrictEqual({ a: 3, b: 3, c: 0, d: 0, e: 0, f: 0 });

    const both = resolveRound(votingRound({ players: 6, impostors: 'ab' }, ['bc', 'ac', 'ab', '', '', ''])).result;
    expect(both.topka).toEqual(['a', 'b', 'c']);
    expect(both.outcome).toStrictEqual({
      kind: 'decided',
      winner: 'players',
      jesterWins: false,
      escapedImpostors: [],
    });
    expect(both.deltas).toStrictEqual({ a: 0, b: 0, c: 2, d: 2, e: 2, f: 2 });
  });

  it('T37 (extra): resolveOutcome and scoreDeltas work from the given topka', () => {
    const round = votingRound({ players: 6, impostors: 'ab' }, ['', '', '', '', '', '']);
    const outcome = deepFreeze(resolveOutcome(round, deepFreeze(ids('ac')), 4));
    expect(outcome).toMatchObject({ winner: 'impostors', escapedImpostors: ['b'] });
    expect(scoreDeltas(round, outcome)).toStrictEqual({ a: 3, b: 3, c: 0, d: 0, e: 0, f: 0 });
  });

  it('T38: the Jester wins together with the Impostors or with the Players', () => {
    const spec = { players: 4, impostors: 'a', jester: 'b' };
    const withImpostors = resolveRound(votingRound(spec, ['b', 'c', 'b', 'b'])).result;
    expect(withImpostors.topka).toEqual(['b']);
    expect(withImpostors.outcome).toMatchObject({ kind: 'decided', winner: 'impostors', jesterWins: true });
    expect(withImpostors.deltas).toStrictEqual({ a: 3, b: 3, c: 0, d: 0 });

    const withPlayers = resolveRound(votingRound(spec, ['b', 'a', 'a', 'b'])).result;
    expect(withPlayers.topka).toEqual(['a', 'b']);
    expect(withPlayers.outcome).toMatchObject({ kind: 'decided', winner: 'players', jesterWins: true });
    expect(withPlayers.deltas).toStrictEqual({ a: 0, b: 3, c: 2, d: 2 });

    // A Jester outside the topka gets nothing, also when the Players win.
    const missed = resolveRound(votingRound(spec, ['c', 'a', 'a', 'a'])).result;
    expect(missed.outcome).toMatchObject({ winner: 'players', jesterWins: false });
    expect(missed.deltas).toStrictEqual({ a: 0, b: 0, c: 2, d: 2 });
  });

  it('T39: a Chaos round has a tally and a topka, but no winner and no points', () => {
    const scores = { a: 5, b: 1, c: 0 };
    const start = sessionWith(votingRound({ players: 3, chaos: true, k: 1 }), scores);
    const full = castAll(start, ['b', 'a', 'a']);
    expect(roundOf(full)).toMatchObject({
      phase: 'results',
      result: {
        tally: { a: 2, b: 1, c: 0 },
        totalVotes: 3,
        topka: ['a'],
        outcome: { kind: 'chaos' },
        deltas: { a: 0, b: 0, c: 0 },
      },
    });
    expect(full.scores).toStrictEqual(scores);

    // Chaos takes precedence over noVotes, and over "everyone skipped".
    for (const ended of [finishVotingEarly(start), castAll(start, ['', '', ''])]) {
      expect(roundOf(ended)).toMatchObject({ result: { topka: [], outcome: { kind: 'chaos' } } });
      expect(ended.scores).toStrictEqual(scores);
    }
  });

  it('T40: ending early without a single target only reveals the roles', () => {
    for (const votes of [[], ['', '']]) {
      const start = sessionWith(votingRound({ players: 4, impostors: 'a' }, votes), { a: 1, b: 2, c: 3, d: 4 });
      const ended = finishVotingEarly(start);
      expect(roundOf(ended)).toMatchObject({
        phase: 'results',
        result: { totalVotes: 0, topka: [], outcome: { kind: 'noVotes' }, deltas: { a: 0, b: 0, c: 0, d: 0 } },
      });
      expect(ended.scores).toEqual(start.scores);
    }
  });

  it('T41: ending early with a single target is decided normally', () => {
    // b is the second voter, so a skips first.
    const ended = finishVotingEarly(sessionWith(votingRound({ players: 4, impostors: 'a' }, ['', 'a'])));
    expect(roundOf(ended)).toMatchObject({
      result: { totalVotes: 1, topka: ['a'], outcome: { kind: 'decided', winner: 'players', escapedImpostors: [] } },
    });
    expect(ended.scores).toEqual({ a: 0, b: 2, c: 2, d: 2 });
  });

  it('T42: a complete vote in which everyone skipped is won by the Impostors', () => {
    const { result } = resolveRound(votingRound({ players: 5, impostors: 'ab', jester: 'c' }, ['', '', '', '', '']));
    expect(result.topka).toEqual([]);
    expect(result.outcome).toStrictEqual({
      kind: 'decided',
      winner: 'impostors',
      jesterWins: false,
      escapedImpostors: ['a', 'b'],
    });
    expect(result.deltas).toStrictEqual({ a: 3, b: 3, c: 0, d: 0, e: 0 });
  });

  it('resolveRound requires the voting phase; applyDeltas adds to the previous scores', () => {
    expect(codeOf(() => resolveRound(drawRound({ players: 3 }) as unknown as VotingRound))).toBe('wrongPhase');
    const scores = deepFreeze(byPlayer({ a: 5, b: 1, c: 0 }));
    expect(applyDeltas(scores, deepFreeze(byPlayer({ a: 3, b: 0, c: 2 })))).toStrictEqual({ a: 8, b: 1, c: 2 });
  });
});
