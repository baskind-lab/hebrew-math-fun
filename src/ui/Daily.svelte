<!-- The daily path: a trail on an old map, with three short stops, each done once today; the chest at its end opens when all are. -->
<script lang="ts">
  import { chestArt, coinArt, pencilArt, topicIcon } from '../cabin/drawings.ts';
  import { me } from '../core.ts';
  import { BONUS, LABEL, doneToday, pathOf, topicOf } from '../daily.ts';
  import { avHTML } from '../cabin/heroes.ts';
  import TopBar from './TopBar.svelte';

  const p = me()!,
    stops = pathOf(p).map(([kind, k]) => ({ kind, k, done: doneToday(p, k), ...topicOf(k)! })),
    /** the child stands at the first stop that is not done; at the chest when all are */
    here = (stops.findIndex((s) => !s.done) + stops.length + 1) % (stops.length + 1);
</script>

{#snippet trail(done: boolean)}
  <svg class={['trail', { done }]} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M88 0C88 26 74 20 50 20S12 14 12 40" />
  </svg>
{/snippet}
{#snippet child()}<span class="here" aria-hidden="true">{@html avHTML(p.avatar, 52)}</span>{/snippet}

<TopBar back="" title="המסלול היומי" />
<div class="panel">
  <ol class="path">
    {#each stops as { kind, k, done, ic, t }, i (k)}
      <li class={{ done }}>
        <span class="spot">
          {@html topicIcon(ic)}{#if i === here}{@render child()}{/if}
        </span>
        <div>
          <small>{LABEL[kind]}</small><b>{t}</b>
          {#if done}<span>✔ בוצע</span>{:else}<a class="btn2" href="#{k}-play">{@html pencilArt} מתרגלים</a>{/if}
        </div>
        {@render trail(done)}
      </li>
    {/each}
    <li class="prize">
      <span class="spot">
        {@html chestArt(here === stops.length)}{#if here === stops.length}{@render child()}{/if}
      </span>
      <div><small>בסוף המסלול</small><b>+{BONUS} {@html coinArt}</b></div>
    </li>
  </ol>
</div>
