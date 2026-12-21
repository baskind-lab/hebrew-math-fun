<!-- The daily path: three short stops, each done once today; all three earn the bonus. -->
<script lang="ts">
  import { me } from '../core.ts';
  import { BONUS, LABEL, doneToday, nameOf, pathOf } from '../daily.ts';
  import TopBar from './TopBar.svelte';

  const p = me()!,
    stops = pathOf(p);
</script>

<TopBar back="" title="המסלול היומי" />
<div class="panel">
  <p class="center">שלוש תחנות קצרות – וכל המסלול: +{BONUS} 🪙</p>
  <ol class="path">
    {#each stops as [kind, k] (k)}
      {const done = $derived(doneToday(p, k))}
      <li class={{ done }}>
        <small>{LABEL[kind]}</small><b>{nameOf(k)}</b>
        {#if done}<span>✔ בוצע</span>{:else}<a class="btn2" href="#{k}-play">🎮 יוצאים לדרך</a>{/if}
      </li>
    {/each}
  </ol>
</div>
