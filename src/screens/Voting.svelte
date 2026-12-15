<script lang="ts">
  // Voting screen: ballots in player order, one voter at a time, the running tally stays hidden
  // (owner decision 3). "Wyniki głosowania" skips the remaining ballots after a confirmation.
  import Button from '../components/Button.svelte';
  import ConfirmDialog from '../components/ConfirmDialog.svelte';
  import Ornament from '../components/Ornament.svelte';
  import Panel from '../components/Panel.svelte';
  import ScreenHeader from '../components/ScreenHeader.svelte';
  import VoteToken from '../components/VoteToken.svelte';
  import { plural } from '../components/plural';
  import type { Attachment } from 'svelte/attachments';
  import type { PlayerId } from '../lib/core/types';
  import { pushBackHandler } from '../lib/state/back';
  import { game } from '../lib/state/game.svelte';

  /** Progress diamonds are drawn only for groups that fit on one line; the text always shows. */
  const MAX_DIAMONDS = 8;

  /**
   * A new turn ignores ballot input this long. A double tap on "Pomiń" or "Zatwierdź" would
   * otherwise land its second tap on the next voter's freshly rendered button (audit B2, P1).
   * Time-based rather than tied to the entry animation, so it also holds under reduced motion.
   */
  const TURN_INPUT_DELAY_MS = 400;

  /** When the current turn block mounted; a plain variable, nothing renders from it. */
  let turnStartedAt = 0;

  const markTurnStart: Attachment = () => {
    turnStartedAt = performance.now();
  };

  function turnReady(): boolean {
    return performance.now() - turnStartedAt >= TURN_INPUT_DELAY_MS;
  }

  const voter = $derived(game.currentVoter);
  const limit = $derived(game.voteLimit);
  const order = $derived(game.votingRound?.order ?? []);
  const cast = $derived(game.votingRound?.ballots.length ?? 0);
  const nextVoter = $derived(order[cast + 1] ?? null);

  // The selection is tied to the voter it was made by, so the next voter starts empty in the same
  // render (an effect-based reset would show the previous choice for one frame).
  let selection = $state<{ voter: PlayerId | null; ids: PlayerId[] }>({ voter: null, ids: [] });
  const selected: readonly PlayerId[] = $derived(selection.voter === voter ? selection.ids : []);
  const atLimit = $derived(selected.length >= limit);

  let confirmFinish = $state(false);

  $effect(() => {
    if (confirmFinish) {
      return pushBackHandler(() => {
        confirmFinish = false;
        return true;
      });
    }
  });

  const pickPrompt = $derived(
    limit === 1 ? 'Wybierz jednego podejrzanego' : `Wybierz maksymalnie ${limit} ${plural(limit, 'podejrzanego', 'podejrzanych', 'podejrzanych')}`,
  );

  const pickStatus = $derived(
    selected.length === 0
      ? 'Dotknij żetonu, aby wskazać podejrzanego.'
      : atLimit
        ? `Wybrano ${selected.length} z ${limit}. Dotknij ponownie, aby odznaczyć.`
        : `Wybrano ${selected.length} z ${limit}.`,
  );

  const finishMessage = $derived(
    cast === 0
      ? 'Nikt jeszcze nie głosował: zobaczycie tylko role i hasło, bez zwycięzcy i bez punktów.'
      : `Policzymy tylko oddane głosy (${cast} z ${order.length}). Role zostaną ujawnione.`,
  );

  function toggle(id: PlayerId): void {
    if (voter === null || !turnReady()) return;
    if (selected.includes(id)) {
      selection = { voter, ids: selected.filter((other) => other !== id) };
    } else if (!atLimit) {
      selection = { voter, ids: [...selected, id] };
    }
  }

  /**
   * Always casts for the voter shown on screen (a stale tap is rejected for the next voter), and
   * only once the turn is ready (a double tap does not cast for the next voter).
   */
  function submit(shownVoter: PlayerId, targets: readonly PlayerId[]): void {
    if (!turnReady()) return;
    game.vote(shownVoter, targets);
  }

  function finishEarly(): void {
    confirmFinish = false;
    game.finishVotingEarly();
  }
</script>

<main class="screen">
  <div class="top">
    <span class="kicker">Głosowanie</span>
    <span class="progress">
      Głos {Math.min(cast + 1, order.length)} z {order.length}
      {#if order.length <= MAX_DIAMONDS}
        <span class="diamonds" aria-hidden="true">
          {#each order as id, i (id)}
            <span class={['diamond', { done: i < cast, current: i === cast }]}></span>
          {/each}
        </span>
      {/if}
    </span>
  </div>

  {#if voter !== null}
    {@const shownVoter = voter}
    {#key shownVoter}
      <div class="turn" {@attach markTurnStart}>
        <!-- Recreated for each voter: focus moves from the removed cast button to "Głosuje: <imię>". -->
        <ScreenHeader
          lead="Głosuje:"
          title={game.playerName(shownVoter)}
          size="lg"
          subtitle="Pozostali nie patrzą na ekran."
          focusTitle
        />

        <Panel title={pickPrompt}>
          <p class="status" aria-live="polite">{pickStatus}</p>
          <div class="tokens" role="group" aria-label="Podejrzani" data-testid="vote-tokens">
            {#each game.candidates as id (id)}
              <VoteToken
                name={game.playerName(id)}
                selected={selected.includes(id)}
                disabled={atLimit && !selected.includes(id)}
                onclick={() => toggle(id)}
              />
            {/each}
          </div>
        </Panel>

        <div class="ballot-actions">
          <Button fullWidth disabled={selected.length === 0} onclick={() => submit(shownVoter, [...selected])}>
            Zatwierdź głos
          </Button>
          <Button variant="text" fullWidth onclick={() => submit(shownVoter, [])}>Pomiń (pusty głos)</Button>
          <p class="handoff">
            {#if nextVoter !== null}
              Potem podaj telefon: <strong>{game.playerName(nextVoter)}</strong>
            {:else}
              To ostatni głos. Potem zobaczycie wyniki.
            {/if}
          </p>
        </div>
      </div>
    {/key}
  {/if}

  <div class="spacer"></div>

  <footer class="finish">
    <Ornament surface="table" />
    <p id="finish-hint" class="finish-hint">Głosowaliście na głos? Pomiń pozostałe głosy.</p>
    <Button variant="secondary" fullWidth aria-describedby="finish-hint" onclick={() => (confirmFinish = true)}>
      Wyniki głosowania
    </Button>
  </footer>
</main>

<ConfirmDialog
  open={confirmFinish}
  title="Pominąć pozostałe głosy i pokazać wyniki?"
  message={finishMessage}
  confirmLabel="Pokaż wyniki"
  cancelLabel="Wróć"
  onconfirm={finishEarly}
  oncancel={() => (confirmFinish = false)}
/>

<ConfirmDialog
  open={game.abortRequested}
  title="Zakończyć rundę?"
  message="Runda zostanie przerwana i nikt nie dostanie punktów. Gracze, ustawienia i dotychczasowe punkty zostaną zachowane."
  confirmLabel="Zakończ"
  cancelLabel="Wróć"
  danger
  onconfirm={() => game.abortRound()}
  oncancel={() => game.cancelAbort()}
/>

<style>
  .screen {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: var(--sp-6) var(--screen-pad-x);
  }

  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-3);
    margin-bottom: var(--sp-2);
  }

  .kicker {
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--c-gold-light);
  }

  .progress {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    font-size: var(--fs-label);
    color: var(--c-on-table-soft);
    font-variant-numeric: lining-nums tabular-nums;
    white-space: nowrap;
  }

  .diamonds {
    display: flex;
    gap: 5px;
  }

  .diamond {
    width: 10px;
    height: 10px;
    border: 1.5px solid var(--c-ink-faint);
    transform: rotate(45deg);
  }

  .diamond.done {
    border-color: var(--c-gold);
    background: var(--c-gold);
  }

  .diamond.current {
    border: 2px solid var(--c-gold-light);
    background: var(--c-oxblood);
  }

  /* Keyed by voter: each new voter fades in; the previous ballot is never animated out. */
  .turn {
    display: flex;
    flex-direction: column;
    gap: var(--sp-6);
    animation: turn-in var(--dur-slow) var(--ease-out);
  }

  .status {
    margin-top: calc(-1 * var(--sp-2));
    font-size: var(--fs-label);
    color: var(--c-ink-soft);
  }

  /* Three columns at default text size, two at ~130%, one at ~200%: names keep whole words. */
  .tokens {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 5.5em), 1fr));
    row-gap: var(--sp-3);
  }

  .ballot-actions {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
  }

  .handoff {
    text-align: center;
    font-size: var(--fs-label);
    color: var(--c-on-table-soft);
  }

  .handoff strong {
    color: var(--c-on-table);
  }

  .spacer {
    flex: 1;
    min-height: var(--sp-6);
  }

  .finish {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
  }

  .finish-hint {
    text-align: center;
    font-size: var(--fs-label);
    color: var(--c-on-table-soft);
  }

  @keyframes turn-in {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }

  @keyframes turn-fade {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .turn {
      animation-name: turn-fade;
    }
  }
</style>
