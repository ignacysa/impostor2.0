<script lang="ts">
  import Icon from './Icon.svelte';
  import Medallion from './Medallion.svelte';
  import { plural } from './plural';

  interface Props {
    name: string;
    /** Session score; omit to hide it. */
    points?: number;
    /** Omit to hide the remove button. */
    onremove?: () => void;
  }

  let { name, points, onremove }: Props = $props();
</script>

<!-- An <li>: render it inside <ul role="list">. -->
<li class="row">
  <Medallion {name} />
  <span class="text">
    <span class={['name', { long: [...name].length > 8 }]}>{name}</span>
    {#if points !== undefined}
      <span class="points">{points} {plural(points, 'punkt', 'punkty', 'punktów')}</span>
    {/if}
  </span>
  {#if onremove}
    <button type="button" class="remove" data-remove aria-label="Usuń {name}" onclick={() => onremove()}>
      <Icon name="close" size={16} />
    </button>
  {/if}
</li>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--touch-min);
    padding-left: var(--sp-2);
    border-radius: var(--r-sm);
    background: var(--c-paper-shade);
    color: var(--c-ink);
  }

  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding-block: var(--sp-1);
    line-height: 1.15;
  }

  .name {
    /* The row is narrow next to the medallion and the remove button: with a large system font
       the name stays about its 100% size instead of breaking mid-word (no effect at 100%). */
    font-size: min(1.125rem, 5.5vw);
    font-weight: var(--fw-medium);
    /* Hyphenate long names (lang="pl") instead of cutting them anywhere. */
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .long {
    font-size: min(1rem, 5vw);
  }

  .points {
    font-size: var(--fs-caption);
    font-weight: var(--fw-medium);
    font-variant-numeric: lining-nums tabular-nums;
    color: var(--c-ink-soft);
  }

  .remove {
    flex: none;
    align-self: stretch;
    display: grid;
    place-items: center;
    width: var(--touch-min);
    min-height: var(--touch-min);
    /* The glyph is small: let the target overlap the empty gap next to the name. */
    margin-left: calc(-1 * var(--sp-2));
    border-radius: var(--r-sm);
    color: var(--c-ink-soft);
    transition: transform var(--dur-instant) var(--ease-out);
  }

  .remove:active {
    transform: scale(var(--press-scale));
  }
</style>
