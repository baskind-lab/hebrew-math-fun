<!-- Writing with the pencil: tracing, copying what the computer writes, or writing freely. The device checks, or the child does. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fontsReady, padSetup, readsAs, checkCopy, checkTrace, type Pad } from '../content/letter-tracing.ts';
  import { G, correct, miss } from '../round.ts';
  import type { Question } from '../types.ts';

  let { q, children }: { q: Question; children: Snippet } = $props();
  let pad: Pad | undefined,
    fb = $state(''),
    self = $state(false); // the child compares with the answer

  function begin(el: HTMLElement) {
    void fontsReady(q.script).then(() => {
      if (el.isConnected) pad = padSetup(el, q);
    });
  }
  function clear() {
    pad?.clear();
    fb = '';
    self = false;
  }
  async function check() {
    if (G!.busy || !pad) return;
    self = false;
    if (!pad.strokes.length) return (fb = 'עוד לא כתבתם 🙂');
    if (q.mode === 'trace') {
      const r = checkTrace(q.target!, pad);
      fb = r.say;
      return r.ok ? correct() : miss();
    }
    if (q.mode !== 'copy' && q.target!.length > 1) return (self = true);
    G!.busy = true; // the network reads the letter
    const r = q.mode === 'copy' ? await checkCopy(q.target!, pad) : await readsAs(q.target!, pad);
    if (G?.q !== q) return;
    G.busy = false;
    if (!r) return (self = true);
    fb = r.say;
    if (r.ok) return correct();
    miss();
    pad.clear();
  }
  function selfCheck(ok: boolean) {
    if (G!.busy) return;
    self = false;
    fb = '';
    if (ok) return correct();
    miss(false);
    pad!.clear();
  }
</script>

<div class="pad" {@attach begin}><canvas id="padbg"></canvas><canvas id="padink"></canvas></div>
<div id="fb" class={['fb', { self }]} aria-live="polite">
  {#if self}
    הַתְּשׁוּבָה: <b class="nk">{q.target}</b><br />הַאִם כָּתַבְתָּ נָכוֹן?
    <button class="say" onclick={() => selfCheck(true)}>✅ כֵּן</button><button
      class="say"
      data-no
      onclick={() => selfCheck(false)}
    >
      ❌ לֹא – נְנַסֶּה שׁוּב
    </button>
  {:else}{fb}{/if}
</div>
{@render children()}
<div class="kbc">
  <button class="bs" data-clr onclick={clear}>🧽 נַקֵּה</button>
  <button class="hintb" data-undo onclick={() => pad?.undo()}>↩️ בַּטֵּל</button>
  {#if q.mode === 'copy'}<button class="hintb" data-demo onclick={() => pad?.demo()}>👀 שוב</button>{/if}
  <button class="okb" data-chk onclick={check}>✔ בְּדִיקָה</button>
</div>
