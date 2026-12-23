<!-- Building a sentence: tap the word tiles in the right order; a tap on a word in the line puts it back. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { shake } from '../util.ts';
  import { tone } from '../core.ts';
  import { speak } from '../device/voice.ts';
  import { G, correct, miss } from '../round.ts';
  import type { Question } from '../types.ts';

  let { q, children }: { q: Question; children: Snippet } = $props();
  const tiles = () => q.tiles!.map((w, i) => ({ w, i }));
  let line = $state.raw<{ w: string; i: number }[]>([]),
    left = $state.raw(tiles()),
    ok = $state(false),
    fb = $state(''),
    el = $state<HTMLElement>();

  function add(i: number) {
    if (G!.busy) return;
    line = [...line, left.find((t) => t.i === i)!];
    left = left.filter((t) => t.i !== i);
    tone([[700, 0.05]]);
    if (!left.length) check();
  }
  function back(i: number) {
    if (G!.busy) return;
    left = [...left, line.find((t) => t.i === i)!];
    line = line.filter((t) => t.i !== i);
  }
  function check() {
    if (q.alts!.includes(line.map((t) => t.w).join(' '))) {
      ok = true;
      speak(q.target!);
      return correct();
    }
    miss();
    shake(el!);
    fb = 'נַסּוּ סֵדֶר אַחֵר 🙂';
  }
  function reset() {
    if (G!.busy) return;
    line = [];
    left = tiles();
  }
</script>

<div class={['sline', 'nk', { okt: ok }]} id="line" bind:this={el}>
  {#each line as t (t.i)}
    <button class="wtile in" onclick={() => back(t.i)}>{t.w}</button>
  {:else}
    <span class="ph">לַחֲצוּ עַל הַמִּלִּים לְפִי הַסֵּדֶר 👇</span>
  {/each}
  {#if !left.length}<span class="dotend">.</span>{/if}
</div>
<div id="fb" class="fb" aria-live="polite">{fb}</div>
{@render children()}
<div class="tiles nk" id="tiles">
  {#each left as t (t.i)}<button class="wtile" onclick={() => add(t.i)}>{t.w}</button>{/each}
</div>
<div class="kbc"><button class="bs" data-clr onclick={reset}>🔄 מֵהַהַתְחָלָה</button></div>
