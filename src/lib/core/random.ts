// RNG: Rng type, createCryptoRng (crypto.getRandomValues), createSeededRng (mulberry32, tests only),
// randomInt, chance, shuffle (Fisher–Yates), pick. The only source of randomness in the app (no other RNG, ever).
// Contract: docs/plan/02-logika.md, sections 2 and 3.1.

/** Returns an integer from [0, 2^32). The only stateful input of core. */
export type Rng = () => number;

const TWO_POW_32 = 2 ** 32;
const CRYPTO_BUFFER_SIZE = 64;

/**
 * core is type-checked with lib ES2023 only (no DOM), so the global `crypto` is not declared.
 * We describe the one method we need and read it from globalThis.
 */
interface RandomSource {
  getRandomValues(array: Uint32Array): Uint32Array;
}

function defaultFill(): (buf: Uint32Array) => Uint32Array {
  const source = (globalThis as { crypto?: RandomSource }).crypto;
  if (source === undefined || typeof source.getRandomValues !== 'function') {
    throw new Error('crypto.getRandomValues is not available');
  }
  return (buf) => source.getRandomValues(buf);
}

/**
 * Cryptographic RNG. Fills a buffer of 64 values in place and hands them out one by one,
 * refilling when exhausted. `fill` defaults to globalThis.crypto.getRandomValues (injectable for tests).
 */
export function createCryptoRng(fill?: (buf: Uint32Array) => Uint32Array): Rng {
  const doFill = fill ?? defaultFill();
  const buffer = new Uint32Array(CRYPTO_BUFFER_SIZE);
  let index = CRYPTO_BUFFER_SIZE;
  return () => {
    if (index >= CRYPTO_BUFFER_SIZE) {
      doFill(buffer);
      index = 0;
    }
    const value = buffer[index] as number;
    index += 1;
    return value;
  };
}

/** mulberry32, exactly as in the spec (reference values in T02). Tests and debugging only. */
export function createSeededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
}

/**
 * Uniform integer from [0, n) by rejection sampling (no modulo bias).
 * Always consumes at least one value, also for n = 1, so the consumption order is predictable.
 * @throws RangeError when n is not an integer in [1, 2^32].
 */
export function randomInt(rng: Rng, n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > TWO_POW_32) {
    throw new RangeError(`randomInt: n must be an integer in [1, 2^32], got ${n}`);
  }
  const limit = TWO_POW_32 - (TWO_POW_32 % n);
  let x = rng();
  while (x >= limit) {
    x = rng();
  }
  return x % n;
}

/** True with probability exactly num/den (no floating point). */
export function chance(rng: Rng, num: number, den: number): boolean {
  return randomInt(rng, den) < num;
}

/** Fisher–Yates on a copy: for i from len−1 down to 1, swap [i] with [randomInt(i+1)]. */
export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i >= 1; i -= 1) {
    const j = randomInt(rng, i + 1);
    const tmp = result[i] as T;
    result[i] = result[j] as T;
    result[j] = tmp;
  }
  return result;
}

/**
 * Uniformly picked element.
 * @throws RangeError for an empty array.
 */
export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) {
    throw new RangeError('pick: empty array');
  }
  return items[randomInt(rng, items.length)] as T;
}
