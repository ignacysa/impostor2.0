// Outcome resolution, points and win conditions (POINTS, CHAOS_CHANCE, resolveRound, applyDeltas).
// Contract: docs/plan/02-logika.md, sections 2 and 3.10.
import { GameError } from './errors';
import type { Outcome, PlayerId, ResultsRound, Role, RoundBase, RoundResult, Session, VotingRound } from './types';
import { computeTopka, isVotingComplete, tallyVotes } from './voting';

/** One point for every win, whichever side wins it (owner's decision, 2026-12-17). */
export const POINTS = { playersWin: 1, impostorWin: 1, jesterWin: 1 } as const;
export const CHAOS_CHANCE = { num: 1, den: 5 } as const;

/**
 * Chaos takes precedence over noVotes. noVotes applies only when voting was ended early without a single
 * target; a complete vote of skips is decided normally (nobody caught, so the Impostors win).
 */
export function resolveOutcome(round: VotingRound, topka: readonly PlayerId[], totalVotes: number): Outcome {
  if (round.chaos) {
    return { kind: 'chaos' };
  }
  if (!isVotingComplete(round) && totalVotes === 0) {
    return { kind: 'noVotes' };
  }
  const escapedImpostors = round.order.filter((id) => round.roles[id] === 'impostor' && !topka.includes(id));
  return {
    kind: 'decided',
    winner: escapedImpostors.length === 0 ? 'players' : 'impostors',
    jesterWins: topka.some((id) => round.roles[id] === 'jester'),
    escapedImpostors,
  };
}

function pointsFor(role: Role | undefined, outcome: Outcome): number {
  if (outcome.kind !== 'decided') {
    return 0;
  }
  switch (role) {
    case 'player':
      return outcome.winner === 'players' ? POINTS.playersWin : 0;
    case 'impostor':
      // A team win: caught Impostors score too, as long as at least one escaped.
      return outcome.winner === 'impostors' ? POINTS.impostorWin : 0;
    case 'jester':
      return outcome.jesterWins ? POINTS.jesterWin : 0;
    default:
      return 0;
  }
}

/** Points for the round, with an entry for every player (also 0). */
export function scoreDeltas(round: RoundBase, outcome: Outcome): Readonly<Record<PlayerId, number>> {
  return Object.fromEntries(round.order.map((id) => [id, pointsFor(round.roles[id], outcome)])) as Record<
    PlayerId,
    number
  >;
}

/**
 * Resolves the round from the ballots cast so far (complete or ended early).
 * @throws GameError('wrongPhase')
 */
export function resolveRound(round: VotingRound): ResultsRound {
  if (round.phase !== 'voting') {
    throw new GameError('wrongPhase');
  }
  const tally = tallyVotes(round.order, round.ballots);
  const totalVotes = Object.values<number>(tally).reduce((sum, votes) => sum + votes, 0);
  const topka = computeTopka(tally, round.order, round.impostorCount);
  const outcome = resolveOutcome(round, topka, totalVotes);
  const deltas = scoreDeltas(round, outcome);
  return { ...round, phase: 'results', result: { tally, totalVotes, topka, outcome, deltas } };
}

export function applyDeltas(scores: Session['scores'], deltas: RoundResult['deltas']): Session['scores'] {
  const added = Object.entries<number>(deltas).map(([id, delta]) => [id, (scores[id as PlayerId] ?? 0) + delta]);
  return { ...scores, ...(Object.fromEntries(added) as Session['scores']) };
}
