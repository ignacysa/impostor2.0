<script lang="ts">
  import CategoryIcon from './CategoryIcon.svelte';
  import Medallion from './Medallion.svelte';
  import { CATEGORY_ICONS } from './category-icons';
  import { plural } from './plural';

  interface Props {
    name: string;
    selected: boolean;
    /** Number of words in the category. */
    wordCount?: number;
    onclick?: () => void;
    /** Category id: picks the drawn icon; without one the medallion shows the initial. */
    categoryId?: string;
  }

  let { name, selected, wordCount, onclick, categoryId }: Props = $props();

  const hasIcon = $derived(categoryId !== undefined && categoryId in CATEGORY_ICONS);
</script>

{#snippet glyph()}<CategoryIcon id={categoryId ?? ''} size={22} />{/snippet}

<button type="button" class={['tile', { selected }]} aria-pressed={selected} onclick={() => onclick?.()}>
  <Medallion {name} size={36} tone={selected ? 'forest' : 'off'} children={hasIcon ? glyph : undefined} />
  <span class="text">
    <span class="name">{name}</span>
    <span class="meta">
      {#if wordCount !== undefined}{wordCount} {plural(wordCount, 'hasło', 'hasła', 'haseł')}{/if}
      {#if !selected}<span aria-hidden="true">{wordCount !== undefined ? '· ' : ''}wył.</span>{/if}
    </span>
  </span>
</button>

<style>
  .tile {
    display: flex;
    align-items: center;
    gap: 9px;
    width: 100%;
    min-height: 60px;
    padding: var(--sp-1) var(--sp-2);
    border: 2px dashed var(--c-ink-faint);
    border-radius: var(--r-sm);
    color: var(--c-ink-soft);
    text-align: left;
    transition: transform var(--dur-instant) var(--ease-out);
  }

  .selected {
    border: 2px solid var(--c-ink);
    background: var(--c-paper-shade);
    box-shadow: 0 2px 0 var(--c-paper-edge-dark);
    color: var(--c-ink);
  }

  .tile:active {
    transform: scale(var(--press-scale));
  }

  .text {
    min-width: 0;
  }

  .name {
    display: block;
    font-size: 1rem;
    font-weight: var(--fw-bold);
    line-height: 1.1;
  }

  .meta {
    font-size: var(--fs-caption);
    line-height: var(--lh-ui);
    color: var(--c-ink-soft);
  }
</style>
