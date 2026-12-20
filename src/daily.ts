/**
 * 📜 The daily path: three short stops chosen for the child each day – the topic of the week (set by a parent)
 * or something new, a topic to strengthen, and a review of the topic the memory model says is fading – with a bonus once all three are done.
 */
import { esc, one, today } from './util.ts';
import { me, save, toast } from './core.ts';
import { SUB, SUBJECTS } from './games.ts';
import { topicsFor } from './grades.ts';
import { app, topbar } from './app.ts';
import { adultGate } from './gate.ts';
import { route } from './routes.ts';
import { addCoins } from './shop.ts';
import { recall } from './fsrs.ts';
import type { Player } from './types.ts';

const BONUS = 20;
type Stop = [kind: 'focus' | 'new' | 'weak' | 'review', key: string];
const LABEL: Record<Stop[0], string> = {
  focus: '🎯 נושא השבוע',
  new: '✨ משהו חדש',
  weak: '💪 לחזק',
  review: '🔁 חזרה',
};

/** Every topic of the child's stage that has a practice round: "subject-topic". */
const topicKeys = () => SUBJECTS.flatMap((s) => topicsFor(s).map((t) => `${s.id}-${t.id}`));
const nameOf = (k: string) => {
  const [s, t] = k.split('-');
  const tp = SUB[s!]?.topics.find((x) => x.id === t);
  return tp ? `${tp.ic} ${tp.t}` : k;
};
const playedOn = (p: Player, k: string) => p.hist.filter((h) => `${h.sub}-${h.tp}` === k).map((h) => h.t);

/** Chooses today's three stops (pure, so it can be tested): the focus or a new topic, the weakest, and a review. */
export function choosePath(p: Player, keys: string[], now = Date.now()): Stop[] {
  const lv = p.lv ?? {},
    played = keys.filter((k) => k in lv),
    fresh = keys.filter((k) => !(k in lv)),
    stops: Stop[] = [];
  const take = (kind: Stop[0], k?: string) => k && !stops.some(([, x]) => x === k) && stops.push([kind, k]);
  if (p.focus && keys.includes(p.focus)) take('focus', p.focus);
  else take('new', fresh.length ? one(fresh) : undefined);
  take(
    'weak',
    played.toSorted((a, b) => lv[a]! - lv[b]!).find((k) => !stops.some(([, x]) => x === k)),
  );
  // review: the topic most likely to be forgotten by now, once its recall has fallen under 90% (FSRS)
  const r = (k: string) => (p.mem?.[k] ? recall(p.mem[k], now) : 1);
  take(
    'review',
    played.filter((k) => r(k) < 0.9 && !stops.some(([, x]) => x === k)).toSorted((a, b) => r(a) - r(b))[0],
  );
  // a new child has little history: fill up with other topics
  for (const k of keys.toSorted(() => Math.random() - 0.5)) if (stops.length < 3) take('new', k);
  return stops.slice(0, 3);
}
/** Today's path, chosen once a day and kept. */
function pathOf(p: Player): Stop[] {
  if (p.path?.d !== today()) {
    p.path = { d: today(), stops: choosePath(p, topicKeys()) };
    save();
  }
  return p.path.stops;
}
const doneToday = (p: Player, k: string) => {
  const from = new Date().setHours(0, 0, 0, 0);
  return playedOn(p, k).some((t) => t >= from);
};
const progress = (p: Player) => pathOf(p).filter(([, k]) => doneToday(p, k)).length;

/** The scroll on the home wall. */
export const questHTML = (p: Player) => {
  const n = progress(p),
    all = pathOf(p).length;
  return `<a class="quest ${n === all ? 'done' : ''}" href="#daily"><span aria-hidden="true">📜</span><b>המסלול היומי</b><small>${n === all ? 'הושלם! ✔' : `${n}/${all} תחנות • +${BONUS} 🪙`}</small></a>`;
};

/** Called when a round ends: finishing the last stop of the day earns the bonus. */
export function questReward(p: Player) {
  if (p.quest === today() || progress(p) < pathOf(p).length) return;
  p.quest = today();
  addCoins(BONUS, `📜 המסלול היומי הושלם! +${BONUS} 🪙`);
  save();
}

route('daily', () => {
  const p = me();
  if (!p) return;
  const stops = pathOf(p);
  app.innerHTML = `${topbar('', '📜 המסלול היומי')}<div class="panel">
  <p class="center">שלוש תחנות קצרות – וכל המסלול: +${BONUS} 🪙</p>
  <ol class="path">${stops
    .map(([kind, k]) => {
      const done = doneToday(p, k);
      return `<li class="${done ? 'done' : ''}"><small>${LABEL[kind]}</small><b>${nameOf(k)}</b>${done ? '<span>✔ בוצע</span>' : `<a class="btn2" href="#${k}-play">🎮 יוצאים לדרך</a>`}</li>`;
    })
    .join('')}</ol></div>`;
});

/** The report's control for parents: choose the topic of the week (behind the parents' lock). */
export function focusHTML(p: Player) {
  return `<div class="panel"><h2>🎯 נושא השבוע</h2><p class="hint">הנושא שבחרתם יופיע ראשון במסלול היומי.</p>
  <div class="focus"><select id="focus" aria-label="נושא השבוע"><option value="">– בלי נושא קבוע –</option>${topicKeys()
    .map((k) => `<option value="${esc(k)}" ${p.focus === k ? 'selected' : ''}>${esc(nameOf(k))}</option>`)
    .join('')}</select><button class="btn2" id="setfocus">שמירה</button></div></div>`;
}
export function wireFocus(root: HTMLElement) {
  root.querySelector<HTMLElement>('#setfocus')!.onclick = async () => {
    const p = me()!,
      v = root.querySelector<HTMLSelectElement>('#focus')!.value;
    if (!(await adultGate())) return;
    p.focus = v || undefined;
    p.path = undefined; // the new focus shows on today's path
    save();
    toast(v ? `🎯 נושא השבוע: ${nameOf(v)}` : '🎯 בלי נושא קבוע');
  };
}
