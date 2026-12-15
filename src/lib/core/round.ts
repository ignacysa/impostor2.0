// Round start: word and role draw (startRound, assignRoles), cards and reveal lock, transition to voting.
// Contract: docs/plan/02-logika.md, sections 2 and 3.4–3.7.
import { GameError } from './errors';
import { clampImpostorCount } from './players';
import { chance, pick, shuffle, type Rng } from './random';
import { CHAOS_CHANCE } from './scoring';
import type {
  CardView,
  DrawRound,
  Player,
  PlayerId,
  Role,
  Round,
  Settings,
  UsedWords,
  VotingRound,
  WordBank,
} from './types';
import { availableCategories, drawWord } from './words-pool';

/** Minimum number of players to start a round (there is no upper limit). */
export const MIN_PLAYERS = 3;

export interface StartRoundInput {
  readonly players: readonly Player[];
  readonly settings: Settings;
  readonly bank: WordBank;
  readonly usedWords: UsedWords;
}

/**
 * Draws a new round. The RNG consumption order is part of the contract (spec 3.4):
 * #1 category, #2 word, #3 Chaos (only when enabled), #4… role shuffle (n − 1 calls, skipped in Chaos).
 * The word is drawn and marked as used in Chaos rounds too.
 * @throws GameError('notEnoughPlayers' | 'noCategories'), checked in this order, before any RNG use.
 */
export function startRound(input: StartRoundInput, rng: Rng): { round: DrawRound; usedWords: UsedWords } {
  const { players, settings, bank, usedWords } = input;
  if (players.length < MIN_PLAYERS) {
    throw new GameError('notEnoughPlayers');
  }
  const categories = availableCategories(bank, settings);
  if (categories.length === 0) {
    throw new GameError('noCategories');
  }
  const impostorCount = clampImpostorCount(settings.impostorCount, players.length);
  const order = players.map((player) => player.id);

  const category = pick(rng, categories);
  const { word, used } = drawWord(rng, category, usedWords[category.id] ?? []);
  const chaos = settings.chaos && chance(rng, CHAOS_CHANCE.num, CHAOS_CHANCE.den);
  const roles = chaos ? rolesFrom(order, () => 'chaos') : assignRoles(rng, order, impostorCount, settings.jester);

  return {
    round: { phase: 'draw', categoryId: category.id, word, chaos, impostorCount, order, roles, seen: [] },
    usedWords: { ...usedWords, [category.id]: used },
  };
}

function rolesFrom(order: readonly PlayerId[], roleOf: (id: PlayerId) => Role): Readonly<Record<PlayerId, Role>> {
  return Object.fromEntries(order.map((id) => [id, roleOf(id)])) as Record<PlayerId, Role>;
}

/** Roles of a regular round: the first k shuffled players are Impostors, the next one the Jester (if enabled). */
export function assignRoles(
  rng: Rng,
  order: readonly PlayerId[],
  impostorCount: number,
  jester: boolean,
): Readonly<Record<PlayerId, Role>> {
  const shuffled = shuffle(rng, order);
  const impostors = new Set(shuffled.slice(0, impostorCount));
  const jesterId = jester && order.length > impostorCount ? shuffled[impostorCount] : undefined;
  return rolesFrom(order, (id) => {
    if (impostors.has(id)) {
      return 'impostor';
    }
    return id === jesterId ? 'jester' : 'player';
  });
}

/**
 * What the card face shows. Impostor and Chaos give identical objects, so the UI cannot leak Chaos.
 * @throws GameError('unknownPlayer')
 */
export function cardFor(round: Round, playerId: PlayerId): CardView {
  const role = round.order.includes(playerId) ? round.roles[playerId] : undefined;
  switch (role) {
    case undefined:
      throw new GameError('unknownPlayer');
    case 'player':
    case 'jester':
      return { kind: 'word', role, categoryId: round.categoryId, word: round.word };
    case 'impostor':
    case 'chaos':
      return { kind: 'impostor', categoryId: round.categoryId };
  }
}

/** Non-throwing version of the revealCard checks, for the UI. */
export function canReveal(round: DrawRound, playerId: PlayerId): boolean {
  return round.phase === 'draw' && round.order.includes(playerId) && !round.seen.includes(playerId);
}

/**
 * Locks the card at the moment it is revealed (not when it is covered again).
 * @throws GameError('wrongPhase' | 'unknownPlayer' | 'cardAlreadySeen')
 */
export function revealCard(round: DrawRound, playerId: PlayerId): DrawRound {
  if (round.phase !== 'draw') {
    throw new GameError('wrongPhase');
  }
  if (!round.order.includes(playerId)) {
    throw new GameError('unknownPlayer');
  }
  if (round.seen.includes(playerId)) {
    throw new GameError('cardAlreadySeen');
  }
  return { ...round, seen: [...round.seen, playerId] };
}

export function cardsRemaining(round: DrawRound): number {
  return round.order.length - round.seen.length;
}

/** @throws GameError('wrongPhase' | 'cardsNotSeen') */
export function startVoting(round: DrawRound): VotingRound {
  if (round.phase !== 'draw') {
    throw new GameError('wrongPhase');
  }
  if (cardsRemaining(round) > 0) {
    throw new GameError('cardsNotSeen');
  }
  const { seen: _seen, ...base } = round;
  return { ...base, phase: 'voting', ballots: [] };
}
