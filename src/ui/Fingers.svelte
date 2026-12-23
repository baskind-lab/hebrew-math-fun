<!-- 🖐️ Answering with fingers: a small mirror from the camera, the number it counts, and tell() once the number is held for a moment. -->
<script lang="ts" module>
  /** The mirror stays open from one question to the next. */
  let open = $state(false);
</script>

<script lang="ts">
  import { steady, watchFingers } from '../device/fingers.ts';

  let { tell }: { tell: (n: number) => void } = $props();
  let count = $state<number>(),
    trouble = $state(false);

  function mirror(video: HTMLVideoElement) {
    const stop = new AbortController(),
      held = steady((n) => tell(n));
    trouble = false;
    count = undefined;
    watchFingers(
      video,
      (n) => {
        count = n;
        held(n, performance.now());
      },
      stop.signal,
    ).catch((why) => {
      if (stop.signal.aborted) return;
      console.warn(why);
      trouble = true;
      open = false;
    });
    return () => stop.abort();
  }
</script>

<div class="fingers">
  {#if open}
    <!-- svelte-ignore a11y_media_has_caption -->
    <video {@attach mirror} muted playsinline></video>
    <b aria-live="polite">{count === undefined ? '⏳' : count || '🖐️'}</b>
  {/if}
  <button class="talkb" id="fingers" onclick={() => (open = !open)}>
    {open ? '✕ סוֹגְרִים מַצְלֵמָה' : '🖐️ עוֹנִים בָּאֶצְבָּעוֹת'}
  </button>
  {#if trouble}<p class="hint">אין גישה למצלמה. אפשר לאשר אותה בהגדרות הדפדפן, או לענות בלחיצה.</p>{/if}
</div>
