<script lang="ts">
  // STUB (task P4): proves the state API end to end. Replaced entirely by the real screen (task P6).
  import { game } from '../lib/state/game.svelte';
  import type { PlayerId } from '../lib/core/types';

  function tap(id: PlayerId): void {
    if (game.openCard === id) {
      game.closeCard();
    } else {
      game.openCardFor(id);
    }
  }
</script>

<section class="stub">
  <h1>Losowanie</h1>
  <p>Zostały {game.cardsRemaining} karty</p>

  {#each game.players as player (player.id)}
    <button
      type="button"
      data-player={player.name}
      disabled={game.openCard !== player.id && !game.canOpen(player.id)}
      onclick={() => tap(player.id)}
    >
      {player.name}{game.isSeen(player.id) && game.openCard !== player.id ? ' (zobaczono)' : ''}
    </button>
  {/each}

  {#if game.openCardView}
    <div class="card" data-testid="open-card">
      <p>Kategoria: {game.categoryName(game.openCardView.categoryId)}</p>
      {#if game.openCardView.kind === 'word'}
        <p>Hasło: <strong>{game.openCardView.word}</strong></p>
        {#if game.openCardView.role === 'jester'}<p>Jesteś Jesterem</p>{/if}
      {:else}
        <p><strong>Jesteś Impostorem</strong></p>
      {/if}
    </div>
  {/if}

  <button type="button" disabled={game.cardsRemaining > 0 || game.openCard !== null} onclick={() => game.beginVoting()}>
    Etap głosowania
  </button>
  <button type="button" onclick={() => game.requestAbort()}>Koniec gry</button>

  {#if game.abortRequested}
    <div role="dialog" aria-label="Koniec gry">
      <p>Przerwać rundę? Punkty nie zostaną przyznane.</p>
      <button type="button" onclick={() => game.abortRound()}>Tak, zakończ</button>
      <button type="button" onclick={() => game.cancelAbort()}>Wróć</button>
    </div>
  {/if}
</section>

<style>
  .stub {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px;
  }
  button {
    min-height: 48px;
  }
  .card {
    border: 2px solid currentColor;
    padding: 12px;
  }
</style>
