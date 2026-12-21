/**
 * The table of contents: every subject and its topics, in the order a child sees them.
 * A topic is defined once, in the module that holds its questions (its `TOPICS` export);
 * here it only takes its place. Adding a topic = defining it there + writing its id here.
 */
import type { Subject, Topic, TopicsBy } from './types.ts';
import { G_, TOPICS as base } from './games.ts';
import { grade2 } from './grade2.ts';
import { kTopic } from './knowledge.ts';
import { SCIENCE } from './science.ts';
import { HOMELAND } from './homeland.ts';
import { logicTopics } from './logic.ts';
import { TOPICS as young } from './young.ts';
import { TOPICS as hear } from './hear.ts';
import { TOPICS as reading } from './reading.ts';
import { TOPICS as pencil } from './pencil.ts';
import { TOPICS as extra } from './extra.ts';
import { TOPICS as quick } from './quick.ts';
import { TOPICS as money } from './money.ts';
import { TOPICS as mathPlus } from './math-plus.ts';
import { TOPICS as math34 } from './math34.ts';
import { TOPICS as upper } from './upper.ts';
import { TOPICS as ilmap } from './israel-map.ts';
import { TOPICS as engWords } from './eng-words.ts';
import { TOPICS as torah } from './torah.ts';
import { TOPICS as books } from './books.ts';

/** Each subject: its look, and its topics by importance (kindergarten to grade 4; each child sees only its stage's part). */
const TOC: [Omit<Subject, 'topics'>, order: string][] = [
  [
    { id: 'math', t: 'מתמטיקה', ic: '🔢', c: '#3fa7ff' },
    'kcount kmore kten kadd kshape addsub numbers quick mul story shapes meas frac big muldiv divr unknown mul2 frac2 dec area units word2 angles data vol prime symm gem',
  ],
  [{ id: 'time', t: 'זמן', ic: '⏰', c: '#0ea5e9' }, 'clock cal'],
  [{ id: 'fin', t: 'חינוך פיננסי', ic: '💰', c: '#eab308' }, 'money smart'],
  [
    { id: 'heb', t: 'שפה', ic: '📝', c: '#ff6fae' },
    'letters ksound ksyl kwrite khear ksay kpaint comp write kscript dict sentence gram pos make compx roots plain',
  ],
  [
    { id: 'eng', t: 'אנגלית', ic: '🔠', c: '#22c55e' },
    'abc khear vocab colors wfood wbody wclothes whome wverbs esay ephon esent',
  ],
  [
    { id: 'tanakh', t: 'תורה', ic: '📜', c: '#f59e0b' },
    'creation eden noah babel abraham rivka jacob joseph egypt moses exodus',
  ],
  [
    { id: 'sci', t: 'מדע', ic: '🔬', c: '#14b8a6' },
    'kani kbody kweather kfood ani plant body life water mat sky env sys adapt matmix energy elec space',
  ],
  [
    { id: 'mol', t: 'מולדת', ic: '🗺️', c: '#ef4444' },
    'kfam khelp kroad khol isr ilmap map hol fam road home class regions state town water2',
  ],
  [{ id: 'logic', t: 'חשיבה', ic: '🧠', c: '#8b5cf6' }, 'odd pattern sym sudoku'],
];

/** Every module's topics, by subject. */
const POOL: TopicsBy[] = [
  base,
  grade2(G_),
  { sci: SCIENCE.map((k) => kTopic('sci', k, G_)), mol: HOMELAND.map((k) => kTopic('mol', k, G_)) },
  { logic: logicTopics(G_) },
  young,
  hear,
  reading,
  pencil,
  extra,
  quick,
  money,
  mathPlus,
  math34,
  upper,
  ilmap,
  engWords,
  torah,
];

/** Put a subject's topics in the order of its list; a topic missing from the list, or listed twice, stops the build. */
function ordered(id: string, order: string): Topic[] {
  const all = POOL.flatMap((p) => p[id] ?? []),
    ids = order.split(' ');
  const byId = new Map(all.map((t) => [t.id, t]));
  const bad = [
    ...all.filter((t) => !ids.includes(t.id)).map((t) => `${t.id} is not in the list`),
    ...ids.filter((x) => !byId.has(x)).map((x) => `${x} is listed but not defined`),
    ...ids.filter((x, i) => ids.indexOf(x) !== i).map((x) => `${x} is listed twice`),
    ...all.filter((t, i) => all.findIndex((u) => u.id === t.id) !== i).map((t) => `${t.id} is defined twice`),
  ];
  if (bad.length) throw new Error(`${id}: ${bad.join(', ')}`);
  return ids.map((x) => byId.get(x)!);
}

export const SUBJECTS: Subject[] = TOC.map(([s, order]) => {
  const topics = ordered(s.id, order);
  return {
    ...s,
    topics: [
      // mixed practice first: every question drawn from the subject's topics (for the child's stage, see round.ts)
      {
        id: 'mix',
        t: 'הכול מעורבב',
        ic: '🎲',
        d: 'שאלות מכל הנושאים בהגרלה',
        mix: true,
        g: [...new Set(topics.flatMap((t) => t.g))],
      },
      ...topics,
      // practice by schoolbook: reached from the book list, not shown on the board
      ...(books[s.id] ?? []),
    ],
  };
});
export const SUB: Record<string, Subject> = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
/** Subjects shown as a card on another's board. Time has no card: the cuckoo clock on the home wall opens it. */
export const PART_OF: Record<string, string> = { fin: 'math', logic: 'math' };
