<!-- The shelf at the foot of every screen (games hide it): what is needed now and then, kept out of the child's way. -->
<script lang="ts">
  import { accessArt, bellArt, bookArt, infoArt, pencilArt, reportArt } from '../art.ts';
  import { S, save } from '../core.ts';
  import Genie from './Genie.svelte';

  let mute = $state(S.mute);

  function sounds() {
    S.mute = mute = !mute;
    save();
  }
  /** With a mouse, resting on the i is enough. Only after a real move: a page that slid under the pointer does not count. */
  let rest = 0;
  function hover({ pointerType }: PointerEvent) {
    if (pointerType !== 'mouse') return;
    rest ||= window.setTimeout(() => document.getElementById('howto')?.showPopover(), 350);
  }
  function away() {
    clearTimeout(rest);
    rest = 0;
  }
</script>

<nav class="ledge" aria-label="הגדרות ומידע">
  <a href="#report">{@html reportArt}<span>דוח להורים</span></a>
  <button data-mute onclick={sounds} aria-pressed={!mute}>{@html bellArt(!!mute)}<span>צלילים</span></button>
  <button popovertarget="howto" popovertargetaction="show" onpointermove={hover} onpointerleave={away} onclick={away}>
    {@html infoArt}<span>איך זה עובד</span>
  </button>
  <a href="#a11y">{@html accessArt}<span>נגישות</span></a>
</nav>
<Genie id="howto">
  <h2>איך זה עובד?</h2>
  <ul>
    <li>🚪 בוחרים דלת, ואז נושא.</li>
    <li><b>{@html bookArt} לומדים</b>: הסבר ומעבדה לשחק בה.</li>
    <li><b>{@html pencilArt} מתרגלים</b>: 10 שאלות. אחרי המסלול היומי נפתחים גם משחקים.</li>
    <li>🎚️ הרמה (1–10) מתאימה את עצמה לתשובות בכל נושא.</li>
    <li>🔁 טעויות חוזרות בתרגולים הבאים, עד שהן נלמדות.</li>
    <li>🪙 תשובה נכונה = מטבע. קונים בחנות. לחיצה על הדמות מחליפה שחקן.</li>
    <li>💡 לחיצה על המנורה הישנה בבקתה מכבה ומדליקה את האור.</li>
    <li>🔒 הכל נשמר רק במכשיר הזה.</li>
  </ul>
</Genie>
