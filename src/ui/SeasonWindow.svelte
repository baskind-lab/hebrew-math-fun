<!-- The great window of the home screen, with the weather outside (weather.svelte.ts); something of the season or of a holiday stands on its sill; the clock and the sign hang in front of it. -->
<script lang="ts">
  import { rnd } from '../util.ts';
  import { outside } from '../cabin/weather.svelte.ts';
  import { onSill } from '../cabin/window-sill.ts';

  const VIEWS = import.meta.glob<string>('../images/views/{winter,spring,summer,autumn}.webp', {
    eager: true,
    import: 'default',
  });
  /** What flies or falls outside: snow is drawn by the styles. */
  const OUT = {
    winter: [],
    spring: ['🦋', '🐝', '🦋'],
    summer: ['🦋', '🐝'],
    autumn: ['🍂', '🍁', '🍂', '🍁', '🍂', '🍁'],
  };

  /** The candles from the first that is lit, on the right; the tall one in the middle lights them all. */
  const CANDLES = [4, 8, 7, 6, 5, 3, 2, 1, 0];
  const { looks, snow, rain } = $derived(outside()),
    sill = $derived(onSill()),
    night = document.documentElement.classList.contains('night');
</script>

<div aria-hidden="true" class={['window', looks, { rain, snow }]}>
  <div class="view" style:background-image="url({VIEWS[`../images/views/${looks}.webp`]})"></div>
  {#if night}<i class="moon"></i>{/if}
  {#each rain ? [] : OUT[looks] as thing, i (i)}
    <span class="out" style:top="{rnd(5, 60)}%" style:animation-delay="{-i * 2.3}s">{thing}</span>
  {/each}
  <div class={['sill', sill.thing]}>
    <img src={sill.pic} alt="" />
    {#if sill.thing === 'winter'}<i class="steam"></i>{/if}
    {#each sill.thing === 'hanukkah' ? CANDLES.slice(0, sill.day + 1) : [] as i (i)}
      <i
        class="candle"
        style:left="{4.2 + i * 11.27}%"
        style:top="{i === 4 ? 9 : 18.6}%"
        style:animation-delay="{-i * 0.3}s"
      ></i>
    {/each}
  </div>
</div>
