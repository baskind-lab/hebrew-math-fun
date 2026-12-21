<!-- One button per school stage, the current one marked. -->
<script lang="ts">
  import { GRADES } from '../core.ts';

  let { cur, pick }: { cur?: number; pick: (gr: number) => void } = $props();
</script>

<div class="grades">
  {#each GRADES as g, i (i)}
    <button data-gr={i} class={{ on: i === cur }} aria-pressed={i === cur} onclick={() => pick(i)}>{g}</button>
  {/each}
</div>
