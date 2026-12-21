import { one, shuffle } from './util.ts';
import { DICT_TITLE, SENT, WINTER, setDICT_TITLE } from './data.ts';
import { G_, ask, parseW } from './games.ts';
import { SUB, SUBJECTS } from './subjects.ts';
import { dueAt, review } from './fsrs.ts';
import type { Mistake, Player, Question, Stat, Word, WordList } from './types.ts';

/* ===================== teacher's weekly words, mistakes notebook, parent report ===================== */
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
export function mistPick(p: Player | undefined, subId?: string, gens?: string[]): Question | null {
  const L = (p?.mist ?? []).filter(
    // a mistake from a topic that has since been renamed is skipped
    (m) =>
      isDue(m) && (!m.g || !!G_[m.g]) && (!subId || m.sub === subId) && (!gens || gens.includes(m.g ?? m.q?.g ?? '')),
  );
  if (!L.length) return null;
  const m: Mistake = one(L);
  const q: Question = m.q ? structuredClone(m.q) : ask(m.g!, m.lv!, m.seed);
  if (q.opts) q.opts = shuffle(q.opts);
  q.mistKey = m.k;
  return q;
}
/** A skill is mastered after 8+ answers with 80%+ of the last ones right. */
export const isMastered = (a: Stat) => {
  const r = a.r ?? '';
  return a.n >= 8 && (r ? [...r].filter((c) => c === '1').length / r.length : a.ok / a.n) >= 0.8;
};
/* ---------- teacher's words ---------- */
/** Nikud spelling → full (male) spelling: adds ו for holam/kubutz, doubles a consonant ו. */
function toMale(nik: string) {
  const C = parseW(nik);
  let o = '';
  C.forEach((c, i) => {
    const nx = C[i + 1];
    const consV = c.b === 'ו' && c.m.some((m) => /[\u05B0-\u05B8\u05BA\u05BB]/.test(m)) && i > 0 && i < C.length - 1;
    o += consV ? 'וו' : c.b;
    if (c.m.includes('\u05B9') && c.b !== 'ו' && !(nx && nx.b === 'ו') && !(nx && nx.b === 'א' && !nx.m.length))
      o += 'ו';
    if (c.m.includes('\u05BB')) o += 'ו';
  });
  return o;
}
const ORIG = { W: WINTER.map((x): Word => [...x]), S: SENT.slice(), T: DICT_TITLE };
/** Words go into the page as HTML: only Hebrew letters, nikud, spaces and simple punctuation get through. */
const SAFE = /^[\u0590-\u05FF\s.,!?:;'"־-]+$/u;
const safe = (x: unknown): x is string => typeof x === 'string' && x.length < 200 && SAFE.test(x);
export function applyWords(d: WordList | null) {
  if (d) {
    d = {
      title: safe(d.title) ? d.title : ORIG.T,
      words: (d.words ?? [])
        .filter((w) => Array.isArray(w) && safe(w[0]) && safe(w[1]))
        .map((w): Word => [
          w[0],
          w[1],
          typeof w[2] === 'string' && w[2].length < 12 && !/[<>&"'\w]/.test(w[2]) ? w[2] : '📝',
        ]),
      sents: (d.sents ?? []).filter(safe),
    };
    if (!d.words.length) d = null;
  }
  WINTER.splice(0, WINTER.length, ...(d ? d.words : ORIG.W));
  SENT.splice(0, SENT.length, ...(d ? d.sents : ORIG.S));
  setDICT_TITLE(d ? d.title : ORIG.T);
  const t = SUB.heb!.topics.find((x) => x.id === 'dict');
  if (t) t.d = DICT_TITLE;
}
/* the weekly words come from words.json in the site (only the site owner can change it) */
try {
  fetch('words.json?' + Math.floor(Date.now() / 600000))
    .then((r) => (r.ok ? r.json() : null))
    .then((d: WordList | null) => {
      if (d?.words?.length) applyWords(d);
    })
    .catch(() => {});
} catch {}
export function parseTeacher(txt: string) {
  const words: Word[] = [],
    sents: string[] = [];
  txt
    .split(/\n+/)
    .map((l) => l.replace(/^[\s•*\d.)-]+/, '').trim())
    .filter((l) => /[\u05D0-\u05EA]/.test(l))
    .forEach((l) => {
      const parts = l
        .split(/[,،]/)
        .map((x) => x.trim())
        .filter(Boolean);
      if (parts.length === 1 && l.split(/\s+/).length > 2) sents.push(l);
      else
        parts.forEach((w) => {
          w = w.replace(/[.!?:;"״׳'()]/g, '').trim();
          if (w && w.split(/\s+/).length <= 2) words.push([toMale(w), w, '📝']);
        });
    });
  return { words, sents };
}
