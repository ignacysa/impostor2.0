// GameError and its codes: rule violations the UI should have prevented (wrong phase, self vote,
// revealing a card twice...). Invalid user input (names) is reported through Result instead.
// Contract: docs/plan/02-logika.md, sections 0 and 1.1.

export type GameErrorCode =
  | 'wrongPhase'
  | 'notEnoughPlayers'
  | 'noCategories'
  | 'unknownPlayer'
  | 'duplicatePlayerId'
  | 'cardAlreadySeen'
  | 'cardsNotSeen'
  | 'notCurrentVoter'
  | 'selfVote'
  | 'duplicateTarget'
  | 'tooManyTargets';

/** The only class in core. Thrown before any new state is built, so the input state stays untouched. */
export class GameError extends Error {
  readonly code: GameErrorCode;

  constructor(code: GameErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.name = 'GameError';
  }
}
