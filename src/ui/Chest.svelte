<!-- 🎁 The weekly chest in the home screen's top bar: practise on five days of the week and it opens with a rare squishy. -->
<script lang="ts">
  import { CHEST_DAYS, chestOpen, openChest, weekDays } from '../chest.ts';
  import { chestArt } from '../art.ts';
  import { me, toast } from '../core.ts';

  const p = me()!;
  let open = $state(chestOpen(p));
  const n = $derived(Math.min(weekDays(p), CHEST_DAYS)),
    ready = $derived(!open && n >= CHEST_DAYS);

  const tells = $derived(
    open
      ? 'נפתחה השבוע! תיבה חדשה ביום ראשון'
      : ready
        ? 'מוכנה! לוחצים ופותחים'
        : `מתרגלים ב־${CHEST_DAYS} ימים בשבוע והיא נפתחת. עד עכשיו: ${n}/${CHEST_DAYS}`,
  );

  function tap() {
    if (!ready) return toast(`🎁 ${tells}`);
    openChest(p);
    open = true;
  }
</script>

<button class={['tool', { ready, done: open }]} id="chest" onclick={tap} aria-label="תיבת האוצר של השבוע: {tells}">
  {@html chestArt(open)}<small>{open ? '✔' : `${n}/${CHEST_DAYS}`}</small>
</button>
