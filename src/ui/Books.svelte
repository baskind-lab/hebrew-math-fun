<!-- A series of schoolbooks for the child's grade: each book opens a round of exactly what it teaches. -->
<script lang="ts">
  import { pencilArt } from '../cabin/drawings.ts';
  import type { Book } from '../content/books.ts';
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
  <div class="tip">📘 בוחרים את הספר שלומדים עכשיו בכיתה – ומתרגלים את הנושאים שלו.</div>
  <div class="bklist">
    {#each books as [[, book, d], i] (i)}
      <a class="bookc" href="#{sub}-{id}{i + 1}-play">
        <b>{numbered ? `${name} ${book}` : book}</b><small>{d}</small><span>{@html pencilArt} מתרגלים</span>
      </a>
    {/each}
  </div>
</div>
