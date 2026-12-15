<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    /** Its first letter is shown. */
    name: string;
    size?: number;
    tone?: 'gold' | 'forest' | 'off';
    /** Replaces the initial, e.g. with the final category icon. */
    children?: Snippet | undefined;
  }

  let { name, size = 30, tone = 'gold', children }: Props = $props();

  const initial = $derived(([...name.trim()][0] ?? '?').toLocaleUpperCase('pl'));
</script>

<span class={['medallion', tone]} style:--size="{size}px" aria-hidden="true">
  {#if children}{@render children()}{:else}{initial}{/if}
</span>

<style>
  .medallion {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--size);
    height: var(--size);
    border-radius: var(--r-round);
    font-size: calc(var(--size) * 0.54);
    font-weight: var(--fw-bold);
    line-height: 1;
  }

  .gold {
    background: var(--c-gold);
    color: var(--c-ink);
  }

  .forest {
    background: var(--c-forest);
    color: var(--c-paper);
  }

  .off {
    border: 2px solid var(--c-ink-faint);
    color: var(--c-ink-soft);
  }
</style>
