/** Which topics each school stage sees (0 pre-K, 1 kindergarten, 2–5 grades 1–4). */
import { GRADES, grOf } from './core.ts';
import type { Subject, Topic } from './types.ts';

/** Stages of the existing topics, [from, to]; new topics carry their own `gr`. */
const RANGE: Record<string, [number, number]> = {
  'math-addsub': [2, 4],
  'math-carry': [3, 5],
  'math-numbers': [2, 3],
  'math-mul': [3, 5],
  'math-shapes': [2, 4],
  'math-frac': [3, 3],
  'math-meas': [3, 5],
  'heb-letters': [0, 3],
  'heb-dict': [2, 4],
  'heb-pos': [3, 5],
  'heb-sentence': [2, 4],
  'heb-gram': [3, 5],
  'heb-make': [3, 5],
  'eng-abc': [0, 4],
  'eng-vocab': [1, 5],
  'eng-colors': [2, 3],
  'sci-life': [2, 3],
  'sci-mat': [2, 3],
  'sci-body': [2, 3],
  'sci-sky': [2, 3],
  'sci-ani': [2, 4],
  'mol-fam': [2, 3],
  'mol-class': [2, 3],
  'mol-home': [2, 3],
  'mol-isr': [2, 3],
  'logic-odd': [0, 5],
  'logic-sudoku': [1, 5],
  'logic-pattern': [1, 5],
};
/** Torah stories are read aloud, so even the youngest hear them; everything else starts in grade 1. */
const SUBJECT_RANGE: Record<string, [number, number]> = { tanakh: [0, 5] };

const inGrade = (s: Subject, t: Topic, gr: number) => {
  const [a, b] = t.gr ?? RANGE[`${s.id}-${t.id}`] ?? SUBJECT_RANGE[s.id] ?? [2, 5];
  return gr >= a && gr <= b;
};
/** The topics of a subject for this child's stage (without the mixed-practice entry). */
export const topicsFor = (s: Subject, gr = grOf()): Topic[] =>
  s.topics.filter((t) => !t.mix && !t.book && inGrade(s, t, gr));

/** One button per school stage, the current one marked. */
export const gradeButtons = (cur?: number) =>
  GRADES.map(
    (g, i) => `<button data-gr="${i}" class="${i === cur ? 'on' : ''}" aria-pressed="${i === cur}">${g}</button>`,
  ).join('');
