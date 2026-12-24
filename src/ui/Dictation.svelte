<!-- ✏️ For parents: the teacher's message becomes this child's words, with a daily reminder until the dictation. -->
<script lang="ts">
  import { gx, me, save, shared, toast } from '../core.ts';
  import { calendarURL, dayName, dayOf, daysTo, nextDay, parseTeacher } from '../dictation.ts';
  import type { Word } from '../types.ts';

  let { allow }: { allow: () => Promise<boolean> } = $props();
  const p = me()!;
  let now = $state.raw(p.dict && daysTo(p.dict.on) >= 0 ? p.dict : undefined),
    text = $state(shared.text),
    words = $state<Word[]>(),
    sents = $state<string[]>([]),
    on = $state('');

  function read() {
    ({ words, sents } = parseTeacher(text));
    on = nextDay(dayOf(text, p.dict?.on));
  }
  /** Opened by sharing a message: straight to its words. */
  function arrive(el: HTMLElement) {
    if (!shared.text) return;
    shared.text = '';
    now = undefined;
    read();
    setTimeout(() => el.scrollIntoView());
  }
  async function keep() {
    if (!on || daysTo(on) < 0) return toast('בחרו תאריך מהיום והלאה');
    const list = words!.filter((w) => w[0].trim()).map((w): Word => [w[0].trim(), w[1], w[2]]);
    if (!list.length || !(await allow())) return;
    now = p.dict = { title: `הַכְתָּבָה – יום ${dayName(on)}`, words: list, sents: $state.snapshot(sents), on };
    save();
    words = undefined;
    text = '';
    toast('✏️ נשמר! התזכורת מחכה בדף הבית');
  }
  async function remove() {
    if (!(await allow())) return;
    now = p.dict = undefined;
    save();
  }
</script>

<div class="panel" id="dict" {@attach arrive}>
  <h2>✏️ הכתבה</h2>
  {#if now}
    {const cal = $derived(calendarURL(now.on))}
    <p>
      <b>יום {dayName(now.on)}</b>, {new Date(`${now.on}T00:00`).toLocaleDateString('he-IL', {
        day: 'numeric',
        month: 'long',
      })}
      • {now.words.length} מילים
    </p>
    <p class="nk dictw">{now.words.map((w) => w[1]).join(' • ')}</p>
    <p class="hint">עד אז תופיע בדף הבית של {p.name} תזכורת לתרגל בכל יום.</p>
    <div class="center">
      {#if cal}<a class="btn2" href={cal} target="_blank" rel="noopener">🔔 תזכורת יומית בטלפון</a>{/if}
      <button class="btn2 alt" onclick={remove}>🗑️ מחיקה</button>
    </div>
  {:else}
    <p class="hint">
      מדביקים את ההודעה של המורה. המילים ייכנסו לתרגול של {p.name}, ובכל יום עד ההכתבה תופיע {gx('לו', 'לה', p)} תזכורת בדף
      הבית.
    </p>
    <textarea rows="5" aria-label="ההודעה של המורה" placeholder={'הכתבה ביום רביעי:\nחֹרֶף, גֶּשֶׁם, טִפְטוּף'} bind:value={text}
    ></textarea>
    <div class="center"><button class="btn2" onclick={read} disabled={!text.trim()}>✨ מוצאים את המילים</button></div>
    {#if words && !words.length}
      <p class="fb">לא מצאתי מילים בעברית 🙂</p>
    {:else if words}
      <p>בודקים את הכתיב <b>בלי ניקוד</b> – אפשר לתקן או להוריד מילה:</p>
      <ul class="dictl">
        {#each words as w, i (w)}
          <li>
            <span class="nk">{w[1]}</span>
            <input type="text" aria-label="בלי ניקוד: {w[1]}" maxlength="20" bind:value={w[0]} />
            <button class="btn2 alt" aria-label="להוריד את {w[1]}" onclick={() => (words = words!.toSpliced(i, 1))}>
              ✕
            </button>
          </li>
        {/each}
        {#each sents as x, i (x)}
          <li>
            <span class="nk">{x}</span>
            <button class="btn2 alt" aria-label="להוריד את המשפט" onclick={() => (sents = sents.toSpliced(i, 1))}>
              ✕
            </button>
          </li>
        {/each}
      </ul>
      <label class="dicton">
        📅 יום ההכתבה: <input type="date" bind:value={on} />
        {on ? `(יום ${dayName(on)})` : ''}
      </label>
      <div class="center"><button class="btn2" onclick={keep}>✔ שמירה</button></div>
    {/if}
  {/if}
</div>
