<!-- The world outside, the same through the window, in front of the cabin and on the journey: its picture, the light of the hour on it and on whatever is in it, the stars and the lamps at night, and what falls from the sky. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { pictureOf } from '../cabin/outdoors.ts';
  import { outside, sky } from '../cabin/weather.svelte.ts';
  import type { Season } from '../types.ts';

  let {
    season,
    scene,
    shine = 'night',
    children,
  }: {
    season: Season;
    scene: string;
    /** the picture of what shines at night */
    shine?: 'night' | 'lit';
    children?: Snippet;
  } = $props();
  const { looks, rain, snow } = $derived(outside()),
    here = $derived(looks === season); // a journey may still be in the season it began in
</script>

<div class="landscape">
  <img src={pictureOf(season, scene)} alt="" />
  {@render children?.()}
  <i class="air"></i>
  {#if sky.light === 'night'}<img class="shine" src={pictureOf(season, `${scene}-${shine}`)} alt="" />{/if}
  {#if here && (rain || snow)}<i class={['falls', { rain, snow }]}></i>{/if}
</div>
