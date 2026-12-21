<!-- The bar on top of every screen: the way back (or, at home, the site's name), the title, coins, the player, bedtime, help and accessibility. -->
<script lang="ts">
  import { S, isQuiet, me, save, setQuiet } from '../core.ts';
  import { render } from '../app.ts';
  import { coinsOf } from '../shop.ts';
  import { avHTML } from '../heroes.ts';

  let { back = null, title = '' }: { back?: string | null; title?: string } = $props();
  const p = me(),
    quiet = isQuiet();
  let mute = $state(S.mute),
    help = $state<HTMLElement>(),
    hovering = false; // the help was opened by a resting mouse, and closes when it leaves

  /** Bedtime on or off for this evening. */
  function bedtime() {
    setQuiet(!quiet);
    save();
    render();
  }
  function sounds() {
    S.mute = mute = !mute;
    save();
  }
  function hover(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || help!.matches(':popover-open')) return;
    hovering = true;
    help!.showPopover();
  }
  function leave() {
    if (hovering) help!.hidePopover();
    hovering = false;
  }
  /** A click keeps the help that hovering opened, instead of toggling it shut. */
  function keep(e: MouseEvent) {
    if (hovering) e.preventDefault();
    hovering = false;
  }
</script>

<div class="top">
  {#if back != null}
    <a class="back" href="#{back}" aria-label="חזרה"><span class="ar">➜</span><span class="bt-t">חזרה</span></a>
  {:else}
    <h1 class="brand">
      <img class="brandlogo" src="icon.svg" alt="" width="64" height="64" />לוֹמְדִים <span>בְּכֵיף!</span>
    </h1>
  {/if}
  {#if title}<h1 class="ttl">{title}</h1>{:else}<span class="ttl"></span>{/if}
  <span class="tr">
    {#if p}
      <a class="chip coinchip" href="#shop" aria-label="{coinsOf(p)} מטבעות – לחנות">
        🪙 <b class="coins">{coinsOf(p)}</b>
      </a>
      <a class="chip mechip" href="#players" aria-label="{p.name} – החלפת שחקן">
        <span class="av">{@html avHTML(p.avatar, 26)}</span>
      </a>
    {:else}
      <a class="chip" href="#players">👤 מי משחק?</a>
    {/if}
    <button class="mute" data-quiet onclick={bedtime} aria-pressed={quiet} aria-label="מצב שינה">
      {quiet ? '☀️' : '🌙'}
    </button>
    <button
      class="mute help"
      popovertarget="howto"
      aria-label="איך זה עובד"
      onpointerenter={hover}
      onpointerleave={leave}
      onclick={keep}
    >
      ?
    </button>
    <a class="mute" href="#a11y" aria-label="נגישות">♿</a>
  </span>
</div>
<div id="howto" class="howto" popover="auto" bind:this={help}>
  <h2>איך זה עובד?</h2>
  <ul>
    <li>🚪 בוחרים דלת, ואז נושא.</li>
    <li><b>📖 לומדים</b>: הסבר ומעבדה לשחק בה.</li>
    <li><b>🎮 מתרגלים</b>: 10 שאלות. אחרי המסלול היומי נפתחים גם משחקים.</li>
    <li>🎚️ הרמה (1–10) מתאימה את עצמה לתשובות בכל נושא.</li>
    <li>🔁 טעויות חוזרות בתרגולים הבאים, עד שהן נלמדות.</li>
    <li>🪙 תשובה נכונה = מטבע. קונים בחנות. לחיצה על הדמות מחליפה שחקן.</li>
    <li>🔒 הכל נשמר רק במכשיר הזה.</li>
  </ul>
  <div class="center">
    <a class="btn2 alt" href="#report">📊 דוח התקדמות</a><button class="btn2 alt" onclick={sounds}>
      {mute ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'}
    </button>
  </div>
</div>
