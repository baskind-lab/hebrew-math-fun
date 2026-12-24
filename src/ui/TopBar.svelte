<!-- The top of every screen of a child who is in: the cabin's eave, with the player's menu. -->
<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import { me } from '../core.ts';
  import Eave from './Eave.svelte';
  import PlayerMenu from './PlayerMenu.svelte';

  const rest: ComponentProps<typeof Eave> = $props();
  const p = me()!;
</script>

{#snippet player()}<PlayerMenu {p} />{/snippet}
<Eave {...rest} {player} />
