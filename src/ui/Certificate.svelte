<!-- The weekly certificate, to print. -->
<script lang="ts">
  import { GRADES, grOf, me } from '../core.ts';
  import { avHTML } from '../cabin/heroes.ts';
  import { earned, weekStats } from '../stickers.ts';
  import TopBar from './TopBar.svelte';

  const p = me()!,
    w = weekStats(p),
    got = earned(p).length;
</script>

<TopBar back="" title="תעודה" />
<div class="cert">
  <div class="cframe">
    <h1>תעודת הצטיינות</h1>
    {@html avHTML(p.avatar, 90)}
    <h2>{p.name}</h2>
    <p class="cgr">{GRADES[grOf(p)]}</p>
    <p>
      על התרגול
      {#if w.n}השבוע: <b>{w.n}</b> תרגולים{#if w.avg != null}, ציון ממוצע <b>{w.avg}</b>{/if}{:else}וההתמדה{/if}
    </p>
    {#if w.subs.length}<p>במקצועות: {w.subs.join(', ')}</p>{/if}
    <p>🏅 {got} מדבקות • 🔥 שיא של {p.streak?.best ?? 0} ימים ברצף</p>
    <p class="cdate">{new Date().toLocaleDateString('he-IL')}</p>
    <div class="cseal" aria-hidden="true">
      <svg viewBox="0 0 60 60"><path d="M30 6L37 23L55 24L41 36L46 54L30 44L14 54L19 36L5 24L23 23Z" /></svg>
    </div>
  </div>
  <p class="center noprint"><button class="btn2" onclick={() => print()}>🖨️ הדפסה</button></p>
</div>
