<!-- A series of schoolbooks for the child's grade: each book opens a round of exactly what it teaches. -->
<script lang="ts">
  import type { Book } from '../books.ts';
  import TopBar from './TopBar.svelte';

  let {
    sub,
    name,
    id,
    numbered,
    books,
  }: { sub: string; name: string; id: string; numbered?: boolean; books: (readonly [Book, number])[] } = $props();
</script>

<TopBar back={sub} title={name} />
<div class="panel">
  <div class="tip">📘 בוחרים את הספר שלומדים עכשיו בכיתה – ומתרגלים בדיוק את מה שיש בו.</div>
  <div class="bklist">
    {#each books as [[, book, d], i] (i)}
      <a class="bookc" href="#{sub}-{id}{i + 1}-play">
        <b>{numbered ? `${name} ${book}` : book}</b><small>{d}</small><span>🎮 מתרגלים</span>
      </a>
    {:else}
      <p class="center">אין ספרים של {name} לכיתה הזאת.</p>
    {/each}
  </div>
</div>
