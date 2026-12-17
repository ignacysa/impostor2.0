// Pure helpers for the draw screen: card face mapping and Polish labels. No Svelte, no state.
import type { CardFace } from '../../components/card';
import { plural } from '../../components/plural';
import type { CardView } from '../../lib/core/types';

/**
 * core CardView → the face PlayingCard renders. Impostor and Chaos are already one identical
 * CardView in core, so both become kind 'impostor' and produce the same DOM.
 */
export function toCardFace(view: CardView, categoryName: string): CardFace {
  if (view.kind === 'impostor') {
    return { kind: 'impostor', categoryName, categoryId: view.categoryId };
  }
  return { kind: view.role === 'jester' ? 'jester' : 'word', word: view.word, categoryName, categoryId: view.categoryId };
}

/** "Została 1 karta", "Zostały 3 karty", "Zostało 5 kart" (+ "do odkrycia"). */
export function remainingLabel(count: number): string {
  if (count <= 0) {
    return 'Wszystkie karty zobaczone';
  }
  const verb = plural(count, 'Została', 'Zostały', 'Zostało');
  return `${verb} ${count} ${plural(count, 'karta', 'karty', 'kart')} do odkrycia`;
}

/** Header meta, e.g. "6 graczy · 2 Impostorów" (genitive forms as in the mockup: "sześciu graczy"). */
export function metaLabel(players: number, impostors: number): string {
  return (
    `${players} ${plural(players, 'gracz', 'graczy', 'graczy')} · ` +
    `${impostors} ${plural(impostors, 'Impostor', 'Impostorów', 'Impostorów')}`
  );
}

/**
 * Delay between dealt cards: whole deal stays short (last card starts by ~320 ms) however many
 * players there are, so a resumed round does not replay a long animation.
 */
export function dealStepMs(count: number): number {
  return count <= 1 ? 0 : Math.min(60, Math.round(320 / (count - 1)));
}
