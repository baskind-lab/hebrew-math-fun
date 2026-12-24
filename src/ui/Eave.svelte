<!-- The cabin's eave, the same on top of every screen: the menu and the player on the right, the logo and what the screen is in the middle, and one button on the left: the way back, or the tool of a screen that has nowhere to go back to. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Logo from './Logo.svelte';
  import Menu from './Menu.svelte';

  export interface Props {
    /** the screen the button leads to ('' is home) */
    back?: string;
    title?: string;
    tool?: Snippet;
    /** the player's button; without one, nobody plays */
    player?: Snippet;
    /** in place of the title */
    children?: Snippet;
  }
  let { back, title, tool, player, children }: Props = $props();
</script>

<div class="top">
  <span>
    <Menu />{@render player?.()}
  </span>
  <span class="mid">
    <Logo />
    {#if children}
      {@render children()}
    {:else if title}
      <h1 class="ttl">{title}</h1>
    {:else if !player}
      <h1 class="brand">לוֹמְדִים <span>בְּכֵיף!</span></h1>
    {/if}
  </span>
  <span>
    {#if back != null}
      <a class="back" href="#{back}" aria-label="חזרה"><b>➜</b></a>
    {:else}
      {@render tool?.()}
    {/if}
  </span>
</div>
