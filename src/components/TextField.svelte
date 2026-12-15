<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'value' | 'class' | 'id' | 'children'> {
    label: string;
    value?: string;
    /** Error message below the field, announced to screen readers. */
    error?: string | undefined;
    /** Keeps the label for screen readers only (then set a placeholder). */
    hideLabel?: boolean;
  }

  let { label, value = $bindable(''), error, hideLabel = false, type = 'text', ...rest }: Props = $props();

  const uid = $props.id();
</script>

<!-- Enter submits the surrounding <form>. -->
<div class="field">
  <label for={uid} class={hideLabel ? 'sr-only' : 'label'}>{label}</label>
  <input
    {...rest}
    {type}
    id={uid}
    class="input"
    aria-invalid={error ? 'true' : undefined}
    aria-describedby={error ? `${uid}-error` : undefined}
    bind:value
  />
  <p class="error" id="{uid}-error" role="alert">{error ?? ''}</p>
</div>

<style>
  .field {
    position: relative;
    min-width: 0;
  }

  .label {
    display: block;
    margin-bottom: var(--sp-1);
    font-size: var(--fs-label);
    font-weight: var(--fw-medium);
    color: var(--c-ink-soft);
  }

  .input {
    width: 100%;
    height: 52px;
    padding: 0 14px;
    border: 2px solid var(--c-ink-faint);
    border-radius: var(--r-sm);
    background: var(--c-paper);
    box-shadow: var(--shadow-inset);
    color: var(--c-ink);
    font-size: var(--fs-body-lg);
  }

  .input::placeholder {
    color: var(--c-ink-soft);
    opacity: 1;
  }

  .input[aria-invalid="true"] {
    border-color: var(--c-danger);
  }

  .error:not(:empty) {
    margin-top: var(--sp-1);
    font-size: var(--fs-label);
    font-weight: var(--fw-medium);
    line-height: var(--lh-ui);
    color: var(--c-danger);
  }
</style>
