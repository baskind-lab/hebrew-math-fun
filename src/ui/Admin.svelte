<!-- Not linked from the site: turns the teacher's message into this week's words (words.json). -->
<script lang="ts">
  import { toast } from '../core.ts';
  import { DICT_TITLE, WINTER } from '../data.ts';
  import { spk } from '../games.ts';
  import { applyWords, parseTeacher } from '../progress.ts';
  import type { Word, WordList } from '../types.ts';
  import TopBar from './TopBar.svelte';

  let title = $state(''),
    list = $state(''),
    words = $state<Word[] | null>(null),
    sents = $state<string[]>([]);

  function build() {
    ({ words, sents } = parseTeacher(list));
  }
  function copy() {
    const d: WordList = {
      title: title.trim() || 'המילים של השבוע',
      words: words!.filter((w) => w[0].trim()).map((w) => [w[0].trim(), w[1], w[2].trim() || '📝']),
      sents,
    };
    applyWords(d);
    const txt = JSON.stringify(d, null, 1);
    navigator.clipboard.writeText(txt).then(
      () => toast('📋 הועתק! מדביקים בקובץ words.json'),
      () => prompt('העתיקו:', txt),
    );
  }
</script>

<TopBar back="" title="מילות השבוע – למנהל" />
<div class="panel">
  <h2>📝 מילים מהמורה</h2>
  <p>
    הדביקו את המילים מההודעה של המורה – מילה בכל שורה, עם ניקוד כמו שהמורה כתבה. משפטים ארוכים יופיעו כמשפטים בדף
    ההכתבה. המילים ייכנסו למשחקי ההכתבה, האות החסרה, הכתיבה במקלדת והכתיבה בעיפרון.
  </p>
  <input type="text" placeholder="שם הסיפור / הנושא (למשל: אלף־בית של חורף)" style="width:100%" bind:value={title} />
  <textarea rows="7" placeholder={'חֹרֶף\nגֶּשֶׁם\nטִפְטוּף'} bind:value={list}></textarea>
  <div class="center"><button class="btn2" onclick={build}>✨ יצירת רשימה</button></div>
  {#if words && !words.length}
    <p class="fb">לא מצאתי מילים בעברית 🙂</p>
  {:else if words}
    <p>בדקו את הכתיב <b>בלי ניקוד</b> (כתיב מלא) – אפשר לתקן. אפשר גם לבחור אימוג׳י לכל מילה:</p>
    <table class="wt">
      <tbody>
        <tr><th>עם ניקוד</th><th>בלי ניקוד</th><th>תמונה</th><th></th></tr>
        {#each words as w, i (i)}
          <tr>
            <td class="nk" style="font-size:1.5rem">{w[1]}</td>
            <td><input type="text" bind:value={w[0]} /></td>
            <td><input type="text" maxlength="4" style="width:64px" bind:value={w[2]} /></td>
            <td>{@html spk(w[1])}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    {#if sents.length}<p>
        משפטים: {#each sents as x, i (i)}{#if i}{' • '}{/if}<span class="nk">{x}</span>{/each}
      </p>{/if}
    <div class="center"><button class="btn2" onclick={copy}>📋 העתקת הטקסט לקובץ words.json</button></div>
  {/if}
  <p class="hint">עכשיו בשימוש: <b>{DICT_TITLE}</b> ({WINTER.length} מילים)</p>
</div>
<div class="panel">
  <p class="hint">
    הדף הזה לא מקושר מהאתר. כדי לעדכן בפועל: מדביקים את הטקסט שהועתק בקובץ <b>words.json</b> ב־GitHub. רק מי שקיבלה הרשאת
    כתיבה למאגר יכולה לשמור.
  </p>
</div>
