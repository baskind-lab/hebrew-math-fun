<!-- The cabin's eave on top of every screen. At home: the menu and the player, the logo in the middle, and the home screen's tools. Elsewhere: the way back, the logo (with the site's name when nobody plays yet), the player, the title and the menu. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { me } from '../core.ts';
  import Logo from './Logo.svelte';
  import Menu from './Menu.svelte';
  import PlayerMenu from './PlayerMenu.svelte';

  let { back = null, title = '', children }: { back?: string | null; title?: string; children?: Snippet } = $props();
  const p = me();
</script>

{#if children}
  <div class="top home">
    <span>
      <Menu />{#if p}<PlayerMenu {p} />{/if}
    </span>
    <Logo />
    <span>{@render children()}</span>
  </div>
{:else}
  <div class="top">
    {#if back != null}
      <a class="back" href="#{back}" aria-label="חזרה"><span class="ar">➜</span><span class="bt-t">חזרה</span></a>
      <Logo />
    {:else}
      <h1 class="brand"><Logo /><b>לוֹמְדִים <span>בְּכֵיף!</span></b></h1>
    {/if}
    {#if p}<PlayerMenu {p} />{/if}
    {#if title}<h1 class="ttl">{title}</h1>{:else}<span class="ttl"></span>{/if}
    <Menu />
  </div>
{/if}
