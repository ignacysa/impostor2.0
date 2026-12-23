<script lang="ts" module>
  import type { CardFace, RoleName, SecretSize } from './card';
  import { secretSize } from './card';

  /** What the face shows once the role is folded in. Chaos is already mapped to impostor here. */
  interface ShownFace {
    readonly category: string;
    readonly categoryId: string;
    readonly text: string;
    readonly size: SecretSize;
    readonly role: Exclude<RoleName, 'chaos'>;
    readonly hint: string;
  }

  const IMPOSTOR_TEXT = 'Jesteś Impostorem';

  /**
   * Chaos must be indistinguishable from impostor, so it is mapped away before anything reaches
   * the markup: both kinds produce the same object and therefore the same DOM.
   */
  function showFace(face: CardFace): ShownFace {
    const category = face.categoryName;
    const categoryId = face.categoryId ?? '';
    switch (face.kind) {
      case 'word':
      case 'jester': {
        const text = face.word ?? '';
        const jester = face.kind === 'jester';
        return {
          category,
          categoryId,
          text,
          size: secretSize(text),
          role: jester ? 'jester' : 'player',
          hint: jester ? 'Znasz hasło. Daj się wskazać jako Impostor.' : 'Podaj skojarzenie, ale nie zdradź hasła.',
        };
      }
      case 'impostor':
      case 'chaos':
        return {
          category,
          categoryId,
          text: IMPOSTOR_TEXT,
          size: secretSize(IMPOSTOR_TEXT),
          role: 'impostor',
          hint: 'Nie znasz hasła. Udawaj, że znasz.',
        };
    }
  }
</script>

<script lang="ts">
  import emblemUrl from '../assets/emblem.svg?no-inline';
  import CategoryIcon from './CategoryIcon.svelte';
  import Icon from './Icon.svelte';
  import Ornament from './Ornament.svelte';
  import RoleStamp from './RoleStamp.svelte';
  import type { CardSize, CardStatus } from './card';

  interface Props {
    /** Owner of the card, printed on the back. */
    name: string;
    /** Face content. Rendered only while status is 'revealed'; pass null whenever you can. */
    face: CardFace | null;
    status: CardStatus;
    /** grid: tile in the two-column grid (height: --card-grid-h, default 188px); large: 7:12 card (--card-w). */
    size?: CardSize;
    /** Tap on a hidden or revealed card. Locked cards are disabled and never call it. */
    onclick?: () => void;
  }

  let { name, face, status, size = 'grid', onclick }: Props = $props();

  // Privacy (docs/ekrany.md "Prywatność kart"): no face content in the DOM unless revealed.
  const shown = $derived(status === 'revealed' && face ? showFace(face) : null);
  const locked = $derived(status === 'locked');
  const longName = $derived([...name].length > 8);

  const label = $derived.by(() => {
    if (status === 'hidden') return `Karta: ${name}. Kliknij, aby odkryć`;
    if (status === 'locked') return `Karta: ${name}. Zobaczona i zablokowana`;
    // Revealed: no aria-label, so the face itself is read out.
    return undefined;
  });

  // Covering: the face is already gone, the back swings in from edge-on (the second half of a flip).
  // Settled: the reveal flip has finished, 3D is dropped so WebViews render the word crisply.
  let covering = $state(false);
  let settled = $state(false);
  let wasRevealed = false;

  $effect.pre(() => {
    const revealed = status === 'revealed';
    if (revealed === wasRevealed) return;
    covering = !revealed;
    settled = false;
    wasRevealed = revealed;
  });

  // The reveal ends with the flip of .inner or, under reduced motion, with the front's fade-in.
  function onanimationend(event: AnimationEvent): void {
    if (status !== 'revealed') return;
    const target = event.target;
    if (target === event.currentTarget || (target instanceof Element && target.classList.contains('front'))) {
      settled = true;
    }
  }
</script>

<button
  type="button"
  class={['card', size, status, { covering, settled, 'long-name': longName }]}
  aria-label={label}
  disabled={locked}
  onclick={() => onclick?.()}
>
  <span class="inner" {onanimationend}>
    <span class="side back" aria-hidden="true">
      <span class="frame"></span>
      {#if locked}
        <span class="seal"><span class="seal-ring"><Icon name="check" size={size === 'large' ? 40 : 26} /></span></span>
        <span class="seen">Zobaczono</span>
        <span class="seen-name">{name}</span>
      {:else}
        <span class="medallion"><img src={emblemUrl} alt="" /></span>
        <span class="plaque">{name}</span>
      {/if}
    </span>

    {#if shown}
      <span class="side front">
        <span class="frame"></span>
        {#if size === 'large'}<img class="corner" src={emblemUrl} alt="" />{/if}
        <span class="head">
          {#if size === 'large'}<span class="label">Kategoria</span>{/if}
          <span class="category">
            <CategoryIcon id={shown.categoryId} size={size === 'large' ? 26 : 16} />
            <span>{shown.category}</span>
          </span>
        </span>
        <Ornament />
        <span class="middle">
          {#if size === 'large'}<span class="label">Twoje hasło</span>{/if}
          <span class={['secret', shown.size, shown.role]}>{shown.text}</span>
        </span>
        <span class="foot">
          <RoleStamp role={shown.role} size={size === 'large' ? 'md' : 'sm'} />
          {#if size === 'large'}<span class="hint">{shown.hint}</span>{/if}
        </span>
        {#if onclick}<span class="sr-only">Kliknij, aby zakryć i zablokować kartę.</span>{/if}
      </span>
    {/if}
  </span>
</button>

<style>
  /* The button is the static card slot: it carries the thickness shadow, the faces rotate inside. */
  .card {
    --pattern-gap: 14px;
    --frame-inset: 7px;
    --edge-shadow: 0 1px 0 var(--c-oxblood-deep), 0 3px 0 #3e0f0f, 0 10px 18px rgb(10 5 2 / 0.5);
    position: relative;
    display: block;
    border-radius: 12px;
    box-shadow: var(--edge-shadow);
    perspective: var(--card-perspective);
    color: var(--c-ink);
    text-align: center;
    transition: transform var(--dur-instant) var(--ease-out);
  }

  /* Both sizes are query containers: text on the card is capped by the card's width (cqi), so a
     large system font never pushes a name or the secret past the edge or breaks it mid-word. At the
     default font size the caps are above the design sizes and change nothing. */
  .grid {
    width: 100%;
    height: var(--card-grid-h, 188px);
    container-type: size;
  }

  .large {
    --pattern-gap: 20px;
    --frame-inset: 10px;
    width: var(--card-w);
    aspect-ratio: var(--card-ratio);
    border-radius: var(--r-card);
    container-type: inline-size;
  }

  /* Once the flip is over (3D is off), the revealed card may grow taller than 7:12 when a large
     font needs the room, instead of letting the stamp and labels overlap the word (audit D2). */
  .large.settled {
    aspect-ratio: auto;
    min-height: calc(var(--card-w) * 12 / 7);
  }

  .large.settled .inner,
  .large.settled .front {
    position: relative;
    min-height: inherit;
  }

  .large.settled .middle {
    min-height: auto;
  }

  .hidden:active {
    transform: scale(var(--press-scale));
  }

  .revealed {
    --edge-shadow: 0 1px 0 var(--c-paper-edge), 0 3px 0 var(--c-paper-edge-dark), 0 12px 24px rgb(10 5 2 / 0.55);
  }

  .large.revealed {
    --edge-shadow: 0 1px 0 var(--c-paper-edge), 0 3px 0 var(--c-paper-edge-dark), 0 18px 36px rgb(10 5 2 / 0.7);
  }

  /* Seen: lies flat on the table, dark and quiet, impossible to mistake for an unrevealed card. */
  .locked {
    --edge-shadow: 0 1px 0 var(--c-table-edge);
    cursor: default;
  }

  .inner {
    position: absolute;
    inset: 0;
    display: block;
    border-radius: inherit;
    transform-style: preserve-3d;
  }

  .side {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: inherit;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }

  .frame {
    position: absolute;
    inset: var(--frame-inset);
    border: 1.5px solid var(--c-paper);
    border-radius: 7px;
    pointer-events: none;
  }

  /* ---------- Back ---------- */

  .back {
    gap: 12px;
    padding: 18px 12px;
    background-color: var(--c-oxblood);
    background-image:
      repeating-linear-gradient(45deg, transparent 0 var(--pattern-gap), rgb(226 188 92 / 0.4) var(--pattern-gap) calc(var(--pattern-gap) + 1.5px)),
      repeating-linear-gradient(-45deg, transparent 0 var(--pattern-gap), rgb(226 188 92 / 0.4) var(--pattern-gap) calc(var(--pattern-gap) + 1.5px));
  }

  .large .back {
    gap: var(--sp-6);
  }

  .large .back .frame {
    border-width: 2px;
    border-radius: var(--r-sm);
  }

  /* Second, thin gold frame on the large back (Cards mockup). */
  .large .back .frame::after {
    content: "";
    position: absolute;
    inset: 4px;
    border: 1px solid var(--c-gold-light);
    border-radius: 6px;
  }

  .medallion {
    position: relative;
    display: grid;
    place-items: center;
    width: 78px;
    height: 78px;
    border-radius: var(--r-round);
    background: var(--c-paper);
    box-shadow: 0 0 0 3px var(--c-oxblood-deep), 0 0 0 5px var(--c-gold-light);
  }

  .medallion img {
    width: 90%;
    height: 90%;
    border-radius: var(--r-round);
  }

  .large .medallion {
    width: 55%;
    height: auto;
    aspect-ratio: 1;
    box-shadow: 0 0 0 4px var(--c-oxblood-deep), 0 0 0 6px var(--c-gold-light);
  }

  .plaque {
    position: relative;
    max-width: 100%;
    padding: 3px 14px;
    border-radius: 6px;
    background: var(--c-paper);
    box-shadow: 0 0 0 2px var(--c-oxblood-deep), 0 2px 0 3px rgb(10 5 2 / 0.25);
    font-family: var(--font-display);
    font-size: min(1.25rem, 16cqi);
    font-weight: var(--fw-display-strong);
    line-height: var(--lh-heading);
    /* Long names break between syllables (lang="pl"), never letter by letter. */
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .long-name .plaque {
    padding-inline: 8px;
    font-size: min(1.125rem, 11.5cqi);
  }

  /* Narrow phones (320 px): a long name fits on one line instead of breaking mid-word. */
  @media (max-width: 359px) {
    .grid.long-name .plaque {
      padding-inline: 5px;
      font-size: 0.9375rem;
    }
  }

  .large .plaque {
    font-size: min(var(--fs-h3), 10cqi);
  }

  /* Locked back */
  .locked .back {
    gap: var(--sp-2);
    background-color: var(--c-table-raised);
    background-image:
      repeating-linear-gradient(45deg, transparent 0 var(--pattern-gap), rgb(205 184 150 / 0.09) var(--pattern-gap) calc(var(--pattern-gap) + 1.5px)),
      repeating-linear-gradient(-45deg, transparent 0 var(--pattern-gap), rgb(205 184 150 / 0.09) var(--pattern-gap) calc(var(--pattern-gap) + 1.5px));
    color: var(--c-on-table-soft);
  }

  .locked .frame {
    border-color: var(--c-ink-soft);
  }

  .locked .back .frame::after {
    display: none;
  }

  .seal {
    position: relative;
    display: grid;
    place-items: center;
    width: 62px;
    height: 62px;
    border-radius: 50% 46% 52% 48%;
    background: var(--c-oxblood);
    box-shadow: 0 0 0 4px #6a1c1c, 0 3px 6px rgb(10 5 2 / 0.5);
    color: var(--c-paper);
    transform: rotate(-8deg);
  }

  .seal-ring {
    display: grid;
    place-items: center;
    width: 74%;
    height: 74%;
    border: 1.5px solid rgb(226 188 92 / 0.7);
    border-radius: var(--r-round);
  }

  .large .seal {
    width: 112px;
    height: 112px;
    box-shadow: 0 0 0 6px #6a1c1c, 0 4px 8px rgb(10 5 2 / 0.5);
  }

  .seen {
    max-width: 100%;
    padding: 1px 8px;
    border: 2px solid currentColor;
    border-radius: var(--r-xs);
    color: var(--c-gold-light);
    font-size: min(var(--fs-caption), 9.2cqi);
    font-weight: var(--fw-bold);
    letter-spacing: 0.1em;
    line-height: var(--lh-ui);
    text-transform: uppercase;
    overflow-wrap: break-word;
    transform: rotate(-3deg);
  }

  .large .seen {
    margin-top: var(--sp-2);
    padding: 3px 12px;
    font-size: min(var(--fs-body), 7cqi);
  }

  .seen-name {
    max-width: 100%;
    font-family: var(--font-display);
    font-size: min(1.125rem, 12cqi);
    font-weight: var(--fw-display-strong);
    line-height: var(--lh-heading);
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .large .seen-name {
    font-size: min(var(--fs-h3), 10cqi);
  }

  /* ---------- Front ---------- */

  .front {
    justify-content: flex-start;
    padding: 18px 14px 16px;
    background: var(--c-paper);
    color: var(--c-ink);
    transform: rotateY(180deg);
  }

  .front .frame {
    border-color: var(--c-ink-soft);
  }

  /* Second, thin gold frame 4px further in (STYLE.md 4). */
  .front .frame::after {
    content: "";
    position: absolute;
    inset: 3px;
    border: 1px solid var(--c-gold-dark);
    border-radius: 5px;
  }

  .large .front {
    align-items: stretch;
    padding: 30px 26px 26px;
    text-align: left;
  }

  .large .front .frame {
    border-radius: var(--r-sm);
  }

  .large .front .frame::after {
    border-radius: 6px;
  }

  .corner {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 26px;
    height: 26px;
    border-radius: var(--r-round);
  }

  .head {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-width: 100%;
  }

  .large .head {
    padding-right: 30px;
  }

  .label {
    color: var(--c-ink-soft);
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
    letter-spacing: 0.1em;
    line-height: var(--lh-ui);
    text-transform: uppercase;
  }

  .category {
    display: inline-flex;
    align-items: center;
    gap: 0.3em;
    font-size: var(--fs-label);
    font-weight: var(--fw-bold);
    line-height: var(--lh-ui);
    overflow-wrap: break-word;
  }

  .category :global(.category-icon) {
    color: var(--c-gold-dark);
  }

  .large .category {
    font-family: var(--font-display);
    font-size: min(var(--fs-h3), 11cqi);
    font-weight: var(--fw-display-strong);
    line-height: var(--lh-heading);
  }

  .front :global(.ornament) {
    align-self: stretch;
    margin: var(--sp-2) 0;
  }

  .large .front :global(.ornament) {
    margin: var(--sp-4) 0;
  }

  .middle {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    max-width: 100%;
    text-align: center;
  }

  .secret {
    max-width: 100%;
    font-family: var(--font-display);
    font-weight: var(--fw-secret);
    line-height: var(--lh-tight);
    text-wrap: balance;
    /* Last resort only: the size caps below keep the longest word of the bank on one line. */
    overflow-wrap: break-word;
  }

  /* Grid tile: Texturina never below 18px (STYLE.md 3). */
  /* The secret takes the colour of the role: Impostor (and Chaos, mapped to it) and Jester stand out. */
  .secret.impostor {
    color: var(--role-impostor);
  }

  .secret.jester {
    color: var(--role-jester);
  }

  .grid .secret.l {
    font-size: 1.625rem;
  }

  .grid .secret.m {
    font-size: 1.3125rem;
  }

  .grid .secret.s,
  .grid .secret.xs {
    font-size: 1.125rem;
  }

  .large .secret.l {
    font-size: min(var(--fs-secret), 15cqi);
  }

  .large .secret.m {
    font-size: min(var(--fs-secret-m), 12cqi);
  }

  .large .secret.s {
    font-size: min(var(--fs-secret-s), 10cqi);
  }

  /* Longest unbreakable word in the bank (17 letters) still fits on one line. */
  .large .secret.xs {
    font-size: min(1.375rem, 8cqi);
  }

  .foot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding-top: var(--sp-1);
    text-align: center;
  }

  .hint {
    color: var(--c-ink-soft);
    font-size: var(--fs-label);
    line-height: 1.35;
    text-wrap: balance;
  }

  /* ---------- Motion (transform and opacity only) ---------- */

  .revealed .inner {
    transform: rotateY(180deg);
    animation: flip var(--dur-flip) var(--ease-card);
  }

  .covering .inner {
    animation: cover var(--dur-flip-hide) var(--ease-out);
  }

  .settled .inner {
    transform: none;
    transform-style: flat;
    animation: none;
  }

  .settled .back {
    display: none;
  }

  .settled .front {
    transform: none;
  }

  @keyframes flip {
    0% {
      transform: rotateY(0) scale(1);
    }
    50% {
      transform: rotateY(90deg) scale(var(--lift-scale));
    }
    100% {
      transform: rotateY(180deg) scale(1);
    }
  }

  /* Continues the reveal direction: the back lands from edge-on. */
  @keyframes cover {
    from {
      transform: rotateY(-90deg) scale(var(--lift-scale));
    }
    to {
      transform: rotateY(0) scale(1);
    }
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }

  /* No rotation: the sides cross-fade instead (STYLE.md 7). */
  @media (prefers-reduced-motion: reduce) {
    .inner,
    .revealed .inner,
    .covering .inner {
      transform: none;
      transform-style: flat;
      animation: none;
    }

    .revealed .back {
      opacity: 0;
    }

    .front {
      transform: none;
      animation: fade-in var(--dur-flip) linear;
    }

    .covering .back {
      animation: fade-in var(--dur-flip-hide) linear;
    }
  }
</style>
