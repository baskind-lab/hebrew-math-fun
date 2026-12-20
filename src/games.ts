import type { QGen, QOption, Question, Subject, Word } from './types.ts';
import { knowledgeSubject } from './knowledge.ts';
import { SCIENCE } from './science.ts';
import { HOMELAND } from './homeland.ts';
import { logicSubject } from './logic.ts';
import { grade2 } from './grade2.ts';
import type { Pos } from './data.ts';
import { eq, esc, numOpts, one, pick, quizOpts, rnd, shuffle } from './util.ts';
import { grOf, speak } from './core.ts';
import { micButtons, wireMics } from './voice.ts';
import {
  ABC,
  ADJ,
  COLORS,
  DAYS,
  DICT_TITLE,
  LETTERS,
  LNAME,
  NOUN,
  NUMS,
  ORD,
  POSN,
  SENT,
  STORIES,
  TEXTS,
  VERB,
  VOCAB,
  WINTER,
  WORDS,
} from './data.ts';

/* ===================== question generators ===================== */
/* each returns {q, html, opts:[{v,l|h,w,en,emo}], ans, say, lang} */

// ---- clock ----
type Time = [h: number, m: number];
function clockSVG(h: number, m: number, num = true) {
  const P = (a: number, r: number) => [(100 + r * Math.sin(a)).toFixed(1), (100 - r * Math.cos(a)).toFixed(1)];
  let s = `<svg viewBox="0 0 200 200" class="clock" role="img" aria-label="שעון"><circle cx="100" cy="100" r="93" fill="#fbf3df" stroke="#5a3519" stroke-width="8"/>`;
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30,
      p = P(a, i % 5 ? 88 : 81),
      q = P(a, 92);
    s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#3a2414" stroke-width="${i % 5 ? 1 : 3}"/>`;
  }
  if (num)
    for (let n = 1; n <= 12; n++) {
      const p = P((n * Math.PI) / 6, 65);
      s += `<text x="${p[0]}" y="${+p[1] + 7}" text-anchor="middle" font-size="22" font-weight="800" fill="#3a2414" font-family="Rubik,sans-serif">${n}</text>`;
    }
  const hand = (a: number, r: number, w: number, c: string) => {
    const p = P(a, r);
    return `<line x1="100" y1="100" x2="${p[0]}" y2="${p[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  return (
    s +
    hand((((h % 12) + m / 60) * Math.PI) / 6, 45, 9, '#2e1a0b') +
    hand((m * Math.PI) / 30, 70, 5, '#a8442f') +
    `<circle cx="100" cy="100" r="7" fill="#c99a3a" stroke="#2e1a0b" stroke-width="2"/></svg>`
  );
}
const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
const HN = ['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת עשרה', 'שתים עשרה'];
export function timeWords(h: number, m: number) {
  const nx = (h % 12) + 1;
  if (m === 0) return `השעה ${HN[h]}`;
  if (m === 15) return `${HN[h]} ורבע`;
  if (m === 30) return `${HN[h]} וחצי`;
  if (m === 45) return `רבע ל${HN[nx]}`;
  return m < 30 ? `${HN[h]} ו־${m} דקות` : `${60 - m} דקות ל${HN[nx]}`;
}
/** A time to read: whole hours in kindergarten, halves and quarters in grades 1–2, minutes from grade 3. */
const randTime = (l: number): Time => {
  const g = grOf(),
    t = g <= 1 ? 1 : g <= 3 ? Math.min(l, 2) : l;
  return [rnd(1, 12), t === 1 ? 0 : t === 2 ? one([0, 15, 30, 45]) : g >= 4 ? rnd(0, 59) : rnd(0, 11) * 5];
};
function timeSet(l: number, ans: Time) {
  const set = new Map([[fmt(...ans), ans]]);
  let g = 0;
  while (set.size < 4 && g++ < 80) {
    const r = Math.random();
    const t: Time =
      r < 0.35 ? [((ans[0] + rnd(0, 2)) % 12) + 1, ans[1]] : r < 0.6 ? [ans[0], randTime(l)[1]] : randTime(l);
    set.set(fmt(...t), t);
  }
  return [...set.values()];
}

// ---- math ----
const blocks = (n: number) =>
  `<div class="blocks">${'<span class="ten"></span>'.repeat(Math.floor(n / 10))}${'<span class="one"></span>'.repeat(n % 10)}</div>`;
/** An addition (or a×b+c at level 3) that needs carrying. */
function carryEx(l: number): { t: string; s: number; a: number; b: number } {
  let a: number, b: number;
  if (l === 1) {
    const u = rnd(1, 9);
    a = rnd(1, 8) * 10 + u;
    b = rnd(10 - u, 9);
    return { t: `${a} + ${b}`, s: a + b, a, b };
  }
  if (l === 2) {
    for (;;) {
      a = rnd(11, 89);
      b = rnd(11, 89);
      if ((a % 10) + (b % 10) >= 10 && a + b <= 100) return { t: `${a} + ${b}`, s: a + b, a, b };
    }
  }
  for (;;) {
    a = rnd(2, 9);
    b = rnd(3, 9);
    const c = rnd(11, 60);
    if (a * b <= 80 && ((a * b) % 10) + (c % 10) >= 10 && a * b + c <= 100)
      return { t: `${a} × ${b} + ${c}`, s: a * b + c, a: a * b, b: c };
  }
}
/** Question generators by id: level (1–3) → question. */
/** The biggest number in sums and differences at each of the 10 levels. */
const UPTO = [10, 15, 20, 30, 40, 50, 60, 80, 100, 100];
/** Generators that use all 10 levels; the rest know 3 (easy 1–3, middle 4–7, hard 8–10). */
const FINE = new Set(['add', 'sub', 'mul', 'cmp', 'quick']);
const tier = (l: number) => (l <= 3 ? 1 : l <= 7 ? 2 : 3);
/** A question from generator `g` at level `l` (1–10). */
export const ask = (g: string, l: number): Question => ({ ...G_[g]!(FINE.has(g) ? l : tier(l)), g });
/** Every question generator by name. Registering a name twice is a bug, so it stops loudly. */
export const G_: Record<string, QGen> = new Proxy<Record<string, QGen>>(
  {
    add: (l) => {
      const m = UPTO[l - 1]!;
      let a = rnd(1, m - 1),
        b = rnd(1, m - a);
      if (l >= 9) {
        a = rnd(10, 80);
        b = rnd(5, 100 - a);
      }
      return { q: 'כמה זה?', html: eq(`${a} + ${b} = ?`), opts: numOpts(a + b), ans: a + b };
    },
    sub: (l) => {
      const m = UPTO[l - 1]!;
      const a = rnd(l >= 9 ? 30 : 2, m),
        b = rnd(1, a);
      return { q: 'כמה זה?', html: eq(`${a} − ${b} = ?`), opts: numOpts(a - b), ans: a - b };
    },
    carry: (l) => {
      const c = carryEx(l);
      return { q: 'חיבור עם המרה – כמה זה?', html: eq(`${c.t} = ?`), opts: numOpts(c.s, 4, 1), ans: c.s };
    },
    mul: (l) => {
      const T = [
        [2, 10],
        [2, 5, 10],
        [2, 3, 5, 10],
        [3, 4],
        [2, 3, 4, 5],
        [6],
        [6, 7],
        [2, 3, 4, 5, 6, 7, 8],
        [8, 9],
        [2, 3, 4, 5, 6, 7, 8, 9, 10],
      ][l - 1]!;
      const a = one(T),
        b = rnd(1, 10);
      return { q: 'כמה זה?', html: eq(`${a} × ${b} = ?`), opts: numOpts(a * b), ans: a * b, tag: `לוח הכפל של ${a}` };
    },
    groups: (l) => {
      if (l === 1) {
        const a = rnd(2, 5),
          b = rnd(2, 5),
          e = one(['🍎', '⭐', '🐞', '🍓', '🎈', '🍪', '🌸']);
        return {
          q: `${a} קבוצות, בכל קבוצה ${b}. כמה בסך הכול?`,
          html: `<div class="rows">${Array(a)
            .fill(`<div>${(e + ' ').repeat(b)}</div>`)
            .join('')}</div>`,
          opts: numOpts(a * b, 4, 1),
          ans: a * b,
        };
      }
      if (l === 2) {
        const a = rnd(3, 6),
          b = rnd(2, 10);
        return {
          q: 'חיבור חוזר – כמה יצא?',
          html: eq(Array(a).fill(b).join(' + ') + ' = ?'),
          opts: numOpts(a * b, 4, 1),
          ans: a * b,
        };
      }
      const a = rnd(3, 6);
      let b = rnd(2, 9);
      while (a === b) b = rnd(2, 9);
      const ans = `${a} × ${b}`;
      return {
        q: 'איזה תרגיל כפל שווה לחיבור?',
        html: eq(Array(a).fill(b).join(' + ')),
        opts: shuffle([ans, `${a + 1} × ${b}`, `${a} × ${b + 1}`, `${a} + ${b}`]).map((v) => ({ v, l: v })),
        ans,
      };
    },
    count: (l) => {
      const n = rnd(1, [10, 15, 20][l - 1]),
        e = one(['🍎', '⭐', '🐞', '🍓', '🎈', '🐟', '🌸', '🍪']);
      return {
        q: 'כמה יש כאן?',
        html: `<div class="emojis">${(e + ' ').repeat(n)}</div>`,
        opts: numOpts(n, 4, 1),
        ans: n,
      };
    },
    cmp: (l) => {
      const m = UPTO[l - 1]!,
        base = rnd(1, m - 12),
        ns = new Set<number>();
      // higher levels: the numbers sit close together
      while (ns.size < 4) ns.add(l >= 7 ? base + rnd(0, 12) : rnd(1, m));
      const big = Math.random() < 0.5,
        all = [...ns];
      return {
        q: big ? 'איזה מספר הכי גדול?' : 'איזה מספר הכי קטן?',
        html: '<div class="big">🐊</div>',
        opts: shuffle(all).map((v) => ({ v, l: v })),
        ans: big ? Math.max(...all) : Math.min(...all),
      };
    },
    ten: (l) => {
      const T = l === 1 ? 10 : l === 2 ? 20 : 100;
      const a = l === 3 ? rnd(1, 9) * 10 : rnd(1, T - 1);
      return { q: `כמה חסר כדי להגיע ל־${T}?`, html: eq(`${a} + ? = ${T}`), opts: numOpts(T - a), ans: T - a };
    },
    tens: (l) => {
      const n = rnd(11, 99),
        t = Math.floor(n / 10),
        u = n % 10;
      if (l === 1)
        return { q: `איזה מספר: ${t} עשרות ו־${u} יחידות?`, html: blocks(n), opts: numOpts(n, 4, 1), ans: n };
      const askT = l === 2 || Math.random() < 0.5;
      return {
        q: `כמה ${askT ? 'עשרות' : 'יחידות'} יש במספר ${n}?`,
        html: eq(n),
        opts: numOpts(askT ? t : u, 4, 0),
        ans: askT ? t : u,
      };
    },
    clock: (l) => {
      const a = randTime(l);
      return {
        q: 'מה השעה בשעון?',
        html: clockSVG(...a),
        opts: shuffle(timeSet(l, a)).map((t) => ({ v: fmt(...t), l: fmt(...t) })),
        ans: fmt(...a),
      };
    },
    clock2: (l) => {
      const a = randTime(l);
      return {
        q: l === 3 ? `איזה שעון מראה: ${timeWords(...a)}?` : 'איזה שעון מראה את השעה?',
        html: l === 3 ? '' : eq(fmt(...a)),
        opts: shuffle(timeSet(l, a)).map((t) => ({ v: fmt(...t), h: clockSVG(t[0], t[1], false), clk: 1 })),
        ans: fmt(...a),
      };
    },

    // ---- Hebrew ----
    letter: () => {
      const L = pick(LETTERS, 4),
        a = L[0];
      return { q: `איפה האות ${LNAME[a]}?`, say: LNAME[a], html: '', opts: L.map((v) => ({ v, l: v })), ans: a };
    },
    order: (l) => {
      const i = rnd(1, LETTERS.length - 3);
      let q,
        ans,
        html = '';
      if (l === 1) {
        ans = LETTERS[i + 1];
        q = `איזו אות באה אחרי ${LETTERS[i]}?`;
      } else if (l === 2) {
        ans = LETTERS[i - 1];
        q = `איזו אות באה לפני ${LETTERS[i]}?`;
      } else {
        ans = LETTERS[i];
        q = 'איזו אות חסרה?';
        html = `<div class="big">${LETTERS[i - 1]} &nbsp;_&nbsp; ${LETTERS[i + 1]}</div>`;
      }
      return {
        q,
        html,
        opts: shuffle([
          ans,
          ...pick(
            LETTERS.filter((x) => x !== ans),
            3,
          ),
        ]).map((v) => ({ v, l: v })),
        ans,
      };
    },
    first: (l) => {
      const w = one(WORDS);
      const L = [
        w[2],
        ...pick(
          LETTERS.filter((x) => x !== w[2]),
          3,
        ),
      ];
      return {
        q: 'באיזו אות מתחילה המילה?',
        say: w[1],
        html: `<div class="big">${w[0]}</div>${l === 1 ? `<div class="q">${w[1]}</div>` : ''}`,
        opts: shuffle(L).map((v) => ({ v, l: v })),
        ans: w[2],
      };
    },
    read: () => {
      const w = one(WORDS);
      const O = [
        w,
        ...pick(
          WORDS.filter((x) => x !== w),
          3,
        ),
      ];
      return {
        q: 'איזו מילה מתאימה לתמונה?',
        html: `<div class="big">${w[0]}</div>`,
        opts: shuffle(O).map((x) => ({ v: x[1], l: x[1], w: 1 })),
        ans: w[1],
      };
    },
    spell: (l) => {
      let w: Word, M: ReturnType<typeof nikudMistakes>;
      do {
        w = Math.random() < 0.65 ? one(WINTER) : picWord(one(WORDS));
        M = nikudMistakes(w[1]);
      } while (M.length < 3); // a word with too few look-alike spellings cannot fill 4 options
      const T = w[1].normalize('NFC');
      const n = 3;
      let pool = l === 1 ? M.filter((m) => m.t === 'L') : l === 3 ? M.filter((m) => m.t !== 'L') : M;
      if (pool.length < n) pool = M;
      const ds = pick(pool, n);
      return {
        q: l === 3 ? 'איזה ניקוד נכון?' : 'איך כותבים נכון?',
        say: w[1],
        html: l === 1 ? `<div class="big">${w[2]}</div>` : '<div class="big">👂</div>',
        opts: shuffle([{ v: T, l: T, w: 1 }, ...ds.map((d) => ({ v: d.w, l: d.w, w: 1, why: d.why }))]),
        ans: T,
      };
    },
    pos: () => {
      const cats: Record<Pos, string[]> = { n: NOUN, v: VERB, a: ADJ },
        K: Pos[] = ['n', 'v', 'a'];
      const k = one(K),
        w = one(cats[k]),
        others = new Set<string>();
      while (others.size < 3) others.add(one(cats[one(K.filter((x) => x !== k))]));
      return {
        q: `איזו מילה היא ${POSN[k]}?`,
        html: '',
        opts: shuffle([w, ...others]).map((v) => ({ v, l: v, w: 1 })),
        ans: w,
      };
    },
    comp: () => {
      const T = one(TEXTS),
        Q = one(T[1]);
      return {
        q: Q[0],
        say: T[0],
        noAuto: 1,
        html: `<div class="passage">${T[0]}</div>`,
        opts: quizOpts(Q, T[1]),
        ans: Q[1],
      };
    },

    // ---- English ----
    abcCase: () => {
      const L = pick(ABC, 4).map((x) => x[0]),
        a = L[0];
      const up = Math.random() < 0.5;
      return {
        q: up ? 'מצאו את האות הקטנה של:' : 'מצאו את האות הגדולה של:',
        html: `<div class="big en">${up ? a : a.toLowerCase()}</div>`,
        opts: L.map((x) => ({ v: x, l: up ? x.toLowerCase() : x, en: 1 })),
        ans: a,
        say: a,
        lang: 'en',
      };
    },
    abcHear: () => {
      const L = pick(ABC, 4).map((x) => x[0]);
      return {
        q: 'איזו אות שמעתם?',
        html: '<div class="big">👂</div>',
        say: L[0],
        lang: 'en',
        opts: shuffle(L).map((x) => ({ v: x, l: x, en: 1 })),
        ans: L[0],
      };
    },
    abcFirst: (l) => {
      const w = one(ABC);
      const L = [
        w[0],
        ...pick(
          ABC.filter((x) => x !== w),
          3,
        ).map((x) => x[0]),
      ];
      return {
        q: 'באיזו אות מתחילה המילה באנגלית?',
        say: w[1],
        lang: 'en',
        html: `<div class="big">${w[2]}</div>${l === 1 ? `<div class="q en">${w[1]}</div>` : ''}`,
        opts: shuffle(L).map((x) => ({ v: x, l: x, en: 1 })),
        ans: w[0],
      };
    },
    vPic: () => {
      const w = one(VOCAB),
        O = [
          w,
          ...pick(
            VOCAB.filter((x) => x !== w),
            3,
          ),
        ];
      return {
        q: 'איך אומרים באנגלית?',
        html: `<div class="big">${w[2]}</div>`,
        opts: shuffle(O).map((x) => ({ v: x[0], l: x[0], w: 1, en: 1 })),
        ans: w[0],
      };
    },
    vHeb: () => {
      const w = one(VOCAB),
        O = [
          w,
          ...pick(
            VOCAB.filter((x) => x !== w),
            3,
          ),
        ];
      return {
        q: 'מה הפירוש בעברית?',
        say: w[0],
        lang: 'en',
        html: `<div class="big en">${w[0]}</div>`,
        opts: shuffle(O).map((x) => ({ v: x[1], l: x[1], w: 1 })),
        ans: w[1],
      };
    },
    vHear: () => {
      const w = one(VOCAB),
        O = [
          w,
          ...pick(
            VOCAB.filter((x) => x !== w),
            3,
          ),
        ];
      return {
        q: 'מה שמעתם?',
        say: w[0],
        lang: 'en',
        html: '<div class="big">👂</div>',
        opts: shuffle(O).map((x) => ({ v: x[0], l: x[2], emo: 1 })),
        ans: w[0],
      };
    },
    colWord: () => {
      const c = one(COLORS),
        O = [
          c,
          ...pick(
            COLORS.filter((x) => x !== c),
            3,
          ),
        ];
      return {
        q: 'איזה צבע זה באנגלית?',
        html: `<div class="swatch" style="background:${c[2]}"></div>`,
        opts: shuffle(O).map((x) => ({ v: x[0], l: x[0], w: 1, en: 1 })),
        ans: c[0],
      };
    },
    colPick: () => {
      const c = one(COLORS),
        O = [
          c,
          ...pick(
            COLORS.filter((x) => x !== c),
            3,
          ),
        ];
      return {
        q: 'מצאו את הצבע:',
        say: c[0],
        lang: 'en',
        html: `<div class="big en">${c[0]}</div>`,
        opts: shuffle(O).map((x) => ({ v: x[0], h: `<span class="dot" style="background:${x[2]}"></span>` })),
        ans: c[0],
      };
    },
    numWord: () => {
      const n = rnd(1, 10),
        O = [
          n,
          ...pick(
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== n),
            3,
          ),
        ];
      if (Math.random() < 0.5)
        return {
          q: 'איך כותבים את המספר באנגלית?',
          html: eq(n),
          opts: shuffle(O).map((x) => ({ v: x, l: NUMS[x], w: 1, en: 1 })),
          ans: n,
        };
      return {
        q: 'איזה מספר זה?',
        say: NUMS[n],
        lang: 'en',
        html: `<div class="big en">${NUMS[n]}</div>`,
        opts: shuffle(O).map((x) => ({ v: x, l: x })),
        ans: n,
      };
    },
    numCount: () => {
      const n = rnd(1, 10),
        e = one(['🍎', '⭐', '🐞', '🎈', '🐟']),
        O = [
          n,
          ...pick(
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== n),
            3,
          ),
        ];
      return {
        q: 'How many? כמה יש?',
        html: `<div class="emojis">${(e + ' ').repeat(n)}</div>`,
        opts: shuffle(O).map((x) => ({ v: x, l: NUMS[x], w: 1, en: 1 })),
        ans: n,
      };
    },

    // ---- Tanakh ----
    dayWhat: () => {
      const d = rnd(0, 6),
        O = [
          d,
          ...pick(
            [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== d),
            3,
          ),
        ];
      return {
        q: `מָה הָיָה בַּיּוֹם ${ORD[d]}?`,
        html: `<div class="big">📜</div>`,
        opts: shuffle(O).map((x) => ({ v: x, l: `${DAYS[x].e} ${DAYS[x].s}`, w: 1 })),
        ans: d,
      };
    },
    dayWhich: () => {
      const d = rnd(0, 6),
        O = [
          d,
          ...pick(
            [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== d),
            3,
          ),
        ];
      return {
        q: DAYS[d].which,
        html: `<div class="big">${DAYS[d].e}</div>`,
        opts: shuffle(O).map((x) => ({ v: x, l: `בַּיּוֹם ${ORD[x]}`, w: 1 })),
        ans: d,
      };
    },
  },
  {
    set(gens, k: string, g: QGen) {
      if (k in gens) throw new Error(`generator "${k}" defined twice`);
      gens[k] = g;
      return true;
    },
  },
);
function storyGen(key: string): QGen {
  return () => {
    const S = STORIES[key]!,
      Q = one(S.q);
    return {
      q: Q[0],
      html: `<div class="big">${S.ic}</div>`,
      opts: quizOpts(Q, S.q),
      ans: Q[1],
    };
  };
}

/* ===================== learn pages ===================== */
/** The answer buttons of a multiple-choice question. */
export const optsHTML = (opts: QOption[]) =>
  opts
    .map(
      (o, i) =>
        `<button class="opt ${o.w ? 'word' : ''} ${o.clk ? 'clk' : ''} ${o.en ? 'en' : ''} ${o.emo ? 'emo' : ''}" data-k="${i}">${optLabel(o)}</button>`,
    )
    .join('');
/** The face of an answer option: its picture, a word, or a math expression. */
const optLabel = (o: QOption): string => o.h || (o.w || o.emo ? esc(o.l) : `<span class="eq">${esc(o.l)}</span>`);
export const spk = (t: string, lang = 'he', cls = 'say') =>
  `<button class="${cls}" data-say="${esc(t)}" data-lang="${lang}">🔊</button>`;
/** "Learn" pages by topic id: fill the element with an explanation and examples. */
export const L_: Record<string, (el: HTMLElement) => void> = {
  addsub(el) {
    let a = 4,
      b = 3,
      op = '+';
    const draw = () => {
      if (op === '−' && b > a) b = a;
      const r = op === '+' ? a + b : a - b;
      el.innerHTML = `<div class="tip">➕ <b>חיבור</b> – מוסיפים ומקבלים יותר.<br>➖ <b>חיסור</b> – מורידים ומקבלים פחות.<br>💡 טיפ: בחיבור מתחילים מהמספר הגדול וסופרים קדימה.</div>
  <h3>🧪 מעבדת חשבון – שחקו עם המספרים</h3>
  <div class="lab"><div class="step"><button data-x="a-">−</button><b>${a}</b><button data-x="a+">+</button></div>
  <button class="opbtn" data-x="op">${op === '+' ? '➕' : '➖'}</button>
  <div class="step"><button data-x="b-">−</button><b>${b}</b><button data-x="b+">+</button></div></div>
  <div class="emojis">${op === '+' ? '🍎'.repeat(a) + ' ➕ ' + '🍏'.repeat(b) : '🍎'.repeat(a - b) + `<span class="gone">${'🍎'.repeat(b)}</span>`}</div>${eq(`${a} ${op} ${b} = ${r}`)}`;
      el.querySelectorAll<HTMLElement>('[data-x]').forEach(
        (x) =>
          (x.onclick = () => {
            const k = x.dataset.x;
            if (k === 'op') op = op === '+' ? '−' : '+';
            if (k === 'a+' && a < 10) a++;
            if (k === 'a-' && a > 0) a--;
            if (k === 'b+' && b < 10) b++;
            if (k === 'b-' && b > 0) b--;
            draw();
          }),
      );
    };
    draw();
  },
  carry(el) {
    let ex = carryEx(2),
      st = 0;
    const nw = () => {
      ex = carryEx(2);
      st = 0;
      draw();
    };
    const draw = () => {
      const { a, b, s } = ex,
        ua = a % 10,
        ub = b % 10,
        ta = Math.floor(a / 10),
        tb = Math.floor(b / 10);
      const S = [
        `נחבר ${a} + ${b}. קודם כותבים אחד מתחת לשני: עשרות מתחת לעשרות, יחידות מתחת ליחידות.`,
        `מחברים את היחידות: ${ua} + ${ub} = ${ua + ub}`,
        `${ua + ub} יחידות = עשרת אחת ו־${(ua + ub) % 10} יחידות. כותבים ${(ua + ub) % 10} ומעבירים את העשרת למעלה, לטור העשרות. זו ההמרה! 🔁`,
        `מחברים את העשרות: ${ta} + ${tb} + 1 (מההמרה) = ${ta + tb + 1}`,
        `התשובה: ${s} 🎉`,
      ];
      el.innerHTML = `<div class="tip">🔁 <b>המרה</b> – כשיש 10 יחידות או יותר, מחליפים 10 יחידות בעשרת אחת ומעבירים אותה לטור העשרות.</div>
   <div class="vert eq"><div class="c">${st >= 2 ? '<span class="cy">1</span>' : ''}</div><div class="c"></div>
   <div class="r"> </div><div class="r">${ta}</div><div class="r">${ua}</div>
   <div class="r">+</div><div class="r">${tb}</div><div class="r">${ub}</div>
   <div class="r line"></div><div class="r line">${st >= 3 ? Math.floor(s / 10) : ''}</div><div class="r line">${st >= 2 ? s % 10 : ''}</div></div>
   <div class="tip big2">${S[st]}</div>${st >= 1 ? blocks(st >= 4 ? s : ua + ub) : blocks(a) + '<b>+</b>' + blocks(b)}
   <div><button class="btn2" data-n>${st < 4 ? 'הצעד הבא ⬅️' : 'דוגמה חדשה 🔄'}</button></div>`;
      el.querySelector<HTMLElement>('[data-n]')!.onclick = () => {
        if (st < 4) {
          st++;
          draw();
        } else nw();
      };
    };
    nw();
  },
  mul(el) {
    let r = 3,
      c = 4,
      sel: number[] | null = null;
    const draw = () => {
      el.innerHTML = `<div class="tip">✖️ <b>כפל</b> הוא חיבור חוזר של קבוצות שוות.<br>${r} קבוצות של ${c} = ${Array(r).fill(c).join(' + ')} = <b class="eq">${r} × ${c} = ${r * c}</b></div>
  <div class="lab"><div class="step"><button data-x="r-">−</button><b>${r} קבוצות</b><button data-x="r+">+</button></div>
  <div class="step"><button data-x="c-">−</button><b>${c} בכל קבוצה</b><button data-x="c+">+</button></div></div>
  <div class="dotgrid">${Array(r)
    .fill(`<div>${'<i></i>'.repeat(c)}</div>`)
    .join('')}</div>
  <h3>📋 לוח הכפל – לחצו על משבצת</h3><div class="ttable eq">${[...Array(10)].map((_, i) => [...Array(10)].map((_, j) => `<button class="${sel && (sel[0] === i + 1 || sel[1] === j + 1) ? (sel[0] === i + 1 && sel[1] === j + 1 ? 'hit' : 'hl') : ''}" data-t="${i + 1},${j + 1}">${(i + 1) * (j + 1)}</button>`).join('')).join('')}</div>
  ${sel ? eq(`${sel[0]} × ${sel[1]} = ${sel[0] * sel[1]}`) : ''}`;
      el.querySelectorAll<HTMLElement>('[data-x]').forEach(
        (x) =>
          (x.onclick = () => {
            const k = x.dataset.x;
            if (k === 'r+' && r < 10) r++;
            if (k === 'r-' && r > 1) r--;
            if (k === 'c+' && c < 10) c++;
            if (k === 'c-' && c > 1) c--;
            draw();
          }),
      );
      el.querySelectorAll<HTMLElement>('[data-t]').forEach(
        (x) =>
          (x.onclick = () => {
            sel = x.dataset.t!.split(',').map(Number);
            draw();
          }),
      );
    };
    draw();
  },
  numbers(el) {
    let n = 47;
    const draw = () => {
      el.innerHTML = `<div class="tip">🔟 כל מספר דו־ספרתי בנוי מ<b>עשרות</b> ו<b>יחידות</b>.<br>🐊 התנין תמיד פותח את הפה למספר <b>הגדול</b>: <span class="eq">47 &gt; 23</span></div>
  <div class="tip big2"><span class="eq">${n}</span> = ${Math.floor(n / 10)} עשרות ו־${n % 10} יחידות ${spk(String(n))}</div>${blocks(n)}
  <h3>💯 לוח המאה – לחצו על מספר</h3><div class="hundred eq">${[...Array(100)].map((_, i) => `<button class="${i + 1 === n ? 'hit' : ''}" data-n="${i + 1}">${i + 1}</button>`).join('')}</div>`;
      el.querySelectorAll<HTMLElement>('[data-n]').forEach(
        (x) =>
          (x.onclick = () => {
            n = Number(x.dataset.n);
            draw();
            speak(String(n));
          }),
      );
    };
    draw();
  },
  clock(el) {
    let h = 3,
      m = 0;
    const draw = () => {
      el.innerHTML = `<div class="tip">🕒 <b>המחוג הקצר</b> מראה את השעה. <b style="color:#a8442f">המחוג הארוך</b> מראה את הדקות.<br>כשהארוך על 12 – שעה עגולה. על 6 – וחצי. על 3 – ורבע. על 9 – רבע ל...</div>
  ${clockSVG(h, m)}${eq(fmt(h, m))}<div class="tip big2">${timeWords(h, m)} ${spk(timeWords(h, m))}</div>
  <div class="lab"><button class="btn2 alt" data-x="h-">⏪ שעה</button><button class="btn2 alt" data-x="m-">◀ 5 דקות</button><button class="btn2" data-x="m+">5 דקות ▶</button><button class="btn2" data-x="h+">שעה ⏩</button></div>`;
      el.querySelectorAll<HTMLElement>('[data-x]').forEach(
        (x) =>
          (x.onclick = () => {
            const k = x.dataset.x;
            if (k === 'h+') h = (h % 12) + 1;
            if (k === 'h-') h = h === 1 ? 12 : h - 1;
            if (k === 'm+') {
              m += 5;
              if (m === 60) {
                m = 0;
                h = (h % 12) + 1;
              }
            }
            if (k === 'm-') {
              m -= 5;
              if (m < 0) {
                m = 55;
                h = h === 1 ? 12 : h - 1;
              }
            }
            draw();
          }),
      );
    };
    draw();
  },
  letters(el) {
    let s = '';
    const draw = () => {
      const w = s && WORDS.find((x) => x[2] === s);
      el.innerHTML = `<div class="tip">לַחֲצוּ עַל אוֹת כְּדֵי לִשְׁמֹעַ אֶת הַשֵּׁם שֶׁלָּהּ וְלִרְאוֹת מִלָּה שֶׁמַּתְחִילָה בָּהּ.</div>
  ${s ? `<div class="tip big2"><span class="big">${s}</span> ${LNAME[s]} ${w ? `– ${w[0]} ${w[1]}` : ''} ${spk(LNAME[s])}</div>` : ''}
  <div class="abc">${LETTERS.map((x) => `<button class="${x === s ? 'hit' : ''}" data-l="${x}">${x}</button>`).join('')}</div>`;
      el.querySelectorAll<HTMLElement>('[data-l]').forEach(
        (x) =>
          (x.onclick = () => {
            s = x.dataset.l!;
            draw();
            speak(LNAME[s]);
          }),
      );
    };
    draw();
  },
  words(el) {
    el.innerHTML = `<div class="tip">לַחֲצוּ עַל כַּרְטִיס כְּדֵי לִשְׁמֹעַ אֶת הַמִּלָּה.</div><div class="cards">${WORDS.map((w) => `<button class="wcard" data-say="${w[1]}" data-lang="he"><span>${w[0]}</span>${w[1]}</button>`).join('')}</div>`;
  },
  dict(el) {
    el.innerHTML = `<div class="tip">📝 מִלִּים לַהַכְתָּבָה: <b>${esc(DICT_TITLE)}</b>. לַחֲצוּ 🔊 לִשְׁמֹעַ${micButtons('') ? ', 🎙️ לְהַקְלִיט אֶת עַצְמְכֶם וְ👧 לִשְׁמֹעַ אֶת הַקּוֹל שֶׁלָּכֶם' : ''}.</div>
  ${WINTER.map((w) => `<div class="wl"><span>${w[2]}</span><b>${w[1]}</b>${spk(w[1])}${micButtons(w[1])}</div>`).join('')}
  ${SENT.map((s) => `<div class="wl"><b style="font-size:1.35rem">${s}</b>${spk(s)}</div>`).join('')}
  <h3>✏️ טִיפִּים לִכְתִיבָה נְכוֹנָה</h3>
  <div class="tip"><b>אוֹתִיּוֹת שֶׁנִּשְׁמָעוֹת אוֹתוֹ דָּבָר</b> – צָרִיךְ לִזְכֹּר אֵיךְ כּוֹתְבִים:<br>ח / כ: <b>חֹרֶף</b>, <b>רוּחַ</b> – עִם ח. &nbsp; <b>כֶּלֶב</b> – עִם כ.<br>ט / ת: <b>טִפְטוּף</b> – עִם ט. &nbsp; ב / ו: <b>סְוֶדֶר</b> – עִם ו. &nbsp; א / ע.</div>
  <div class="tip"><b>נִקּוּד שֶׁנִּשְׁמָע אוֹתוֹ דָּבָר</b>: קָמַץ ( ָ ) וּפַתָּח ( ַ ) נִשְׁמָעִים "אַ". צֵירֵי ( ֵ ) וְסֶגּוֹל ( ֶ ) נִשְׁמָעִים "אֶ".</div>
  <div class="tip"><b>כְּתִיב חָסֵר וּכְתִיב מָלֵא</b>:<br>עִם נִקּוּד כּוֹתְבִים <b>כְּתִיב חָסֵר</b>: <b>חֹרֶף</b>, <b>סְוֶדֶר</b>.<br>בְּלִי נִקּוּד כּוֹתְבִים <b>כְּתִיב מָלֵא</b> – מוֹסִיפִים ו אוֹ י כְּדֵי שֶׁיִּהְיֶה קַל לִקְרֹא: <b>חורף</b>, <b>סוודר</b>.<br>אֶת הַצְּלִיל "אוּ" כּוֹתְבִים בְּשׁוּרוּק <b>וּ</b> (מַבּוּל) אוֹ בְּקֻבּוּץ <b>ֻ</b> (שֻׁלְחָן).</div>`;
    wireMics(el);
  },
  pos(el) {
    const box = (k: Pos, c: string, d: string, ex: string[]) =>
      `<div class="pbox" style="border-color:${c}"><h3 style="color:${c}">${POSN[k]}</h3><p>${d}</p><div>${ex
        .slice(0, 6)
        .map((w) => `<button class="chipw" data-say="${w}" data-lang="he">${w}</button>`)
        .join('')}</div></div>`;
    el.innerHTML =
      box('n', '#3b82f6', 'שֵׁם שֶׁל דָּבָר, אָדָם, חַיָּה אוֹ מָקוֹם. אֶפְשָׁר לִשְׁאֹל: <b>מִי? מָה?</b>', NOUN) +
      box('v', '#ef4444', 'מָה עוֹשִׂים – פְּעֻלָּה. אֶפְשָׁר לִשְׁאֹל: <b>מָה הוּא עוֹשֶׂה?</b>', VERB) +
      box('a', '#22c55e', 'מְתָאֵר אֵיךְ מַשֶּׁהוּ נִרְאֶה אוֹ מַרְגִּישׁ. אֶפְשָׁר לִשְׁאֹל: <b>אֵיךְ? אֵיזֶה?</b>', ADJ) +
      `<div class="tip">דֻּגְמָה: <b style="color:#1f4f9a">הַכֶּלֶב</b> <b style="color:#2f6b1f">הַגָּדוֹל</b> <b style="color:#b0262a">רָץ</b>.</div>`;
  },
  comp(el) {
    el.innerHTML = `<div class="tip">📚 טִיפִּים לַהֲבָנַת הַנִּקְרָא:<br>1. קוֹרְאִים אֶת הַסִּפּוּר לְאַט.<br>2. קוֹרְאִים אֶת הַשְּׁאֵלָה.<br>3. מְחַפְּשִׂים אֶת הַתְּשׁוּבָה בְּתוֹךְ הַסִּפּוּר.</div>${TEXTS.map((t) => `<div class="passage">${t[0]} ${spk(t[0])}</div>`).join('')}`;
  },
  abc(el) {
    el.innerHTML = `<div class="tip">לחצו על אות כדי לשמוע אותה ומילה שמתחילה בה.</div><div class="cards en">${ABC.map((x) => `<button class="wcard" data-say="${x[0]}. ${x[1]}" data-lang="en"><span>${x[2]}</span><b>${x[0]}${x[0].toLowerCase()}</b><small>${x[1]}</small></button>`).join('')}</div>`;
  },
  vocab(el) {
    el.innerHTML = `<div class="tip">לחצו על כרטיס כדי לשמוע את המילה באנגלית.</div><div class="cards">${VOCAB.map((x) => `<button class="wcard" data-say="${x[0]}" data-lang="en"><span>${x[2]}</span><b class="en">${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`;
  },
  colors(el) {
    el.innerHTML = `<div class="cards">${COLORS.map((x) => `<button class="wcard" data-say="${x[0]}" data-lang="en"><span class="dot" style="background:${x[2]}"></span><b class="en">${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`;
  },
  nums(el) {
    el.innerHTML = `<div class="cards">${NUMS.slice(1)
      .map(
        (x, i) =>
          `<button class="wcard" data-say="${x}" data-lang="en"><span class="eq">${i + 1}</span><b class="en">${x}</b><small>${'⭐'.repeat(i + 1)}</small></button>`,
      )
      .join('')}</div>`;
  },
  creation(el) {
    el.innerHTML = `<div class="tip big2">"בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ" ${spk('בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ')}</div>
  ${DAYS.map((d, i) => `<div class="story"><span>${d.e}</span><div><b>הַיּוֹם ${ORD[i]}: ${d.s}</b><p>${d.txt}</p></div>${spk(`הַיּוֹם ${ORD[i]}. ${d.txt}`)}</div>`).join('')}`;
  },
};
/** The learn page of a Torah story: its parts, each with a speaker button. */
const storyLearn = (key: string) => (el: HTMLElement) => {
  const S = STORIES[key]!;
  el.innerHTML =
    S.parts.map((p) => `<div class="story"><span>${p[0]}</span><div><p>${p[1]}</p></div>${spk(p[1])}</div>`).join('') +
    `<div><button class="btn2 alt" data-all>🔊 הַקְרִיאוּ לִי אֶת כָּל הַסִּפּוּר</button></div>`;
  el.querySelector<HTMLElement>('[data-all]')!.onclick = () => speak(S.parts.map((p) => p[1]).join(' '));
};

/* ===================== subjects & topics ===================== */
export const SUBJECTS: Subject[] = [
  {
    id: 'math',
    t: 'מתמטיקה',
    ic: '🔢',
    c: '#3fa7ff',
    topics: [
      { id: 'addsub', t: 'חיבור וחיסור', ic: '➕', d: 'עד 100', learn: L_.addsub, g: ['add', 'sub'] },
      { id: 'carry', t: 'חיבור עם המרה', ic: '🔁', d: 'מעבירים עשרת', learn: L_.carry, g: ['carry'] },
      { id: 'mul', t: 'כפל', ic: '✖️', d: 'קבוצות ולוח הכפל', learn: L_.mul, g: ['mul', 'groups'] },
      {
        id: 'numbers',
        t: 'מספרים עד 100',
        ic: '💯',
        d: 'עשרות, יחידות, גדול וקטן',
        learn: L_.numbers,
        g: ['tens', 'cmp', 'count', 'ten'],
      },
    ],
  },
  {
    id: 'time',
    t: 'זמן',
    ic: '⏰',
    c: '#0ea5e9',
    topics: [
      { id: 'clock', t: 'השעון', ic: '⏰', d: 'קוראים שעון', gr: [1, 5], learn: L_.clock, g: ['clock', 'clock2'] },
    ],
  },
  // money topics join in money.ts
  { id: 'fin', t: 'חינוך פיננסי', ic: '💰', c: '#eab308', topics: [] },
  {
    id: 'heb',
    t: 'שפה',
    ic: '📝',
    c: '#ff6fae',
    topics: [
      { id: 'letters', t: 'האותיות', ic: '🔤', d: 'אלף־בית', learn: L_.letters, g: ['letter', 'order'] },
      { id: 'words', t: 'מילים ותמונות', ic: '🖼️', d: 'קוראים מילים', learn: L_.words, g: ['first', 'read'] },
      { id: 'dict', t: 'הכתבה', ic: '✏️', d: 'אלף־בית של חורף', learn: L_.dict, g: ['spell'] },
      { id: 'pos', t: 'חלקי הדיבר', ic: '🧩', d: 'שם עצם, פועל, שם תואר', learn: L_.pos, g: ['pos'] },
      { id: 'comp', t: 'הבנת הנקרא', ic: '📚', d: 'קוראים ועונים', learn: L_.comp, g: ['comp'] },
    ],
  },
  {
    id: 'eng',
    t: 'אנגלית',
    ic: '🔠',
    c: '#22c55e',
    topics: [
      { id: 'abc', t: 'ABC', ic: '🅰️', d: 'האותיות באנגלית', learn: L_.abc, g: ['abcCase', 'abcHear', 'abcFirst'] },
      { id: 'vocab', t: 'מילים', ic: '🐶', d: 'חיות, אוכל וחפצים', learn: L_.vocab, g: ['vPic', 'vHeb', 'vHear'] },
      { id: 'colors', t: 'צבעים', ic: '🎨', d: 'Colors', learn: L_.colors, g: ['colWord', 'colPick'] },
      { id: 'nums', t: 'מספרים', ic: '🔢', d: 'one, two, three', learn: L_.nums, g: ['numWord', 'numCount'] },
    ],
  },
  {
    id: 'tanakh',
    t: 'תורה',
    ic: '📜',
    c: '#f59e0b',
    topics: [
      {
        id: 'creation',
        t: 'בריאת העולם',
        ic: '🌍',
        d: 'שבעת ימי הבריאה',
        learn: L_.creation,
        g: ['dayWhat', 'dayWhich'],
      },
      { id: 'eden', t: 'גן עדן', ic: '🌳', d: 'אדם וחוה', learn: storyLearn('eden'), g: ['eden'] },
      { id: 'noah', t: 'נח והתיבה', ic: '🚢', d: 'המבול והקשת', learn: storyLearn('noah'), g: ['noah'] },
      { id: 'babel', t: 'מגדל בבל', ic: '🏗️', d: 'שפה אחת', learn: storyLearn('babel'), g: ['babel'] },
    ],
  },
  knowledgeSubject({ id: 'sci', t: 'מדע', ic: '🔬', c: '#14b8a6' }, SCIENCE, G_),
  knowledgeSubject({ id: 'mol', t: 'מולדת', ic: '🗺️', c: '#ef4444' }, HOMELAND, G_),
  logicSubject(G_),
];
G_.eden = storyGen('eden');
G_.noah = storyGen('noah');
G_.babel = storyGen('babel');
export const SUB: Record<string, Subject> = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
/** Subjects that open from a card inside another subject rather than from a door: time, money and thinking live in maths. */
export const PART_OF: Record<string, string> = { time: 'math', fin: 'math', logic: 'math' };

/* ===================== writing (typing) with nikud ===================== */
export const NIKUD = [
  ['ָ', 'קָמַץ', 'אָ'],
  ['ַ', 'פַּתָּח', 'אַ'],
  ['ֵ', 'צֵירֵי', 'אֵ'],
  ['ֶ', 'סֶגּוֹל', 'אֶ'],
  ['ִ', 'חִירִיק', 'אִ'],
  ['ֹ', 'חוֹלָם', 'אֹ'],
  ['ֻ', 'קֻבּוּץ', 'אֻ'],
  ['ְ', 'שְׁוָא', 'אְ'],
  ['ּ', 'דָּגֵשׁ', 'בּ'],
  ['ׁ', 'שִׁין יְמָנִית', 'שׁ'],
  ['ׂ', 'שִׂין שְׂמָאלִית', 'שׂ'],
];
const KB = [
  'א',
  'ב',
  'ג',
  'ד',
  'ה',
  'ו',
  'ז',
  'ח',
  'ט',
  'י',
  'כ',
  'ך',
  'ל',
  'מ',
  'ם',
  'נ',
  'ן',
  'ס',
  'ע',
  'פ',
  'ף',
  'צ',
  'ץ',
  'ק',
  'ר',
  'ש',
  'ת',
];
export const stripN = (s: string) => s.replace(/[\u0591-\u05C7]/g, '');
export const normN = (s: string) => s.normalize('NFD');
/** A picture word as a dictation word. */
const picWord = (x: (typeof WORDS)[number]): Word => [stripN(x[1]), x[1], x[0]];
G_.write = (l) => {
  const W1 = WINTER.filter((x) => !/\s/.test(x[0]));
  const w =
    Math.random() < 0.6 && W1.length
      ? one(W1)
      : (() => {
          const x = one(WORDS);
          return [stripN(x[1]), x[1], x[0]];
        })();
  const target = l === 3 ? w[1] : w[0];
  const plain = stripN(target);
  const keys =
    l === 1
      ? shuffle([
          ...new Set([
            ...plain,
            ...pick(
              KB.filter((k) => !plain.includes(k)),
              3,
            ),
          ]),
        ])
      : KB;
  return {
    type: 'write',
    q: l === 3 ? 'כתבו את המילה עם ניקוד' : 'כתבו בלי ניקוד (כתיב מלא)',
    say: w[1],
    html: `<div class="big">${w[2]}</div>`,
    target,
    nik: l === 3,
    keys,
    ans: target,
  };
};
L_.write = (el) => {
  el.innerHTML = `<div class="tip">✍️ שׁוֹמְעִים מִלָּה וְכוֹתְבִים אוֹתָהּ בַּמִּקְלֶדֶת. בָּרָמָה הַמְּאַתְגֶּרֶת כּוֹתְבִים גַּם <b>נִקּוּד</b>:<br>👆 גּוֹרְרִים אֶת סִימַן הַנִּקּוּד אֶל הָאוֹת,<br>אוֹ לוֹחֲצִים עַל הָאוֹת וְאַחַר כָּךְ עַל הַסִּימָן.<br>🧽 הַמַּחַק מוֹרִיד אֶת הַנִּקּוּד מֵהָאוֹת.</div>
 <h3>סִימָנֵי הַנִּקּוּד</h3><div class="cards">${NIKUD.map((n) => `<div class="wcard"><span class="nkbig">${n[2]}</span><b>${n[1]}</b></div>`).join('')}</div>
 <div class="tip">💡 <b>וּ</b> (שׁוּרוּק) = ו + דָּגֵשׁ. &nbsp; <b>וֹ</b> (חוֹלָם מָלֵא) = ו + חוֹלָם.</div>`;
};
/** Dictation: the word is only heard, with no picture to lean on. */
G_.dictate = (l) => ({ ...G_.write!(l), q: 'הכתבה: שומעים וכותבים', html: '<div class="big">👂</div>' });
SUB.heb.topics.splice(3, 0, {
  id: 'write',
  t: 'כותבים לבד',
  ic: '⌨️',
  d: 'כתיבה – גם עם ניקוד',
  learn: L_.write,
  g: ['write', 'dictate'],
});

/* ===== nikud-aware spelling mistakes: letters (L), vowels (V), ktiv male/haser (K) ===== */
const DG = '\u05BC',
  SIN = '\u05C2',
  HOLAM = '\u05B9',
  HIRIK = '\u05B4',
  KUBUTZ = '\u05BB',
  KAMATZ = '\u05B8',
  PATACH = '\u05B7',
  TZERE = '\u05B5',
  SEGOL = '\u05B6';
const VNAME: Record<string, string> = { [KAMATZ]: 'קָמַץ', [PATACH]: 'פַּתָּח', [TZERE]: 'צֵירֵי', [SEGOL]: 'סֶגּוֹל' };
/** A letter with its nikud marks. */
export interface Glyph {
  b: string;
  m: string[];
}
/** Splits a nikud word into letters with their marks. */
export const parseW = (w: string) => {
  const o: Glyph[] = [];
  for (const ch of w.normalize('NFD')) {
    if (/[\u0591-\u05C7]/.test(ch) && o.length) o.at(-1)!.m.push(ch);
    else o.push({ b: ch, m: [] });
  }
  return o;
};
export const joinW = (cs: Glyph[]) =>
  cs
    .map((c) => c.b + c.m.join(''))
    .join('')
    .normalize('NFC');
/** Likely misspellings of a nikud word: sound-alike letters (L), vowels (V) or full/missing spelling (K). */
function nikudMistakes(w: string) {
  const C = parseW(w),
    W = w.normalize('NFC'),
    res = new Map<string, { w: string; t: 'L' | 'V' | 'K'; why: string }>();
  const add = (x: Glyph[], t: 'L' | 'V' | 'K', why: string) => {
    const s = joinW(x);
    if (s !== W && !res.has(s)) res.set(s, { w: s, t, why });
  };
  const cl = () => C.map((c) => ({ b: c.b, m: [...c.m] }));
  C.forEach((c, i) => {
    const has = (m: string) => c.m.includes(m),
      last = i === C.length - 1,
      next = C[i + 1];
    const sw = (nb: string, fix?: (g: Glyph) => void) => {
      const x = cl();
      x[i]!.b = nb;
      fix?.(x[i]!);
      add(x, 'L', `שימו לב: כותבים ${c.b} ולא ${nb}`);
    };
    if (!last) {
      if (c.b === 'ח') sw('כ');
      if (c.b === 'כ' && !has(DG)) sw('ח');
      if (c.b === 'כ' && has(DG)) sw('ק', (x) => (x.m = x.m.filter((m) => m !== DG)));
      if (c.b === 'ק') sw('כ', (x) => x.m.push(DG));
      if (c.b === 'ט') sw('ת');
      if (c.b === 'ת') sw('ט');
      if (c.b === 'א') sw('ע');
      if (c.b === 'ע') sw('א');
      if (c.b === 'ב' && !has(DG)) sw('ו');
      if (c.b === 'ו' && c.m.some((m) => /[\u05B0-\u05B8\u05BA\u05BB]/.test(m))) sw('ב');
      if (c.b === 'ס') sw('ש', (x) => x.m.push(SIN));
      if (c.b === 'ש' && has(SIN)) sw('ס', (x) => (x.m = x.m.filter((m) => m !== SIN)));
    }
    const vs = (a: string, b: string) => {
      if (has(a)) {
        const x = cl();
        x[i]!.m = x[i]!.m.map((m) => (m === a ? b : m));
        add(x, 'V', `שימו לב לניקוד: ${VNAME[a]} ולא ${VNAME[b]}`);
      }
    };
    vs(KAMATZ, PATACH);
    vs(PATACH, KAMATZ);
    vs(TZERE, SEGOL);
    vs(SEGOL, TZERE);
    if (has(HOLAM) && c.b !== 'ו') {
      const x = cl();
      x[i].m = x[i].m.filter((m) => m !== HOLAM);
      x.splice(i + 1, 0, { b: 'ו', m: [HOLAM] });
      add(x, 'K', 'כתיב חסר: כאן החוֹלָם בלי ו');
    }
    if (c.b === 'ו' && has(HOLAM) && i > 0) {
      const x = cl();
      x.splice(i, 1);
      x[i - 1].m.push(HOLAM);
      add(x, 'K', 'כאן כותבים חוֹלָם מָלֵא – וֹ');
    }
    if (c.b === 'ו' && c.m.length === 1 && has(DG) && i > 0) {
      const x = cl();
      x.splice(i, 1);
      x[i - 1].m.push(KUBUTZ);
      add(x, 'K', 'כאן כותבים שׁוּרוּק – וּ, ולא קֻבּוּץ');
    }
    if (has(KUBUTZ)) {
      const x = cl();
      x[i].m = x[i].m.filter((m) => m !== KUBUTZ);
      x.splice(i + 1, 0, { b: 'ו', m: [DG] });
      add(x, 'K', 'כאן כותבים קֻבּוּץ – בלי ו');
    }
    if (has(HIRIK) && next && next.b === 'י' && !next.m.length) {
      const x = cl();
      x.splice(i + 1, 1);
      add(x, 'K', 'כאן צריך י אחרי החִירִיק');
    } else if (has(HIRIK) && !last) {
      const x = cl();
      x.splice(i + 1, 0, { b: 'י', m: [] });
      add(x, 'K', 'כאן החִירִיק בלי י');
    }
  });
  return [...res.values()];
}

/* ===================== missing letter ===================== */
const SOUND: Record<string, string[]> = {
  ח: ['כ'],
  כ: ['ח', 'ק'],
  ק: ['כ'],
  ט: ['ת'],
  ת: ['ט'],
  א: ['ע', 'ה'],
  ע: ['א'],
  ה: ['א'],
  ב: ['ו', 'פ'],
  ו: ['ב', 'י'],
  ס: ['ש', 'צ'],
  ש: ['ס'],
  צ: ['ס', 'ז'],
  ג: ['ז'],
  ז: ['ג', 'צ'],
  ד: ['ר'],
  ר: ['ד'],
  י: ['ו'],
  מ: ['נ'],
  נ: ['מ', 'ל'],
  ל: ['נ'],
  פ: ['ב'],
};
G_.missing = (l) => {
  const w = Math.random() < 0.5 ? one(WINTER) : picWord(one(WORDS));
  const C = parseW(w[1]);
  const idx = C.map((c, i) => i).filter((i) => i < C.length - 1 && SOUND[C[i]!.b]);
  const i = idx.length ? one(idx) : 0;
  const ans = C[i]!.b;
  const shown = C.map((c, k) => (k === i ? `<span class="gap">◌${c.m.join('')}</span>` : c.b + c.m.join(''))).join('');
  const n = 4;
  const ds = [...new Set([...(SOUND[ans] || []), ...shuffle(LETTERS)])].filter((x) => x !== ans).slice(0, n - 1);
  return {
    q: 'איזו אות חסרה?',
    say: w[1],
    noAuto: l === 3 ? 1 : 0,
    html: `${l === 1 ? `<div class="big">${w[2]}</div>` : ''}<div class="big nk missw">${shown}</div>`,
    opts: shuffle([ans, ...ds]).map((v) => ({
      v,
      l: v,
      why: (SOUND[ans] || []).includes(v) ? `${v} דומה ל־${ans}, אבל במילה הזאת כותבים ${ans}` : '',
    })),
    ans,
  };
};
L_.missing = (el) => {
  el.innerHTML = `<div class="tip">🔍 בַּמִּשְׂחָק הַזֶּה חֲסֵרָה אוֹת אַחַת בַּמִּלָּה. הַנִּקּוּד שֶׁל הָאוֹת הַחֲסֵרָה נִשְׁאָר עַל הָעִגּוּל ◌ – הוּא עוֹזֵר לִשְׁמֹעַ אֶת הַצְּלִיל.<br>1. קוֹרְאִים אֶת הַמִּלָּה (אֶפְשָׁר לִלְחֹץ 🔊).<br>2. חוֹשְׁבִים אֵיזֶה צְלִיל חָסֵר.<br>3. בּוֹחֲרִים אֶת הָאוֹת. זְהִירוּת מֵאוֹתִיּוֹת שֶׁנִּשְׁמָעוֹת אוֹתוֹ דָּבָר: ח/כ, ט/ת, א/ע, ב/ו, ס/שׂ!</div>
 <h3>דֻּגְמָה</h3><div class="big nk missw">חֹרֶ<span class="gap">◌</span></div><div class="tip center">הַתְּשׁוּבָה: <b>ף</b> – <span class="nk">חֹרֶף</span> ${spk('חֹרֶף')}</div>
 <h3>מִלִּים לְתִרְגּוּל</h3><div class="cards">${WINTER.map((w) => `<button class="wcard" data-say="${w[1]}" data-lang="he"><span>${w[2]}</span>${w[1]}</button>`).join('')}</div>`;
};
SUB.heb!.topics.splice(2, 0, {
  id: 'miss',
  t: 'האות החסרה',
  ic: '🔍',
  d: 'משלימים את המילה',
  learn: L_.missing,
  g: ['missing'],
});
SUB.heb!.topics.find((t) => t.id === 'dict')!.g.push('missing');

grade2(G_, SUB);

/* mixed practice per subject: every question drawn from all the subject's topics */
SUBJECTS.forEach((s) =>
  s.topics.unshift({
    id: 'mix',
    t: 'הכול מעורבב',
    ic: '🎲',
    d: 'שאלות מכל הנושאים בהגרלה',
    mix: true,
    g: [...new Set(s.topics.flatMap((t) => t.g))],
  }),
);
