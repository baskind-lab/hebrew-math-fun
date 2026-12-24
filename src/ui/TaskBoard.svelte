<!-- Beside the questions of a journey's task: the part it builds, and a plank for each question; enough golden ones build it. -->
<script lang="ts">
  import { me } from '../core.ts';
  import BuildScene from './BuildScene.svelte';
  import { BUILDS, NEEDED, journeyOf } from '../journey.ts';

  let { good, n }: { good: boolean[]; n: number } = $props();
  const trip = journeyOf(me()!),
    right = $derived(good.filter(Boolean).length);
</script>

<div class="board tasks">
  <div class="site"><BuildScene {trip} n={trip.n} next /></div>
  <b class="nk">{BUILDS[trip.build]!.parts[trip.n]}</b>
  <div class="planks" role="img" aria-label="{right} תשובות נכונות מתוך {NEEDED} שצריך">
    {#each { length: n }, i (i)}<i class={{ on: good[i], off: good[i] === false }}></i>{/each}
  </div>
  <div class="sqlab">{right < NEEDED ? `צריך עוד ${NEEDED - right} נכונות בניסיון ראשון` : 'החלק ייבנה! ✨'}</div>
</div>
