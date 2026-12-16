<script lang="ts">
  // Main (setup) screen: players, Impostor count, categories, GRAJ, extra options.
  // Spec: docs/plan/02-projekt-gry.md "Ekran 1: główny", mockup docs/design/canvas/ScreenMain.dc.html.
  import { tick } from 'svelte';
  import logoUrl from '../assets/logo.svg';
  import Button from '../components/Button.svelte';
  import CategoryTile from '../components/CategoryTile.svelte';
  import ConfirmDialog from '../components/ConfirmDialog.svelte';
  import Icon from '../components/Icon.svelte';
  import Panel from '../components/Panel.svelte';
  import PlayerRow from '../components/PlayerRow.svelte';
  import Stepper from '../components/Stepper.svelte';
  import TextField from '../components/TextField.svelte';
  import Toggle from '../components/Toggle.svelte';
  import { focusOnMount } from '../components/focus';
  import { plural } from '../components/plural';
  import { MAX_NAME_LENGTH } from '../lib/core/players';
  import type { NameError, PlayerId, StartBlocker } from '../lib/core/types';
  import { pushBackHandler } from '../lib/state/back';
  import { game } from '../lib/state/game.svelte';

  const NAME_ERRORS: Record<NameError, string> = {
    empty: 'Wpisz imię gracza.',
    tooLong: `Imię może mieć najwyżej ${MAX_NAME_LENGTH} znaków.`,
    duplicate: 'Gracz o tym imieniu już jest na liście.',
  };

  const players = (n: number): string => `${n} ${plural(n, 'gracz', 'graczy', 'graczy')}`;
  const impostors = (n: number): string => `${n} ${plural(n, 'Impostor', 'Impostorów', 'Impostorów')}`;
  const categories = (n: number): string => `${n} ${plural(n, 'kategoria', 'kategorie', 'kategorii')}`;
  const words = (n: number): string => `${n} ${plural(n, 'hasło', 'hasła', 'haseł')}`;

  function blockerText(blocker: StartBlocker): string {
    switch (blocker.kind) {
      case 'notEnoughPlayers':
        return `Dodaj jeszcze ${blocker.missing} ${plural(blocker.missing, 'gracza', 'graczy', 'graczy')}`;
      case 'noCategories':
        return 'Włącz co najmniej 1 kategorię';
    }
  }

  // --- players ---

  let name = $state('');
  let nameError = $state<string | undefined>(undefined);
  let nameBox: HTMLDivElement | undefined = $state();

  function addPlayer(event: SubmitEvent): void {
    event.preventDefault();
    const result = game.addPlayer(name);
    if (result.ok) {
      name = '';
      nameError = undefined;
    } else {
      nameError = NAME_ERRORS[result.error];
    }
    // "Dodaj" takes the focus away from the field: give it back so the next name can be typed at once.
    nameBox?.querySelector('input')?.focus();
  }

  let playerList: HTMLUListElement | undefined = $state();

  /** The removed row takes its "Usuń" button with it: focus the row that slid into its place, else the
   *  one above, else the name field, so keyboard and TalkBack users are not dropped to <body>. */
  async function removePlayer(id: PlayerId, index: number): Promise<void> {
    game.removePlayer(id);
    await tick();
    const buttons = playerList?.querySelectorAll<HTMLButtonElement>('button[data-remove]');
    const next = buttons?.[index] ?? buttons?.[index - 1] ?? nameBox?.querySelector('input');
    next?.focus();
  }

  const anyPoints = $derived(game.players.some((p) => (game.scores[p.id] ?? 0) > 0));

  let resetOpen = $state(false);

  $effect(() => {
    if (resetOpen) {
      return pushBackHandler(() => {
        resetOpen = false;
        return true;
      });
    }
  });

  async function confirmReset(): Promise<void> {
    resetOpen = false;
    game.resetScores();
    // The dialog gives focus back to "Zeruj punkty", which disappears once nobody has points.
    await tick();
    if (document.activeElement === null || document.activeElement === document.body) {
      nameBox?.querySelector('input')?.focus();
    }
  }

  // --- settings ---

  const impostorHint = $derived(
    game.maxImpostors > 1
      ? `Od 1 do ${game.maxImpostors} przy ${game.players.length} graczach`
      : 'Drugi Impostor od 5 graczy',
  );

  const enabled = $derived(game.categories.filter((c) => game.isCategoryEnabled(c.id)));
  const enabledWords = $derived(enabled.reduce((sum, c) => sum + c.words.length, 0));

  const readyText = $derived(
    `Gotowe: ${players(game.players.length)}, ${categories(enabled.length)}, ${impostors(game.settings.impostorCount)}`,
  );
</script>

<main class="main">
  <!-- The logo is the screen's h1. It takes focus on mount: on the first start nothing else has it
       yet (the name field is not auto-focused), and on the way back from a round TalkBack reads the
       screen name instead of losing focus to <body>. -->
  <h1 class="logo" tabindex="-1" {@attach focusOnMount}>
    <img src={logoUrl} alt="Impostor 2.0" width="576" height="660" />
  </h1>

  <Panel title="Gracze" meta={game.players.length > 0 ? players(game.players.length) : ''}>
    <form class="add" onsubmit={addPlayer} oninput={() => (nameError = undefined)}>
      <div class="name" bind:this={nameBox}>
        <TextField
          label="Imię gracza"
          hideLabel
          placeholder="Imię gracza"
          maxlength={MAX_NAME_LENGTH}
          autocomplete="off"
          autocapitalize="words"
          spellcheck={false}
          error={nameError}
          bind:value={name}
        />
      </div>
      <Button type="submit" variant="outline">
        {#snippet icon()}<Icon name="plus" size={20} />{/snippet}
        Dodaj
      </Button>
    </form>

    {#if game.players.length > 0}
      <ul role="list" class="players" bind:this={playerList}>
        {#each game.players as player, i (player.id)}
          {#if anyPoints}
            <PlayerRow
              name={player.name}
              points={game.scores[player.id] ?? 0}
              onremove={() => removePlayer(player.id, i)}
            />
          {:else}
            <PlayerRow name={player.name} onremove={() => removePlayer(player.id, i)} />
          {/if}
        {/each}
      </ul>
    {:else}
      <p class="empty">Dodaj co najmniej 3 graczy. Kolejność zostanie zapamiętana.</p>
    {/if}

    {#if anyPoints}
      <div class="reset">
        <Button variant="text" onclick={() => (resetOpen = true)}>Zeruj punkty</Button>
      </div>
    {/if}

    <hr class="divider" />

    <Stepper
      label="Impostorzy"
      description={impostorHint}
      value={game.settings.impostorCount}
      max={game.maxImpostors}
      onchange={(k) => game.setImpostorCount(k)}
    />
  </Panel>

  <Panel title="Kategorie" meta="{enabled.length} z {game.categories.length} · {words(enabledWords)}">
    {#snippet action()}
      <div class="shortcuts">
        <Button variant="text" onclick={() => game.setAllCategories(true)}>Wszystkie</Button>
        <span aria-hidden="true">/</span>
        <Button variant="text" onclick={() => game.setAllCategories(false)}>
          Żadna
        </Button>
      </div>
    {/snippet}
    <div class="tiles">
      {#each game.categories as category (category.id)}
        <CategoryTile
          name={category.name}
          wordCount={category.words.length}
          selected={game.isCategoryEnabled(category.id)}
          onclick={() => game.toggleCategory(category.id)}
        />
      {/each}
    </div>
  </Panel>

  <div class="play">
    <Button size="lg" fullWidth disabled={!game.canStart} aria-describedby="play-hint" onclick={() => game.play()}>
      Graj
    </Button>
    <p class={['hint', { blocked: !game.canStart }]} id="play-hint" aria-live="polite">
      {#if game.canStart}
        {readyText}
      {:else}
        {game.startBlockers.map(blockerText).join(' · ')}
      {/if}
    </p>
  </div>

  <section class="options" aria-labelledby="options-title">
    <h2 class="options-title" id="options-title">Opcje dodatkowe</h2>
    <Panel>
      <div class="option-list">
        <Toggle
          label="Jester"
          description="Wygrywa, gdy trafi do topki głosowania"
          checked={game.settings.jester}
          onchange={(on) => game.setJester(on)}
        />
        <Toggle
          label="Tryb Chaosu"
          description="20% szansy na rundę, że wszyscy są Impostorami"
          tone="ember"
          checked={game.settings.chaos}
          onchange={(on) => game.setChaos(on)}
        />
        <p class="more">Tu pojawią się kolejne opcje.</p>
      </div>
    </Panel>
  </section>

  {#if game.storageStatus !== 'ok'}
    <p class="storage" role="note">Zapis niedostępny: gracze i punkty znikną po zamknięciu gry.</p>
  {/if}
</main>

<ConfirmDialog
  open={resetOpen}
  title="Wyzerować punkty?"
  message="Punkty wszystkich graczy wrócą do zera. Gracze i ustawienia zostaną."
  confirmLabel="Zeruj"
  danger
  onconfirm={confirmReset}
  oncancel={() => (resetOpen = false)}
/>

<style>
  .main {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
    max-width: 480px;
    margin-inline: auto;
    padding: var(--sp-6) var(--screen-pad-x) var(--sp-8);
  }

  /* About 45% of the first view, never sticky; the width follows the artwork's 576:660 ratio. */
  .logo {
    align-self: center;
    width: min(100%, calc(45svh * 576 / 660));
  }

  .logo img {
    display: block;
    width: 100%;
    height: auto;
  }

  /* With large system text "Dodaj" drops below the field (and spans the row) before the field gets
     narrower than 6rem; the huge flex-grow keeps the field taking all the free space otherwise. */
  .add {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 10px;
  }

  .name {
    flex: 999 1 6rem;
    min-width: 0;
  }

  .add > :global(.btn) {
    flex: 1 0 auto;
  }

  /* One column on phones: PlayerRow needs ~170px before names start breaking mid-word. */
  .players {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: var(--sp-2);
  }

  .empty {
    font-size: var(--fs-label);
    font-style: italic;
    color: var(--c-ink-soft);
  }

  .reset {
    display: flex;
    justify-content: flex-end;
    margin-block: calc(-1 * var(--sp-2));
  }

  .divider {
    height: 1px;
    border: 0;
    background: var(--c-divider);
  }

  .shortcuts {
    display: flex;
    align-items: center;
    font-weight: var(--fw-bold);
    color: var(--c-ink-soft);
  }

  /* Two columns at normal text size, one column once a tile can no longer fit "Zwierzęta" (from about
     110% system text); the min() keeps a single column from overflowing a very narrow panel. */
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 8rem), 1fr));
    gap: var(--sp-2);
  }

  .play {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: var(--sp-1);
  }

  .hint {
    text-align: center;
    font-size: var(--fs-label);
    line-height: var(--lh-ui);
    color: var(--c-on-table-soft);
  }

  .hint.blocked {
    font-weight: var(--fw-medium);
    color: var(--c-gold-light);
  }

  .options {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    margin-top: var(--sp-2);
  }

  .options-title {
    font-family: var(--font-text);
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--c-gold-light);
  }

  /* The options sheet has no header: rows are separated by hairlines as in the mockup. */
  .option-list {
    display: flex;
    flex-direction: column;
    margin-block: calc(-1 * var(--sp-2)) calc(-1 * var(--sp-3));
  }

  .option-list > :global(*:not(:last-child)) {
    border-bottom: 1px solid var(--c-divider);
  }

  .more {
    display: flex;
    align-items: center;
    min-height: 40px;
    font-size: var(--fs-label);
    font-style: italic;
    color: var(--c-ink-soft);
  }

  .storage {
    text-align: center;
    font-size: var(--fs-caption);
    line-height: var(--lh-ui);
    color: var(--c-on-table-soft);
  }
</style>
