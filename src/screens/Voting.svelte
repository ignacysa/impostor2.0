<script lang="ts">
  // STUB (task P4): proves the state API end to end. Replaced entirely by the real screen (task P7).
  import { game } from '../lib/state/game.svelte';
  import type { PlayerId } from '../lib/core/types';

  let picked = $state<PlayerId[]>([]);

  // A new voter starts with an empty selection.
  $effect(() => {
    void game.currentVoter;
    picked = [];
  });

  function toggle(id: PlayerId): void {
    picked = picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id];
  }

  function submit(targets: readonly PlayerId[]): void {
    if (game.currentVoter !== null) {
      game.vote(game.currentVoter, targets);
    }
  }
</script>

<section class="stub">
  <h1>Głosowanie</h1>
  {#if game.currentVoter !== null}
    <p>Głosuje: <strong>{game.playerName(game.currentVoter)}</strong> (max {game.voteLimit})</p>
    {#each game.candidates as id (id)}
      <label>
        <input
          type="checkbox"
          checked={picked.includes(id)}
          disabled={!picked.includes(id) && picked.length >= game.voteLimit}
          onchange={() => toggle(id)}
        />
        {game.playerName(id)}
      </label>
    {/each}
    <button type="button" disabled={picked.length === 0} onclick={() => submit(picked)}>Zatwierdź głos</button>
    <button type="button" onclick={() => submit([])}>Pomiń</button>
  {/if}
  <button type="button" onclick={() => game.finishVotingEarly()}>Wyniki głosowania</button>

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
  button,
  label {
    min-height: 48px;
  }
</style>
