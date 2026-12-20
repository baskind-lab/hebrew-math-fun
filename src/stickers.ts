/** 🏅 Stickers (one for every topic that reaches level 5) and 📜 a weekly certificate to print. */
import type { Player } from './types.ts';
import { esc } from './util.ts';
import { GRADES, grOf, me } from './core.ts';
import { SUBJECTS } from './games.ts';
import { app, topbar } from './app.ts';
import { avHTML } from './heroes.ts';
import { route } from './routes.ts';

const STICKER_LV = 5;
/** The topics with a sticker: [subject, topic]. */
function earned(p: Player) {
  const lv = p.lv ?? {};
  return SUBJECTS.flatMap((s) =>
    s.topics.filter((t) => !t.mix && (lv[`${s.id}-${t.id}`] ?? 0) >= STICKER_LV).map((t) => [s, t] as const),
  );
}
export function stickersHTML(p: Player) {
  const got = earned(p);
  return `<div class="panel"><h2>🏅 המדבקות שלי (${got.length})</h2><p class="sub">מגיעים לשלב ${STICKER_LV} בנושא – ומקבלים מדבקה!</p>
  ${got.length ? `<div class="stickers">${got.map(([s, t]) => `<span class="stk" style="--c:${s.c}"><i aria-hidden="true">${t.ic}</i><small>${t.t}</small></span>`).join('')}</div>` : '<p class="center">עוד אין מדבקות – קדימה לתרגל! 💪</p>'}
  <p class="center"><a class="btn2 alt" href="#cert">📜 תעודה של השבוע</a></p></div>`;
}

const DAY = 864e5;
/** This week's numbers: rounds, average score, subjects, and the week before for comparison. */
export function weekStats(p: Player) {
  const now = Date.now(),
    wk = p.hist.filter((h) => h.t > now - 7 * DAY),
    prev = p.hist.filter((h) => h.t <= now - 7 * DAY && h.t > now - 14 * DAY).length,
    avg = wk.length ? Math.round(wk.reduce((a, h) => a + h.s, 0) / wk.length) : null,
    subs = [...new Set(wk.map((h) => SUBJECTS.find((s) => s.id === h.sub)?.t).filter(Boolean))];
  return { n: wk.length, prev, avg, subs };
}

route('cert', () => {
  const p = me();
  if (!p) return;
  const w = weekStats(p),
    got = earned(p).length;
  app.innerHTML = `${topbar('', '📜 תעודה')}<div class="cert"><div class="cframe">
  <h1>תעודת הצטיינות</h1>${avHTML(p.avatar, 90)}<h2>${esc(p.name)}</h2><p class="cgr">${GRADES[grOf(p)]}</p>
  <p>על התרגול ${w.n ? `השבוע: <b>${w.n}</b> תרגולים${w.avg != null ? `, ציון ממוצע <b>${w.avg}</b>` : ''}` : 'וההתמדה'}</p>
  ${w.subs.length ? `<p>במקצועות: ${w.subs.join(', ')}</p>` : ''}<p>⭐ ${p.stars} כוכבים • 🏅 ${got} מדבקות</p>
  <p class="cdate">${new Date().toLocaleDateString('he-IL')}</p><div class="cseal" aria-hidden="true">🏆</div></div>
  <p class="center noprint"><button class="btn2" id="prn">🖨️ הדפסה</button></p></div>`;
  document.querySelector<HTMLElement>('#prn')!.onclick = () => print();
});
