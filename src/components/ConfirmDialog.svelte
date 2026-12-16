<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Attachment } from 'svelte/attachments';
  import Button from './Button.svelte';

  interface Props {
    open: boolean;
    title: string;
    message?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    /** Destructive action (e.g. ending the round): the title is set in oxblood ink. */
    danger?: boolean;
    onconfirm: () => void;
    /** Cancel button, Escape and a tap on the dimmed backdrop. */
    oncancel: () => void;
    /** Extra content below the message. */
    children?: Snippet;
  }

  let {
    open,
    title,
    message,
    confirmLabel = 'Tak',
    cancelLabel = 'Anuluj',
    danger = false,
    onconfirm,
    oncancel,
    children,
  }: Props = $props();

  const uid = $props.id();

  /** Modal in the top layer; focus starts on the safe choice and returns where it was. */
  const modal: Attachment<HTMLDialogElement> = (dialog) => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('[data-cancel]')?.focus();

    const oncancelEvent = (event: Event): void => {
      event.preventDefault();
      oncancel();
    };
    // A tap outside the sheet lands on the dialog element itself (it spans the viewport). The press must also
    // start there: a press that starts on a button and slides off fires click on the dialog too.
    let pressedBackdrop = false;
    const onpointerdown = (event: PointerEvent): void => {
      pressedBackdrop = event.target === dialog;
    };
    const onclick = (event: MouseEvent): void => {
      if (event.target === dialog && pressedBackdrop) oncancel();
      pressedBackdrop = false;
    };
    dialog.addEventListener('pointerdown', onpointerdown);
    dialog.addEventListener('cancel', oncancelEvent);
    dialog.addEventListener('click', onclick);
    return () => {
      dialog.removeEventListener('cancel', oncancelEvent);
      dialog.removeEventListener('click', onclick);
      dialog.removeEventListener('pointerdown', onpointerdown);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  };
</script>

{#if open}
  <dialog
    class="confirm"
    aria-modal="true"
    aria-labelledby="{uid}-title"
    aria-describedby={message ? `${uid}-message` : undefined}
    {@attach modal}
  >
    <div class={['sheet', { danger }]}>
      <h2 class="title" id="{uid}-title">{title}</h2>
      {#if message}<p class="message" id="{uid}-message">{message}</p>{/if}
      {#if children}{@render children()}{/if}
      <div class="actions">
        <Button variant="outline" data-cancel onclick={() => oncancel()}>{cancelLabel}</Button>
        <Button onclick={() => onconfirm()}>{confirmLabel}</Button>
      </div>
    </div>
  </dialog>
{/if}

<style>
  .confirm {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: calc(var(--safe-top) + var(--sp-4)) calc(var(--safe-right) + var(--screen-pad-x))
      calc(var(--safe-bottom) + var(--sp-4)) calc(var(--safe-left) + var(--screen-pad-x));
    border: 0;
    background: transparent;
    color: var(--c-ink);
  }

  .confirm::backdrop {
    background: rgb(18 11 7 / 0.72);
    animation: fade-in var(--dur-base) var(--ease-out);
  }

  /* Cardboard sheet with the ornamental inner frame. */
  .sheet {
    --link-ink: var(--c-oxblood);
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    width: 100%;
    max-width: 22rem;
    max-height: 100%;
    overflow-y: auto;
    padding: var(--sp-6) 22px 22px;
    border-radius: var(--r-md);
    background: var(--c-paper);
    box-shadow: var(--shadow-card);
    animation: rise var(--dur-base) var(--ease-out);
  }

  .sheet::before {
    content: "";
    position: absolute;
    inset: 8px;
    border: 1px solid var(--c-gold-dark);
    border-radius: var(--r-sm);
    pointer-events: none;
  }

  .sheet :global(:focus-visible) {
    outline-color: var(--focus-ring-on-paper);
  }

  .title {
    font-size: var(--fs-h3);
    font-weight: var(--fw-display-strong);
    overflow-wrap: anywhere;
  }

  .danger .title {
    color: var(--c-oxblood);
  }

  .message {
    color: var(--c-ink-soft);
    overflow-wrap: anywhere;
  }

  .actions {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--sp-3);
    margin-top: var(--sp-2);
  }

  .actions > :global(.btn) {
    flex: 1 1 8rem;
    font-size: var(--fs-body-lg);
  }

  /* Same face height as the seal next to it. */
  .actions > :global(.btn .face) {
    min-height: var(--touch-comfort);
  }

  /* Reduced motion: the sheet only fades in, it does not rise (audit B3, D14). */
  @media (prefers-reduced-motion: reduce) {
    .sheet {
      animation-name: fade-in;
    }
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }
</style>
