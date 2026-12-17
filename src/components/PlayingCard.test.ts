// Privacy contract of the card, checked on the server-rendered markup (no DOM needed).
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import PlayingCard from './PlayingCard.svelte';
import type { CardFace, CardSize, CardStatus } from './card';

const SIZES: CardSize[] = ['grid', 'large'];

function html(face: CardFace | null, status: CardStatus, size: CardSize = 'large'): string {
  return render(PlayingCard, { props: { name: 'Ania', face, status, size } }).body;
}

const word: CardFace = { kind: 'word', word: 'Wielbłąd', categoryName: 'Zwierzęta', categoryId: 'animals' };
const jester: CardFace = { kind: 'jester', word: 'Wielbłąd', categoryName: 'Zwierzęta', categoryId: 'animals' };
const impostor: CardFace = { kind: 'impostor', categoryName: 'Zwierzęta', categoryId: 'animals' };
const chaos: CardFace = { kind: 'chaos', categoryName: 'Zwierzęta', categoryId: 'animals' };

describe('PlayingCard', () => {
  it.each(SIZES)('keeps the face out of the DOM unless revealed (%s)', (size) => {
    for (const face of [word, jester, impostor, chaos]) {
      for (const status of ['hidden', 'locked'] as const) {
        const markup = html(face, status, size);
        expect(markup).toContain('Ania');
        expect(markup).not.toContain('Wielbłąd');
        expect(markup).not.toContain('Zwierzęta');
        expect(markup).not.toContain('Impostor');
        expect(markup).not.toMatch(/stamp/);
        expect(markup).not.toContain('category-icon');
      }
    }
  });

  it.each(SIZES)('renders chaos exactly like impostor (%s)', (size) => {
    expect(html(chaos, 'revealed', size)).toBe(html(impostor, 'revealed', size));
  });

  it('shows the word, category and role stamp when revealed', () => {
    const markup = html(word, 'revealed');
    expect(markup).toContain('Wielbłąd');
    expect(markup).toContain('Zwierzęta');
    expect(markup).toContain('Gracz');
  });

  it('gives the jester the word and the impostor only the category', () => {
    expect(html(jester, 'revealed')).toContain('Wielbłąd');
    expect(html(jester, 'revealed')).toContain('Jester');
    const markup = html(impostor, 'revealed');
    expect(markup).toContain('Jesteś Impostorem');
    expect(markup).toContain('Zwierzęta');
  });

  it('colours the secret with the role: Impostor (also Chaos) and Jester, not the Player', () => {
    expect(html(impostor, 'revealed')).toMatch(/class="secret [a-z]+ impostor/);
    expect(html(chaos, 'revealed')).toMatch(/class="secret [a-z]+ impostor/);
    expect(html(jester, 'revealed')).toMatch(/class="secret [a-z]+ jester/);
    expect(html(word, 'revealed')).toMatch(/class="secret [a-z]+ player/);
  });

  it('marks the locked card as seen and disables it', () => {
    const markup = html(null, 'locked');
    expect(markup).toContain('Zobaczono');
    expect(markup).toMatch(/<button[^>]*disabled/);
    expect(markup).toContain('aria-label="Karta: Ania. Zobaczona i zablokowana"');
    expect(html(null, 'hidden')).toContain('aria-label="Karta: Ania. Kliknij, aby odkryć"');
  });
});
