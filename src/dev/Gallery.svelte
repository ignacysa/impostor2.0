<script lang="ts">
  // Dev-only component gallery: http://localhost:5173/?gallery (see main.ts). Never in the production build.
  import Button from '../components/Button.svelte';
  import CardReveal from '../components/CardReveal.svelte';
  import CategoryTile from '../components/CategoryTile.svelte';
  import ConfirmDialog from '../components/ConfirmDialog.svelte';
  import Icon, { type IconName } from '../components/Icon.svelte';
  import Medallion from '../components/Medallion.svelte';
  import Ornament from '../components/Ornament.svelte';
  import Panel from '../components/Panel.svelte';
  import PlayerRow from '../components/PlayerRow.svelte';
  import PlayingCard from '../components/PlayingCard.svelte';
  import RoleStamp from '../components/RoleStamp.svelte';
  import ScreenHeader from '../components/ScreenHeader.svelte';
  import Stepper from '../components/Stepper.svelte';
  import TextField from '../components/TextField.svelte';
  import Toggle from '../components/Toggle.svelte';
  import VoteToken from '../components/VoteToken.svelte';
  import type { CardFace, CardStatus, RoleName } from '../components/card';

  const ICONS: IconName[] = ['back', 'check', 'close', 'crown', 'minus', 'plus'];
  const ROLES: RoleName[] = ['player', 'impostor', 'jester', 'chaos'];

  const word: CardFace = { kind: 'word', word: 'Wielbłąd', categoryName: 'Zwierzęta', categoryId: 'animals' };
  const jester: CardFace = { kind: 'jester', word: 'Wielbłąd', categoryName: 'Zwierzęta', categoryId: 'animals' };
  const impostor: CardFace = { kind: 'impostor', categoryName: 'Zwierzęta', categoryId: 'animals' };
  const chaos: CardFace = { kind: 'chaos', categoryName: 'Zwierzęta', categoryId: 'animals' };
  const faces: { label: string; face: CardFace }[] = [
    { label: 'Gracz', face: word },
    { label: 'Jester', face: jester },
    { label: 'Impostor', face: impostor },
    { label: 'Chaos (= Impostor)', face: chaos },
  ];
  const longWords: CardFace[] = [
    // Worst cases from the word bank: longest unbreakable word (17) and longest text (22).
    { kind: 'word', word: 'Zapiekanka', categoryName: 'Jedzenie i picie' },
    { kind: 'word', word: 'Przymierzalnia', categoryName: 'Miejsca' },
    { kind: 'word', word: 'Spadochroniarstwo', categoryName: 'Sport' },
    { kind: 'word', word: 'Maria Skłodowska-Curie', categoryName: 'Postacie' },
  ];

  // Form controls
  let impostors = $state(1);
  let jesterOn = $state(false);
  let chaosOn = $state(true);
  let nameValue = $state('');
  let selectedCategory = $state(true);
  let vote = $state<string | null>('Ola');

  // Flip test: tap cycles hidden → revealed → locked → hidden.
  let flipStatus = $state<CardStatus>('hidden');
  const NEXT: Record<CardStatus, CardStatus> = { hidden: 'revealed', revealed: 'locked', locked: 'hidden' };

  // Draw screen demo: grid + CardReveal overlay.
  const demo: { name: string; face: CardFace }[] = [
    { name: 'Mateusz', face: word },
    { name: 'Ola', face: impostor },
    { name: 'Kuba', face: jester },
    { name: 'Zosia', face: chaos },
  ];
  let demoStatus = $state<CardStatus[]>(demo.map(() => 'hidden'));
  let openIndex = $state<number | null>(null);
  const current = $derived(openIndex === null ? undefined : demo[openIndex]);

  function lockOpenCard(): void {
    if (openIndex !== null) demoStatus[openIndex] = 'locked';
    openIndex = null;
  }

  // Dialogs
  let dialog = $state<'end' | 'reset' | null>(null);
  let dialogResult = $state('—');
</script>

<div class="gallery">
  <ScreenHeader kicker="Tylko w trybie dev" title="Galeria komponentów" subtitle="Widok 360 px, pionowo" />

  <section>
    <h2>Button</h2>
    <div class="stack">
      <Button>Etap głosowania</Button>
      <Button size="lg" fullWidth>Graj</Button>
      <Button variant="secondary">Koniec gry</Button>
      <Button variant="danger">Zeruj punkty</Button>
      <Button variant="text">Zasady gry</Button>
      <Button disabled>Wyłączony</Button>
      <Button variant="secondary" fullWidth>
        {#snippet icon()}<Icon name="plus" size={20} />{/snippet}
        Dodaj gracza
      </Button>
    </div>
    <Panel title="Na kartonie">
      <div class="row">
        <Button variant="outline">Wszystkie</Button>
        <Button variant="outline">Żadna</Button>
        <Button variant="text">Link</Button>
      </div>
    </Panel>
  </section>

  <section>
    <h2>Ornament, Medallion, Icon</h2>
    <Ornament surface="table" />
    <div class="row">
      <Medallion name="Ania" />
      <Medallion name="Łucja" tone="forest" size={36} />
      <Medallion name="Ćwiczenia" tone="off" size={36} />
      {#each ICONS as name (name)}<span class="icon"><Icon {name} /></span>{/each}
    </div>
    <Panel><Ornament /></Panel>
  </section>

  <section>
    <h2>Panel</h2>
    <Panel title="Gracze" meta="6 graczy">
      <ul role="list" class="list">
        <PlayerRow name="Ania" points={3} onremove={() => {}} />
        <PlayerRow name="Maksymilian" points={1} onremove={() => {}} />
        <PlayerRow name="Bartłomiej Szczęsny" />
      </ul>
    </Panel>
    <Panel title="Kategorie" meta="11 z 12">
      {#snippet action()}<Button variant="text">Żadna</Button>{/snippet}
      <div class="tiles">
        <CategoryTile
          categoryId="animals"
          name="Zwierzęta"
          wordCount={58}
          selected={selectedCategory}
          onclick={() => (selectedCategory = !selectedCategory)}
        />
        <CategoryTile categoryId="food" name="Jedzenie" wordCount={62} selected={false} />
        <CategoryTile name="Postacie i legendy" wordCount={54} selected />
        <CategoryTile name="Sport" wordCount={1} selected />
      </div>
    </Panel>
    <Panel framed>
      <p class="paper-label">Hasło rundy</p>
      <p class="paper-secret">Wielbłąd</p>
    </Panel>
  </section>

  <section>
    <h2>Stepper, Toggle, TextField</h2>
    <Panel title="Ustawienia">
      <Stepper label="Impostorzy" description="Najwyżej 2 przy 6 graczach" bind:value={impostors} max={2} />
      <Toggle label="Jester" description="Chce zostać wskazany" bind:checked={jesterOn} />
      <Toggle label="Tryb Chaosu" description="1 na 5 rund: wszyscy są Impostorami" tone="ember" bind:checked={chaosOn} />
      <Toggle label="Wyłączony" description="Za mało graczy" disabled />
      <TextField label="Imię gracza" placeholder="np. Ania" bind:value={nameValue} />
      <TextField label="Imię gracza" value="Ania" error="To imię już jest na liście" />
    </Panel>
  </section>

  <section>
    <h2>VoteToken</h2>
    <Panel>
      <div class="tokens">
        {#each ['Ania', 'Ola', 'Łucja'] as name (name)}
          <VoteToken {name} selected={vote === name} onclick={() => (vote = vote === name ? null : name)} />
        {/each}
        <VoteToken name="Ja" selected={false} disabled />
      </div>
    </Panel>
  </section>

  <section>
    <h2>RoleStamp</h2>
    <Panel>
      <div class="row">{#each ROLES as role (role)}<RoleStamp {role} />{/each}</div>
      <div class="row">{#each ROLES as role (role)}<RoleStamp {role} size="sm" />{/each}</div>
    </Panel>
  </section>

  <section>
    <h2>ScreenHeader</h2>
    <ScreenHeader title="Runda 1" meta="6 graczy · 2 Impostorów" subtitle="Kliknij swoją kartę" />
    <ScreenHeader title="Ania" lead="Głosuje:" kicker="Głosowanie · runda 1" onback={() => {}} />
    <ScreenHeader title="Wyniki" size="lg" />
  </section>

  <section>
    <h2>PlayingCard · siatka</h2>
    <div class="card-grid">
      <figure><PlayingCard name="Mateusz" face={null} status="hidden" /><figcaption>hidden</figcaption></figure>
      <figure><PlayingCard name="Ola" face={null} status="locked" /><figcaption>locked</figcaption></figure>
      <figure>
        <PlayingCard name="Maksymilian" face={null} status="hidden" /><figcaption>długie imię</figcaption>
      </figure>
      <figure>
        <PlayingCard name="Anna-Maria Kowalska" face={null} status="locked" /><figcaption>długie imię</figcaption>
      </figure>
      {#each faces as { label, face } (label)}
        <figure><PlayingCard name="Kuba" {face} status="revealed" /><figcaption>revealed: {label}</figcaption></figure>
      {/each}
      {#each longWords as face (face.word)}
        <figure><PlayingCard name="Kuba" {face} status="revealed" /><figcaption>{face.word}</figcaption></figure>
      {/each}
    </div>
  </section>

  <section>
    <h2>PlayingCard · duża</h2>
    <figure>
      <PlayingCard name="Kuba" face={word} status={flipStatus} size="large" onclick={() => (flipStatus = NEXT[flipStatus])} />
      <figcaption>Test obrotu: {flipStatus} (dotknij: hidden → revealed → locked → hidden)</figcaption>
    </figure>
    <figure><PlayingCard name="Kuba" face={null} status="hidden" size="large" /><figcaption>hidden</figcaption></figure>
    <figure><PlayingCard name="Kuba" face={null} status="locked" size="large" /><figcaption>locked</figcaption></figure>
    {#each faces as { label, face } (label)}
      <figure><PlayingCard name="Kuba" {face} status="revealed" size="large" /><figcaption>revealed: {label}</figcaption></figure>
    {/each}
    {#each longWords as face (face.word)}
      <figure><PlayingCard name="Kuba" {face} status="revealed" size="large" /><figcaption>{face.word}</figcaption></figure>
    {/each}
  </section>

  <section>
    <h2>CardReveal · losowanie</h2>
    <div class="card-grid">
      {#each demo as player, i (player.name)}
        {#if openIndex === i}
          <div class="slot" aria-hidden="true"></div>
        {:else}
          <PlayingCard
            name={player.name}
            face={null}
            status={demoStatus[i] ?? 'hidden'}
            onclick={() => (openIndex = i)}
          />
        {/if}
      {/each}
    </div>
    <Button variant="secondary" fullWidth onclick={() => (demoStatus = demo.map(() => 'hidden'))}>Zresetuj karty</Button>
    <CardReveal open={current !== undefined} name={current?.name ?? ''} face={current?.face ?? null} onclose={lockOpenCard} />
  </section>

  <section>
    <h2>ConfirmDialog</h2>
    <div class="stack">
      <Button variant="secondary" onclick={() => (dialog = 'end')}>Koniec gry</Button>
      <Button variant="danger" onclick={() => (dialog = 'reset')}>Zeruj punkty</Button>
      <p class="note">Wynik: {dialogResult}</p>
    </div>
    <ConfirmDialog
      open={dialog === 'end'}
      title="Zakończyć rundę?"
      message="Runda zostanie przerwana. Gracze, ustawienia i punkty zostaną zachowane."
      confirmLabel="Zakończ"
      cancelLabel="Wróć"
      danger
      onconfirm={() => ((dialog = null), (dialogResult = 'Zakończ'))}
      oncancel={() => ((dialog = null), (dialogResult = 'Wróć'))}
    />
    <ConfirmDialog
      open={dialog === 'reset'}
      title="Wyzerować punkty?"
      message="Punkty wszystkich graczy wrócą do zera."
      onconfirm={() => ((dialog = null), (dialogResult = 'Tak'))}
      oncancel={() => ((dialog = null), (dialogResult = 'Anuluj'))}
    />
  </section>
</div>

<style>
  .gallery {
    display: flex;
    flex-direction: column;
    gap: var(--sp-8);
    width: 100%;
    max-width: 400px;
    margin: 0 auto;
    padding: var(--sp-6) var(--screen-pad-x) var(--sp-16);
  }

  section {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
  }

  h2 {
    padding-bottom: var(--sp-1);
    border-bottom: 1px solid var(--c-ink-soft);
    color: var(--c-gold);
    font-size: var(--fs-h3);
  }

  .stack {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--sp-3);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-3);
  }

  .icon {
    color: var(--c-gold-light);
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
  }

  .tiles {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--sp-2);
  }

  .tokens {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--sp-2);
  }

  .paper-label {
    color: var(--c-ink-soft);
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .paper-secret {
    font-family: var(--font-display);
    font-size: var(--fs-secret);
    font-weight: var(--fw-secret);
    line-height: var(--lh-tight);
  }

  .card-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  figure {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--sp-2);
  }

  figcaption,
  .note {
    color: var(--c-on-table-soft);
    font-size: var(--fs-caption);
    text-align: center;
  }

  .slot {
    height: var(--card-grid-h, 188px);
    border: 2px dashed var(--c-ink-soft);
    border-radius: 12px;
  }
</style>
