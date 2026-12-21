<!-- 🎁 The weekly chest on the home screen: practise on five days of the week and it opens with a rare squishy. -->
<script lang="ts">
  import { CHEST_DAYS, chestOpen, openChest, weekDays } from '../chest.ts';
  import { me } from '../core.ts';

  const p = me()!;
  let open = $state(chestOpen(p));
  const n = $derived(Math.min(weekDays(p), CHEST_DAYS)),
    ready = $derived(!open && n >= CHEST_DAYS);

  function tap() {
    if (!ready) return;
    openChest(p);
    open = true;
  }
</script>

<button
  class={['quest', 'chest', { ready, done: open }]}
  id="chest"
  aria-disabled={ready ? undefined : 'true'}
  onclick={tap}
>
  <span aria-hidden="true">{open ? '🧸' : '🎁'}</span><b>תיבת האוצר של השבוע</b>
  <small>
    {open
      ? 'נפתחה השבוע ✔ – תיבה חדשה ביום ראשון'
      : ready
        ? 'מוכנה! לוחצים ופותחים'
        : `${n}/${CHEST_DAYS} ימי תרגול השבוע`}
  </small>
</button>
