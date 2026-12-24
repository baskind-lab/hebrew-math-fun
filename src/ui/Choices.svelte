<!-- Answering by choosing: four options, by tap, by the keys 1–4, or said aloud. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { canTalk, listen } from '../device/speech.ts';
  import { G, correct, miss } from '../round.ts';
  import type { Question } from '../types.ts';
  import Options from './Options.svelte';

  let { q, children }: { q: Question; children: Snippet } = $props();
  let marks = $state<Record<number, 'ok' | 'no'>>({}),
    fb = $state(''),
    why = $state(false), // the feedback explains the mistake (with nikud)
    listening = $state(false);

  function pick(i: number) {
    const o = q.opts![i];
    if (!o || G!.busy) return;
    if (o.v === q.ans) {
      marks[i] = 'ok';
      return correct();
    }
    marks[i] = 'no';
    miss();
    if (o.why) {
      fb = o.why;
      why = true;
    }
  }
  async function talk() {
    listening = true;
    const i = await listen(q.talk!, q.opts!);
    if (G?.q !== q) return;
    listening = false;
    if (q.opts![i]) return pick(i);
    fb = 'לא שמעתי טוב – נסו שוב 🙂';
    why = false;
  }
  function key(e: KeyboardEvent) {
    if (/^[1-6]$/.test(e.key)) pick(Number(e.key) - 1);
  }
</script>

<svelte:window onkeydown={key} />
<Options opts={q.opts!} {marks} {pick} />
{#if q.talk && canTalk}
  <button class="talkb" id="talk" disabled={listening} onclick={talk}>
    {listening ? '👂 מקשיבים...' : '🎙️ אומרים בקול'}
  </button>
{/if}
<div id="fb" class={['fb', { nk: why }]} aria-live="polite">{fb}</div>
{@render children()}
