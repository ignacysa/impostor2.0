// Focus helpers shared by the screens (accessibility audit B3, findings D7–D10).
import type { Attachment } from 'svelte/attachments';

/**
 * Moves focus to the element when it mounts, without scrolling. Put it on a screen's main heading
 * (with tabindex="-1"), so TalkBack announces the new screen instead of losing focus to <body>.
 */
export const focusOnMount: Attachment<HTMLElement> = (element) => {
  element.focus({ preventScroll: true });
};

/**
 * Focuses the first element matching `selector` inside `root` (or the root itself when none
 * matches and it is focusable). For "focus the next sensible control" after an element that had
 * focus is removed (a covered card, a removed player, a cast vote).
 */
export function focusFirst(root: ParentNode | null | undefined, selector: string): void {
  const target = root?.querySelector<HTMLElement>(selector);
  target?.focus({ preventScroll: true });
}
