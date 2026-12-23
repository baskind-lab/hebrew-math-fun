<!-- ✏️ The note about the coming dictation, on top of the home screen: how many days are left, and a tap to practise. -->
<script lang="ts">
  import { notebookArt } from '../cabin/drawings.ts';
  import { me } from '../core.ts';
  import { doneToday } from '../daily.ts';
  import { dayName, daysTo } from '../dictation.ts';

  const p = me()!,
    on = p.dict?.on ?? '',
    left = on ? daysTo(on) : -1,
    done = doneToday(p, 'heb-dict');
</script>

{#if left >= 0}
  <a class={['dictn', { done }]} id="dictn" href="#heb-dict-play">
    <span>{@html notebookArt}</span>
    <b>{left ? `הכתבה ביום ${dayName(on)}` : 'היום ההכתבה!'}</b>
    <small>
      {left > 1 ? `עוד ${left} ימים • ` : left ? 'מחר! • ' : ''}{done
        ? 'תרגלנו היום ✔'
        : left
          ? 'מתרגלים היום?'
          : 'חזרה אחרונה, ובהצלחה 💛'}
    </small>
  </a>
{/if}
