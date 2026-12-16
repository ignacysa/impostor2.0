<script lang="ts">
  import Icon from './Icon.svelte';

  interface Props {
    name: string;
    selected: boolean;
    disabled?: boolean;
    onclick?: () => void;
  }

  let { name, selected, disabled = false, onclick }: Props = $props();

  const initial = $derived(([...name.trim()][0] ?? '?').toLocaleUpperCase('pl'));
  // A word longer than the token is wide gets a smaller size rather than a mid-word break.
  const longWord = $derived(Math.max(...name.split(/[\s-]+/).map((part) => [...part].length)) > 8);
</script>

<button
  type="button"
  class={['token', { selected }]}
  aria-pressed={selected}
  {disabled}
  onclick={() => onclick?.()}
>
  <span class="coin" aria-hidden="true">
    {initial}
    {#if selected}<span class="seal"><Icon name="check" size={18} /></span>{/if}
  </span>
  <span class={['name', { long: longWord }]}>{name}</span>
</button>

<style>
  .token {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: 108px;
    padding: 6px 2px;
    border-radius: var(--r-sm);
    color: var(--c-ink);
  }

  .coin {
    --coin: var(--c-gold);
    position: relative;
    display: grid;
    place-items: center;
    width: var(--token-size);
    height: var(--token-size);
    border-radius: var(--r-round);
    background: var(--coin);
    box-shadow:
      inset 0 0 0 4px var(--coin),
      inset 0 0 0 5.5px var(--c-gold-dark),
      0 2px 0 var(--c-gold-dark);
    font-family: var(--font-display);
    font-size: 1.625rem;
    font-weight: var(--fw-secret);
    line-height: 1;
    transition: transform var(--dur-instant) var(--ease-out);
  }

  .token:active:not(:disabled) .coin {
    transform: scale(var(--press-scale));
  }

  .selected .coin {
    --coin: var(--c-gold-light);
    box-shadow:
      inset 0 0 0 4px var(--coin),
      inset 0 0 0 6.5px var(--c-oxblood),
      0 2px 0 var(--c-gold-dark);
  }

  .seal {
    position: absolute;
    right: -6px;
    bottom: -6px;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border: 2px solid var(--c-oxblood-deep);
    border-radius: var(--r-round);
    background: var(--c-oxblood);
    box-shadow: 0 2px 3px rgb(10 5 2 / 0.4);
    color: var(--c-paper);
    animation: stamp var(--dur-stamp) var(--ease-stamp);
  }

  .name {
    max-width: 100%;
    font-size: 1.125rem;
    font-weight: var(--fw-medium);
    line-height: 1.15;
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .name.long {
    font-size: 1rem;
  }

  @media (max-width: 359px) {
    .name.long {
      font-size: 0.875rem;
    }
  }

  .selected .name {
    font-weight: var(--fw-bold);
  }

  .token:disabled {
    opacity: 0.45;
    cursor: default;
  }

  @keyframes stamp {
    from {
      opacity: 0;
      transform: scale(1.4);
    }
  }
</style>
