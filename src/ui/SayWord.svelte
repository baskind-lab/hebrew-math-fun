<!-- Saying the English word: right → on; almost → hear it again and retry; after two tries the child may move on. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { speak } from '../device/voice.ts';
  import { hearSay } from '../device/speech.ts';
  import { G, correct, miss } from '../round.ts';
  import type { Question } from '../types.ts';

  let { q, children }: { q: Question; children: Snippet } = $props();
  let listening = $state(false),
    tries = $state(0),
    fb = $state(''),
    heard = $state('');

  async function say() {
    if (G!.busy) return;
    listening = true;
    const r = await hearSay('en', q.ans as string);
    if (G?.q !== q) return;
    listening = false;
    if (r.score >= 0.99) return correct();
    miss();
    tries++;
    heard = r.heard;
    fb = !heard ? 'לֹא שָׁמַעְתִּי – מְדַבְּרִים קָרוֹב וּבְקוֹל 🙂' : `${r.score >= 0.6 ? 'כִּמְעַט! 👏' : 'נַסּוּ שׁוּב 🙂'} שָׁמַעְתִּי: `;
    if (heard) setTimeout(() => G?.q === q && speak(q.ans as string, 'en'), 600);
  }
</script>

<div class="kbc">
  <button class="talkb" id="sayb" disabled={listening} onclick={say}>
    {listening ? '👂 מַקְשִׁיבִים...' : tries ? '🎙️ שׁוּב' : '🎙️ אוֹמְרִים'}
  </button>
  {#if tries >= 2}<button class="hintb" id="saynext" onclick={() => G!.busy || correct()}>⏭️ הַלְאָה</button>{/if}
</div>
<div id="fb" class="fb" aria-live="polite">
  {fb}{#if heard}<b dir="ltr">{heard}</b>{/if}
</div>
{@render children()}
