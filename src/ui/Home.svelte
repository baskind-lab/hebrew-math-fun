<!-- Home: the daily path, the weekly chest and the lamp on top, a greeting sign and the cuckoo clock, a magnifying glass to search with, and a fence with a gate for each subject, in front of a great window. -->
<script lang="ts">
  import { me, still } from '../core.ts';
  import { creak } from '../creak.ts';
  import { others } from '../heroes.ts';
  import { one, rnd } from '../util.ts';
  import { topicsFor } from '../grades.ts';
  import { SUB } from '../subjects.ts';
  import { TONES, searchArt } from '../art.ts';
  import { DOORS, POP, doorPic } from '../doors.ts';
  import TopBar from './TopBar.svelte';
  import Cuckoo from './Cuckoo.svelte';
  import Search from './Search.svelte';
  import DictNote from './DictNote.svelte';
  import Quest from './Quest.svelte';
  import Chest from './Chest.svelte';
  import Lamp from './Lamp.svelte';
  import Scene from './Scene.svelte';

  const p = me()!,
    doors = DOORS.filter((id) => topicsFor(SUB[id]!).length);
  let opened = $state(''),
    query = $state(''),
    /** The magnifying glass was tapped: the search is open. */
    seek = $state(false),
    /** A friend opens one of the doors a crack and looks out. */
    peek = $state<{ id: string; pic: string } | null>(null);

  const friends = others((p.avatar ?? '').replace('h:', ''));
  let nav = $state<HTMLElement>();
  $effect(() => {
    let next = setTimeout(look, 5000);
    function look() {
      next = setTimeout(look, rnd(11, 17) * 1000);
      // one surprise at a time, and only at a door that is on the screen
      if (!nav || opened || document.hidden || still() || document.getElementById('visitor')) return;
      const seen = doors.filter((_, i) => {
        const { top, bottom } = nav!.querySelectorAll('.door')[i]!.getBoundingClientRect();
        return top >= 0 && bottom <= innerHeight;
      });
      if (seen.length) peek = { id: one(seen), pic: one(friends) };
    }
    return () => clearTimeout(next);
  });

  /** The years were not kind to the name boards: which screw came loose on each door (home.css). */
  const PLAQUES = ['', 'hangs left', 'loose', 'hangs right', 'loose left', ''];
  /** What jumps out of an open door: the subject's letters, numbers or pictures, spread over the upper half circle. */
  const pops = (id: string) =>
    (POP[id] ?? []).map((t, i, all) => {
      const a = ((i + 0.5) / all.length) * Math.PI - Math.PI;
      return {
        t,
        dx: Math.round(Math.cos(a) * 70 + (Math.random() * 20 - 10)),
        dy: Math.round(Math.sin(a) * 95 - 20),
        r: Math.round(Math.random() * 60 - 30),
      };
    });
  /** Opens the door, lets its subject's things jump out, then goes in. */
  function open(e: MouseEvent, id: string) {
    if (opened === id) return e.preventDefault();
    if (e.ctrlKey || e.metaKey) return;
    creak();
    if (still()) return;
    e.preventDefault();
    opened = id;
    const from = location.hash;
    setTimeout(() => location.hash === from && (location.hash = id), 700);
  }
  function toggleSearch() {
    seek = !seek;
    query = '';
  }
</script>

<TopBar><Quest /><Chest /><Lamp /></TopBar>
<Scene />
<div class="lobby">
  <button class="ticon seek" aria-label="חיפוש נושא" aria-expanded={seek} onclick={toggleSearch}>
    {@html searchArt}
  </button>
  <h1 class="sign">שָׁלוֹם {p.name}!</h1>
  <Cuckoo />
</div>
{#if seek}<Search bind:query />{/if}
{#if !query.trim()}
  <DictNote />
  <nav bind:this={nav} class="doors" aria-label="מקצועות">
    {#each doors as id, i (id)}
      <div class="dcell">
        <a
          class={['door', { open: opened === id, ajar: peek?.id === id && !opened }]}
          href="#{id}"
          style:--a={TONES[id]!}
          style:animation-delay="{i * 60}ms"
          onclick={(e) => open(e, id)}
        >
          <span class="dframe">
            <img class="darch" src={doorPic('fence')} alt="" />
            <span class="dinside" aria-hidden="true">
              {#if opened === id}
                {#each pops(id) as x, k (k)}
                  <span
                    class="dpop"
                    style:--dx="{x.dx}px"
                    style:--dy="{x.dy}px"
                    style:--r="{x.r}deg"
                    style:animation-delay="{120 + k * 45}ms"
                  >
                    {x.t}
                  </span>
                {/each}
              {/if}
            </span>
            {#if peek?.id === id && !opened}
              <span class="dpeek" aria-hidden="true">
                <img src={peek.pic} alt="" onanimationend={() => (peek = null)} />
              </span>
            {/if}
            <span class="dleaf">
              <img class="dart" src={doorPic(id)} alt="" /><b class={['plaque', PLAQUES[i % PLAQUES.length]]}>
                {SUB[id]!.t}
              </b>
            </span>
          </span>
        </a>
      </div>
    {/each}
  </nav>
{/if}
