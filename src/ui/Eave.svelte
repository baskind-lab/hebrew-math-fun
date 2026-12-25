<!-- The cabin's eave, the same on top of every screen: on the right, each always in its own place, the way back, the logo (home), the menu and the player; beside them a sign with the screen's name. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Logo from './Logo.svelte';
  import Menu from './Menu.svelte';

  export interface Props {
    /** the screen the arrow leads to ('' is the doors), or what it does; only the very first screen has none */
    back?: string | (() => void);
    /** without one, the site's name */
    title?: string;
    /** the player's button; without one, nobody plays */
    player?: Snippet;
    /** in place of the sign */
    children?: Snippet;
  }
  let { back, title, player, children }: Props = $props();
</script>

<div class="top">
  {#if typeof back === 'function'}
    <button class="back" onclick={back} aria-label="חזרה"><b>➜</b></button>
  {:else if back != null}
    <a class="back" href="#{back}" aria-label="חזרה"><b>➜</b></a>
  {/if}
  <span><Logo /><Menu />{@render player?.()}</span>
  {#if children}
    {@render children()}
  {:else if title}
    <h1 class="ttl">{title}</h1>
  {:else}
    <b class="ttl">לוֹמְדִים <span>בְּכֵיף!</span></b>
  {/if}
</div>
