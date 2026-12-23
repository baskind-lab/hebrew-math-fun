<!-- 💡 "How do I solve it?" after a mistake: a chalkboard that shows the way, one more step at every tap. -->
<script lang="ts">
  import { tick } from 'svelte';
  import { grOf, still } from '../core.ts';
  import { speak } from '../device/voice.ts';
  import { explain } from '../content/explain.ts';
  import { spoken } from '../content/solution-steps.ts';
  import type { Question } from '../types.ts';

  let { q }: { q: Question } = $props();
  const steps = $derived(explain(q));
  let shown = $state(0),
    box = $state<HTMLElement>();

  async function more() {
    shown++;
    if (grOf() <= 1) speak(spoken(steps[shown - 1]!)); // for children who do not read yet
    await tick();
    see(box!);
  }
  /** On a phone the child may be down at the keyboard: the button and every new step come into sight. */
  const see = (el: HTMLElement) => el.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
</script>

{#if steps.length}
  <div class="how" bind:this={box} {@attach see}>
    {#if shown}
      <ol class="slate" aria-live="polite">
        {#each steps.slice(0, shown) as s, i (i)}
          <li>
            <div>{@html s}</div>
            <button data-say={spoken(s)} aria-label="להקריא את הצעד">🔊</button>
          </li>
        {/each}
      </ol>
    {/if}
    {#if shown < steps.length}
      <button class="btn2 alt" id="how" onclick={more}>{shown ? 'עוד צעד ⬇️' : '💡 איך פותרים?'}</button>
    {/if}
  </div>
{/if}
