<script lang="ts">
  import type { Attachment } from 'svelte/attachments';
  import PlayingCard from './PlayingCard.svelte';
  import type { CardFace } from './card';

  interface Props {
    /**
     * Shows the overlay with the large, revealed card. Setting it to false (Android back, app going
     * to the background) removes the overlay at once, without any animation.
     */
    open: boolean;
    /** Owner of the card. */
    name: string;
    /** Face of the revealed card. While null nothing is shown. */
    face: CardFace | null;
    /**
     * The player tapped the card (or pressed Escape): lock the card and set `open` to false.
     * The overlay then plays a short, face-free exit (the sealed back, then a fade).
     */
    onclose: () => void;
  }

  let { open, name, face, onclose }: Props = $props();

  // Name of the card on its way out. The exit animation renders only the back, never the face.
  let leaving = $state<string | null>(null);
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  // Set by a tap until the parent sets `open` to false, so a forgotten `open` never re-reveals the card.
  let latched = $state(false);
  let wasOpen = false;

  const showing = $derived(open && face !== null && leaving === null && !latched);

  $effect.pre(() => {
    if (!open) latched = false;
    // A new reveal while the previous card is still leaving: drop the exit right away.
    if (open && !wasOpen) finishLeaving();
    wasOpen = open;
  });

  $effect(() => () => clearTimeout(leaveTimer));

  function close(): void {
    if (!showing) return;
    leaving = name;
    latched = true;
    // Fallback in case animationend never arrives (e.g. hidden tab).
    leaveTimer = setTimeout(finishLeaving, 1000);
    onclose();
  }

  function finishLeaving(): void {
    clearTimeout(leaveTimer);
    leaving = null;
  }

  function onanimationend(event: AnimationEvent): void {
    if (event.target === event.currentTarget && leaving !== null) finishLeaving();
  }

  /** Modal in the top layer: the rest of the page is inert, focus goes to the card. */
  const modal: Attachment<HTMLDialogElement> = (dialog) => {
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('.card')?.focus({ preventScroll: true });
    const oncancel = (event: Event): void => {
      // Escape works like the second tap: close and lock.
      event.preventDefault();
      close();
    };
    dialog.addEventListener('cancel', oncancel);
    return () => dialog.removeEventListener('cancel', oncancel);
  };
</script>

{#if showing || leaving !== null}
  <dialog
    class={['reveal', { leaving: leaving !== null }]}
    aria-modal="true"
    aria-label="Karta: {leaving ?? name}"
    {onanimationend}
    {@attach modal}
  >
    <p class="name">{leaving ?? name}</p>
    <div class="pop">
      <PlayingCard
        name={leaving ?? name}
        face={showing ? face : null}
        status={showing ? 'revealed' : 'locked'}
        size="large"
        onclick={close}
      />
    </div>
    <p class="hint" aria-hidden="true">Kliknij ponownie, aby zakryć i zablokować kartę</p>
  </dialog>
{/if}

<style>
  .reveal {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: calc(var(--safe-top) + var(--sp-4)) calc(var(--safe-right) + var(--screen-pad-x))
      calc(var(--safe-bottom) + var(--sp-4)) calc(var(--safe-left) + var(--screen-pad-x));
    border: 0;
    background: rgb(18 11 7 / 0.82);
    color: var(--c-on-table);
    animation: fade-in var(--dur-base) var(--ease-out);
  }

  /* The dimming is painted by the dialog itself; the native backdrop stays transparent. */
  .reveal::backdrop {
    background: transparent;
  }

  .reveal :global(:focus-visible) {
    outline-color: var(--focus-ring-on-table);
  }

  .name {
    font-family: var(--font-display);
    font-size: var(--fs-h3);
    font-weight: var(--fw-display-strong);
    line-height: var(--lh-heading);
    text-align: center;
    overflow-wrap: anywhere;
  }

  .pop {
    animation: pop var(--dur-slow) var(--ease-out);
  }

  .hint {
    max-width: 340px;
    color: var(--c-gold-light);
    font-size: var(--fs-body);
    font-weight: var(--fw-medium);
    line-height: 1.35;
    text-align: center;
    text-wrap: balance;
  }

  /* Exit: the card lands on its sealed back (PlayingCard), then the overlay fades away. */
  .leaving {
    pointer-events: none;
    animation: fade-out var(--dur-base) var(--ease-in) var(--dur-flip-hide) both;
  }

  .leaving .hint {
    opacity: 0;
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }

  @keyframes fade-out {
    to {
      opacity: 0;
    }
  }

  /* Simple stand-in for "flying in" from the grid slot. */
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(16px) scale(0.6);
    }
  }
</style>
