<script lang="ts" module>
  export type IconName = 'back' | 'check' | 'close' | 'crown' | 'minus' | 'plus';

  const PATHS: Record<IconName, string> = {
    back: 'M14.6 4.2 17 6.6 11.6 12l5.4 5.4-2.4 2.4L6.8 12z',
    check: 'M9.5 15.6 5.4 11.5 3.3 13.6l6.2 6.2L20.7 8.6l-2.1-2.1z',
    close: 'M6.8 4.9 12 10.1l5.2-5.2 1.9 1.9-5.2 5.2 5.2 5.2-1.9 1.9-5.2-5.2-5.2 5.2-1.9-1.9 5.2-5.2-5.2-5.2z',
    crown: 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5zM5 19.5h14V21H5z',
    minus: 'M4 10.5h16v3H4z',
    plus: 'M10.5 4h3v6.5H20v3h-6.5V20h-3v-6.5H4v-3h6.5z',
  };
</script>

<script lang="ts">
  interface Props {
    name: IconName;
    /** Pixel size, e.g. 20, 24 or 32. */
    size?: number;
    /** Polish label for a meaningful icon; without it the icon is decorative. */
    label?: string;
  }

  let { name, size = 24, label }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="currentColor"
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
  focusable="false"
>
  <path d={PATHS[name]} />
</svg>

<style>
  svg {
    flex: none;
  }
</style>
