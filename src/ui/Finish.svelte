<!-- The end of a round (practice, balloons or the time challenge): the squishy won, a word of praise, the score, and what next. -->
<script lang="ts">
  import type { Squishy } from '../cabin/squishy.ts';
  import type { Subject, Topic } from '../types.ts';
  import { bookArt } from '../cabin/drawings.ts';
  import { bonusOf, startMode } from '../arcade.ts';
  import TopBar from './TopBar.svelte';
  import Prize from './Prize.svelte';

  let {
    back,
    title,
    sq,
    got = true,
    msg,
    score,
    best,
    note = '',
    bonus,
    learn,
    again,
  }: {
    back: string;
    title: string;
    sq: Squishy;
    got?: boolean;
    msg: string;
    score: string;
    /** the record so far (the time challenge) */
    best?: number;
    /** a word on top, like the cuckoo's call for a break */
    note?: string;
    /** after practice: one bonus game for this topic, once today's path is done */
    bonus?: { s: Subject; t: Topic };
    /** the topic whose learn page helps after a hard round; otherwise the way home is offered */
    learn?: string;
    again: () => void;
  } = $props();
  const game = $derived(bonus && bonusOf(bonus.s, bonus.t));
</script>

<TopBar {back} {title} />
<div class="game">
  {#if note}<div class="tip restnote">{note}</div>{/if}
  <div class="picwrap"><Prize {sq} {got} /></div>
  <div class="panel center">
    <h1>{msg}</h1>
    <div class="score">{score}</div>
    {#if best != null}<div class="q">🏆 השיא: <b>{best}</b></div>{/if}
    <button class="btn2" id="again" onclick={again}> שוב 🔁 </button><a
      class="btn2 alt"
      href="#{learn ? `${learn}-learn` : ''}"
    >
      {@html learn ? `${bookArt} לומדים` : '🏠 ראשי'}
    </a>
    {#if game === 'locked'}
      <p class="hint">🔒 אחרי המסלול היומי נפתח כאן משחק בונוס</p>
    {:else if game && bonus}
      <button class="lgo bonus" data-mode={game.kind} onclick={() => startMode(bonus.s, bonus.t, game.kind, back)}>
        {game.label}
      </button>
    {/if}
  </div>
</div>
