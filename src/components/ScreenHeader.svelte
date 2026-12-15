<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import { focusOnMount } from './focus';

  interface Props {
    title: string;
    /** Gold lead-in inside the title, e.g. "Głosuje:". */
    lead?: string;
    /** Small gold label above the title, e.g. "Głosowanie · runda 1". */
    kicker?: string;
    /** Secondary text on the right, e.g. "6 graczy · 2 Impostorów". */
    meta?: string;
    /** Gold instruction below the title, e.g. "Kliknij swoją kartę". */
    subtitle?: string;
    size?: 'md' | 'lg';
    /** Shows the back button. */
    onback?: () => void;
    backLabel?: string;
    /** Custom content on the right (replaces meta). */
    action?: Snippet;
    /**
     * Moves focus to the title (tabindex="-1", no focus ring) when the header mounts, so TalkBack reads
     * the new screen instead of losing focus to <body>. Set it on the one header that names a screen;
     * inside a {#key} block it fires again for every new key (e.g. each voter).
     */
    focusTitle?: boolean;
  }

  let {
    title,
    lead,
    kicker,
    meta,
    subtitle,
    size = 'md',
    onback,
    backLabel = 'Wstecz',
    action,
    focusTitle = false,
  }: Props = $props();
</script>

<header class="screen-header">
  {#if onback}
    <button type="button" class="back" aria-label={backLabel} onclick={() => onback()}>
      <Icon name="back" />
    </button>
  {/if}
  <div class="text">
    {#if kicker}<p class="kicker">{kicker}</p>{/if}
    <div class="row">
      <!-- tabindex is only ever -1 (focus by script, never in the tab order). -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <h1 class={['title', size]} tabindex={focusTitle ? -1 : undefined} {@attach focusTitle && focusOnMount}>
        {#if lead}<span class="lead">{lead}</span>{/if}
        {title}
      </h1>
      {#if action}
        {@render action()}
      {:else if meta}
        <span class="meta">{meta}</span>
      {/if}
    </div>
    {#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
  </div>
</header>

<style>
  .screen-header {
    display: flex;
    align-items: flex-start;
    gap: var(--sp-1);
    color: var(--c-on-table);
  }

  .back {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--touch-min);
    height: var(--touch-min);
    /* Optically aligns the glyph with the screen padding; the target stays 48px. */
    margin: -7px 0 -7px -14px;
    border-radius: var(--r-sm);
    color: var(--c-gold-light);
    transition: transform var(--dur-instant) var(--ease-out);
  }

  .back:active {
    transform: scale(var(--press-scale));
  }

  .text {
    flex: 1;
    min-width: 0;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    column-gap: var(--sp-3);
  }

  /* Large system font: the vw caps keep the longest word on one line (they never bite at 100%). */
  .title {
    min-width: 0;
    font-size: min(var(--fs-h2), 12vw);
    font-weight: var(--fw-display-strong);
    /* Hyphenate long words (lang="pl") instead of cutting them anywhere. */
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .title.lg {
    font-size: min(var(--fs-h1), 11vw);
  }

  .lead,
  .subtitle,
  .kicker {
    color: var(--c-gold-light);
  }

  .kicker {
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .meta {
    font-size: var(--fs-label);
    color: var(--c-on-table-soft);
  }

  .subtitle {
    margin-top: var(--sp-1);
    font-weight: var(--fw-medium);
  }
</style>
