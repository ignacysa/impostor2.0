// T33–T36: docs/plan/02-logika.md, section 5 ("Głosowanie i topka").
import { describe, expect, it } from 'vitest';
import { resolveRound } from '../scoring';
import type { VotingRound } from '../types';
import {
  candidatesFor,
  castVote,
  computeTopka,
  currentVoter,
  isVotingComplete,
  rankPlayers,
  tallyVotes,
  tiedAtBoundary,
} from '../voting';
import { pid } from './fixtures';
import { deepFreeze } from './helpers';
import { byPlayer, codeOf, drawRound, ids, votingRound } from './scenarios';

const order = deepFreeze(ids('abcd'));
const topka = (votes: Record<string, number>, k: number) =>
  computeTopka(deepFreeze(byPlayer({ a: 0, b: 0, c: 0, d: 0, ...votes })), order, k);
const tied = (votes: Record<string, number>, k: number) =>
  tiedAtBoundary(deepFreeze(byPlayer({ a: 0, b: 0, c: 0, d: 0, ...votes })), order, k);

describe('voting.ts', () => {
  it('T33: the topka has at most k places; a tie at the boundary leaves the whole tied group out', () => {
    expect(topka({ a: 3, b: 2 }, 1)).toEqual(['a']);
    expect(topka({ a: 2, b: 2, c: 1 }, 1)).toEqual([]);
    expect(topka({ a: 3, b: 1, c: 1, d: 1 }, 2)).toEqual(['a']);
    expect(topka({ a: 1, b: 1, c: 1, d: 1 }, 1)).toEqual([]);
    expect(topka({ d: 2, a: 2 }, 1)).toEqual([]);
    expect(topka({ a: 3, b: 2, c: 2 }, 2)).toEqual(['a']);
    expect(topka({ a: 2, b: 2, c: 2 }, 2)).toEqual([]);
    // A tie inside the topka is no tie at the boundary: both fit, listed in round order.
    expect(topka({ d: 2, a: 2 }, 2)).toEqual(['a', 'd']);
    expect(topka({ a: 3, b: 3, c: 1 }, 2)).toEqual(['a', 'b']);
    // Votes come before round order.
    expect(topka({ a: 1, d: 3 }, 2)).toEqual(['d', 'a']);
  });

  it('T33 (boundary): tiedAtBoundary lists the tied group left out of the topka', () => {
    expect(tied({ a: 2, b: 2, c: 1 }, 1)).toEqual(['a', 'b']);
    expect(tied({ a: 3, b: 1, c: 1, d: 1 }, 2)).toEqual(['b', 'c', 'd']);
    expect(tied({ a: 1, b: 1, c: 1, d: 1 }, 1)).toEqual(['a', 'b', 'c', 'd']);
    expect(tied({ a: 3, b: 2 }, 1)).toEqual([]);
    expect(tied({ d: 2, a: 2 }, 2)).toEqual([]);
    expect(tied({ a: 2 }, 2)).toEqual([]);
    expect(tied({}, 1)).toEqual([]);
  });

  it('T34: players without votes are never in the topka', () => {
    expect(topka({ a: 2 }, 2)).toEqual(['a']);
    expect(topka({}, 1)).toEqual([]);
    expect(topka({}, 2)).toEqual([]);
  });

  it('T35: castVote rejects invalid votes in the order of the spec and leaves the round unchanged', () => {
    const one = votingRound({ players: 4, impostors: 'a' });
    const two = votingRound({ players: 5, impostors: 'ab' });
    const cases: readonly [VotingRound, string, string, string][] = [
      [one, 'b', 'c', 'notCurrentVoter'],
      [one, 'a', 'z', 'unknownPlayer'],
      [one, 'a', 'a', 'selfVote'],
      [two, 'a', 'bb', 'duplicateTarget'],
      [one, 'a', 'bc', 'tooManyTargets'],
      [one, 'a', 'aab', 'selfVote'],
      // The remaining neighbours of the check order.
      [one, 'b', 'z', 'notCurrentVoter'],
      [one, 'a', 'az', 'unknownPlayer'],
      [one, 'a', 'bb', 'duplicateTarget'],
    ];
    for (const [round, voter, targets, code] of cases) {
      const before = structuredClone(round);
      expect(codeOf(() => castVote(round, pid(voter), ids(targets))), `${voter} → [${targets}]`).toBe(code);
      expect(round).toStrictEqual(before);
    }
    // An Impostor may vote for another Impostor.
    expect(castVote(two, pid('a'), ids('b')).ballots).toEqual([{ voter: 'a', targets: ['b'] }]);
  });

  it('T35 (extra): other phases and a finished vote', () => {
    const draw = drawRound({ players: 3 }) as unknown as VotingRound;
    expect(codeOf(() => castVote(draw, pid('a'), []))).toBe('wrongPhase');
    const complete = votingRound({ players: 3 }, ['', '', '']);
    expect(currentVoter(complete)).toBeNull();
    expect(codeOf(() => castVote(complete, pid('a'), []))).toBe('notCurrentVoter');
  });

  it('T36: votes are sequential, a skip moves the queue and every player is tallied', () => {
    let round = votingRound({ players: 3, impostors: 'a' });
    const votes = { a: 'b', b: '', c: 'a' };
    for (const [voter, targets] of Object.entries(votes)) {
      expect(currentVoter(round)).toBe(voter);
      expect(isVotingComplete(round)).toBe(false);
      round = deepFreeze(castVote(round, pid(voter), ids(targets)));
    }
    expect(isVotingComplete(round)).toBe(true);
    expect(round.ballots).toEqual([
      { voter: 'a', targets: ['b'] },
      { voter: 'b', targets: [] },
      { voter: 'c', targets: ['a'] },
    ]);
    expect(tallyVotes(round.order, round.ballots)).toStrictEqual({ a: 1, b: 1, c: 0 });
    expect(resolveRound(round).result.totalVotes).toBe(2);
  });

  it('T36 (extra): targets keep the given order; candidates are everyone but the voter', () => {
    const round = votingRound({ players: 5, impostors: 'ab' });
    expect(castVote(round, pid('a'), ids('db')).ballots[0]?.targets).toEqual(['d', 'b']);
    expect(candidatesFor(round, pid('c'))).toEqual(['a', 'b', 'd', 'e']);
  });

  it('T33 (extra): rankPlayers lists every player, votes descending, ties in round order', () => {
    const { result, order: players } = resolveRound(votingRound({ players: 4 }, ['c', 'd', 'b', 'c']));
    expect(rankPlayers(result, players)).toEqual(['c', 'b', 'd', 'a']);
  });
});
