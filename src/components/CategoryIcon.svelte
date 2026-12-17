<script lang="ts">
  import { CATEGORY_ICONS } from './category-icons';

  interface Props {
    /** Category id; an id without a drawn icon renders nothing. */
    id: string;
    /** Pixel size. */
    size?: number;
  }

  let { id, size = 24 }: Props = $props();

  const path = $derived(CATEGORY_ICONS[id]);
</script>

{#if path}
  <svg
    class="category-icon"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    fill-rule="evenodd"
    aria-hidden="true"
    focusable="false"
  >
    <path d={path} />
  </svg>
{/if}

<style>
  svg {
    flex: none;
  }
</style>
