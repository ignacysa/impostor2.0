// App state with runes: the Session lives in $state.raw and is replaced wholesale by every action, which
// calls the matching core/session.ts transition and saves through storage.ts.
// UI-only transient state (open card, pending "end round" confirmation) is kept in memory, never saved.
import { GameError } from '../core/errors';
import { maxImpostors } from '../core/players';
import { createCryptoRng } from '../core/random';
import { cardFor, cardsRemaining, canReveal } from '../core/round';
import * as core from '../core/session';
import type {
  CardView,
  CategoryId,
  DrawRound,
  NameError,
  Phase,
  PlayerId,
  ResultsRound,
  Role,
  Session,
  StartBlocker,
  VotingRound,
} from '../core/types';
import { candidatesFor, currentVoter, rankPlayers } from '../core/voting';
import { CATEGORIES, type Category } from '../data/words';
import { browserStore, loadSession, type SessionStorage, type StorageStatus } from './storage';

/** Random 128-bit hex id. crypto.randomUUID is missing outside secure contexts (dev server over LAN). */
function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

const categoriesById: ReadonlyMap<CategoryId, Category> = new Map(CATEGORIES.map((c) => [c.id, c]));

export type AddPlayerResult = { readonly ok: true } | { readonly ok: false; readonly error: NameError };

class GameState {
  readonly #rng = createCryptoRng();
  readonly #storage: SessionStorage;
  #session = $state.raw<Session>(core.createSession());
  #openCard = $state<PlayerId | null>(null);
  #abortRequested = $state(false);

  constructor() {
    const loaded = loadSession(browserStore(), CATEGORIES);
    this.#storage = loaded.storage;
    this.#session = loaded.session;
  }

  // --- raw state ---

  /** The whole persisted state (read-only; change it through the actions). */
  get session(): Session {
    return this.#session;
  }
  get storageStatus(): StorageStatus {
    return this.#storage.status;
  }
  /** Draw screen: the card currently shown face up, or null. Memory only. */
  get openCard(): PlayerId | null {
    return this.#openCard;
  }
  /** "Koniec gry" confirmation is pending (draw/voting); screens show the dialog while true. Memory only. */
  get abortRequested(): boolean {
    return this.#abortRequested;
  }

  // --- derived ---

  readonly phase: Phase = $derived(core.phaseOf(this.#session));
  readonly players = $derived(this.#session.players);
  readonly settings = $derived(this.#session.settings);
  readonly scores = $derived(this.#session.scores);
  readonly round = $derived(this.#session.round);
  /** Why GRAJ / "Następna runda" is disabled; empty = can start. */
  readonly startBlockers: readonly StartBlocker[] = $derived(core.startBlockers(this.#session, CATEGORIES));
  readonly canStart: boolean = $derived(this.startBlockers.length === 0);
  /** Upper bound of the Impostor count control for the current player list. */
  readonly maxImpostors: number = $derived(maxImpostors(this.#session.players.length));
  readonly categories: readonly Category[] = CATEGORIES;

  readonly drawRound: DrawRound | null = $derived(this.round?.phase === 'draw' ? this.round : null);
  readonly votingRound: VotingRound | null = $derived(this.round?.phase === 'voting' ? this.round : null);
  readonly resultsRound: ResultsRound | null = $derived(this.round?.phase === 'results' ? this.round : null);

  /** Draw: cards not yet revealed (0 outside draw). */
  readonly cardsRemaining: number = $derived(this.drawRound ? cardsRemaining(this.drawRound) : 0);
  /** Face of the open card only: the word is never available for a covered card. */
  readonly openCardView: CardView | null = $derived(
    this.round !== null && this.#openCard !== null ? cardFor(this.round, this.#openCard) : null,
  );

  /** Voting: whose turn it is (null outside voting). */
  readonly currentVoter: PlayerId | null = $derived(this.votingRound ? currentVoter(this.votingRound) : null);
  /** Voting: players the current voter may pick, in round order. */
  readonly candidates: readonly PlayerId[] = $derived(
    this.votingRound && this.currentVoter !== null ? candidatesFor(this.votingRound, this.currentVoter) : [],
  );
  /** Max targets per ballot = the round's Impostor count (0 outside a round). */
  readonly voteLimit: number = $derived(this.round?.impostorCount ?? 0);
  /** Results: every player, ranked like the topka (votes desc, then order). */
  readonly ranking: readonly PlayerId[] = $derived(
    this.resultsRound ? rankPlayers(this.resultsRound.result, this.resultsRound.order) : [],
  );

  // --- lookups ---

  playerName(id: PlayerId): string {
    return this.#session.players.find((p) => p.id === id)?.name ?? '';
  }
  category(id: CategoryId): Category | undefined {
    return categoriesById.get(id);
  }
  categoryName(id: CategoryId): string {
    return categoriesById.get(id)?.name ?? '';
  }
  isCategoryEnabled(id: CategoryId): boolean {
    return !this.#session.settings.disabledCategoryIds.includes(id);
  }
  /** Draw: card already revealed (= locked). */
  isSeen(id: PlayerId): boolean {
    return this.drawRound?.seen.includes(id) ?? false;
  }
  /** Draw: the card can be opened now (not seen, no other card open). */
  canOpen(id: PlayerId): boolean {
    return this.#openCard === null && this.drawRound !== null && canReveal(this.drawRound, id);
  }
  /** Role of a player in the current round. Only for the results screen. */
  roleOf(id: PlayerId): Role | undefined {
    return this.round?.roles[id];
  }

  // --- setup actions ---

  /** Adds a player with a fresh id. Returns the name error for the UI, or ok. */
  addPlayer(rawName: string): AddPlayerResult {
    let id: PlayerId;
    do {
      id = randomId() as PlayerId;
    } while (this.#session.players.some((p) => p.id === id));
    const result = this.#attempt(() => core.addPlayer(this.#session, rawName, id));
    if (result === undefined) {
      return { ok: false, error: 'empty' }; // not in setup: a UI bug, already logged
    }
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    this.#commit(result.value);
    return { ok: true };
  }
  removePlayer(id: PlayerId): void {
    this.#run(() => core.removePlayer(this.#session, id));
  }
  setImpostorCount(k: number): void {
    this.#run(() => core.setImpostorCount(this.#session, k));
  }
  toggleCategory(id: CategoryId): void {
    this.#run(() => core.toggleCategory(this.#session, id));
  }
  setAllCategories(enabled: boolean): void {
    this.#run(() => core.setAllCategories(this.#session, CATEGORIES, enabled));
  }
  setJester(on: boolean): void {
    this.#run(() => core.setJester(this.#session, on));
  }
  setChaos(on: boolean): void {
    this.#run(() => core.setChaos(this.#session, on));
  }
  /** "Zeruj punkty" (the screen asks for confirmation first). */
  resetScores(): void {
    this.#run(() => core.resetScores(this.#session));
  }
  /** GRAJ. */
  play(): void {
    this.#run(() => core.play(this.#session, CATEGORIES, this.#rng));
  }

  // --- draw actions ---

  /**
   * Opens a card face up. The card is marked seen (locked) in the saved state at this moment, so a card
   * open when the app is killed comes back locked. Returns false (and changes nothing) if it cannot open.
   */
  openCardFor(id: PlayerId): boolean {
    if (!this.canOpen(id)) {
      return false;
    }
    if (!this.#run(() => core.reveal(this.#session, id))) {
      return false;
    }
    this.#openCard = id;
    return true;
  }
  /** Covers the open card (second tap, back button, app to background). No-op if none is open. */
  closeCard(): void {
    this.#openCard = null;
  }
  /** "Etap głosowania" (all cards must be seen). */
  beginVoting(): void {
    this.#openCard = null;
    this.#run(() => core.beginVoting(this.#session));
  }

  // --- voting actions ---

  /**
   * Casts `voter`'s ballot; `[]` = "Pomiń". Pass the voter shown on screen, so a double tap cannot cast the
   * same targets for the next voter (it is rejected as notCurrentVoter). The last ballot moves to results.
   */
  vote(voter: PlayerId, targets: readonly PlayerId[]): void {
    this.#run(() => core.vote(this.#session, voter, targets));
  }
  /** "Wyniki głosowania". */
  finishVotingEarly(): void {
    this.#run(() => core.finishVotingEarly(this.#session));
  }

  // --- leaving a round ---

  /** Asks for "Koniec gry" confirmation (draw/voting): sets abortRequested, the screen shows a dialog. */
  requestAbort(): void {
    if (this.phase === 'draw' || this.phase === 'voting') {
      this.#openCard = null;
      this.#abortRequested = true;
    }
  }
  /** Dialog dismissed. */
  cancelAbort(): void {
    this.#abortRequested = false;
  }
  /** Dialog confirmed, or "Koniec gry" without a dialog: round dropped, 0 points, back to setup. */
  abortRound(): void {
    this.#run(() => core.abortRound(this.#session));
  }

  // --- results actions ---

  /** "Następna runda": same players and settings, straight to draw. */
  nextRound(): void {
    this.#run(() => core.nextRound(this.#session, CATEGORIES, this.#rng));
  }
  /** "Menu": back to setup, scores stay. */
  backToMenu(): void {
    this.#run(() => core.backToMenu(this.#session));
  }

  /**
   * Runs a core call. A GameError means the UI allowed something it should not have (e.g. a double tap):
   * it is logged and undefined is returned; the state stays as it was.
   */
  #attempt<T>(call: () => T): T | undefined {
    try {
      return call();
    } catch (error) {
      if (error instanceof GameError) {
        console.error(`[game] rejected: ${error.code}`);
        return undefined;
      }
      throw error;
    }
  }

  /** Applies a transition and saves. Returns whether it applied. */
  #run(transition: () => Session): boolean {
    const next = this.#attempt(transition);
    if (next === undefined) {
      return false;
    }
    this.#commit(next);
    return true;
  }

  /** Replaces the session, drops transient UI state on a phase change, saves. */
  #commit(next: Session): void {
    if (next === this.#session) {
      return;
    }
    const phaseChanged = core.phaseOf(next) !== this.phase;
    this.#session = next;
    if (phaseChanged) {
      this.#openCard = null;
      this.#abortRequested = false;
    }
    this.#storage.save(next);
  }
}

/** The single app state instance screens import. */
export const game = new GameState();
export type { GameState };
