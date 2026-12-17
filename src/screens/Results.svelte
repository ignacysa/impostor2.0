<script lang="ts">
  // Results screen: the word and category revealed, the outcome banner, the ranked table (votes, role,
  // topka, points) and the way on: next round or menu. Rules: docs/plan/02-logika.md 3.9–3.10.
  import Button from '../components/Button.svelte';
  import CategoryIcon from '../components/CategoryIcon.svelte';
  import Icon from '../components/Icon.svelte';
  import Panel from '../components/Panel.svelte';
  import RoleStamp from '../components/RoleStamp.svelte';
  import { focusOnMount } from '../components/focus';
  import { plural } from '../components/plural';
  import type { Outcome, PlayerId, ResultsRound, StartBlocker } from '../lib/core/types';
  import { tiedAtBoundary } from '../lib/core/voting';
  import { game } from '../lib/state/game.svelte';

  /** Rows after this index enter together, so a big group does not wait for its stagger. */
  const MAX_STAGGER = 8;

  const JESTER_LINE = 'Jester też wygrywa! +1 pkt.';

  /**
   * The outcome goes into an empty live region shortly after the screen mounts: a region inserted
   * together with its text is usually not announced. By then TalkBack has read the focused h1.
   */
  const ANNOUNCE_DELAY_MS = 200;

  interface Banner {
    tone: 'players' | 'impostors' | 'chaos' | 'neutral';
    title: string;
    lines: string[];
    jester: boolean;
    crown: boolean;
  }

  function names(ids: readonly PlayerId[]): string {
    return ids.map((id) => game.playerName(id)).join(', ');
  }

  /** Explains empty topka places after a tie at the boundary (the whole tied group stays out). */
  function tieLines(round: ResultsRound): string[] {
    const tied = tiedAtBoundary(round.result.tally, round.order, round.impostorCount);
    return tied.length > 0 ? [`Remis na granicy topki: ${names(tied)}. Nikt z nich nie wchodzi do topki.`] : [];
  }

  function bannerFor(round: ResultsRound, outcome: Outcome): Banner {
    switch (outcome.kind) {
      case 'chaos':
        return {
          tone: 'chaos',
          title: 'Tryb Chaosu!',
          lines: ['Wszyscy byli Impostorami — nikt nie znał hasła i nikt nie wygrywa.'],
          jester: false,
          crown: false,
        };
      case 'noVotes':
        return {
          tone: 'neutral',
          title: 'Brak głosów',
          lines: ['Nikt nie wskazał podejrzanego. Bez zwycięzcy i bez punktów.'],
          jester: false,
          crown: false,
        };
      case 'decided': {
        const impostors = round.order.filter((id) => round.roles[id] === 'impostor').length;
        if (outcome.winner === 'players') {
          return {
            tone: 'players',
            title: 'Gracze wygrywają!',
            lines: [
              impostors === 1 ? 'Impostor złapany w topce. Gracze +1 pkt.' : 'Wszyscy Impostorzy w topce. Gracze +1 pkt.',
            ],
            jester: outcome.jesterWins,
            crown: true,
          };
        }
        const escaped = outcome.escapedImpostors;
        return {
          tone: 'impostors',
          title: impostors === 1 ? 'Impostor wygrywa!' : 'Impostorzy wygrywają!',
          lines: [
            ...tieLines(round),
            `${escaped.length === 1 ? 'Uciekł z topki' : 'Uciekli z topki'}: ${names(escaped)}.`,
            impostors === 1 ? 'Impostor +1 pkt.' : 'Każdy Impostor +1 pkt.',
          ],
          jester: outcome.jesterWins,
          crown: true,
        };
      }
    }
  }

  function blockerText(blocker: StartBlocker): string {
    switch (blocker.kind) {
      case 'notEnoughPlayers':
        return `Brakuje ${blocker.missing} ${plural(blocker.missing, 'gracza', 'graczy', 'graczy')}. Dodaj ich w menu.`;
      case 'noCategories':
        return 'Włącz co najmniej jedną kategorię w menu.';
    }
  }

  const round = $derived(game.resultsRound);
  const banner = $derived(round ? bannerFor(round, round.result.outcome) : null);
  const noVotes = $derived(round?.result.outcome.kind === 'noVotes');
  const escaped: readonly PlayerId[] = $derived(
    round?.result.outcome.kind === 'decided' ? round.result.outcome.escapedImpostors : [],
  );
  /** Letters in the longest word of the secret (at least 6): sizes it to fit without a mid-word break. */
  const wordLength = $derived(
    round ? Math.max(6, ...round.word.split(/[\s-]+/).map((part) => [...part].length)) : 6,
  );
  const endedEarly = $derived(round !== null && round.ballots.length < round.order.length);

  const outcomeText = $derived(
    banner ? [banner.title, ...banner.lines, ...(banner.jester ? [JESTER_LINE] : [])].join(' ') : '',
  );

  let announce = $state(false);

  $effect(() => {
    const timer = setTimeout(() => (announce = true), ANNOUNCE_DELAY_MS);
    return () => clearTimeout(timer);
  });
</script>

<main class="screen">
  <h1 class="kicker" tabindex="-1" {@attach focusOnMount}>Wyniki rundy</h1>
  <!-- Screen readers get the outcome from here; the visual banner below is hidden from them. -->
  <p class="sr-only" role="status">{announce ? outcomeText : ''}</p>

  {#if round && banner}
    <div class="secret">
      <Panel framed>
        <div class="secret-body">
          <p class="secret-label">Hasło</p>
          <p class="word" style:--word-length={wordLength}>{round.word}</p>
          <p class="category"><CategoryIcon id={round.categoryId} size={20} /><span>Kategoria: {game.categoryName(round.categoryId)}</span></p>
        </div>
      </Panel>
    </div>

    <div class={['banner', banner.tone]} aria-hidden="true" data-testid="outcome">
      {#if banner.crown}<span class="banner-icon"><Icon name="crown" size={32} /></span>{/if}
      <div class="banner-text">
        <p class="banner-title">{banner.title}</p>
        {#each banner.lines as line (line)}<p class="banner-line">{line}</p>{/each}
        {#if banner.jester}
          <p class="banner-jester" data-testid="jester-wins">{JESTER_LINE}</p>
        {/if}
      </div>
    </div>

    {#if endedEarly && round.result.outcome.kind === 'decided'}
      <p class="early">Głosowanie zakończone wcześniej: liczą się oddane głosy ({round.ballots.length} z {round.order.length}).</p>
    {/if}

    <div class="sheet">
      <section class={['table', { 'no-votes': noVotes }]} role="table" aria-label="Wyniki rundy">
        <div class="row head" role="row">
          <span class="name-col" role="columnheader">Gracz</span>
          {#if !noVotes}<span class="num" role="columnheader">Głosy</span>{/if}
          <span class="role-col" role="columnheader">Rola</span>
          <span class="pts" role="columnheader">Pkt</span>
        </div>
        {#each game.ranking as id, i (id)}
          {@const inTopka = round.result.topka.includes(id)}
          {@const delta = round.result.deltas[id] ?? 0}
          {@const role = round.roles[id]}
          <div
            class={['row', { topka: inTopka, escaped: escaped.includes(id) }]}
            role="row"
            data-testid="result-row"
            style:--i={Math.min(i, MAX_STAGGER)}
          >
            <span class="name-col name" role="cell">
              <span class="mark">
                {#if inTopka}<Icon name="crown" size={20} label="w topce" />{/if}
              </span>
              <span class="who">
                {game.playerName(id)}
                {#if escaped.includes(id)}<span class="note">uciekł z topki</span>{/if}
              </span>
            </span>
            {#if !noVotes}
              <span class="num votes" role="cell">
                {round.result.tally[id] ?? 0}<span class="unit">{` ${plural(round.result.tally[id] ?? 0, 'głos', 'głosy', 'głosów')}`}</span>
              </span>
            {/if}
            <span class="role" role="cell">{#if role}<RoleStamp {role} size="sm" />{/if}</span>
            <span class="pts" role="cell">
              <b class="total"><span class="sr-only">Razem </span>{game.scores[id] ?? 0}<span class="unit-pts" aria-hidden="true">{' pkt'}</span></b>
              {#if delta > 0}<span class="delta"><span class="sr-only">w tej rundzie </span>+{delta}</span>{/if}
            </span>
          </div>
        {/each}
      </section>
      <p class="legend">
        {#if !noVotes && round}<Icon name="crown" size={18} /> topka: {round.impostorCount}
          {plural(round.impostorCount, 'miejsce', 'miejsca', 'miejsc')}, remis na granicy odpada ·{/if} Pkt: suma w sesji
      </p>
    </div>
  {/if}

  <div class="spacer"></div>

  <footer class="actions">
    {#if game.startBlockers.length > 0}
      <p id="next-hint" class="hint">{game.startBlockers.map(blockerText).join(' ')}</p>
    {/if}
    <div class="buttons">
      <span class="menu"><Button variant="secondary" fullWidth onclick={() => game.backToMenu()}>Menu</Button></span>
      <span class="next">
        <Button
          fullWidth
          disabled={!game.canStart}
          aria-describedby={game.canStart ? undefined : 'next-hint'}
          onclick={() => game.nextRound()}
        >
          Następna runda
        </Button>
      </span>
    </div>
  </footer>
</main>

<style>
  .screen {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: var(--sp-6) var(--screen-pad-x);
    /* The table and the ribbon switch layout by width in em, so large system text counts too. */
    container-type: inline-size;
  }

  .kicker {
    font-family: var(--font-text);
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
    letter-spacing: 0.1em;
    line-height: var(--lh-ui);
    text-transform: uppercase;
    color: var(--c-gold-light);
  }

  .secret {
    margin-top: var(--sp-3);
    animation: rise var(--dur-slow) var(--ease-out) backwards;
  }

  .secret-body {
    text-align: center;
  }

  .secret-label {
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--c-ink-soft);
  }

  /*
   * The longest word fits the panel (display letters average ~0.55em, the panel text is ~3/4 of
   * the screen's content width), so a long word or large system text shrinks it instead of breaking it.
   */
  .word {
    font-family: var(--font-display);
    font-size: min(2.5rem, calc(125cqi / var(--word-length)));
    font-weight: var(--fw-secret);
    line-height: var(--lh-tight);
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .category {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35em;
    margin-top: var(--sp-1);
    font-family: var(--font-display);
    font-size: var(--fs-body-lg);
    font-weight: var(--fw-display);
    color: var(--c-ink-soft);
  }

  .category :global(.category-icon) {
    color: var(--c-gold-dark);
  }

  /* Ribbon with notched ends, coloured by the outcome (always with a text title). */
  .banner {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    margin-top: var(--sp-5);
    padding: 10px 30px;
    /* Fixed-depth notches: the ribbon grows in height with its text and never clips it. */
    clip-path: polygon(0 0, 100% 0, calc(100% - 13px) 50%, 100% 100%, 0 100%, 13px 50%);
    color: var(--c-paper);
    animation: stamp-in var(--dur-slow) var(--ease-stamp) 120ms backwards;
  }

  .banner.players {
    background: var(--c-forest);
  }

  .banner.impostors {
    background: var(--c-oxblood);
  }

  .banner.chaos {
    background: var(--c-ember);
  }

  .banner.neutral {
    background: var(--c-table-raised);
    color: var(--c-on-table);
  }

  .banner-icon {
    flex: none;
    display: flex;
  }

  .banner-text {
    min-width: 0;
  }

  .banner-title {
    overflow-wrap: break-word;
    hyphens: auto;
    font-family: var(--font-display);
    /* Capped by the screen width: "wygrywają!" stays whole with large system text. */
    font-size: min(1.5rem, 12cqi);
    font-weight: var(--fw-display-strong);
    line-height: var(--lh-heading);
  }

  .banner-line {
    font-size: var(--fs-label);
  }

  .banner-jester {
    margin-top: var(--sp-1);
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
  }

  .early {
    margin-top: var(--sp-3);
    font-size: var(--fs-label);
    color: var(--c-on-table-soft);
    text-align: center;
  }

  /* Paper sheet holding the table and, outside the ARIA table, its legend. */
  .sheet {
    margin-top: var(--sp-5);
    overflow: hidden;
    border-radius: var(--r-md);
    background: var(--c-paper);
    box-shadow: var(--shadow-sheet);
    color: var(--c-ink);
  }

  .table {
    /* The name column takes whatever the numbers and the stamp leave. */
    --cols: minmax(0, 1fr) auto auto minmax(36px, auto);
    font-variant-numeric: lining-nums tabular-nums;
  }

  .table.no-votes {
    --cols: minmax(0, 1fr) auto minmax(36px, auto);
  }

  .row {
    display: grid;
    grid-template-columns: var(--cols);
    align-items: center;
    column-gap: var(--sp-2);
    min-height: 52px;
    padding: 4px 14px 4px 12px;
  }

  .row:not(.head) {
    animation: row-in var(--dur-base) var(--ease-out) backwards;
    animation-delay: calc(240ms + var(--i) * 45ms);
  }

  .row:nth-child(odd):not(.head) {
    background: var(--c-paper-shade);
  }

  .row.topka {
    box-shadow: inset 4px 0 0 var(--c-gold-dark);
  }

  .head {
    min-height: 34px;
    border-bottom: 1px solid var(--c-paper-edge);
    font-size: var(--fs-caption);
    font-weight: var(--fw-bold);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--c-ink-soft);
  }

  .head .name-col {
    padding-left: 28px;
  }

  .num {
    text-align: center;
  }

  .name {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    font-size: 1.125rem;
    font-weight: var(--fw-medium);
  }

  .topka .name {
    font-weight: var(--fw-bold);
  }

  .mark {
    flex: none;
    display: flex;
    width: 20px;
    color: var(--c-gold-dark);
  }

  .who {
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.15;
    /* Long names break between syllables (lang="pl"), never letter by letter. */
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .note {
    font-size: var(--fs-caption);
    font-weight: var(--fw-bold);
    color: var(--c-oxblood);
  }

  .votes {
    font-size: 1.125rem;
    font-weight: var(--fw-bold);
  }

  .role {
    display: flex;
  }

  .pts {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    line-height: 1.1;
    text-align: right;
  }

  .total {
    font-size: var(--fs-body-lg);
  }

  .delta {
    font-size: var(--fs-caption);
    font-weight: var(--fw-bold);
    color: var(--c-forest);
  }

  /* Plain text flow, so with large text the crown stays with its words. */
  .legend {
    padding: var(--sp-2) var(--sp-3);
    border-top: 1px solid var(--c-paper-edge);
    font-size: var(--fs-caption);
    color: var(--c-ink-soft);
  }

  .legend :global(svg) {
    display: inline-block;
    margin-right: var(--sp-1);
    vertical-align: -3px;
    color: var(--c-gold-dark);
  }

  /* Units next to the numbers: read by screen readers, shown only in the stacked layout. */
  .unit {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .unit-pts {
    display: none;
  }

  .spacer {
    flex: 1;
    min-height: var(--sp-6);
  }

  .actions {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
  }

  .hint {
    text-align: center;
    font-size: var(--fs-label);
    color: var(--c-gold-light);
  }

  /* One row at default text size; with large text each button gets its own full-width row. */
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-3);
  }

  .menu {
    flex: 1 0 auto;
    min-width: 112px;
  }

  .next {
    flex: 999 1 10em;
    min-width: 0;
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }

  @keyframes stamp-in {
    from {
      opacity: 0;
      transform: scale(1.15);
    }
  }

  @keyframes row-in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }

  /*
   * Narrow content (a 320 px phone, or ~130% system text at 360 px): the role stamp moves under the
   * name so the name keeps its width. At default text on 360 px the content is ~18.8em wide.
   */
  @container (max-width: 17em) {
    .banner {
      padding-inline: 18px;
    }

    .banner-icon {
      display: none;
    }

    .table {
      --cols: minmax(0, 1fr) auto minmax(36px, auto);
    }

    .table.no-votes {
      --cols: minmax(0, 1fr) minmax(36px, auto);
    }

    .head .role-col {
      display: none;
    }

    .row:not(.head) {
      row-gap: 2px;
      padding-block: 6px;
    }

    .row:not(.head) .name {
      grid-area: 1 / 1;
    }

    .row:not(.head) .role {
      grid-area: 2 / 1;
      padding-left: 28px;
    }

    .row:not(.head) .votes {
      grid-area: 1 / 2 / 3;
    }

    .row:not(.head) .pts {
      grid-row: 1 / 3;
      grid-column: -2;
    }
  }

  /*
   * Very large text (~150% and up at 360 px): the name gets the whole row; the stamp, votes and
   * points flow on the line below with visible units, and the header row is only for screen readers.
   */
  @container (max-width: 12em) {
    .head {
      position: absolute;
      width: 1px;
      height: 1px;
      min-height: 0;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    .row:not(.head) {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: var(--sp-1) var(--sp-3);
    }

    .row:not(.head) .name {
      flex: 1 0 100%;
    }

    .row:not(.head) .role {
      order: 1;
      align-self: center;
    }

    .row:not(.head) .votes {
      order: 2;
      font-size: var(--fs-body);
      font-weight: var(--fw-medium);
    }

    .unit {
      position: static;
      width: auto;
      height: auto;
      overflow: visible;
      clip-path: none;
    }

    .row:not(.head) .pts {
      order: 3;
      flex-direction: row;
      align-items: baseline;
      gap: var(--sp-2);
      margin-left: auto;
    }

    .unit-pts {
      display: inline;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .secret,
    .banner,
    .row:not(.head) {
      animation-name: fade;
      animation-delay: 0ms;
    }
  }
</style>
