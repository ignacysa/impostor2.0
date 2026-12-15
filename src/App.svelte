<script lang="ts">
  // Screen router placeholder (stage 3, task S2): logo, title and a font check.
  // Real screens and game state arrive in stage 5.
  import logoUrl from './assets/logo.svg';
</script>

<main class="placeholder">
  <img
    class="logo"
    src={logoUrl}
    width="576"
    height="660"
    alt="Impostor 2.0: trzech błaznów tańczących w kole nad wstęgą z napisem IMPOSTOR"
  />

  <h1 class="title">Impostor</h1>
  <p class="tagline">Kto tu kłamie?</p>

  <div class="divider" aria-hidden="true"></div>

  <p class="status">
    <span class="status__label">W budowie</span>
    <span class="status__text">Wkrótce: zażółć gęślą jaźń</span>
  </p>
</main>

<style>
  .placeholder {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--sp-3);
    padding: var(--sp-8) var(--screen-pad-x);
    text-align: center;
    animation: enter var(--dur-slow) var(--ease-out) both;
  }

  .logo {
    width: min(64vw, 30dvh, 260px);
    height: auto;
    margin-bottom: var(--sp-2);
    /* Static drop onto the table, no animated shadow. */
    filter: drop-shadow(0 10px 14px rgb(10 5 2 / 0.5));
  }

  .title {
    font-size: var(--fs-h1);
    font-weight: var(--fw-display-strong);
    line-height: var(--lh-tight);
    color: var(--c-gold);
    letter-spacing: 0.01em;
  }

  .tagline {
    font-family: var(--font-display);
    font-size: var(--fs-h3);
    font-weight: var(--fw-display);
    line-height: var(--lh-heading);
    color: var(--c-on-table);
  }

  /* Gold rule with a lozenge, as on the card separator (STYLE.md 5.3). */
  .divider {
    position: relative;
    width: min(56vw, 200px);
    height: 1px;
    margin-block: var(--sp-3);
    background: linear-gradient(90deg, transparent, var(--c-gold) 20%, var(--c-gold) 80%, transparent);
  }

  .divider::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 9px;
    height: 9px;
    background: var(--c-gold);
    transform: translate(-50%, -50%) rotate(45deg);
  }

  .status {
    display: flex;
    flex-direction: column;
    gap: var(--sp-1);
  }

  .status__label {
    font-size: var(--fs-label);
    font-weight: var(--fw-medium);
    letter-spacing: var(--ls-label);
    font-variant-caps: all-small-caps;
    color: var(--c-gold-light);
  }

  .status__text {
    font-size: var(--fs-body);
    font-weight: var(--fw-regular);
    color: var(--c-on-table-soft);
  }

  @keyframes enter {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
</style>
