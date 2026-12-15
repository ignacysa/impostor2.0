<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title?: string;
    /** Short note in the header, e.g. "6 graczy". */
    meta?: string;
    /** Controls on the right side of the header. */
    action?: Snippet;
    /** Ornamental inner frame (the secret on the results screen). */
    framed?: boolean;
    children: Snippet;
  }

  let { title, meta, action, framed = false, children }: Props = $props();

  const uid = $props.id();
</script>

<section class={['panel', { framed }]} aria-labelledby={title ? `${uid}-title` : undefined}>
  {#if title || meta || action}
    <header class="header">
      <div class={['heading', { stacked: action }]}>
        {#if title}<h2 class="title" id="{uid}-title">{title}</h2>{/if}
        {#if meta}<span class="meta">{meta}</span>{/if}
      </div>
      {#if action}<div class="action">{@render action()}</div>{/if}
    </header>
  {/if}
  {@render children()}
</section>

<style>
  .panel {
    --link-ink: var(--c-oxblood);
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    padding: 14px var(--sp-4) var(--sp-4);
    border-radius: var(--r-md);
    background: var(--c-paper);
    box-shadow: var(--shadow-sheet);
    color: var(--c-ink);
  }

  /* Everything inside sits on paper, so the focus ring switches to oxblood. */
  .panel :global(:focus-visible) {
    outline-color: var(--focus-ring-on-paper);
  }

  .framed {
    padding: var(--sp-6) 22px 22px;
    border-radius: var(--r-card);
    box-shadow: var(--shadow-card);
  }

  .framed::before {
    content: "";
    position: absolute;
    inset: 8px;
    border: 1px solid var(--c-gold-dark);
    border-radius: var(--r-sm);
    pointer-events: none;
  }

  /* With large system text the action wraps below the heading instead of overlapping the meta:
     the heading's basis is its natural width, so the line breaks only when both do not fit. */
  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0 var(--sp-2);
  }

  .heading {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0 var(--sp-2);
  }

  .stacked {
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
  }

  .title {
    /* Capped by the screen width for large system font (no effect at 100%). */
    font-size: min(var(--fs-h3), 8.5vw);
    font-weight: var(--fw-display-strong);
    hyphens: auto;
  }

  .meta {
    font-size: var(--fs-label);
    font-weight: var(--fw-medium);
    color: var(--c-ink-soft);
  }

  .action {
    flex: none;
    display: flex;
    align-items: center;
  }
</style>
