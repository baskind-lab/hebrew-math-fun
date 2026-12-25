/**
 * 🧠 Memory model (FSRS-6, the open spaced-repetition algorithm, from ts-fsrs): for each thing a child practised it keeps
 * how long it is remembered (stability, in days) and how hard it is (difficulty, 1–10), and asks again just
 * before it would be forgotten, when the chance of remembering falls to 90%.
 */
import { FSRS6Algorithm, FSRS6_DEFAULT_WEIGHTS, FSRS6_MODEL_BOUNDS } from 'ts-fsrs/models/fsrs-6';

const fsrs = new FSRS6Algorithm([...FSRS6_DEFAULT_WEIGHTS], true, FSRS6_MODEL_BOUNDS),
  DAY = 864e5;

/** What is known about one item: stability (days), difficulty (1–10) and the time of the last review (ms). */
export interface Mem {
  s: number;
  d: number;
  t: number;
}
/** How it went: 1 forgot, 2 hard, 3 good, 4 easy. */
export type Grade = 1 | 2 | 3 | 4;

/** Days since the last review; none when the phone's clock was set back. */
const since = (m: Mem, now: number) => Math.max(0, now - m.t) / DAY;
/** The chance (0–1) that the item is still remembered now. */
export const recall = (m: Mem, now = Date.now()) => fsrs.forgetting_curve(since(m, now), m.s);
/** When to ask again: the moment recall falls to 90%. */
export const dueAt = (m: Mem) => m.t + m.s * DAY;

/** The memory after a review with grade `g` (a first review when `m` is missing). */
export function review(m: Mem | undefined, g: Grade, now = Date.now()): Mem {
  const days = m ? since(m, now) : 0,
    { stability: s, difficulty: d } = fsrs.next_state(
      m ? { stability: m.s, difficulty: m.d } : null,
      days < 1 ? 0 : days, // 0: again on the same day
      g,
    );
  return { s, d, t: now };
}
/** A round's score (0–100) as a grade. */
export const gradeOf = (score: number): Grade => (score >= 90 ? 4 : score >= 70 ? 3 : score >= 40 ? 2 : 1);
