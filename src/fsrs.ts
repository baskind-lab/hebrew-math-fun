/**
 * 🧠 Memory model (FSRS-5, the open spaced-repetition algorithm): for each thing a child practised it keeps
 * how long it is remembered (stability, in days) and how hard it is (difficulty, 1–10), and asks again just
 * before it would be forgotten, when the chance of remembering falls to 90%.
 */
/** FSRS-5's default parameters, fitted on millions of reviews. */
const W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605,
  2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
] as const;
const w = (i: number) => W[i]!,
  DAY = 864e5,
  DECAY = -0.5,
  FACTOR = 0.9 ** (1 / DECAY) - 1; // so that recall is exactly 90% after `s` days

/** What is known about one item: stability (days), difficulty (1–10) and the time of the last review (ms). */
export interface Mem {
  s: number;
  d: number;
  t: number;
}
/** How it went: 1 forgot, 2 hard, 3 good, 4 easy. */
export type Grade = 1 | 2 | 3 | 4;

/** The chance (0–1) that the item is still remembered now. */
export const recall = (m: Mem, now = Date.now()) => (1 + (FACTOR * Math.max(0, now - m.t)) / DAY / m.s) ** DECAY;
/** When to ask again: the moment recall falls to 90%. */
export const dueAt = (m: Mem) => m.t + m.s * DAY;

const clampD = (d: number) => Math.min(10, Math.max(1, d));
const firstD = (g: Grade) => clampD(w(4) - Math.exp(w(5) * (g - 1)) + 1);

/** The memory after a review with grade `g` (a first review when `m` is missing). */
export function review(m: Mem | undefined, g: Grade, now = Date.now()): Mem {
  if (!m) return { s: Math.max(0.1, w(g - 1)), d: firstD(g), t: now };
  const r = recall(m, now);
  let s: number;
  if (now - m.t < DAY)
    s = m.s * Math.exp(w(17) * (g - 3 + w(18))); // again on the same day
  else if (g === 1)
    s = Math.min(
      w(11) * m.d ** -w(12) * ((m.s + 1) ** w(13) - 1) * Math.exp((1 - r) * w(14)),
      m.s / Math.exp(w(17) * w(18)),
    );
  else
    s =
      m.s *
      (1 +
        Math.exp(w(8)) *
          (11 - m.d) *
          m.s ** -w(9) *
          (Math.exp((1 - r) * w(10)) - 1) *
          (g === 2 ? w(15) : 1) *
          (g === 4 ? w(16) : 1));
  const d = m.d + (-w(6) * (g - 3) * (10 - m.d)) / 9;
  return { s: Math.max(0.1, s), d: clampD(w(7) * firstD(4) + (1 - w(7)) * d), t: now };
}
/** A round's score (0–100) as a grade. */
export const gradeOf = (score: number): Grade => (score >= 90 ? 4 : score >= 70 ? 3 : score >= 40 ? 2 : 1);
