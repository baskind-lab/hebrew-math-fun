<!-- The place of a journey: the view, what is built so far, the part that has just come (or broke), and the hero. -->
<script lang="ts">
  import { at, pictureOf, viewOf } from '../cabin/outdoors.ts';
  import { TASKS, seasonOf } from '../journey.ts';
  import type { Player } from '../types.ts';
  import Landscape from './Landscape.svelte';
  import Walker from './Walker.svelte';

  let {
    trip,
    n,
    broke = false,
    next = false,
    dream = false,
  }: {
    trip: NonNullable<Player['trip']>;
    /** parts to show */
    n: number;
    /** the next part came and did not hold */
    broke?: boolean;
    /** the part to be earned now glimmers in its place */
    next?: boolean;
    /** all of it is shown for a moment, as it will be */
    dream?: boolean;
  } = $props();
  const season = $derived(seasonOf(trip)),
    view = $derived(viewOf(season, trip.build)),
    pic = $derived((part: string | number) => pictureOf(season, `${trip.build}-${part}`)),
    done = $derived(n === TASKS),
    /** the grass or the snow in front of the hero says little: most of it stays below the frame */
    ground = $derived(Math.max(0, 95 - view.hero[1])),
    /** the mill starts small: the view is close at first, and moves away as it grows */
    near = $derived(trip.build === 'mill' && !dream ? 1 + 0.6 * Math.max(0, 1 - n / 7) : 1),
    before = $derived(view.parts.slice(0, dream ? TASKS : n + +broke));
</script>

<div class="soil" style:--ground="{ground}%" style:scale={near}>
  <Landscape {season} scene={trip.build} shine={done || dream ? 'lit' : 'night'}>
    {#each before as place, i (i)}
      <img class={['part', { broke: i === n }]} src={pic(i + 1)} alt="" style={at(place)} />
    {/each}
    {#if next && !broke && !done && !dream}
      <img class="part next" src={pic(n + 1)} alt="" style={at(view.parts[n]!)} />
    {/if}
    {#if (done || dream) && view.sails}
      {const [x, y, w] = $derived(view.sails)}
      <img class="sails" src={pic('sails')} alt="" style="left:{x}%;top:{y}%;width:{w}%" />
    {/if}
    <Walker at={done ? view.end : view.hero} walks={false} cheer={done} />
    {#if done && view.front}<img class="part" src={pic('front')} alt="" style={at(view.front)} />{/if}
  </Landscape>
</div>
