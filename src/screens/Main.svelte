<script lang="ts">
  // STUB (task P4): proves the state API end to end. Replaced entirely by the real screen (task P5).
  import { game } from '../lib/state/game.svelte';
  import type { NameError } from '../lib/core/types';

  const NAME_ERRORS: Record<NameError, string> = {
    empty: 'Wpisz imię.',
    tooLong: 'Imię jest za długie.',
    duplicate: 'Takie imię już jest.',
  };

  let name = $state('');
  let error = $state('');

  function add(event: SubmitEvent): void {
    event.preventDefault();
    const result = game.addPlayer(name);
    if (result.ok) {
      name = '';
      error = '';
    } else {
      error = NAME_ERRORS[result.error];
    }
  }
</script>

<section class="stub">
  <h1>Impostor</h1>

  <form onsubmit={add}>
    <input bind:value={name} placeholder="Imię gracza" aria-label="Imię gracza" />
    <button type="submit">Dodaj</button>
  </form>
  {#if error}<p role="alert">{error}</p>{/if}

  <ul>
    {#each game.players as player (player.id)}
      <li>
        {player.name} ({game.scores[player.id] ?? 0} pkt)
        <button type="button" onclick={() => game.removePlayer(player.id)} aria-label="Usuń {player.name}">×</button>
      </li>
    {/each}
  </ul>

  <label>
    Impostorzy: {game.settings.impostorCount}
    <input
      type="range"
      min="1"
      max={game.maxImpostors}
      value={game.settings.impostorCount}
      oninput={(e) => game.setImpostorCount(Number(e.currentTarget.value))}
    />
  </label>

  <label><input type="checkbox" checked={game.settings.jester} onchange={(e) => game.setJester(e.currentTarget.checked)} /> Jester</label>
  <label><input type="checkbox" checked={game.settings.chaos} onchange={(e) => game.setChaos(e.currentTarget.checked)} /> Tryb Chaosu</label>

  <p>
    Kategorie:
    <button type="button" onclick={() => game.setAllCategories(true)}>Wszystkie</button>
    <button type="button" onclick={() => game.setAllCategories(false)}>Żadna</button>
  </p>
  <ul>
    {#each game.categories as category (category.id)}
      <li>
        <label>
          <input type="checkbox" checked={game.isCategoryEnabled(category.id)} onchange={() => game.toggleCategory(category.id)} />
          {category.name} ({category.words.length})
        </label>
      </li>
    {/each}
  </ul>

  <button type="button" disabled={!game.canStart} onclick={() => game.play()}>GRAJ</button>
  {#each game.startBlockers as blocker (blocker.kind)}
    <p>
      {blocker.kind === 'notEnoughPlayers' ? `Dodaj jeszcze ${blocker.missing} graczy.` : 'Włącz co najmniej jedną kategorię.'}
    </p>
  {/each}

  <button type="button" onclick={() => game.resetScores()}>Zeruj punkty</button>
</section>

<style>
  .stub {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px;
  }
  button,
  input {
    min-height: 48px;
  }
</style>
