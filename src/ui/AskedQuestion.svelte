<!-- The question itself, above its answers: what is asked, a button to hear it, and its picture. -->
<script lang="ts">
  import { hydrateSolids } from '../content/solids.ts';
  import type { Question } from '../types.ts';

  let { q }: { q: Question } = $props();
</script>

<div class="q">
  {@html q.q}
  {#if q.say}<button class="say" data-say={q.say} data-lang={q.lang || 'he'}>🔊 שמעו</button>{/if}
</div>
<div class="qpic" {@attach hydrateSolids}>{@html q.html ?? ''}</div>
