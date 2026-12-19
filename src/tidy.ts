/** Merge overlapping topics so the menus stay short (each part keeps its own lesson). */
import { $ } from './util.ts';
import { SUB } from './games.ts';
import type { Subject, Topic } from './types.ts';

function mergeTopics(sub: Subject, ids: string[], nt: Pick<Topic, 'id' | 't' | 'ic' | 'd'>) {
  const parts = ids.map((id) => sub.topics.find((t) => t.id === id)).filter((t): t is Topic => !!t);
  if (!parts.length) return;
  const at = sub.topics.indexOf(parts[0]!);
  const merged: Topic = {
    ...nt,
    g: [...new Set(parts.flatMap((p) => p.g))],
    learn: (el) => {
      el.innerHTML = parts
        .map((p, i) => `<div class="lsec"><h2>${p.ic} ${p.t}</h2><div id="lsec${i}"></div></div>`)
        .join('<hr class="lhr">');
      parts.forEach((p, i) => p.learn?.($(`#lsec${i}`)!));
    },
  };
  sub.topics = sub.topics.filter((x) => !parts.includes(x));
  sub.topics.splice(Math.min(at, sub.topics.length), 0, merged);
}

mergeTopics(SUB.math!, ['addsub', 'carry'], {
  id: 'addsub',
  t: 'חיבור וחיסור',
  ic: '➕',
  d: 'עד 100, גם עם המרה',
});
mergeTopics(SUB.heb!, ['letters', 'words'], { id: 'letters', t: 'אותיות ומילים', ic: '🔤', d: 'אלף־בית וקריאה' });
mergeTopics(SUB.heb!, ['dict', 'miss'], { id: 'dict', t: 'הכתבה', ic: '✏️', d: 'אלף־בית של חורף + האות החסרה' });
mergeTopics(SUB.heb!, ['pencil', 'write'], { id: 'write', t: 'כותבים', ic: '🖍️', d: 'בעיפרון ובמקלדת עם ניקוד' });
mergeTopics(SUB.eng!, ['colors', 'nums'], { id: 'colors', t: 'צבעים ומספרים', ic: '🎨', d: 'Colors & Numbers' });
