// T28–T32: docs/plan/02-logika.md, section 5 ("Hasła").
// startRound (round.ts) comes in stage P3, so "rounds" here run the word part of its algorithm
// (section 3.4, RNG #1 and #2) on top of words-pool.ts: drawRound() below.
import { describe, expect, it } from 'vitest';
import { GameError } from '../errors';
import { createSeededRng, randomInt, type Rng } from '../random';
import type { CategoryId, Settings, UsedWords, WordBank } from '../types';
import { availableCategories, drawWord, pruneUsedWords } from '../words-pool';
import { BANK, categoryOf, cid, DEFAULT_SETTINGS, EMPTY, KR, ONE, onlyCategories, XX, ZW } from './fixtures';
import { deepFreeze, seq } from './helpers';

const settingsWith = (disabledCategoryIds: readonly CategoryId[]): Settings =>
  deepFreeze({ ...DEFAULT_SETTINGS, disabledCategoryIds });

/** Word part of startRound (3.4): category uniformly from availableCategories (RNG #1), then drawWord (RNG #2). */
function drawRound(rng: Rng, bank: WordBank, settings: Settings, usedWords: UsedWords) {
  const categories = availableCategories(bank, settings);
  const category = categories[randomInt(rng, categories.length)];
  if (category === undefined) {
    throw new Error('no available category');
  }
  const { word, used } = drawWord(rng, category, usedWords[category.id] ?? []);
  const next: UsedWords = deepFreeze({ ...usedWords, [category.id]: used });
  return { categoryId: category.id, word, usedWords: next };
}

const zw = categoryOf(BANK, ZW);
const one = categoryOf(BANK, ONE);

describe('words-pool.ts', () => {
  it('availableCategories: enabled, non-empty, in bank order; unknown disabled ids are ignored', () => {
    expect(availableCategories(BANK, DEFAULT_SETTINGS).map((c) => c.id)).toEqual([ZW, KR, ONE]);
    expect(availableCategories(BANK, settingsWith([ONE, XX, ZW])).map((c) => c.id)).toEqual([KR]);
    expect(availableCategories(BANK, settingsWith(onlyCategories(EMPTY)))).toEqual([]);
    // T18-style: a bank category missing from disabledCategoryIds is available right away.
    const extended: WordBank = deepFreeze([...BANK, { id: cid('new'), words: [{ text: 'Nowe' }] }]);
    expect(availableCategories(extended, settingsWith(onlyCategories(EMPTY))).map((c) => c.id)).toEqual([cid('new')]);
  });

  it('T28: with only zw enabled, 5 rounds give 5 different words recorded in draw order', () => {
    const rng = createSeededRng(28);
    const settings = settingsWith(onlyCategories(ZW));
    let usedWords: UsedWords = deepFreeze({});
    const drawn: string[] = [];
    for (let i = 0; i < 5; i += 1) {
      const round = drawRound(rng, BANK, settings, usedWords);
      expect(round.categoryId).toBe(ZW);
      drawn.push(round.word);
      usedWords = round.usedWords;
    }
    expect(new Set(drawn).size).toBe(5);
    expect(usedWords[ZW]).toEqual(drawn);
  });

  it('T29: an exhausted pool resets and the last word cannot come back right away', () => {
    const used = deepFreeze(['Kot', 'Lis', 'Żubr', 'Sowa', 'Pies']);
    const first = seq(0);
    expect(drawWord(first, zw, used)).toEqual({ word: 'Kot', used: ['Pies', 'Kot'] });
    expect(first.remaining()).toBe(0);
    expect(drawWord(seq(3), zw, used)).toEqual({ word: 'Sowa', used: ['Pies', 'Sowa'] });
    // No index of the new pool (4 words without "Pies") gives "Pies".
    for (let i = 0; i < 4; i += 1) {
      expect(drawWord(seq(i), zw, used).word).not.toBe('Pies');
    }
  });

  it('T30: a category with a single word always gives it, without errors or loops', () => {
    const rng = createSeededRng(30);
    const settings = settingsWith(onlyCategories(ONE));
    let usedWords: UsedWords = deepFreeze({});
    for (let i = 0; i < 3; i += 1) {
      const round = drawRound(rng, BANK, settings, usedWords);
      expect(round.word).toBe('Jedyne');
      usedWords = round.usedWords;
      expect(usedWords[ONE]).toEqual(['Jedyne']);
    }
    // drawWord on the exhausted single-word pool consumes exactly one value.
    const single = seq(0);
    expect(drawWord(single, one, deepFreeze(['Jedyne']))).toEqual({ word: 'Jedyne', used: ['Jedyne'] });
    expect(single.remaining()).toBe(0);
  });

  it('T31 (statistical): the category is uniform over categories, not over words', () => {
    const rng = createSeededRng(5);
    const settings = settingsWith(onlyCategories(ZW, KR));
    let usedWords: UsedWords = deepFreeze({});
    let zwCount = 0;
    let krCount = 0;
    const rounds = 20_000;
    for (let i = 0; i < rounds; i += 1) {
      const round = drawRound(rng, BANK, settings, usedWords);
      if (round.categoryId === ZW) zwCount += 1;
      if (round.categoryId === KR) krCount += 1;
      usedWords = round.usedWords;
    }
    expect(zwCount + krCount).toBe(rounds);
    expect(Math.abs(zwCount / rounds - 0.5)).toBeLessThanOrEqual(0.015);
    expect(Math.abs(krCount / rounds - 0.5)).toBeLessThanOrEqual(0.015);
  });

  it('T32: stale entries are ignored by drawWord and removed by pruneUsedWords', () => {
    const used = deepFreeze(['Kot', 'Pies', 'Lis', 'Żubr', 'Sowa', 'Stare']);
    // All 5 real words are used, so the pool is exhausted: reset keeps only the last real word ("Sowa").
    for (let i = 0; i < 4; i += 1) {
      const result = drawWord(seq(i), zw, used);
      expect(result.used).not.toContain('Stare');
      expect(result.used[0]).toBe('Sowa');
      expect(result.used).toHaveLength(2);
      expect(result.word).not.toBe('Sowa');
    }
    expect(drawWord(seq(0), zw, used)).toEqual({ word: 'Kot', used: ['Sowa', 'Kot'] });

    const raw: UsedWords = deepFreeze({
      [ZW]: ['Kot', 'Stare', 'Pies', 'Kot'],
      [KR]: ['Chile'],
      [XX]: ['Cokolwiek'],
    });
    expect(pruneUsedWords(raw, BANK)).toEqual({ [ZW]: ['Kot', 'Pies'], [KR]: ['Chile'] });
  });

  it('T32 (extra): pruneUsedWords drops lists that end up empty and tolerates malformed storage data', () => {
    const raw = deepFreeze({ [ZW]: ['Stare'], [KR]: 'Chile', [ONE]: [42, 'Jedyne'] }) as unknown as UsedWords;
    expect(pruneUsedWords(raw, BANK)).toEqual({ [ONE]: ['Jedyne'] });
    expect(pruneUsedWords(null as unknown as UsedWords, BANK)).toEqual({});
  });

  it('drawWord: unused words only, stale and duplicate entries dropped, empty category throws', () => {
    // Pool without Kot and Lis, in bank order: [Pies, Żubr, Sowa].
    expect(drawWord(seq(1), zw, deepFreeze(['Kot', 'Stare', 'Lis', 'Kot']))).toEqual({
      word: 'Żubr',
      used: ['Kot', 'Lis', 'Żubr'],
    });
    const empty = categoryOf(BANK, EMPTY);
    const rng = seq();
    let error: unknown;
    try {
      drawWord(rng, empty, []);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(GameError);
    expect((error as GameError).code).toBe('noCategories');
  });

  it('immutability: frozen inputs are never modified and results are new objects', () => {
    const used = deepFreeze(['Kot']);
    const result = drawWord(createSeededRng(1), zw, used);
    expect(result.used).not.toBe(used);
    expect(used).toEqual(['Kot']);

    const usedWords: UsedWords = deepFreeze({ [ZW]: ['Kot'] });
    const pruned = pruneUsedWords(usedWords, BANK);
    expect(pruned).not.toBe(usedWords);
    expect(pruned).toEqual(usedWords);

    const available = availableCategories(BANK, DEFAULT_SETTINGS);
    expect(available).not.toBe(BANK);
    expect(BANK).toHaveLength(4);
  });
});
