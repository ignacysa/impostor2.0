<script lang="ts">
  interface Props {
    /** The surface the rule is drawn on. */
    surface?: 'paper' | 'table';
  }

  let { surface = 'paper' }: Props = $props();
</script>

<!-- Rule with a lozenge (STYLE.md 5.3). Spans, so it is also valid inside a button. -->
<span class={['ornament', surface]} aria-hidden="true">
  <span class="line"></span><span class="lozenge"></span><span class="line"></span>
</span>

<style>
  .ornament {
    --line: var(--c-gold-dark);
    --lozenge: var(--c-gold-dark);
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }

  .table {
    --line: var(--c-ink-soft);
    --lozenge: var(--c-gold);
  }

  .line {
    flex: 1;
    height: 1px;
    background: var(--line);
  }

  .lozenge {
    width: 8px;
    height: 8px;
    background: var(--lozenge);
    transform: rotate(45deg);
  }
</style>
