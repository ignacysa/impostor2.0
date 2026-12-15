// RNG: Rng type, createCryptoRng (crypto.getRandomValues), createSeededRng (mulberry32, tests only),
// randomInt, chance, shuffle (Fisher–Yates), pick. Never Math.random().
// See docs/plan/02-logika.md, sections 2 and 3.1. Implemented in stage 4.
//
// TODO(stage 4): core is type-checked with lib ES2023 only (no DOM), so the global `crypto` is not declared.
// Do not add a global declaration. Instead describe the one method we need locally and read it from globalThis:
//   interface RandomSource { getRandomValues(array: Uint32Array): Uint32Array }
//   const source = (globalThis as { crypto?: RandomSource }).crypto;
// createCryptoRng(fill?) also accepts the fill function as a parameter, so tests never touch the global.
export {};
