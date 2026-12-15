// Round and session builders on top of fixtures.ts, for tests that need a given phase or given roles
// (no vitest imports, so this file is also type-checked by the strict core tsconfig).
import { GameError, type GameErrorCode } from '../errors';
import type { Rng } from '../random';
import { beginVoting, reveal, vote } from '../session';
import type { Ballot, DrawRound, PlayerId, Role, Round, RoundBase, Session, VotingRound } from '../types';
import { makePlayers, pid, S, ZW } from './fixtures';
import { deepFreeze } from './helpers';

/** Runs `action` and returns the GameError code it throws; fails if it throws anything else or nothing. */
export function codeOf(action: () => unknown): GameErrorCode {
  try {
    action();
  } catch (error) {
    if (error instanceof GameError) {
      return error.code;
    }
    throw error;
  }
  throw new Error('expected a GameError, but nothing was thrown');
}

/** 'abc' → [a, b, c]. */
export const ids = (letters: string): readonly PlayerId[] => [...letters].map(pid);

/** { a: 1 } as a record keyed by PlayerId. */
export const byPlayer = <T>(record: Record<string, T>): Readonly<Record<PlayerId, T>> => record;

export interface RoundSpec {
  readonly players: number;
  /** Impostor ids as letters, e.g. 'ab'; also sets k unless `k` is given. */
  readonly impostors?: string;
  readonly jester?: string;
  readonly k?: number;
  readonly chaos?: boolean;
}

function baseOf({ players, impostors = 'a', jester, k = impostors.length, chaos = false }: RoundSpec): RoundBase {
  const order = makePlayers(players).map((player) => player.id);
  const roleOf = (id: PlayerId): Role => {
    if (chaos) return 'chaos';
    if (impostors.includes(id)) return 'impostor';
    return id === jester ? 'jester' : 'player';
  };
  const roles = Object.fromEntries(order.map((id) => [id, roleOf(id)])) as RoundBase['roles'];
  return { categoryId: ZW, word: 'Kot', chaos, impostorCount: k, order, roles };
}

export function drawRound(spec: RoundSpec, seen = ''): DrawRound {
  return deepFreeze({ ...baseOf(spec), phase: 'draw', seen: ids(seen) });
}

/** Votes in round order, as letters: ['bc', '', 'a'] = a → [b, c], b skips, c → [a]. */
export function votingRound(spec: RoundSpec, votes: readonly string[] = []): VotingRound {
  const base = baseOf(spec);
  const ballots = votes.map((targets, i): Ballot => ({ voter: base.order[i] as PlayerId, targets: ids(targets) }));
  return deepFreeze({ ...base, phase: 'voting', ballots });
}

/** A frozen session around the round, with 0 points each and the round's word already used. */
export function sessionWith(round: Round, scores?: Record<string, number>): Session {
  const base = S(round.order.length);
  return deepFreeze({
    ...base,
    settings: { ...base.settings, impostorCount: round.impostorCount },
    scores: scores === undefined ? base.scores : byPlayer(scores),
    usedWords: { [round.categoryId]: [round.word] },
    round,
  });
}

/** Reveals every remaining card and begins voting. */
export function toVoting(s: Session): Session {
  const all = s.players.reduce((acc, player) => deepFreeze(reveal(acc, player.id)), s);
  return deepFreeze(beginVoting(all));
}

/** Casts the given votes (letters, in order, starting with the current voter). */
export function castAll(s: Session, votes: readonly string[]): Session {
  const start = s.round?.phase === 'voting' ? s.round.ballots.length : 0;
  return votes.reduce(
    (acc, targets, i) => deepFreeze(vote(acc, (s.players[start + i] as { id: PlayerId }).id, ids(targets))),
    s,
  );
}

/** The round of a session that must have one. */
export function roundOf(s: Session): Round {
  if (s.round === null) {
    throw new Error('the session has no round');
  }
  return s.round;
}

/** An Rng that must not be used. */
export const noRng: Rng = () => {
  throw new Error('unexpected RNG use');
};

