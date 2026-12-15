<script lang="ts">
  import Icon from './Icon.svelte';

  interface Props {
    label: string;
    description?: string;
    value?: number;
    min?: number;
    max: number;
    onchange?: (value: number) => void;
  }

  let { label, description, value = $bindable(1), min = 1, max, onchange }: Props = $props();

  const uid = $props.id();
  const atMin = $derived(value <= min);
  const atMax = $derived(value >= max);

  function step(delta: 1 | -1): void {
    const next = Math.min(max, Math.max(min, value + delta));
    if (next === value) return;
    value = next;
    onchange?.(next);
  }
</script>

<div
  class="stepper"
  role="group"
  aria-labelledby="{uid}-label"
  aria-describedby={description ? `${uid}-desc` : undefined}
>
  <div class="text">
    <span class="label" id="{uid}-label">{label}</span>
    {#if description}<span class="description" id="{uid}-desc">{description}</span>{/if}
  </div>
  <div class="controls">
    <!-- aria-disabled instead of disabled: the focus stays put when a limit is reached. -->
    <button
      type="button"
      class="step"
      aria-label="Zmniejsz: {label}"
      aria-disabled={atMin}
      onclick={() => step(-1)}
    >
      <Icon name="minus" size={20} />
    </button>
    <output class="value" aria-live="polite">{value}</output>
    <button
      type="button"
      class="step"
      aria-label="Zwiększ: {label}"
      aria-disabled={atMax}
      onclick={() => step(1)}
    >
      <Icon name="plus" size={20} />
    </button>
  </div>
</div>

<style>
  /* With large system text the controls move below the text as one group instead of squeezing the
     description to a word per line. 6rem keeps them beside the text at 100%. */
  .stepper {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
    min-height: 60px;
    color: var(--c-ink);
  }

  .text {
    flex: 1 1 6rem;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: var(--lh-ui);
  }

  .label {
    font-size: var(--fs-body-lg);
    font-weight: var(--fw-medium);
    hyphens: auto;
  }

  .description {
    font-size: var(--fs-label);
    color: var(--c-ink-soft);
  }

  .controls {
    flex: none;
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    margin-inline-start: auto;
  }

  .step {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--touch-min);
    height: var(--touch-min);
    border: 2px solid var(--c-ink);
    border-radius: var(--r-sm);
    transition: transform var(--dur-instant) var(--ease-out);
  }

  .step:active:not([aria-disabled="true"]) {
    transform: scale(var(--press-scale));
  }

  .step[aria-disabled="true"] {
    opacity: 0.45;
    cursor: default;
  }

  /* Mustard coin, as the counter in the mockup. */
  .value {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--touch-min);
    height: var(--touch-min);
    border-radius: var(--r-round);
    background: var(--c-gold);
    box-shadow:
      inset 0 0 0 4px var(--c-gold),
      inset 0 0 0 5.5px var(--c-gold-dark);
    font-family: var(--font-display);
    font-size: 1.5rem;
    font-weight: var(--fw-secret);
    font-variant-numeric: lining-nums tabular-nums;
    line-height: 1;
  }
</style>
