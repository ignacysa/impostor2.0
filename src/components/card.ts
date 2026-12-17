// Card view types shared by the card components. Deliberately independent of lib/core:
// the screen maps core's CardView (plus the category name) to a CardFace.

/** What the card face shows. 'chaos' renders exactly like 'impostor' (nobody may tell them apart). */
export interface CardFace {
  readonly kind: 'word' | 'impostor' | 'jester' | 'chaos';
  /** Required for 'word' and 'jester', ignored for 'impostor' and 'chaos'. */
  readonly word?: string;
  readonly categoryName: string;
  /** Picks the category icon shown next to the name (no icon without it). */
  readonly categoryId?: string;
}

/** hidden: back up, can be revealed; revealed: face up; locked: already seen. */
export type CardStatus = 'hidden' | 'revealed' | 'locked';

/** grid: tile in the two-column grid; large: 7:12 tarot card in the middle of the screen. */
export type CardSize = 'grid' | 'large';

export type RoleName = 'player' | 'impostor' | 'jester' | 'chaos';

export type SecretSize = 'l' | 'm' | 's' | 'xs';

/** Type size step for the secret word: by total length, and by the longest unbreakable part. */
export function secretSize(text: string): SecretSize {
  const total = [...text].length;
  const longest = Math.max(...text.split(/[\s-]+/).map((part) => [...part].length));
  if (total <= 9) return 'l';
  if (longest <= 11 && total <= 18) return 'm';
  if (longest <= 14) return 's';
  return 'xs';
}
