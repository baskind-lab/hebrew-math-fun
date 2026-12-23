/**
 * 📜 The daily path: three short stops chosen for the child each day – the topic of the week (set by a parent)
 * or something new, a topic to strengthen, and a review of the topic the memory model says is fading – with a bonus once all three are done.
 */
import { one, today } from './util.ts';
import { save } from './core.ts';
import { SUB, SUBJECTS } from './content/subjects.ts';
import { topicsFor } from './grades.ts';
import { addCoins } from './shop.ts';
import { recall } from './spaced-review.ts';
import type { Player } from './types.ts';

export const BONUS = 20;
type Stop = [kind: 'focus' | 'new' | 'weak' | 'review', key: string];
export const LABEL: Record<Stop[0], string> = {
  focus: '🎯 נושא השבוע',
  new: '✨ משהו חדש',
  weak: '💪 לחזק',
  review: '🔁 חזרה',
};

/** Every topic of the child's stage that has a practice round: "subject-topic". */
export const topicKeys = () => SUBJECTS.flatMap((s) => topicsFor(s).map((t) => `${s.id}-${t.id}`));
export const topicOf = (k: string) => {
  const [s, t] = k.split('-');
  return SUB[s!]?.topics.find((x) => x.id === t);
};
export const nameOf = (k: string) => {
  const t = topicOf(k);
  return t ? `${t.ic} ${t.t}` : k;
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
export function pathOf(p: Player): Stop[] {
  const keys = topicKeys();
  if (p.path?.d !== today() || !p.path.stops.every(([, k]) => keys.includes(k))) {
    p.path = { d: today(), stops: choosePath(p, keys) };
    save();
  }
  return p.path.stops;
}
export const doneToday = (p: Player, k: string) => {
  const from = new Date().setHours(0, 0, 0, 0);
  return playedOn(p, k).some((t) => t >= from);
};
export const progress = (p: Player) => pathOf(p).filter(([, k]) => doneToday(p, k)).length;

/** Called when a round ends: finishing the last stop of the day earns the bonus. */
export function questReward(p: Player) {
  if (p.quest === today() || progress(p) < pathOf(p).length) return;
  p.quest = today();
  addCoins(BONUS, `📜 המסלול היומי הושלם! +${BONUS} 🪙`);
  save();
}
