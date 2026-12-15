// T08–T12: docs/plan/02-logika.md, section 5 ("Gracze i ustawienia").
import { describe, expect, it } from 'vitest';
import { clampImpostorCount, MAX_NAME_LENGTH, maxImpostors, nameKey, normalizeName, validateName } from '../players';
import type { Player } from '../types';
import { pid } from './fixtures';
import { deepFreeze } from './helpers';

const existing: readonly Player[] = deepFreeze([
  { id: pid('z'), name: 'Zośka' },
  { id: pid('l'), name: 'Łukasz' },
]);

describe('players.ts', () => {
  it('T08: normalizeName collapses whitespace, trims and returns NFC', () => {
    expect(normalizeName('  Ola \t  Nowak ')).toBe('Ola Nowak');
    const nfd = 'Zośka';
    const result = normalizeName(nfd);
    expect(result).toBe('Zośka');
    expect(result).toBe(result.normalize('NFC'));
    expect(result).toHaveLength(5);
  });

  it('T08 (extra): control and format characters are removed, whitespace controls become a space, case is kept', () => {
    expect(normalizeName('Ola\tNowak')).toBe('Ola Nowak');
    expect(normalizeName('A\u0000n​n\u0007a')).toBe('Anna');
    expect(normalizeName('ZOŚKA')).toBe('ZOŚKA');
  });

  it('T09: names differing in case, spaces, NFC/NFD or Polish diacritics are duplicates', () => {
    for (const raw of ['zośka', ' ZOŚKA ', 'Zoska', 'Zośka', 'lukasz']) {
      expect(validateName(raw, existing), raw).toEqual({ ok: false, error: 'duplicate' });
    }
    expect(validateName('Zosia', existing)).toEqual({ ok: true, value: 'Zosia' });
    expect(nameKey('Łukasz')).toBe(nameKey('Lukasz'));
  });

  it('T10: empty names', () => {
    for (const raw of ['', '   ', '\t\n', '​']) {
      expect(validateName(raw, existing), JSON.stringify(raw)).toEqual({ ok: false, error: 'empty' });
    }
  });

  it('T11: at most 20 code points after NFC; empty is checked before tooLong', () => {
    const twenty = 'ąęółżźćńśąęółżźćńśąę';
    expect([...twenty]).toHaveLength(MAX_NAME_LENGTH);
    expect(validateName(twenty, [])).toEqual({ ok: true, value: twenty });
    expect(validateName(`${twenty}a`, [])).toEqual({ ok: false, error: 'tooLong' });
    // NFD input (40 code points) is counted after NFC (20 code points).
    expect(validateName(twenty.normalize('NFD'), [])).toEqual({ ok: true, value: twenty });
    // Control: 30 spaces / format characters are longer than 20, yet the error is `empty`.
    expect(validateName(' '.repeat(30), [])).toEqual({ ok: false, error: 'empty' });
    expect(validateName('​'.repeat(30), [])).toEqual({ ok: false, error: 'empty' });
  });

  it('T11 (extra): validateName returns the normalized name and does not mutate the list', () => {
    expect(validateName('  Ola   Nowak ', existing)).toEqual({ ok: true, value: 'Ola Nowak' });
    expect(existing).toHaveLength(2);
  });

  it('T12: maxImpostors(n) for n = 0…9', () => {
    expect(Array.from({ length: 10 }, (_, n) => maxImpostors(n))).toEqual([1, 1, 1, 1, 1, 2, 2, 3, 3, 4]);
    expect(maxImpostors(40)).toBe(19);
  });

  it('T12 (extra): clampImpostorCount', () => {
    expect(clampImpostorCount(3, 7)).toBe(3);
    expect(clampImpostorCount(99, 7)).toBe(3);
    expect(clampImpostorCount(5, 4)).toBe(1);
    expect(clampImpostorCount(0, 7)).toBe(1);
    expect(clampImpostorCount(-3, 7)).toBe(1);
    expect(clampImpostorCount(2.9, 7)).toBe(2);
    expect(clampImpostorCount(Number.NaN, 7)).toBe(1);
    expect(clampImpostorCount(Number.POSITIVE_INFINITY, 7)).toBe(1);
  });
});
