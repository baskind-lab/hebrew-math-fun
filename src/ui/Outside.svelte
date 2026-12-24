<!-- The first screen: the hero in front of the cabin. In through the door to the subjects, or away on a journey. -->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { creak } from '../cabin/door-creak.ts';
  import { WIDE, at, cabinScene, pictureOf, viewOf, type CabinView } from '../cabin/outdoors.ts';
  import { outside } from '../cabin/weather.svelte.ts';
  import { still } from '../core.ts';
  import TopBar from './TopBar.svelte';
  import Walker from './Walker.svelte';

  const wide = new MediaQuery(WIDE),
    { looks, snow } = $derived(outside()),
    scene = $derived(cabinScene(wide.current)),
    view = $derived(viewOf<CabinView>(looks, scene));
  let to = $state<'door' | 'away'>();

  /** The hero walks there first. */
  function walk(e: MouseEvent, where: 'door' | 'away') {
    if (where === 'door') creak();
    if (still() || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (to) return;
    to = where;
    const { hash } = e.currentTarget as HTMLAnchorElement;
    setTimeout(() => location.hash === '#outside' && (location.hash = hash), 1300);
  }
</script>

<TopBar />
<h1 class="sr">מחוץ לבקתה</h1>
<div class={['outside', { snow }]}>
  <div class={['vista', { wide: wide.current }]} style:background-image="url({pictureOf(looks, scene)})">
    <a class="way in" href={'#'} style={at(view.enter)} aria-label="נכנסים לבקתה" onclick={(e) => walk(e, 'door')}></a>
    <a class="way" href="#journey" style={at(view.leave)} aria-label="יוצאים למסע" onclick={(e) => walk(e, 'away')}></a>
    <Walker at={to ? view[to] : view.hero} walks={!!to} />
  </div>
</div>
