<!-- Home: a greeting sign with the cuckoo clock, a wooden door for each subject, the daily path and the weekly chest. -->
<script lang="ts">
  import { me, still } from '../core.ts';
  import { topicsFor } from '../grades.ts';
  import { SUB } from '../subjects.ts';
  import { TONES } from '../art.ts';
  import { DOORS, DOOR_DEFS, POP, WOODS, archSVG, doorSVG } from '../doors.ts';
  import TopBar from './TopBar.svelte';
  import Cuckoo from './Cuckoo.svelte';
  import Quest from './Quest.svelte';
  import Chest from './Chest.svelte';

  const p = me()!,
    doors = DOORS.filter((id) => topicsFor(SUB[id]!).length);
  let opened = $state('');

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
    if (still() || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    opened = id;
    const h = location.hash;
    setTimeout(() => location.hash === h && (location.hash = id), 1300);
  }
</script>

<TopBar />
<div class="lobby">
  <p class="sign">שָׁלוֹם {p.name}!<br />לְאֵיזוֹ דֶּלֶת נִכְנָסִים?</p>
  <Cuckoo />
</div>
<nav class="doors" aria-label="מקצועות">
  {@html DOOR_DEFS}
  {#each doors as id, i (id)}
    <div class="dcell">
      <a
        class={['door', { open: opened === id }]}
        href="#{id}"
        style:--a={TONES[id]!.a}
        style:--wood={WOODS[i % WOODS.length]}
        style:animation-delay="{i * 60}ms"
        onclick={(e) => open(e, id)}
      >
        <span class="dframe">
          {@html archSVG(i)}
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
          <span class="dleaf">
            {@html doorSVG(i)}<b class="plaque" style:--tilt="{[-2, 1.5, -1, 2][i % 4]}deg">{SUB[id]!.t}</b>
          </span>
        </span>
      </a>
    </div>
  {/each}
</nav>
<Quest />
<Chest />
