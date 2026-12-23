<!-- The squishy of a finished round: won (tap to squish), or almost. -->
<script lang="ts">
  import { me } from '../core.ts';
  import { squish, squishySVG, type Squishy } from '../cabin/squishy.ts';

  let { sq, got = true }: { sq: Squishy; got?: boolean } = $props();
  let whole = $state(me()!.squishies.some((s) => s.id === sq.id));
</script>

<div class="board sqb done">
  {#if got}
    <button
      class={['sqwrap', { burst: !whole }]}
      aria-label="למעוך את הסקווישי"
      onclick={(e) => squish(e, sq, () => (whole = false))}
    >
      {@html squishySVG(sq, 10)}
    </button>
    <div class="sqlab">
      {#if whole}זכית ב־<b>{sq.name}</b>! לחצו כדי למעוך 🧸{:else}פּוּף! {sq.name} התפוצץ 💥{/if}
    </div>
  {:else}
    <div class="sqwrap">{@html squishySVG(sq, 4)}</div>
    <div class="sqlab">עוד קצת וזוכים בסקווישי! 💪</div>
  {/if}
</div>
