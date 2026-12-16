<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLButtonAttributes, 'children' | 'class'> {
    /**
     * primary: wax seal, one per screen. secondary: paper. danger: paper with oxblood ink
     * (destructive, e.g. "Zeruj punkty"). outline: stamped outline, for paper surfaces.
     * text: underlined link-like action.
     */
    variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'text';
    /** lg is the GRAJ button. */
    size?: 'md' | 'lg';
    fullWidth?: boolean;
    icon?: Snippet;
    children: Snippet;
  }

  let {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    type = 'button',
    icon,
    children,
    ...rest
  }: Props = $props();
</script>

<button {...rest} {type} class={['btn', variant, size, { full: fullWidth }]}>
  <span class="face">
    {#if icon}{@render icon()}{/if}
    <span class="label">{@render children()}</span>
  </span>
</button>

<style>
  /* The button is the static physical edge plus shadow; only the face moves. */
  .btn {
    --face-bg: var(--c-oxblood);
    --face-ink: var(--c-paper);
    --face-border: 1.5px solid var(--c-gold-light);
    --edge: var(--shadow-btn-primary);
    display: inline-block;
    min-width: var(--touch-min);
    border-radius: var(--r-md);
    box-shadow: var(--edge);
    font-size: var(--fs-body-lg);
    font-weight: var(--fw-bold);
    letter-spacing: 0.06em;
    line-height: var(--lh-ui);
    text-transform: uppercase;
    /* Room for the edge, so neighbours below keep their distance. */
    margin-bottom: var(--btn-edge-h);
  }

  .full {
    display: block;
    width: 100%;
  }

  .face {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--sp-2);
    min-height: var(--touch-comfort);
    padding: var(--sp-2) var(--sp-4);
    border: var(--face-border);
    border-radius: inherit;
    background: var(--face-bg);
    color: var(--face-ink);
    transition: transform var(--dur-instant) var(--ease-out);
  }

  /* The button's min-content already includes its longest word, so it grows rather than breaking a
     word unless its container is narrower than that word. Then the word is hyphenated where the engine
     can (lang="pl"; Chromium skips capitalized and uppercase words) and hard-broken only as the last
     resort against overflow. */
  .label {
    min-width: 0;
    /* Large system font: never wider than the screen allows for a long uppercase word. */
    font-size: min(1em, 8vw);
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .btn:active:not(:disabled) .face {
    transform: translateY(var(--btn-edge-h)) scale(var(--press-scale));
  }

  .primary .face {
    box-shadow: var(--shadow-face-highlight);
  }

  .secondary,
  .danger {
    --face-bg: var(--c-paper);
    --face-ink: var(--c-ink);
    --face-border: 0 solid transparent;
    --edge: var(--shadow-btn-secondary);
  }

  .danger {
    --face-ink: var(--c-oxblood);
    --face-border: 2px solid var(--c-oxblood);
  }

  .outline,
  .text {
    --face-bg: transparent;
    --edge: none;
    margin-bottom: 0;
    font-size: var(--fs-body);
  }

  .outline {
    --face-ink: var(--c-ink);
    --face-border: 2px solid var(--c-ink);
    border-radius: var(--r-sm);
    letter-spacing: var(--ls-button);
  }

  .outline .face {
    min-height: 52px;
    padding-inline: 14px;
  }

  .text {
    /* Paper surfaces set --link-ink to oxblood (see Panel). */
    --face-ink: var(--link-ink, var(--c-gold-light));
    --face-border: 0 solid transparent;
    letter-spacing: normal;
    text-transform: none;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .text .face {
    min-height: var(--touch-min);
    padding: 0 6px;
  }

  .outline:active:not(:disabled) .face,
  .text:active:not(:disabled) .face {
    transform: scale(var(--press-scale));
  }

  .lg {
    font-size: var(--fs-h2);
    letter-spacing: 0.16em;
  }

  .lg .face {
    min-height: 60px;
  }

  .btn:disabled {
    opacity: 0.45;
    box-shadow: none;
    cursor: default;
  }

  .btn:disabled .face {
    box-shadow: none;
  }
</style>
