<script lang="ts" module>
  import type { RoleName } from './card';

  const LABELS: Record<RoleName, string> = {
    player: 'Gracz',
    impostor: 'Impostor',
    jester: 'Jester',
    chaos: 'Chaos',
  };
</script>

<script lang="ts">
  interface Props {
    role: RoleName;
    /** md: card face; sm: results table. */
    size?: 'md' | 'sm';
  }

  let { role, size = 'md' }: Props = $props();
</script>

<span class={['stamp', role, size]}>{LABELS[role]}</span>

<style>
  .stamp {
    display: inline-block;
    padding: 3px 10px;
    border: 2px solid currentColor;
    border-radius: var(--r-xs);
    font-size: var(--fs-body);
    font-weight: var(--fw-bold);
    letter-spacing: 0.08em;
    line-height: var(--lh-ui);
    text-transform: uppercase;
    transform: rotate(-3deg);
  }

  .sm {
    padding: 0 6px;
    font-size: var(--fs-caption);
    letter-spacing: 0.06em;
  }

  .player {
    color: var(--role-player);
  }

  .impostor {
    color: var(--role-impostor);
  }

  .jester {
    color: var(--role-jester);
  }

  .chaos {
    color: var(--role-chaos);
  }
</style>
