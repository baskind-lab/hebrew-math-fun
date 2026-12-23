<!-- A practice round: the progress bar, the squishy that grows with every right answer, and the question with its kind of answer. -->
<script lang="ts">
  import { tick, type Component, type Snippet } from 'svelte';
  import { speak } from '../device/voice.ts';
  import { render } from '../app.ts';
  import { flagHTML } from '../feedback.ts';
  import { buddySeat } from '../cabin/effects.ts';
  import { G, nextQuestion } from '../round.ts';
  import { hydrateSolids } from '../content/solids.ts';
  import { SQ_STEPS, newSquishy, squish, squishySVG, wobble } from '../cabin/squishy.ts';
  import type { Question } from '../types.ts';
  import Logo from './Logo.svelte';
  import Choices from './Choices.svelte';
  import DrawLetter from './DrawLetter.svelte';
  import HowToSolve from './HowToSolve.svelte';
  import PutInOrder from './PutInOrder.svelte';
  import PayWithCoins from './PayWithCoins.svelte';
  import SayWord from './SayWord.svelte';
  import WriteWord from './WriteWord.svelte';

  /** How each kind of question is answered; a question with no kind has options to choose from. */
  const ANSWERS: Record<NonNullable<Question['type']>, Component<{ q: Question; children: Snippet }>> = {
    draw: DrawLetter,
    order: PutInOrder,
    pay: PayWithCoins,
    say: SayWord,
    write: WriteWord,
  };
  const r = G!;
  let q = $state.raw(nextQuestion()),
    asked = $state(r.i), // the bar moves when a question opens
    parts = $state(r.i), // the squishy grows when it is answered
    missed = $state(false), // a wrong try at this question: help is offered
    board = $state<HTMLElement>();
  const Answer = $derived(q.type ? ANSWERS[q.type] : Choices);

  $effect(() => {
    if (!q.say || q.noAuto) return;
    const { say, lang } = q,
      id = setTimeout(() => speak(say, lang || 'he'), 300);
    return () => clearTimeout(id);
  });
  r.onRight = async () => {
    parts = r.i;
    setTimeout(next, 1100);
    await tick();
    if (board) wobble(board);
  };
  /** The one that burst does not come back: the next right answer brings another. */
  const another = () => void (r.sq = newSquishy());
  r.onMiss = () => (missed = true);
  function next() {
    if (location.hash !== '#game' || G !== r || r.done || !board?.isConnected) return;
    if (r.i >= r.n) {
      r.done = r.fresh = true;
      return render();
    }
    q = nextQuestion();
    missed = false;
    asked = r.i;
  }
</script>

<h1 class="sr">{r.s.t} – {r.t.t}</h1>
<div class="top">
  <a class="back" href="#{r.back}" aria-label="יציאה">✕</a>
  <Logo />
  <div class="bar"><i style:width="{(asked / r.n) * 100}%"></i></div>
  {@html flagHTML()}
</div>
<div class="game">
  <div class="picwrap">
    <div class="board sqb" {@attach buddySeat}>
      <button class="sqwrap" aria-label="למעוך את הסקווישי" bind:this={board} onclick={(e) => squish(e, r.sq, another)}>
        {@html squishySVG(r.sq, parts)}
      </button>
      <div class="sqlab">{parts ? `נוסף: ${SQ_STEPS[parts - 1]} ✨` : 'כל תשובה נכונה = חלק חדש 🧸'}</div>
    </div>
  </div>
  <div class="panel" id="qp">
    {#key q}
      <div class="q">
        {@html q.q}
        {#if q.say}<button class="say" data-say={q.say} data-lang={q.lang || 'he'}>🔊 שמעו</button>{/if}
      </div>
      <div class="qpic" {@attach hydrateSolids}>{@html q.html ?? ''}</div>
      <Answer {q}>
        {#if missed}<HowToSolve {q} />{/if}
      </Answer>
    {/key}
  </div>
</div>
