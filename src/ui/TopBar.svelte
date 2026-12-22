<!-- The cabin's eave on top of every screen: the way back, the logo (with the site's name when nobody plays yet), the home screen's tools or the title, the coins and the player. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { enter, me } from '../core.ts';
  import { go } from '../app.ts';
  import { coinArt, exitArt } from '../art.ts';
  import { coinsOf } from '../shop.ts';
  import { avHTML } from '../heroes.ts';
  import Logo from './Logo.svelte';

  let { back = null, title = '', children }: { back?: string | null; title?: string; children?: Snippet } = $props();
  const p = me();

  function leave() {
    enter();
    go('');
  }
</script>

<div class={['top', { home: children }]}>
  {#if back != null}
    <a class="back" href="#{back}" aria-label="חזרה"><span class="ar">➜</span><span class="bt-t">חזרה</span></a>
    <Logo />
  {:else if children}
    <Logo />
  {:else}
    <h1 class="brand"><Logo /><b>לוֹמְדִים <span>בְּכֵיף!</span></b></h1>
  {/if}
  {#if title}<h1 class="ttl">{title}</h1>{:else}<span class="ttl">{@render children?.()}</span>{/if}
  <span class="tr">
    {#if p}
      <a class="chip coinchip" href="#shop" aria-label="{coinsOf(p)} מטבעות – לחנות">
        {@html coinArt} <b class="coins">{coinsOf(p)}</b>
      </a>
      <a class="chip mechip" href="#players" aria-label="{p.name} – החלפת שחקן">
        <span class="av">{@html avHTML(p.avatar, 32)}</span>
      </a>
      {#if back == null}
        <button class="exit" aria-label="התנתקות" title="התנתקות" onclick={leave}>{@html exitArt}</button>
      {/if}
    {:else}
      <a class="chip" href="#players">👤 מי משחק?</a>
    {/if}
  </span>
</div>
