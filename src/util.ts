/** Small helpers shared by every module. */
import type { QOption } from './types.ts';

/** querySelector for elements the screen just rendered (typed as present; check the result where it may be absent). */
export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T =>
  root.querySelector<T>(sel)!;

/** A local date as YYYY-MM-DD (daily rewards change at the child's midnight, not UTC's). */
export const today = (daysAgo = 0): string => new Date(Date.now() - daysAgo * 864e5).toLocaleDateString('sv');

/** Random integer in [a, b]. */
export const rnd = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));

/** Shuffled copy (Fisher–Yates). */
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export const pick = <T>(a: readonly T[], n: number): T[] => shuffle(a).slice(0, n);
export const one = <T>(a: readonly T[]): T => a[rnd(0, a.length - 1)]!;

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape text for safe use inside HTML. */
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ENTITIES[c]!);

/** A game tile's face: its emoji (big, animated by CSS) over its name. "🎈 בלונים" → two parts. */
export const tile = (label: string, extra = ''): string => {
  const [ic = '', ...name] = label.split(' ');
  return `<span class="gi" aria-hidden="true">${ic}</span><b>${name.join(' ')}</b>${extra}`;
};

/** A big math expression line (left-to-right even in the RTL page). */
export const eq = (t: string | number): string => `<div class="big eq">${t}</div>`;

/** `n` shuffled number options around `ans` (never below `min`). */
export function numOpts(ans: number, n = 4, min = 0): QOption[] {
  const s = new Set([ans]);
  const spread = Math.max(3, Math.round(ans * 0.3) || 3);
  for (let tries = 0; s.size < n && tries < 80; tries++) {
    const v = ans + rnd(1, spread) * (Math.random() < 0.5 ? -1 : 1);
    if (v >= min) s.add(v);
  }
  return shuffle([...s]).map((v) => ({ v, l: v }));
}

/** A reading question's 4 options: its answer, its wrong answers, topped up with answers to the other questions on the same text. */
export function quizOpts(
  Q: readonly [string, string, readonly string[]],
  all: readonly (readonly [string, string, readonly string[]])[],
): QOption[] {
  const more = shuffle(all.map((x) => x[1]).filter((a) => a !== Q[1] && !Q[2].includes(a)));
  return txtOpts(Q[1], [...Q[2], ...more].slice(0, 3));
}
/** Word options: the answer plus the distractors, shuffled. */
const txtOpts = (a: string, arr: readonly string[], extra: Partial<QOption> = {}): QOption[] =>
  shuffle([a, ...arr.filter((x) => x !== a)]).map((v) => ({ v, l: v, w: 1, ...extra }));
