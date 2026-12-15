<script lang="ts">
  // Draw screen (02-projekt-gry.md "Ekran 2"): every player's card face down in a two-column grid.
  // Tap a card → it opens enlarged in CardReveal; tap again (or Android back) → it closes and is locked.
  // Privacy: grid cards never get a face; only CardReveal receives the face, and only while it is open.
  import Button from '../components/Button.svelte';
  import CardReveal from '../components/CardReveal.svelte';
  import ConfirmDialog from '../components/ConfirmDialog.svelte';
  import PlayingCard from '../components/PlayingCard.svelte';
  import ScreenHeader from '../components/ScreenHeader.svelte';
  import type { CardFace } from '../components/card';
  import { focusFirst } from '../components/focus';
  import type { PlayerId } from '../lib/core/types';
  import { game } from '../lib/state/game.svelte';
  import { dealStepMs, metaLabel, remainingLabel, toCardFace } from './draw/labels';

  const uid = $props.id();

  const order: readonly PlayerId[] = $derived(game.drawRound?.order ?? []);
  const rows = $derived(Math.ceil(order.length / 2));
  const dealStep = $derived(dealStepMs(order.length));

  const openId = $derived(game.openCard);
  const openFace: CardFace | null = $derived.by(() => {
    const view = game.openCardView;
    return view ? toCardFace(view, game.categoryName(view.categoryId)) : null;
  });

  const remaining = $derived(game.cardsRemaining);
  const canVote = $derived(remaining === 0 && openId === null);

  // A double tap on "Graj" / "Następna runda" must not reveal a freshly dealt card: card taps are
  // ignored for a moment after the screen appears (the cards look normal meanwhile).
  const TAP_GUARD_MS = 400;
  let ready = $state(false);
  $effect(() => {
    const timer = setTimeout(() => (ready = true), TAP_GUARD_MS);
    return () => clearTimeout(timer);
  });

  let grid: HTMLUListElement | undefined = $state();
  let footer: HTMLElement | undefined = $state();
  // Seat index of the card that was opened last, so focus can move on to the next card after it.
  let lastOpened = -1;

  function reveal(id: PlayerId, index: number): void {
    if (!ready) return;
    if (game.openCardFor(id)) lastOpened = index;
  }

  /**
   * The covered card's grid button is gone and its replacement is disabled, so focus would drop to
   * <body>. Move it to the next card still to reveal (after the one just covered, wrapping), else to
   * "Etap głosowania" once it is enabled, else to "Koniec gry". Only card backs or buttons get focus.
   */
  function focusNext(): void {
    const seats = grid ? [...grid.children] : [];
    for (let step = 1; step <= seats.length; step += 1) {
      const seat = seats[(lastOpened + step + seats.length) % seats.length];
      const card = seat?.querySelector<HTMLButtonElement>('button.card:not(:disabled)');
      if (card) {
        card.focus({ preventScroll: true });
        return;
      }
    }
    focusFirst(footer, '[data-vote]:not(:disabled)');
    if (!footer?.contains(document.activeElement)) focusFirst(footer, 'button:not(:disabled)');
  }
</script>

<main class="draw">
  <div class="top">
    <ScreenHeader
      title="Losowanie"
      focusTitle
      meta={metaLabel(order.length, game.drawRound?.impostorCount ?? 0)}
      subtitle={remaining > 0 ? 'Kliknij swoją kartę' : 'Wszyscy znają już swoje karty'}
    />
  </div>

  <ul class="grid" role="list" style:--rows={rows} style:--deal-step="{dealStep}ms" bind:this={grid}>
    {#each order as id, i (id)}
      <li class={['seat', i % 2 === 0 ? 'left' : 'right']} style:--i={i}>
        {#if openId === id}
          <!-- The open card is "lifted" into the overlay; its slot stays empty. -->
          <div class="slot" aria-hidden="true"></div>
        {:else}
          <PlayingCard
            name={game.playerName(id)}
            face={null}
            status={game.isSeen(id) ? 'locked' : 'hidden'}
            onclick={() => reveal(id, i)}
          />
        {/if}
      </li>
    {/each}
  </ul>

  <footer class="bar" bind:this={footer}>
    <p class="remaining" id="{uid}-remaining" aria-live="polite">{remainingLabel(remaining)}</p>
    <div class="actions">
      <Button variant="secondary" onclick={() => game.requestAbort()}>Koniec gry</Button>
      <Button disabled={!canVote} data-vote aria-describedby="{uid}-remaining" onclick={() => game.beginVoting()}>
        Etap głosowania
      </Button>
    </div>
  </footer>
</main>

<CardReveal
  open={openId !== null}
  name={openId !== null ? game.playerName(openId) : ''}
  face={openFace}
  onclose={() => game.closeCard()}
  onclosed={focusNext}
/>

<ConfirmDialog
  open={game.abortRequested}
  title="Zakończyć rundę?"
  message="Runda zostanie przerwana i nikt nie dostanie punktów. Gracze i ustawienia zostaną zachowane."
  confirmLabel="Zakończ"
  cancelLabel="Wróć"
  danger
  onconfirm={() => game.abortRound()}
  oncancel={() => game.cancelAbort()}
/>

<style>
  .draw {
    /* Header + bottom bar + paddings; three rows fit a 360x800 screen, more rows scroll. */
    --chrome-h: calc(262px + var(--safe-top) + var(--safe-bottom));
    flex: 1;
    display: flex;
    flex-direction: column;
    /* Reach into #app's bottom safe-area padding, so the bar's paper ends at the screen edge. */
    margin-bottom: calc(-1 * var(--safe-bottom));
    /* Query container for the large-font layout of the bar (em here follows the system font size). */
    container-type: inline-size;
  }

  .top {
    padding: var(--sp-6) var(--screen-pad-x) 0;
  }

  .grid {
    /* In rem, so the cards grow with the system font size and names stay readable (audit D6). */
    --card-grid-h: clamp(10rem, calc((100dvh - var(--chrome-h)) / min(var(--rows), 3) - 14px), 11.75rem);
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-content: center;
    gap: 14px;
    /* Side padding capped in px: with a large font the two columns keep their width for the names. */
    padding: var(--sp-3) min(var(--screen-pad-x), 20px) var(--sp-5);
  }

  .seat {
    min-width: 0;
    animation: deal var(--dur-slow) var(--ease-out) backwards;
    animation-delay: calc(var(--i) * var(--deal-step));
  }

  .slot {
    height: var(--card-grid-h);
    border: 2px dashed var(--c-ink-soft);
    border-radius: 12px;
  }

  /* Bottom action bar: sticks to the bottom while the grid scrolls; its paper covers the
     gesture-bar inset while the buttons stay clear of it. */
  .bar {
    position: sticky;
    bottom: 0;
    z-index: var(--z-sticky);
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0 calc(-1 * var(--safe-right)) 0 calc(-1 * var(--safe-left));
    padding: var(--sp-3) calc(min(var(--screen-pad-x), 20px) + var(--safe-right))
      calc(var(--sp-5) + var(--safe-bottom)) calc(min(var(--screen-pad-x), 20px) + var(--safe-left));
    background: var(--c-table-raised);
    box-shadow: 0 -6px 14px rgb(10 5 2 / 0.35);
  }

  /* Large system font (about 140% and up): the stacked buttons would cover most of the cards, so
     the bar stops sticking and simply follows the grid (audit D1). */
  @container (max-width: 16em) {
    .bar {
      position: static;
    }
  }

  .remaining {
    color: var(--c-on-table-soft);
    font-size: var(--fs-label);
    text-align: center;
  }

  /* Both buttons share one row while their labels fit; with a large font each gets its own
     full-width row instead of squeezing "Etap głosowania" into a narrow column (audit D1). */
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2) var(--sp-3);
  }

  .actions > :global(.btn) {
    font-size: 1rem;
    letter-spacing: 0.04em;
  }

  .actions > :global(.btn .face) {
    min-height: var(--touch-comfort);
    padding-inline: var(--sp-3);
  }

  .actions > :global(.btn) {
    flex: 1 1 auto;
  }

  /* On a shared row the free space goes to the primary action. */
  .actions > :global(.btn:last-child) {
    flex-grow: 100;
  }

  /* Cards are dealt onto the table one after another (transform and opacity only). */
  @keyframes deal {
    from {
      opacity: 0;
      transform: translateY(-28px) rotate(var(--deal-tilt)) scale(0.92);
    }
  }

  .left {
    --deal-tilt: -5deg;
  }

  .right {
    --deal-tilt: 5deg;
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .seat {
      animation: fade var(--dur-base) linear;
    }
  }
</style>
