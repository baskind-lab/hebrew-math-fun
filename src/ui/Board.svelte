<!-- A subject's board: a sign for each topic with "learn" and "practise"; boards inside it (finance, thinking) and its schoolbooks too. -->
<script lang="ts">
  import { grOf, me, still } from '../core.ts';
  import { TONES, topicIcon } from '../art.ts';
  import { seriesName } from '../books.ts';
  import { topicsFor } from '../grades.ts';
  import { PART_OF, SUB } from '../subjects.ts';
  import type { Subject } from '../types.ts';
  import TopBar from './TopBar.svelte';

  let { s }: { s: Subject } = $props();
  const lv = me()?.lv ?? {},
    topics = $derived(topicsFor(s)),
    tn = $derived(TONES[s.id]!),
    next = $derived(topics.findIndex((t) => !lv[`${s.id}-${t.id}`])),
    books = $derived(s.topics.some((t) => t.book && t.gr?.[0] === grOf())),
    // a board inside the subject: learn its topics one by one, or practise them all mixed
    inner = $derived(
      Object.entries(PART_OF)
        .filter(([id, parent]) => parent === s.id && topicsFor(SUB[id]!).length)
        .map(([id]) => SUB[id]!),
    );
  const level = (id: string) => Math.floor(lv[`${s.id}-${id}`] ?? 0);

  let swinging = $state('');
  /** The sign swings on its nails, then the page opens. */
  function open(e: MouseEvent, sign: string) {
    if (still()) return;
    e.preventDefault();
    swinging = sign;
    const to = (e.currentTarget as HTMLAnchorElement).hash,
      h = location.hash;
    setTimeout(() => location.hash === h && (location.hash = to), 300);
  }
</script>

{#snippet sign(id: string, ic: string, name: string, learn: string, play?: string, badge?: string)}
  <div class={['topic', { swing: swinging === id }]}>
    {#if badge}<span
        class={['tlv', { next: badge === 'next' }]}
        aria-label={badge === 'next' ? undefined : `שלב ${badge}`}
      >
        {badge === 'next' ? '👣 הבא' : `⭐ ${badge}`}
      </span>{/if}
    {@html topicIcon(s.id, id, ic)}<b>{name}</b>
    <div class="two">
      {#if play}
        <a class="learn" href="#{learn}" onclick={(e) => open(e, id)}><span aria-hidden="true">📖</span>לוֹמְדִים</a>
        <a class="play" href="#{play}-play" onclick={(e) => open(e, id)}><span aria-hidden="true">🎮</span>מְתַרְגְּלִים</a>
      {:else}
        <a class="learn" href="#{learn}" onclick={(e) => open(e, id)}><span aria-hidden="true">📘</span>נִכְנָסִים</a>
      {/if}
    </div>
  </div>
{/snippet}

<TopBar back={PART_OF[s.id] ?? ''} title={s.t} />
<div class="topics" style:--a={tn.a} style:--b={tn.b}>
  {#if books}{@render sign('books', '📘', `לפי הספר ${seriesName(s.id)}`, `books-${s.id}`)}{/if}
  {#each inner as p (p.id)}{@render sign(p.id, p.ic, p.t, p.id, `${p.id}-mix`)}{/each}
  {#each topics as t, i (t.id)}
    {@render sign(
      t.id,
      t.ic,
      t.t,
      `${s.id}-${t.id}-learn`,
      `${s.id}-${t.id}`,
      level(t.id) ? String(level(t.id)) : i === next ? 'next' : undefined,
    )}
  {/each}
</div>
