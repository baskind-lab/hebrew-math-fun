<!-- A player's grade, on their card in "who plays"; parents change it (behind the lock). -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { GRADES, grOf } from '../core.ts';
  import { satchelArt } from '../art.ts';
  import { adultGate } from '../gate.ts';
  import { setGrade } from '../grades.ts';
  import type { Player } from '../types.ts';
  import GradePick from './GradePick.svelte';

  let { p }: { p: Player } = $props();
  let dlg = $state<HTMLDialogElement>(),
    gr = $state(untrack(() => grOf(p))); // the card is drawn for one player

  async function pick(g: number) {
    dlg!.close();
    if (g === gr || !(await adultGate())) return;
    setGrade(p, (gr = g));
  }
</script>

<button class="btn2 alt gradeb" id="grade" onclick={() => dlg!.showModal()}>{@html satchelArt} {GRADES[gr]}</button>
<dialog class="flagd" bind:this={dlg}>
  <form method="dialog">
    <h2>{@html satchelArt} באיזו כיתה?</h2>
    <p class="sub">הכיתה קובעת אילו נושאים מופיעים ומאיזו רמה מתחילים.</p>
    <GradePick cur={gr} {pick} />
    <button class="btn2 alt" value="">ביטול</button>
  </form>
</dialog>
