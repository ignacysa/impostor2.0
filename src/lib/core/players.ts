// Player names (normalizeName, nameKey, validateName) and impostor count limits.
// Contract: docs/plan/02-logika.md, sections 2 and 3.2–3.3.
import type { NameError, Player, Result } from './types';

/** Maximum name length in Unicode code points (after NFC, so "ą" counts as 1). */
export const MAX_NAME_LENGTH = 20;

const CONTROL_OR_FORMAT = /[\p{Cc}\p{Cf}]/gu;
const IS_WHITESPACE = /^\s$/u;
const WHITESPACE_RUN = /\s+/gu;
const COMBINING_MARK = /\p{M}/gu;

/**
 * Display form of a name: NFC, control/format characters (\p{Cc}, \p{Cf}) removed, every run of
 * whitespace collapsed to one space, trimmed. Letter case is kept.
 * Control characters that are whitespace (tab, newline...) count as whitespace, so "Ola\tNowak"
 * becomes "Ola Nowak", not "OlaNowak". The result is NFC again, because removing a format character
 * can bring a base letter and a combining mark together.
 */
export function normalizeName(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(CONTROL_OR_FORMAT, (ch) => (IS_WHITESPACE.test(ch) ? ' ' : ''))
    .replace(WHITESPACE_RUN, ' ')
    .trim()
    .normalize('NFC');
}

/**
 * Comparison key for duplicate detection: case, Polish diacritics (including ł/l), NFC/NFD and
 * extra whitespace are ignored. "Zośka", "zoska" and " ZOŚKA " share a key, so do "Łukasz" and "Lukasz".
 */
export function nameKey(name: string): string {
  return normalizeName(name)
    .toLocaleLowerCase('pl')
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(COMBINING_MARK, '');
}

/** Checks in order: empty → tooLong → duplicate. On success returns the normalized name. */
export function validateName(raw: string, existing: readonly Player[]): Result<string, NameError> {
  const name = normalizeName(raw);
  if (name === '') {
    return { ok: false, error: 'empty' };
  }
  if ([...name].length > MAX_NAME_LENGTH) {
    return { ok: false, error: 'tooLong' };
  }
  const key = nameKey(name);
  if (existing.some((player) => nameKey(player.name) === key)) {
    return { ok: false, error: 'duplicate' };
  }
  return { ok: true, value: name };
}

/** max(1, ⌊(n − 1) / 2⌋): n = 0…9 → 1, 1, 1, 1, 1, 2, 2, 3, 3, 4. */
export function maxImpostors(playerCount: number): number {
  return Math.max(1, Math.floor((playerCount - 1) / 2));
}

/** min(max(1, ⌊k⌋), maxImpostors(n)); 1 when k is not a finite number. */
export function clampImpostorCount(k: number, playerCount: number): number {
  if (!Number.isFinite(k)) {
    return 1;
  }
  return Math.min(Math.max(1, Math.floor(k)), maxImpostors(playerCount));
}
