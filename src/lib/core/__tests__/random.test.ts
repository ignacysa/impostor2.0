// T01–T07: docs/plan/02-logika.md, section 5 ("RNG").
import { describe, expect, it } from 'vitest';
import { chance, createCryptoRng, createSeededRng, pick, randomInt, shuffle, type Rng } from '../random';
import { deepFreeze, seq } from './helpers';

const take = (rng: Rng, count: number): number[] => Array.from({ length: count }, () => rng());

describe('test helpers', () => {
  it('sequenceRng returns values in order and throws when exhausted', () => {
    const rng = seq(4, 2);
    expect(rng()).toBe(4);
    expect(rng.remaining()).toBe(1);
    expect(rng()).toBe(2);
    expect(rng.remaining()).toBe(0);
    expect(() => rng()).toThrow(/exhausted/);
  });

  it('deepFreeze freezes nested objects and arrays', () => {
    const value = deepFreeze({ a: [1, { b: 2 }], c: { d: [] as number[] } });
    expect(Object.isFrozen(value)).toBe(true);
    expect(Object.isFrozen(value.a)).toBe(true);
    expect(Object.isFrozen(value.a[1])).toBe(true);
    expect(Object.isFrozen(value.c.d)).toBe(true);
  });
});

describe('random.ts', () => {
  it('T01: the same seed gives the same sequence, another seed a different one', () => {
    const first = take(createSeededRng(7), 10);
    const second = take(createSeededRng(7), 10);
    expect(first).toEqual(second);
    expect(take(createSeededRng(8), 10)).not.toEqual(first);
  });

  it('T02: mulberry32 reference values', () => {
    expect(take(createSeededRng(42), 3)).toEqual([2581720956, 1925393290, 3661312704]);
    expect(take(createSeededRng(1), 3)).toEqual([2693262067, 11749833, 2265367787]);
  });

  it('T03: randomInt rejects values at or above the limit (no modulo bias)', () => {
    const rng = seq(0xffffffff, 5);
    expect(randomInt(rng, 3)).toBe(2);
    expect(rng.remaining()).toBe(0);
  });

  it('T04: invalid ranges throw RangeError; n = 1 still consumes exactly one value', () => {
    expect(() => randomInt(seq(0), 0)).toThrow(RangeError);
    expect(() => randomInt(seq(0), 1.5)).toThrow(RangeError);
    expect(() => pick(seq(0), [])).toThrow(RangeError);

    const rng = seq(9);
    expect(randomInt(rng, 1)).toBe(0);
    expect(rng.remaining()).toBe(0);
  });

  it('T04 (extra): randomInt accepts n up to 2^32, rejects negative, NaN and above 2^32', () => {
    expect(randomInt(seq(0xffffffff), 2 ** 32)).toBe(0xffffffff);
    expect(() => randomInt(seq(0), -1)).toThrow(RangeError);
    expect(() => randomInt(seq(0), Number.NaN)).toThrow(RangeError);
    expect(() => randomInt(seq(0), 2 ** 32 + 1)).toThrow(RangeError);
  });

  it('T05: shuffle returns a permutation of a copy (Fisher–Yates order)', () => {
    const input = deepFreeze([1, 2, 3, 4, 5]);
    const result = shuffle(createSeededRng(3), input);
    expect(result).not.toBe(input);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]);

    const rng = seq(0, 0);
    expect(shuffle(rng, deepFreeze(['a', 'b', 'c']))).toEqual(['b', 'c', 'a']);
    expect(rng.remaining()).toBe(0);
  });

  it('T05 (extra): chance and pick on fixed sequences', () => {
    // chance(1, 5) = randomInt(5) < 1
    expect(chance(seq(0), 1, 5)).toBe(true);
    expect(chance(seq(1), 1, 5)).toBe(false);
    expect(pick(seq(2), deepFreeze(['x', 'y', 'z']))).toBe('z');
  });

  it('T06 (statistical): shuffle of 4 elements is uniform over all 24 permutations', () => {
    const rng = createSeededRng(7);
    const input = deepFreeze(['a', 'b', 'c', 'd']);
    const counts = new Map<string, number>();
    for (let i = 0; i < 48_000; i += 1) {
      const key = shuffle(rng, input).join('');
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(24);
    for (const count of counts.values()) {
      expect(count).toBeGreaterThanOrEqual(1750);
      expect(count).toBeLessThanOrEqual(2250);
    }
  });

  it('T07: createCryptoRng hands out the buffer of 64 in order and refills it', () => {
    let next = 0;
    let calls = 0;
    const fill = (buf: Uint32Array): Uint32Array => {
      calls += 1;
      for (let i = 0; i < buf.length; i += 1) {
        buf[i] = next;
        next += 1;
      }
      return buf;
    };
    const rng = createCryptoRng(fill);
    expect(calls).toBe(0); // lazy: nothing is drawn before the first value is requested
    expect(take(rng, 130)).toEqual(Array.from({ length: 130 }, (_, i) => i));
    expect(calls).toBe(3);
  });

  it('T07: without an argument createCryptoRng uses globalThis.crypto and yields uint32 values', () => {
    const values = take(createCryptoRng(), 200);
    for (const value of values) {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(2 ** 32);
    }
    expect(new Set(values).size).toBeGreaterThan(1);
  });
});
