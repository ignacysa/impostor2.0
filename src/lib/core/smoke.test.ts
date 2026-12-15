import { describe, expect, it } from 'vitest';

describe('core smoke test', () => {
  it('imports every core module', async () => {
    const modules = await Promise.all([
      import('./types'),
      import('./errors'),
      import('./random'),
      import('./players'),
      import('./words-pool'),
      import('./round'),
      import('./voting'),
      import('./scoring'),
      import('./session'),
    ]);
    expect(modules).toHaveLength(9);
    for (const mod of modules) {
      expect(mod).toBeTypeOf('object');
    }
  });
});
