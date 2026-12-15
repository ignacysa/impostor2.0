<script lang="ts">
  // STUB (task P4): proves the state API end to end. Replaced entirely by the real screen (task P7).
  import { game } from '../lib/state/game.svelte';
  import type { Outcome, Role } from '../lib/core/types';

  const ROLE_NAMES: Record<Role, string> = {
    player: 'Gracz',
    impostor: 'Impostor',
    jester: 'Jester',
    chaos: 'Chaos',
  };

  function outcomeText(outcome: Outcome): string {
    switch (outcome.kind) {
      case 'chaos':
        return 'Chaos! Wszyscy byli Impostorami. Nikt nie wygrywa.';
      case 'noVotes':
        return 'Brak głosów: tylko ujawnienie.';
      case 'decided':
        return (
          (outcome.winner === 'players' ? 'Gracze wygrywają!' : 'Impostorzy wygrywają!') +
          (outcome.jesterWins ? ' Jester też wygrywa!' : '')
        );
    }
  }
</script>

<section class="stub">
  <h1>Wyniki</h1>
  {#if game.resultsRound}
    {@const round = game.resultsRound}
    <p data-testid="outcome">{outcomeText(round.result.outcome)}</p>
    <p>Kategoria: {game.categoryName(round.categoryId)}, hasło: <strong>{round.word}</strong></p>
    <table>
      <thead><tr><th>Gracz</th><th>Głosy</th><th>Rola</th><th>Topka</th><th>+</th><th>Razem</th></tr></thead>
      <tbody>
        {#each game.ranking as id (id)}
          <tr>
            <td>{game.playerName(id)}</td>
            <td>{round.result.tally[id] ?? 0}</td>
            <td>{ROLE_NAMES[round.roles[id] ?? 'player']}</td>
            <td>{round.result.topka.includes(id) ? '★' : ''}</td>
            <td>{round.result.deltas[id] ?? 0}</td>
            <td>{game.scores[id] ?? 0}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
  <button type="button" disabled={!game.canStart} onclick={() => game.nextRound()}>Następna runda</button>
  <button type="button" onclick={() => game.backToMenu()}>Menu</button>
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
</style>
