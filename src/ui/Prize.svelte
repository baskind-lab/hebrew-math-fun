<!-- The squishy of a finished round: won (tap to squish), or almost. -->
<script lang="ts">
  import { squish, squishySVG, type Squishy } from '../squishy.ts';

  let { sq, got = true }: { sq: Squishy; got?: boolean } = $props();
</script>

<div class="board sqb done">
  {#if got}
    <button class="sqwrap" aria-label="למעוך את הסקווישי" onclick={(e) => squish(e.currentTarget)}>
      {@html squishySVG(sq, 10)}
    </button>
    <div class="sqlab">זכית ב־<b>{sq.name}</b>! לחצו כדי למעוך 🧸</div>
  {:else}
    <div class="sqwrap">{@html squishySVG(sq, 4)}</div>
    <div class="sqlab">עוד קצת וזוכים בסקווישי! 💪</div>
  {/if}
</div>
