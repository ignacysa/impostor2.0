// Word bank sanity checks (docs/plan/02a-hasla.md): counts, uniqueness, length, levels,
// and compatibility with core's WordBank (checked at compile time by `npm run check`).
import { describe, expect, it } from 'vitest';
import type { WordBank } from '../core/types';
import { CATEGORY_ICONS } from '../../components/category-icons';
import { CATEGORIES } from './words';

const MAX_WORD_LENGTH = 22;

describe('data/words.ts', () => {
  it('CATEGORIES is a core WordBank as is (branded CategoryId)', () => {
    const bank: WordBank = CATEGORIES;
    expect(bank).toBe(CATEGORIES);
  });

  it('has about 1000 words (at least 950) and at least 40 in every category', () => {
    const total = CATEGORIES.reduce((sum, c) => sum + c.words.length, 0);
    expect(total).toBeGreaterThanOrEqual(950);
    for (const category of CATEGORIES) {
      expect(category.words.length, category.id).toBeGreaterThanOrEqual(40);
    }
  });

  it('every category has a drawn icon, and every icon belongs to a category', () => {
    const ids = CATEGORIES.map((c) => c.id as string);
    expect(ids.filter((id) => !(id in CATEGORY_ICONS))).toEqual([]);
    expect(Object.keys(CATEGORY_ICONS).filter((id) => !ids.includes(id))).toEqual([]);
  });

  it('category ids are unique and non-empty', () => {
    const ids = CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id.trim()).not.toBe('');
    }
  });

  it('no duplicate words across the whole bank (case-insensitive, after NFC)', () => {
    const seen = new Map<string, string>();
    const duplicates: string[] = [];
    for (const category of CATEGORIES) {
      for (const word of category.words) {
        const key = word.text.normalize('NFC').toLocaleLowerCase('pl');
        const previous = seen.get(key);
        if (previous !== undefined) {
          duplicates.push(`${word.text} (${previous} / ${category.id})`);
        } else {
          seen.set(key, category.id);
        }
      }
    }
    expect(duplicates).toEqual([]);
  });

  it(`every word is non-empty, trimmed and at most ${MAX_WORD_LENGTH} characters`, () => {
    for (const category of CATEGORIES) {
      for (const word of category.words) {
        expect(word.text.trim(), category.id).not.toBe('');
        expect(word.text, category.id).toBe(word.text.trim());
        expect([...word.text.normalize('NFC')].length, word.text).toBeLessThanOrEqual(MAX_WORD_LENGTH);
      }
    }
  });

  it('every level is 1, 2 or 3', () => {
    for (const category of CATEGORIES) {
      for (const word of category.words) {
        expect([1, 2, 3], word.text).toContain(word.level);
      }
    }
  });
});
