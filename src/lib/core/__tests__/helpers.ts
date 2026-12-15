// Test helpers (no vitest imports, so this file is also type-checked by the strict core tsconfig).
// Contract: docs/plan/02-logika.md, section 2 ("Pomocnik testowy") and section 5.
import type { Rng } from '../random';

export type SequenceRng = Rng & {
  /** How many values are left; lets a test assert exact RNG consumption. */
  readonly remaining: () => number;
};

/**
 * Returns the given values in order and THROWS when they run out, so a test notices any
 * unexpected RNG consumption.
 */
export function sequenceRng(...values: number[]): SequenceRng {
  const queue = [...values];
  let index = 0;
  const rng = (): number => {
    if (index >= queue.length) {
      throw new Error(`sequenceRng exhausted after ${queue.length} value(s)`);
    }
    const value = queue[index] as number;
    index += 1;
    return value;
  };
  return Object.assign(rng, { remaining: () => queue.length - index });
}

/** Short alias used in the spec (`seq(...)`). */
export const seq = sequenceRng;

/** Recursively freezes objects and arrays (in place) and returns the same reference. */
export function deepFreeze<T>(value: T): T {
  const visited = new WeakSet<object>();
  const freeze = (node: unknown): void => {
    if (typeof node !== 'object' || node === null || visited.has(node)) {
      return;
    }
    visited.add(node);
    for (const key of Reflect.ownKeys(node)) {
      freeze((node as Record<PropertyKey, unknown>)[key]);
    }
    Object.freeze(node);
  };
  freeze(value);
  return value;
}
