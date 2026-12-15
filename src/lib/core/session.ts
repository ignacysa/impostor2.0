// Session state machine: the only place composing the phase transitions (play, reveal, vote, nextRound...).
// Contract: docs/plan/02-logika.md, sections 1.2, 2 and 3.11.
// Every transition checks the phase first and throws GameError('wrongPhase') outside the table in 1.2.
import { GameError } from './errors';
import { clampImpostorCount, maxImpostors, normalizeName, validateName } from './players';
import type { Rng } from './random';
import { MIN_PLAYERS, revealCard, startRound, startVoting } from './round';
import { applyDeltas, resolveRound } from './scoring';
import type {
  CategoryId,
  NameError,
  Phase,
  Player,
  PlayerId,
  Result,
  Round,
  Session,
  Settings,
  StartBlocker,
  VotingRound,
  WordBank,
} from './types';
import { castVote, isVotingComplete } from './voting';
import { availableCategories, pruneUsedWords } from './words-pool';

export function createSession(): Session {
  return {
    players: [],
    settings: { impostorCount: 1, disabledCategoryIds: [], jester: false, chaos: false },
    scores: {},
    usedWords: {},
    round: null,
  };
}

export function phaseOf(s: Session): Phase {
  return s.round?.phase ?? 'setup';
}

function requireSetup(s: Session): void {
  if (phaseOf(s) !== 'setup') {
    throw new GameError('wrongPhase');
  }
}

/** The current round, narrowed to the given phase. */
function requireRound<P extends Round['phase']>(s: Session, phase: P): Extract<Round, { phase: P }> {
  if (s.round?.phase !== phase) {
    throw new GameError('wrongPhase');
  }
  return s.round as Extract<Round, { phase: P }>;
}

// --- setup ---

/**
 * Appends a player with 0 points. An invalid name is a user error (Result), a taken id is a bug in the caller.
 * @throws GameError('wrongPhase' | 'duplicatePlayerId')
 */
export function addPlayer(s: Session, rawName: string, id: PlayerId): Result<Session, NameError> {
  requireSetup(s);
  if (s.players.some((player) => player.id === id)) {
    throw new GameError('duplicatePlayerId');
  }
  const name = validateName(rawName, s.players);
  if (!name.ok) {
    return name;
  }
  return {
    ok: true,
    value: { ...s, players: [...s.players, { id, name: name.value }], scores: { ...s.scores, [id]: 0 } },
  };
}

/**
 * Removes the player together with their points and permanently lowers impostorCount if needed.
 * @throws GameError('wrongPhase' | 'unknownPlayer')
 */
export function removePlayer(s: Session, id: PlayerId): Session {
  requireSetup(s);
  if (!s.players.some((player) => player.id === id)) {
    throw new GameError('unknownPlayer');
  }
  const players = s.players.filter((player) => player.id !== id);
  const { [id]: _removed, ...scores } = s.scores;
  return {
    ...s,
    players,
    scores,
    settings: { ...s.settings, impostorCount: clampImpostorCount(s.settings.impostorCount, players.length) },
  };
}

function withSettings(s: Session, patch: Partial<Settings>): Session {
  requireSetup(s);
  return { ...s, settings: { ...s.settings, ...patch } };
}

/** Clamped to [1, maxImpostors(players.length)]. */
export function setImpostorCount(s: Session, k: number): Session {
  return withSettings(s, { impostorCount: clampImpostorCount(k, s.players.length) });
}

export function toggleCategory(s: Session, id: CategoryId): Session {
  const disabled = s.settings.disabledCategoryIds;
  return withSettings(s, {
    disabledCategoryIds: disabled.includes(id) ? disabled.filter((other) => other !== id) : [...disabled, id],
  });
}

export function setAllCategories(s: Session, bank: WordBank, enabled: boolean): Session {
  return withSettings(s, { disabledCategoryIds: enabled ? [] : bank.map((category) => category.id) });
}

export function setJester(s: Session, on: boolean): Session {
  return withSettings(s, { jester: on });
}

export function setChaos(s: Session, on: boolean): Session {
  return withSettings(s, { chaos: on });
}

/** Scores are never reset automatically; this is the "Zeruj punkty" button. */
export function resetScores(s: Session): Session {
  requireSetup(s);
  return { ...s, scores: Object.fromEntries(s.players.map((player) => [player.id, 0])) as Session['scores'] };
}

// --- round start ---

/** Why GRAJ / "Następna runda" is disabled; empty = a round can start. Works in any phase. */
export function startBlockers(s: Session, bank: WordBank): readonly StartBlocker[] {
  const blockers: StartBlocker[] = [];
  if (s.players.length < MIN_PLAYERS) {
    blockers.push({ kind: 'notEnoughPlayers', missing: MIN_PLAYERS - s.players.length });
  }
  if (availableCategories(bank, s.settings).length === 0) {
    blockers.push({ kind: 'noCategories' });
  }
  return blockers;
}

/** startRound throws the code of the first startBlockers entry (same conditions, same order). */
function withNewRound(s: Session, bank: WordBank, rng: Rng): Session {
  const { players, settings, usedWords } = s;
  return { ...s, ...startRound({ players, settings, bank, usedWords }, rng) };
}

/** @throws GameError('wrongPhase' | 'notEnoughPlayers' | 'noCategories') */
export function play(s: Session, bank: WordBank, rng: Rng): Session {
  requireSetup(s);
  return withNewRound(s, bank, rng);
}

/** @throws GameError('wrongPhase' | 'notEnoughPlayers' | 'noCategories') */
export function nextRound(s: Session, bank: WordBank, rng: Rng): Session {
  requireRound(s, 'results');
  return withNewRound(s, bank, rng);
}

// --- draw and voting ---

/** @throws GameError('wrongPhase' | 'unknownPlayer' | 'cardAlreadySeen') */
export function reveal(s: Session, id: PlayerId): Session {
  return { ...s, round: revealCard(requireRound(s, 'draw'), id) };
}

/** @throws GameError('wrongPhase' | 'cardsNotSeen') */
export function beginVoting(s: Session): Session {
  return { ...s, round: startVoting(requireRound(s, 'draw')) };
}

/** voting → results: the only transition that changes scores. */
function withResults(s: Session, voting: VotingRound): Session {
  const round = resolveRound(voting);
  return { ...s, round, scores: applyDeltas(s.scores, round.result.deltas) };
}

/**
 * Casts the current voter's ballot (`[]` = "Pomiń"). The last ballot moves the session to results.
 * @throws GameError('wrongPhase') and the castVote codes
 */
export function vote(s: Session, voter: PlayerId, targets: readonly PlayerId[]): Session {
  const round = castVote(requireRound(s, 'voting'), voter, targets);
  return isVotingComplete(round) ? withResults(s, round) : { ...s, round };
}

/** "Wyniki głosowania": resolves the round from the ballots cast so far. */
export function finishVotingEarly(s: Session): Session {
  return withResults(s, requireRound(s, 'voting'));
}

/** Drops the round without points; its word stays used. Allowed in draw and voting. */
export function abortRound(s: Session): Session {
  const phase = phaseOf(s);
  if (phase !== 'draw' && phase !== 'voting') {
    throw new GameError('wrongPhase');
  }
  return { ...s, round: null };
}

/** Results → setup; scores stay. */
export function backToMenu(s: Session): Session {
  requireRound(s, 'results');
  return { ...s, round: null };
}

// --- storage ---

/**
 * Repairs a session read from storage. The type says Session, but the value is unchecked JSON, so every
 * field is verified. Players are kept whenever possible; an inconsistent round is dropped, never recomputed.
 */
export function normalizeSession(raw: Session, bank: WordBank): Session {
  const source = asObject(raw);
  const players = normalizePlayers(source['players']);
  return {
    players,
    settings: normalizeSettings(source['settings'], players.length, bank),
    scores: normalizeScores(source['scores'], players),
    usedWords: pruneUsedWords(source['usedWords'] as Session['usedWords'], bank),
    round: isConsistentRound(source['round'], players, bank) ? source['round'] : null,
  };
}

type UnknownObject = Readonly<Record<string, unknown>>;

function isObject(value: unknown): value is UnknownObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asObject(value: unknown): UnknownObject {
  return isObject(value) ? value : {};
}

function asArray(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

/** Own property only, so keys like "constructor" never reach Object.prototype. */
function own(object: UnknownObject, key: string): unknown {
  return Object.hasOwn(object, key) ? object[key] : undefined;
}

function normalizePlayers(raw: unknown): readonly Player[] {
  const players = new Map<string, Player>();
  for (const entry of asArray(raw)) {
    const { id, name } = asObject(entry);
    if (typeof id !== 'string' || id === '' || typeof name !== 'string' || players.has(id)) {
      continue;
    }
    const normalized = normalizeName(name);
    if (normalized !== '') {
      players.set(id, { id: id as PlayerId, name: normalized });
    }
  }
  return [...players.values()];
}

function normalizeSettings(raw: unknown, playerCount: number, bank: WordBank): Settings {
  const source = asObject(raw);
  const disabled = new Set(asArray(source['disabledCategoryIds']));
  return {
    impostorCount: clampImpostorCount(source['impostorCount'] as number, playerCount),
    disabledCategoryIds: bank.map((category) => category.id).filter((id) => disabled.has(id)),
    jester: source['jester'] === true,
    chaos: source['chaos'] === true,
  };
}

function normalizeScores(raw: unknown, players: readonly Player[]): Session['scores'] {
  const source = asObject(raw);
  const entries = players.map(({ id }) => {
    const score = own(source, id);
    return [id, isFiniteNumber(score) ? score : 0];
  });
  return Object.fromEntries(entries) as Session['scores'];
}

function isFiniteNumber(value: unknown): value is number {
  return Number.isFinite(value);
}

/** Array of distinct players of the round. */
function isPlayerList(value: unknown, order: readonly PlayerId[]): value is readonly PlayerId[] {
  return (
    Array.isArray(value) && new Set(value).size === value.length && value.every((id) => order.includes(id as PlayerId))
  );
}

/** A finite number for every player of the round. */
function isPlayerNumbers(value: unknown, order: readonly PlayerId[]): boolean {
  return isObject(value) && order.every((id) => isFiniteNumber(own(value, id)));
}

/** Invariants I3–I5 from spec 1.3 plus the shape of the phase-specific fields. */
function isConsistentRound(raw: unknown, players: readonly Player[], bank: WordBank): raw is Round {
  if (!isObject(raw)) {
    return false;
  }
  const order = players.map((player) => player.id);
  const { impostorCount, order: rawOrder } = raw;
  return (
    order.length >= MIN_PLAYERS &&
    Array.isArray(rawOrder) &&
    rawOrder.length === order.length &&
    order.every((id, i) => rawOrder[i] === id) &&
    // The UI shows the category by id, so a round whose category left the bank cannot be resumed.
    bank.some((category) => category.id === raw['categoryId']) &&
    typeof raw['word'] === 'string' &&
    typeof raw['chaos'] === 'boolean' &&
    Number.isInteger(impostorCount) &&
    (impostorCount as number) >= 1 &&
    (impostorCount as number) <= maxImpostors(order.length) &&
    hasConsistentRoles(raw['roles'], order, raw['chaos'], impostorCount as number) &&
    hasConsistentPhase(raw, order, impostorCount as number)
  );
}

/** I4: all `chaos`, or exactly k Impostors, at most one Jester and at least one Player. */
function hasConsistentRoles(raw: unknown, order: readonly PlayerId[], chaos: boolean, k: number): boolean {
  if (!isObject(raw)) {
    return false;
  }
  const roles = order.map((id) => own(raw, id));
  const count = (role: string): number => roles.filter((other) => other === role).length;
  if (chaos) {
    return count('chaos') === order.length;
  }
  const jesters = count('jester');
  const regular = count('player');
  return count('impostor') === k && jesters <= 1 && regular >= 1 && k + jesters + regular === order.length;
}

function hasConsistentPhase(raw: UnknownObject, order: readonly PlayerId[], k: number): boolean {
  switch (raw['phase']) {
    case 'draw':
      return isPlayerList(raw['seen'], order);
    case 'voting':
      return hasConsistentBallots(raw['ballots'], order, k, order.length - 1);
    case 'results':
      return hasConsistentBallots(raw['ballots'], order, k, order.length) && hasConsistentResult(raw['result'], order);
    default:
      return false;
  }
}

/** I5, and every ballot obeys the castVote rules. */
function hasConsistentBallots(raw: unknown, order: readonly PlayerId[], k: number, maxLength: number): boolean {
  return (
    Array.isArray(raw) &&
    raw.length <= maxLength &&
    raw.every((entry: unknown, i) => {
      const { voter, targets } = asObject(entry);
      return (
        voter === order[i] && isPlayerList(targets, order) && !targets.includes(voter as PlayerId) && targets.length <= k
      );
    })
  );
}

function hasConsistentResult(raw: unknown, order: readonly PlayerId[]): boolean {
  return (
    isObject(raw) &&
    isPlayerNumbers(raw['tally'], order) &&
    isFiniteNumber(raw['totalVotes']) &&
    isPlayerList(raw['topka'], order) &&
    isPlayerNumbers(raw['deltas'], order) &&
    hasConsistentOutcome(raw['outcome'], order)
  );
}

function hasConsistentOutcome(raw: unknown, order: readonly PlayerId[]): boolean {
  const outcome = asObject(raw);
  switch (outcome['kind']) {
    case 'chaos':
    case 'noVotes':
      return true;
    case 'decided':
      return (
        (outcome['winner'] === 'players' || outcome['winner'] === 'impostors') &&
        typeof outcome['jesterWins'] === 'boolean' &&
        isPlayerList(outcome['escapedImpostors'], order)
      );
    default:
      return false;
  }
}
