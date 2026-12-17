// Voting: current voter, candidates, castVote, tally and top-ranked players ("topka").
// Contract: docs/plan/02-logika.md, sections 2 and 3.8–3.9.
import { GameError } from './errors';
import type { Ballot, PlayerId, RoundResult, VotingRound } from './types';

type Tally = Readonly<Record<PlayerId, number>>;

/** Voting is sequential, so the next voter follows from the number of ballots. null = everyone has voted. */
export function currentVoter(round: VotingRound): PlayerId | null {
  return round.order[round.ballots.length] ?? null;
}

/** Everyone except the voter, in round order. */
export function candidatesFor(round: VotingRound, voter: PlayerId): readonly PlayerId[] {
  return round.order.filter((id) => id !== voter);
}

/**
 * Appends a ballot; `[]` means "Pomiń" (skip). The order of checks is part of the contract (spec 3.8).
 * @throws GameError('wrongPhase' | 'notCurrentVoter' | 'unknownPlayer' | 'selfVote' | 'duplicateTarget' | 'tooManyTargets')
 */
export function castVote(round: VotingRound, voter: PlayerId, targets: readonly PlayerId[]): VotingRound {
  if (round.phase !== 'voting') {
    throw new GameError('wrongPhase');
  }
  if (voter !== currentVoter(round)) {
    throw new GameError('notCurrentVoter');
  }
  if (!targets.every((id) => round.order.includes(id))) {
    throw new GameError('unknownPlayer');
  }
  if (targets.includes(voter)) {
    throw new GameError('selfVote');
  }
  if (new Set(targets).size !== targets.length) {
    throw new GameError('duplicateTarget');
  }
  if (targets.length > round.impostorCount) {
    throw new GameError('tooManyTargets');
  }
  return { ...round, ballots: [...round.ballots, { voter, targets: [...targets] }] };
}

export function isVotingComplete(round: VotingRound): boolean {
  return round.ballots.length >= round.order.length;
}

/** Votes received by every player of the round, including 0. */
export function tallyVotes(order: readonly PlayerId[], ballots: readonly Ballot[]): Tally {
  const counts = new Map<PlayerId, number>(order.map((id) => [id, 0]));
  for (const ballot of ballots) {
    for (const target of ballot.targets) {
      counts.set(target, (counts.get(target) ?? 0) + 1);
    }
  }
  return Object.fromEntries(counts) as Tally;
}

/** Votes descending, ties by position in `order` (Array.prototype.sort is stable). */
function rankByVotes(tally: Tally, order: readonly PlayerId[]): readonly PlayerId[] {
  return [...order].sort((a, b) => (tally[b] ?? 0) - (tally[a] ?? 0));
}

/**
 * The topka has exactly k places, one per Impostor. A player gets a place only with more votes than the
 * first player left out (the (k+1)-th), so a tie at the boundary leaves the whole tied group out and its
 * places empty. Players with 0 votes never get in. The result therefore has at most k players.
 */
export function computeTopka(tally: Tally, order: readonly PlayerId[], k: number): readonly PlayerId[] {
  const ranked = rankByVotes(tally, order);
  const votesOf = (id: PlayerId | undefined): number => (id === undefined ? 0 : (tally[id] ?? 0));
  const firstLeftOut = votesOf(ranked[k]);
  return ranked.filter((id) => votesOf(id) > 0 && votesOf(id) > firstLeftOut);
}

/**
 * Players tied at the topka boundary and therefore left out of it (with > 0 votes). Empty when there
 * was no tie at the boundary. The results screen uses it to explain the empty places.
 */
export function tiedAtBoundary(tally: Tally, order: readonly PlayerId[], k: number): readonly PlayerId[] {
  const ranked = rankByVotes(tally, order);
  const votesOf = (id: PlayerId | undefined): number => (id === undefined ? 0 : (tally[id] ?? 0));
  const firstLeftOut = votesOf(ranked[k]);
  if (firstLeftOut === 0 || votesOf(ranked[k - 1]) !== firstLeftOut) {
    return [];
  }
  return ranked.filter((id) => votesOf(id) === firstLeftOut);
}

/** Row order of the results table: the same ranking as the topka, but with every player. */
export function rankPlayers(result: RoundResult, order: readonly PlayerId[]): readonly PlayerId[] {
  return rankByVotes(result.tally, order);
}
