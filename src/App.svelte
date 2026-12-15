<script lang="ts">
  // Screen router: renders the screen for the current game phase.
  // Flow: Main (setup) → Draw → Voting → Results → Draw (next round) or Main.
  import { initBackButton } from './lib/state/back';
  import { game } from './lib/state/game.svelte';
  import Draw from './screens/Draw.svelte';
  import Main from './screens/Main.svelte';
  import Results from './screens/Results.svelte';
  import Voting from './screens/Voting.svelte';

  $effect(() => initBackButton());
</script>

{#if game.phase === 'setup'}
  <Main />
{:else if game.phase === 'draw'}
  <Draw />
{:else if game.phase === 'voting'}
  <Voting />
{:else}
  <Results />
{/if}
