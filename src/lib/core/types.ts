// Domain types: Player, Role, Settings, Round, Ballot, Outcome, Session, Result<T, E>...
// Contract: docs/plan/02-logika.md, section 1.1. All state is plain, readonly, JSON-serializable data.
// GameError and GameErrorCode live in errors.ts.

declare const brand: unique symbol;
/** Nominal type: a `T` that can only be produced by an explicit cast (`'a' as PlayerId`). */
export type Brand<T, B extends string> = T & { readonly [brand]: B };

/** Assigned by the state layer (crypto.randomUUID). */
export type PlayerId = Brand<string, 'PlayerId'>;
/** Equals `Category.id` from data/words.ts (the generator emits it already branded). */
export type CategoryId = Brand<string, 'CategoryId'>;

export type Role = 'player' | 'impostor' | 'jester' | 'chaos';
export type Phase = 'setup' | 'draw' | 'voting' | 'results';

export interface Player {
  readonly id: PlayerId;
  /** After normalizeName (NFC, trimmed, at most MAX_NAME_LENGTH code points). */
  readonly name: string;
}

export interface Settings {
  /** Always in [1, maxImpostors(players.length)]. */
  readonly impostorCount: number;
  /** Disabled rather than enabled: categories added by an app update are enabled right away. */
  readonly disabledCategoryIds: readonly CategoryId[];
  readonly jester: boolean;
  readonly chaos: boolean;
}

/** Structurally compatible with `Category` from data/words.ts, so CATEGORIES is passed in directly. */
export interface WordBankCategory {
  readonly id: CategoryId;
  readonly words: readonly { readonly text: string }[];
}
export type WordBank = readonly WordBankCategory[];

/** categoryId → texts of the words used in the current cycle, in order of use. */
export type UsedWords = Readonly<Partial<Record<CategoryId, readonly string[]>>>;

export interface RoundBase {
  readonly categoryId: CategoryId;
  /** Drawn in Chaos rounds too (revealed on the results screen). */
  readonly word: string;
  readonly chaos: boolean;
  /** Effective k at draw time (vote limit, topka size). */
  readonly impostorCount: number;
  /** Player order = card grid = voting order. */
  readonly order: readonly PlayerId[];
  readonly roles: Readonly<Record<PlayerId, Role>>;
}

export interface DrawRound extends RoundBase {
  readonly phase: 'draw';
  /** Revealed (= locked) cards, in order of reveal. */
  readonly seen: readonly PlayerId[];
}

export interface Ballot {
  readonly voter: PlayerId;
  /** `[]` = "Pomiń" (skip). */
  readonly targets: readonly PlayerId[];
}

export interface VotingRound extends RoundBase {
  readonly phase: 'voting';
  /** ballots[i].voter === order[i]. */
  readonly ballots: readonly Ballot[];
}

export interface ResultsRound extends RoundBase {
  readonly phase: 'results';
  /** ballots.length < order.length ⇔ voting was ended early ("Wyniki głosowania"). */
  readonly ballots: readonly Ballot[];
  readonly result: RoundResult;
}

export type Round = DrawRound | VotingRound | ResultsRound;

export type Outcome =
  /** Nobody wins, 0 points. */
  | { readonly kind: 'chaos' }
  /** Ended early with 0 targets cast: reveal only. */
  | { readonly kind: 'noVotes' }
  | {
      readonly kind: 'decided';
      readonly winner: 'players' | 'impostors';
      readonly jesterWins: boolean;
      /** Impostors outside the topka (empty ⇔ winner = players). */
      readonly escapedImpostors: readonly PlayerId[];
    };

export interface RoundResult {
  /** Every player, including 0. */
  readonly tally: Readonly<Record<PlayerId, number>>;
  /** Sum of targets (skips count as 0). */
  readonly totalVotes: number;
  /** Order: votes descending, then `order`. */
  readonly topka: readonly PlayerId[];
  readonly outcome: Outcome;
  /** Points for the round, every player, including 0. */
  readonly deltas: Readonly<Record<PlayerId, number>>;
}

export interface Session {
  /** In order of addition. */
  readonly players: readonly Player[];
  readonly settings: Settings;
  /** A key for every player and only for them. */
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly usedWords: UsedWords;
  /** null ⇔ phase 'setup'. */
  readonly round: Round | null;
}

/** What the card face shows. Impostor and Chaos give an IDENTICAL object. */
export type CardView =
  | { readonly kind: 'word'; readonly role: 'player' | 'jester'; readonly categoryId: CategoryId; readonly word: string }
  | { readonly kind: 'impostor'; readonly categoryId: CategoryId };

export type StartBlocker =
  | { readonly kind: 'notEnoughPlayers'; readonly missing: number }
  | { readonly kind: 'noCategories' };

export type NameError = 'empty' | 'tooLong' | 'duplicate';

export type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };
