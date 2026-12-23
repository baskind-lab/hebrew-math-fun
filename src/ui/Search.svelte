<!-- 🔍 The search on the home screen, opened by the magnifying glass: a slot in the wall; what is found hangs in place of the doors. -->
<script lang="ts">
  import { TONES } from '../cabin/drawings.ts';
  import { GRADES } from '../core.ts';
  import { search, type Hit } from '../search.ts';
  import TopicSign from './TopicSign.svelte';

  let { query = $bindable('') }: { query?: string } = $props();
  const MAX = 12,
    found = $derived(search(query)),
    stages = ([, t]: Hit) => {
      const [a, b] = t.gr ?? [2, 5];
      return a === b ? GRADES[a] : `${GRADES[a]} – ${GRADES[b]}`;
    };
</script>

<input
  class="find"
  type="search"
  placeholder="מה מחפשים? כפל, שעון, חיות…"
  aria-label="חיפוש נושא"
  maxlength="30"
  bind:value={query}
  {@attach (el) => el.focus()}
/>

{#snippet hits(list: Hit[], stage: boolean)}
  <div class="topics">
    {#each list.slice(0, MAX) as h (`${h[0].id}-${h[1].id}`)}
      {const [s, t] = $derived(h)}
      <div class="hit-tone" style:--a={TONES[s.id]!}>
        <TopicSign
          ic={t.ic}
          name={t.t}
          small={stage ? stages(h) : s.t}
          learn="{s.id}-{t.id}-learn"
          play="{s.id}-{t.id}"
        />
      </div>
    {/each}
  </div>
{/snippet}

{#if query.trim()}
  <div aria-live="polite">
    {#if found.mine.length}
      {@render hits(found.mine, false)}
    {:else if found.others.length}
      <p class="panel center">לא מצאתי בכיתה שלך, אבל יש בכיתות אחרות:</p>
      {@render hits(found.others, true)}
    {:else}
      <p class="panel center">לא מצאתי. אפשר לנסות מילה אחרת, או רק את ההתחלה שלה 🙂</p>
    {/if}
  </div>
{/if}
