<script lang="ts">
  interface Props {
    label: string;
    description?: string;
    checked?: boolean;
    disabled?: boolean;
    /** Track colour when on: forest, or ember for Chaos mode. */
    tone?: 'forest' | 'ember';
    onchange?: (checked: boolean) => void;
  }

  let {
    label,
    description,
    checked = $bindable(false),
    disabled = false,
    tone = 'forest',
    onchange,
  }: Props = $props();

  const uid = $props.id();

  function toggle(): void {
    checked = !checked;
    onchange?.(checked);
  }
</script>

<!-- The whole row is the target (STYLE.md 6). -->
<button
  type="button"
  role="switch"
  class={['toggle', tone, { on: checked }]}
  aria-checked={checked}
  aria-labelledby="{uid}-label"
  aria-describedby={description ? `${uid}-desc` : undefined}
  {disabled}
  onclick={toggle}
>
  <span class="text">
    <span class="label" id="{uid}-label">{label}</span>
    {#if description}<span class="description" id="{uid}-desc">{description}</span>{/if}
  </span>
  <span class="state" aria-hidden="true">{checked ? 'wł.' : 'wył.'}</span>
  <span class="track" aria-hidden="true"><span class="knob"></span></span>
</button>

<style>
  .toggle {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    width: 100%;
    min-height: 60px;
    padding: var(--sp-1) 0;
    border-radius: var(--r-sm);
    color: var(--c-ink);
    text-align: left;
  }

  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: var(--lh-ui);
  }

  .label {
    font-size: var(--fs-body-lg);
    font-weight: var(--fw-medium);
  }

  .description {
    font-size: var(--fs-label);
    color: var(--c-ink-soft);
  }

  .state {
    font-size: var(--fs-caption);
    font-weight: var(--fw-medium);
    color: var(--c-ink-soft);
  }

  .track {
    flex: none;
    width: 52px;
    height: 32px;
    padding: 2px;
    border: 2px solid var(--c-ink-faint);
    border-radius: var(--r-pill);
    background: var(--c-paper-shade);
  }

  .knob {
    display: block;
    width: 24px;
    height: 24px;
    border-radius: var(--r-round);
    background: var(--c-ink-faint);
    transition: transform var(--dur-fast) var(--ease-out);
  }

  .on .track {
    border-color: var(--c-forest);
    background: var(--c-forest);
  }

  .ember.on .track {
    border-color: var(--c-ember);
    background: var(--c-ember);
  }

  .on .knob {
    background: var(--c-paper);
    transform: translateX(20px);
  }

  .toggle:disabled {
    opacity: 0.45;
    cursor: default;
  }
</style>
