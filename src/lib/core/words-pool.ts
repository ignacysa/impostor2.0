// Category availability and word drawing without repeats (drawWord, pruneUsedWords).
// The word bank comes in as a parameter; core never imports data/words.ts.
// Contract: docs/plan/02-logika.md, sections 2 and 3.5.
import { GameError } from './errors';
import { randomInt, type Rng } from './random';
import type { CategoryId, Settings, UsedWords, WordBank, WordBankCategory } from './types';

/** Unique word texts of a category, in bank order. */
function uniqueTexts(category: WordBankCategory): string[] {
  return [...new Set(category.words.map((word) => word.text))];
}

/**
 * Entries of `used` that are words of the category, without duplicates (first occurrence kept),
 * in their original order. Tolerates non-array input (unchecked JSON from storage).
 */
function currentEntries(used: unknown, words: ReadonlySet<string>): string[] {
  if (!Array.isArray(used)) {
    return [];
  }
  const result: string[] = [];
  const seen = new Set<string>();
  for (const entry of used as readonly unknown[]) {
    if (typeof entry === 'string' && words.has(entry) && !seen.has(entry)) {
      seen.add(entry);
      result.push(entry);
    }
  }
  return result;
}

/** Enabled categories with at least one word, in bank order (not in the order they were toggled). */
export function availableCategories(bank: WordBank, settings: Settings): readonly WordBankCategory[] {
  const disabled = new Set<CategoryId>(settings.disabledCategoryIds);
  return bank.filter((category) => !disabled.has(category.id) && category.words.length > 0);
}

/**
 * Draws a word not used in the current cycle of the category (RNG: exactly one randomInt).
 * Stale entries of `used` are dropped. When the pool is exhausted it resets, but the last used word
 * stays in the new cycle, so it cannot come back right away (unless it is the only word).
 * @throws GameError('noCategories') for a category without words.
 */
export function drawWord(
  rng: Rng,
  category: WordBankCategory,
  used: readonly string[],
): { word: string; used: readonly string[] } {
  const words = uniqueTexts(category);
  if (words.length === 0) {
    throw new GameError('noCategories', `category ${category.id} has no words`);
  }
  let cycle = currentEntries(used, new Set(words));
  let remaining = words.filter((word) => !cycle.includes(word));
  if (remaining.length === 0) {
    const last = cycle[cycle.length - 1] as string;
    cycle = words.length > 1 ? [last] : [];
    remaining = words.filter((word) => !cycle.includes(word));
  }
  const word = remaining[randomInt(rng, remaining.length)] as string;
  return { word, used: [...cycle, word] };
}

/**
 * Removes unknown categories, unknown words and duplicates (first occurrence kept, order preserved).
 * Categories whose list ends up empty are omitted (`usedWords[c] ?? []` reads them the same way).
 */
export function pruneUsedWords(used: UsedWords, bank: WordBank): UsedWords {
  const source: unknown = used;
  if (typeof source !== 'object' || source === null) {
    return {};
  }
  const entries: [CategoryId, readonly string[]][] = [];
  for (const category of bank) {
    if (!Object.hasOwn(source, category.id)) {
      continue;
    }
    const raw: unknown = (source as Record<string, unknown>)[category.id];
    const pruned = currentEntries(raw, new Set(uniqueTexts(category)));
    if (pruned.length > 0) {
      entries.push([category.id, pruned]);
    }
  }
  return Object.fromEntries(entries) as UsedWords;
}
