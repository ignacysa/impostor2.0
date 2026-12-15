// Shared fixtures from docs/plan/02-logika.md, section 5: players a, b, c, … (id = lowercase letter,
// name = uppercase), the BANK word bank and S(n, opts) = a session in setup with n players.
// Everything here is deep-frozen.
import type { CategoryId, Player, PlayerId, Session, Settings, WordBank, WordBankCategory } from '../types';
import { deepFreeze } from './helpers';

export const pid = (raw: string): PlayerId => raw as PlayerId;
export const cid = (raw: string): CategoryId => raw as CategoryId;

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

/** Id of the i-th player: a…z, then p26, p27, … (for tests with more than 26 players). */
export function playerIdAt(index: number): PlayerId {
  return pid(index < LETTERS.length ? (LETTERS[index] as string) : `p${index}`);
}

export function playerAt(index: number): Player {
  const id = playerIdAt(index);
  return { id, name: id.toUpperCase() };
}

/** The first n fixture players (a, b, c, …), frozen. */
export function makePlayers(n: number): readonly Player[] {
  return deepFreeze(Array.from({ length: n }, (_, i) => playerAt(i)));
}

export const ZW = cid('zw');
export const KR = cid('kr');
export const ONE = cid('one');
export const EMPTY = cid('empty');
/** A category id that is not in BANK. */
export const XX = cid('xx');

const category = (id: CategoryId, texts: readonly string[]): WordBankCategory => ({
  id,
  words: texts.map((text) => ({ text })),
});

export const BANK: WordBank = deepFreeze([
  category(ZW, ['Kot', 'Pies', 'Lis', 'Żubr', 'Sowa']),
  category(KR, ['Polska', 'Chile']),
  category(ONE, ['Jedyne']),
  category(EMPTY, []),
]);

/** Looks a category up in a bank; throws if missing (keeps tests free of non-null assertions). */
export function categoryOf(bank: WordBank, id: CategoryId): WordBankCategory {
  const found = bank.find((c) => c.id === id);
  if (found === undefined) {
    throw new Error(`fixture category ${id} not found`);
  }
  return found;
}

export const DEFAULT_SETTINGS: Settings = deepFreeze({
  impostorCount: 1,
  disabledCategoryIds: [],
  jester: false,
  chaos: false,
});

/** Settings with every BANK category disabled except the given ones. */
export function onlyCategories(...enabled: CategoryId[]): readonly CategoryId[] {
  return BANK.map((c) => c.id).filter((id) => !enabled.includes(id));
}

/** S(n, opts): a frozen session in setup with n fixture players, 0 points each, nothing used yet. */
export function S(n: number, opts: Partial<Settings> = {}): Session {
  const players = makePlayers(n);
  return deepFreeze({
    players,
    settings: { ...DEFAULT_SETTINGS, ...opts },
    scores: Object.fromEntries(players.map((p) => [p.id, 0])) as Session['scores'],
    usedWords: {},
    round: null,
  });
}
