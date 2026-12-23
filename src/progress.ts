import { one, shuffle } from './util.ts';
import { G_, ask } from './content/games.ts';
import { SUBJECTS } from './content/subjects.ts';
import { dueAt, review } from './spaced-review.ts';
import type { Mistake, Player, Question, Stat } from './types.ts';

/* ===================== mistakes notebook, skill counts ===================== */
export const GL: Record<string, string> = {
  add: 'חיבור',
  sub: 'חיסור',
  carry: 'חיבור עם המרה',
  mul: 'לוח הכפל',
  groups: 'קבוצות וכפל',
  count: 'ספירה',
  cmp: 'גדול / קטן',
  ten: 'השלמה ל־10/20/100',
  tens: 'עשרות ויחידות',
  clock: 'קריאת שעון',
  clock2: 'התאמת שעון',
  mTotal: 'כמה לשלם',
  mChange: 'עודף',
  mAfford: 'מה אפשר לקנות',
  mCount: 'ספירת כסף',
  mExchange: 'פריטה',
  mPay: 'תשלום מדויק',
  letter: 'זיהוי אותיות',
  order: 'סדר האותיות',
  first: 'אות פותחת',
  read: 'קריאת מילים',
  spell: 'כתיב נכון (ניקוד, ח/כ, חסר/מלא)',
  missing: 'האות החסרה',
  write: 'כתיבה במקלדת',
  dictate: 'הכתבה בשמיעה',
  pencil: 'כתיבה בעיפרון',
  kwrite: 'כתיבת אותיות אחרי המחשב',
  kscript: 'כתב יד',
  pos: 'חלקי הדיבר',
  comp: 'הבנת הנקרא',
  abcCase: 'אות גדולה / קטנה',
  abcHear: 'שמיעת אותיות',
  abcFirst: 'אות פותחת באנגלית',
  vPic: 'מילה לפי תמונה',
  vHeb: 'תרגום לעברית',
  vHear: 'שמיעת מילים',
  colWord: 'שמות צבעים',
  colPick: 'זיהוי צבע',
  numWord: 'מספרים במילים',
  numCount: 'ספירה באנגלית',
  dayWhat: 'ימי הבריאה',
  dayWhich: 'ימי הבריאה',
  eden: 'גן עדן',
  noah: 'נח והתיבה',
  babel: 'מגדל בבל',
};
/** Subject of each generator (for the report and the mistakes notebook). */
let subOfG: Record<string, string> | undefined;
/** The subject a generator belongs to (its first subject), for the report and the mistakes notebook. */
export const subOf = (g: string) => {
  if (!subOfG) {
    subOfG = {};
    for (const s of SUBJECTS) for (const t of s.topics) for (const x of t.g) subOfG[x] ??= s.id;
  }
  return subOfG[g];
};

/* ---------- stats ---------- */
export function statAdd(p: Player | undefined, g: string | undefined, ok: boolean, tag?: string) {
  if (!p || !g) return;
  p.gs = p.gs || {};
  p.tags = p.tags || {};
  const a = (p.gs[g] = p.gs[g] || { n: 0, ok: 0 });
  a.n++;
  if (ok) a.ok++;
  a.r = ((a.r ?? '') + (ok ? '1' : '0')).slice(-10);
  a.t = Date.now();
  if (tag) {
    const t = (p.tags[tag] = p.tags[tag] || { n: 0, ok: 0, sub: subOf(g) });
    t.n++;
    if (ok) t.ok++;
  }
}

/* ---------- mistakes notebook ---------- */
const qKey = (q: Question) => (q.g || '') + '|' + q.q + '|' + q.html + '|' + q.ans;
export function mistAdd(p: Player | undefined, q: Question) {
  if (!p || q.type === 'draw') return;
  p.mist = p.mist || [];
  const k = qKey(q);
  const m = p.mist.find((x) => x.k === k);
  if (m) m.m = review(m.m, 1);
  else {
    const { g, lv, seed } = q,
      sub = subOf(g ?? '') || '';
    p.mist.push({
      k,
      sub,
      m: review(undefined, 1),
      ...(g && lv && seed != null ? { g, lv, seed } : { q: structuredClone(q) }),
    });
    if (p.mist.length > 80) p.mist.shift();
  }
}
/** Remembered for three weeks: the mistake leaves the notebook. */
const LEARNED = 21;
/** A right answer to a notebook question: 0 = learned for good, else the days until it comes back (FSRS). */
export function mistHit(p: Player, k: string): number | null {
  const L = p.mist ?? [];
  const m = L.find((x) => x.k === k);
  if (!m) return null;
  m.m = review(m.m, 3);
  if (m.m.s >= LEARNED) {
    p.mist = L.filter((x) => x !== m);
    return 0;
  }
  return Math.round(m.m.s * 10) / 10;
}
// notebooks saved before the memory model have no `m`: due at once
const isDue = (m: Mistake) => !m.m || dueAt(m.m) <= Date.now();
/** The same question once more, its answers in another order. */
export function redraw(q: Pick<Question, 'g' | 'lv' | 'seed'>, saved?: Question): Question {
  const n = saved ? structuredClone(saved) : ask(q.g!, q.lv!, q.seed);
  if (n.opts) n.opts = shuffle(n.opts);
  return n;
}
export function mistPick(p: Player | undefined, subId?: string, gens?: string[]): Question | null {
  const L = (p?.mist ?? []).filter(
    // a mistake from a topic that has since been renamed is skipped
    (m) =>
      isDue(m) && (!m.g || !!G_[m.g]) && (!subId || m.sub === subId) && (!gens || gens.includes(m.g ?? m.q?.g ?? '')),
  );
  if (!L.length) return null;
  const m: Mistake = one(L);
  const q = redraw(m, m.q);
  q.mistKey = m.k;
  return q;
}
/** A skill is mastered after 8+ answers with 80%+ of the last ones right. */
export const isMastered = (a: Stat) => {
  const r = a.r ?? '';
  return a.n >= 8 && (r ? [...r].filter((c) => c === '1').length / r.length : a.ok / a.n) >= 0.8;
};
