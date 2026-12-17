import { describe, expect, it } from 'vitest';
import type { CardView, CategoryId } from '../../lib/core/types';
import { dealStepMs, metaLabel, remainingLabel, toCardFace } from './labels';

const cat = 'animals' as CategoryId;

describe('toCardFace', () => {
  it('maps a player card to a word face', () => {
    const view: CardView = { kind: 'word', role: 'player', categoryId: cat, word: 'Wielbłąd' };
    expect(toCardFace(view, 'Zwierzęta')).toEqual({ kind: 'word', word: 'Wielbłąd', categoryName: 'Zwierzęta', categoryId: cat });
  });

  it('maps a jester card to a jester face with the word', () => {
    const view: CardView = { kind: 'word', role: 'jester', categoryId: cat, word: 'Wielbłąd' };
    expect(toCardFace(view, 'Zwierzęta')).toEqual({ kind: 'jester', word: 'Wielbłąd', categoryName: 'Zwierzęta', categoryId: cat });
  });

  it('maps an impostor (and chaos) card to an impostor face without a word', () => {
    const view: CardView = { kind: 'impostor', categoryId: cat };
    const face = toCardFace(view, 'Zwierzęta');
    expect(face).toEqual({ kind: 'impostor', categoryName: 'Zwierzęta', categoryId: cat });
    expect('word' in face).toBe(false);
  });
});

describe('remainingLabel', () => {
  it.each([
    [1, 'Została 1 karta do odkrycia'],
    [2, 'Zostały 2 karty do odkrycia'],
    [4, 'Zostały 4 karty do odkrycia'],
    [5, 'Zostało 5 kart do odkrycia'],
    [12, 'Zostało 12 kart do odkrycia'],
    [22, 'Zostały 22 karty do odkrycia'],
  ])('%i → %s', (count, label) => {
    expect(remainingLabel(count)).toBe(label);
  });

  it('says all cards are seen at 0', () => {
    expect(remainingLabel(0)).toBe('Wszystkie karty zobaczone');
  });
});

describe('metaLabel', () => {
  it('uses Polish plurals', () => {
    expect(metaLabel(3, 1)).toBe('3 graczy · 1 Impostor');
    expect(metaLabel(6, 2)).toBe('6 graczy · 2 Impostorów');
  });
});

describe('dealStepMs', () => {
  it('keeps the whole deal short', () => {
    expect(dealStepMs(1)).toBe(0);
    expect(dealStepMs(4)).toBe(60);
    for (const n of [3, 6, 10, 40]) {
      expect(dealStepMs(n) * (n - 1)).toBeLessThanOrEqual(330);
    }
  });
});
