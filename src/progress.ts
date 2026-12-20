import { $, esc, one, shuffle } from './util.ts';
import { KSKILL } from './knowledge.ts';
import { grade, gx, me, toast } from './core.ts';
import { DICT_TITLE, SENT, WINTER, setDICT_TITLE } from './data.ts';
import { SUB, SUBJECTS, parseW, spk } from './games.ts';
import { avHTML } from './heroes.ts';
import { reportsPanel, wireReports } from './feedback.ts';
import { focusHTML, wireFocus } from './daily.ts';
import { backupHTML, wireBackup } from './backup.ts';
import { app, go, setPENDING, topbar } from './app.ts';
import { weekStats } from './stickers.ts';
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
export const SUBOF: Record<string, string> = {};
SUBJECTS.forEach((s) =>
  s.topics.forEach((t) =>
    t.g.forEach((g) => {
      if (!SUBOF[g]) SUBOF[g] = s.id;
    }),
  ),
);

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
    const t = (p.tags[tag] = p.tags[tag] || { n: 0, ok: 0, sub: SUBOF[g] });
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
    p.mist.push({ k, sub: SUBOF[q.g ?? ''] || '', m: review(undefined, 1), q: structuredClone(q) });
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
    (m) => isDue(m) && (!subId || m.sub === subId) && (!gens || gens.includes(m.q.g ?? '')),
  );
  if (!L.length) return null;
  const m: Mistake = one(L);
  const q: Question = structuredClone(m.q);
  if (q.opts) q.opts = shuffle(q.opts);
  q.mistKey = m.k;
  return q;
}
/** Mastered skills not practised for two weeks fade (shown as "refresh" in the report). */
const DAY = 864e5,
  FADE = 14 * DAY;
const isMastered = (a: Stat) => {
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
function applyWords(d: WordList | null) {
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
try {
  localStorage.removeItem('hmf_words');
} catch {}
function parseTeacher(txt: string) {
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
export function wordsSection() {
  return `<div class="panel"><h2>📝 מילים מהמורה</h2><p>הדביקו את המילים מההודעה של המורה – מילה בכל שורה, עם ניקוד כמו שהמורה כתבה. משפטים ארוכים יופיעו כמשפטים בדף ההכתבה. המילים ייכנסו למשחקי ההכתבה, האות החסרה, הכתיבה במקלדת והכתיבה בעיפרון.</p>
  <input type="text" id="wtitle" placeholder="שם הסיפור / הנושא (למשל: אלף־בית של חורף)" style="width:100%">
  <textarea id="wlist" rows="7" placeholder="חֹרֶף&#10;גֶּשֶׁם&#10;טִפְטוּף"></textarea>
  <div class="center"><button class="btn2" id="wparse">✨ יצירת רשימה</button></div><div id="wtable"></div>
  <p class="hint">עכשיו בשימוש: <b>${esc(DICT_TITLE)}</b> (${WINTER.length} מילים)</p></div>`;
}
export function wordsWire() {
  const build = () => {
    const val = (sel: string) => $<HTMLInputElement>(sel).value.trim();
    const r = parseTeacher(val('#wlist'));
    if (!r.words.length) {
      $('#wtable').innerHTML = '<p class="fb">לא מצאתי מילים בעברית 🙂</p>';
      return;
    }
    $('#wtable').innerHTML =
      `<p>בדקו את הכתיב <b>בלי ניקוד</b> (כתיב מלא) – אפשר לתקן. אפשר גם לבחור אימוג׳י לכל מילה:</p><table class="wt"><tr><th>עם ניקוד</th><th>בלי ניקוד</th><th>תמונה</th><th></th></tr>
   ${r.words.map((w, i) => `<tr><td class="nk" style="font-size:1.5rem">${esc(w[1])}</td><td><input type="text" id="wp${i}" value="${esc(w[0])}"></td><td><input type="text" id="we${i}" value="${w[2]}" maxlength="4" style="width:64px"></td><td>${spk(w[1])}</td></tr>`).join('')}</table>
   ${r.sents.length ? `<p>משפטים: ${r.sents.map((x) => `<span class="nk">${esc(x)}</span>`).join(' • ')}</p>` : ''}<div class="center"><button class="btn2" id="wsave">📋 העתקת הטקסט לקובץ words.json</button></div>`;
    $('#wsave').onclick = () => {
      const d: WordList = {
        title: val('#wtitle') || 'המילים של השבוע',
        words: r.words.map((w, i) => [val(`#wp${i}`) || w[0], w[1], val(`#we${i}`) || '📝']),
        sents: r.sents,
      };
      applyWords(d);
      const txt = JSON.stringify(d, null, 1);
      navigator.clipboard.writeText(txt).then(
        () => toast('📋 הועתק! מדביקים בקובץ words.json'),
        () => prompt('העתיקו:', txt),
      );
    };
  };
  $('#wparse').onclick = build;
}

/* ---------- parent report ---------- */
/* ---------- skills: mastered / on the way / not started ---------- */
type Level = 'm' | 'f' | 'w' | 'n';
const LEVEL: Record<Level, [icon: string, name: string]> = {
  m: ['✅', 'שולט'],
  f: ['🔁', 'כדאי לרענן'],
  w: ['🌱', 'בדרך'],
  n: ['⚪', 'עוד לא התחיל'],
};
/** Every skill of a subject with its level: mastered = 8+ answers and 80%+ of the last ones right; faded = mastered but untouched for 2 weeks. */
function skillsOf(p: Player, s: (typeof SUBJECTS)[number]): [name: string, lv: Level][] {
  const by = new Map<string, Stat>(),
    seen = new Set<string>(); // a generator can sit in several topics (e.g. the mixed one): count it once
  for (const t of s.topics)
    for (const g of t.g) {
      if (seen.has(g)) continue;
      seen.add(g);
      const name = GL[g] || KSKILL[g] || t.t,
        a = p.gs?.[g],
        m = by.get(name) ?? { n: 0, ok: 0, r: '', t: 0 };
      if (a)
        by.set(name, { n: m.n + a.n, ok: m.ok + a.ok, r: (m.r + (a.r ?? '')).slice(-10), t: Math.max(m.t!, a.t ?? 0) });
      else by.set(name, m);
    }
  return [...by].map(([name, a]) => [
    name,
    !a.n ? 'n' : isMastered(a) ? (a.t && Date.now() - a.t > FADE ? 'f' : 'm') : 'w',
  ]);
}
/** The level's name, said of this child (שולט / שולטת). */
const lvName = (lv: Level, p: Player) =>
  gx(LEVEL[lv][1], LEVEL[lv][1].replace('שולט', 'שולטת').replace('התחיל', 'התחילה'), p);
const skillsHTML = (sk: [string, Level][], p: Player) =>
  `<div class="skills">${sk.map(([n, lv]) => `<span class="sk ${lv}" title="${lvName(lv, p)}">${LEVEL[lv][0]} ${n}</span>`).join('')}</div>`;

/** A ring that fills to v% (0–100). */
const ring = (v: number, label: string, size = 120) =>
  `<div class="ring" style="--v:${v};--s:${size}px" role="img" aria-label="${label}"><b>${v}%</b></div>`;
/** Finished tasks on each of the last 7 days, oldest first. */
function week(p: Player) {
  const day = (t: number) => new Date(t).toDateString();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * DAY);
    return [
      d.toLocaleDateString('he-IL', { weekday: 'narrow' }),
      p.hist.filter((h) => day(h.t) === day(+d)).length,
    ] as const;
  });
}

export function report() {
  const p = me();
  if (!p) {
    setPENDING('report');
    return go('players');
  }
  const gs = p.gs || {},
    tags = p.tags || {};
  const pct = (a: Stat) => Math.round((a.ok / a.n) * 100),
    col = (v: number) => (v >= 80 ? '#16a34a' : v >= 60 ? '#d97706' : '#dc2626');
  const bar = (name: string, a: Stat) =>
    `<div class="rrow"><span class="rn">${name}</span><span class="rb"><i style="width:${pct(a)}%;background:${col(pct(a))}"></i></span><b>${pct(a)}%</b><small>${a.n} שאלות</small></div>`;
  const lines = [`דוח התקדמות – ${p.name}`];
  let mastered = 0,
    total = 0;
  const allStrong: string[] = [],
    allWeak: [string, number][] = [];
  const secs = SUBJECTS.map((s) => {
    const sk = skillsOf(p, s),
      done = sk.filter(([, lv]) => lv === 'm' || lv === 'f').length;
    mastered += done;
    total += sk.length;
    const share = sk.length ? Math.round((done / sk.length) * 100) : 0;
    const G = Object.entries(gs).filter(([g]) => SUBOF[g] === s.id);
    const merged: Record<string, Stat> = {};
    G.forEach(([g, a]) => {
      const n = GL[g] || KSKILL[g] || g;
      merged[n] = merged[n] || { n: 0, ok: 0 };
      merged[n].n += a.n;
      merged[n].ok += a.ok;
    });
    const rows = Object.entries(merged).toSorted((a, b) => pct(b[1]) - pct(a[1]));
    const ready = rows.filter((r) => r[1].n >= 5);
    const strong = ready.filter((r) => pct(r[1]) >= 85).map((r) => r[0]),
      weak = ready.filter((r) => pct(r[1]) < 70).toSorted((a, b) => pct(a[1]) - pct(b[1]));
    allStrong.push(...strong);
    allWeak.push(...weak.map(([n, a]) => [n, pct(a)] as [string, number]));
    const T = Object.entries(tags)
      .filter(([, a]) => a.sub === s.id && a.n >= 2)
      .toSorted((a, b) => pct(a[1]) - pct(b[1]));
    const gr = grade(p, s.id);
    lines.push(
      '',
      `${s.t}${gr != null ? ` – ציון ממוצע ${gr}` : ''} – ${gx('שולט', 'שולטת', p)} ב־${done} מתוך ${sk.length} מיומנויות`,
    );
    rows.forEach(([n, a]) => lines.push(`  ${n}: ${pct(a)}% (${a.n} שאלות)`));
    if (strong.length) lines.push(`  ${gx('חזק', 'חזקה', p)} ב: ${strong.join(', ')}`);
    if (weak.length) lines.push('  כדאי לתרגל: ' + weak.map((w) => w[0]).join(', '));
    return `<details class="rsub" style="--c:${s.c}"><summary><span class="ric" aria-hidden="true">${s.ic}</span><span class="rst"><b>${s.t}</b>
      <span class="skbar"><i style="width:${share}%"></i></span><small>${done}/${sk.length} מיומנויות${gr != null ? ` • ציון ${gr}` : ''}</small></span></summary>
      ${skillsHTML(sk, p)}${rows.map(([n, a]) => bar(n, a)).join('')}${T.length ? `<h3>פירוט</h3>${T.map(([t, a]) => bar(t, a)).join('')}` : ''}</details>`;
  }).join('');
  lines.splice(1, 0, `${gx('שולט', 'שולטת', p)} ב־${mastered} מתוך ${total} מיומנויות`);
  const wk = week(p),
    top = Math.max(1, ...wk.map((w) => w[1])),
    share = total ? Math.round((mastered / total) * 100) : 0,
    gr = grade(p);
  const tile = (ic: string, v: string | number, l: string) =>
    `<div class="rt"><span aria-hidden="true">${ic}</span><b>${v}</b><small>${l}</small></div>`;
  const ws = weekStats(p),
    trend = ws.n > ws.prev ? '📈 יותר מהשבוע שעבר' : ws.n < ws.prev ? '📉 פחות מהשבוע שעבר' : '';
  const glance = [
    `<li>📝 <b>השבוע:</b> ${ws.n} תרגולים${ws.avg != null ? `, ציון ממוצע ${ws.avg}` : ''}${ws.subs.length ? ` – ${ws.subs.join(', ')}` : ''}${trend ? ` • ${trend}` : ''}</li>`,
    allWeak.length &&
      `<li class="g-w">🎯 <b>כדאי לתרגל:</b> ${allWeak
        .toSorted((a, b) => a[1] - b[1])
        .slice(0, 4)
        .map((w) => w[0])
        .join(', ')}</li>`,
    allStrong.length && `<li class="g-s">💪 <b>${gx('חזק', 'חזקה', p)} ב:</b> ${allStrong.slice(0, 5).join(', ')}</li>`,
  ].filter(Boolean);
  app.innerHTML = `${topbar('', '📊 דוח')}
   <div class="panel rhero"><div class="rwho">${avHTML(p.avatar, 72)}<h2>${esc(p.name)}</h2></div>
    ${ring(share, `${share}% מהמיומנויות נשלטות`)}<p class="rcap"><b>${mastered}</b> מתוך <b>${total}</b> מיומנויות נשלטות</p>
    <div class="rtiles">${tile('🎯', gr ?? '—', 'ציון ממוצע')}${tile('📚', p.hist.length, 'תרגולים')}${tile('🔥', p.streak?.n ?? 0, 'ימים ברצף')}${tile('⭐', p.stars, 'כוכבים')}</div></div>
   <div class="panel"><h2>👀 במבט אחד</h2><ul class="glance">${glance.join('')}</ul>
    <p class="center"><a class="btn2 wa" id="waw" target="_blank" rel="noopener">💬 סיכום שבועי בוואטסאפ</a></p></div>
   <div class="panel"><h2>📅 השבוע</h2><div class="week" role="img" aria-label="תרגולים ב־7 הימים האחרונים: ${wk.map((w) => w[1]).join(', ')}">
    ${wk.map(([d, n]) => `<div><small>${d}</small><i style="height:${(n / top) * 100}%"></i><b>${n || ''}</b></div>`).join('')}</div></div>
   <div class="panel"><h2>🗺️ לפי מקצוע</h2><p class="hint">לחיצה על מקצוע פותחת את הפירוט.</p>${secs}
    <p class="hint">✅ ${gx('שולט', 'שולטת', p)} = לפחות 8 תשובות ו־80% נכונות • 🔁 לרענן = לא ${gx('תרגל', 'תרגלה', p)} שבועיים • 🌱 בדרך • ⚪ עוד לא התחיל/ה. האחוזים = תשובות נכונות בניסיון הראשון.</p></div>
   ${focusHTML(p)}${reportsPanel()}${backupHTML()}
   <div class="panel center"><a class="btn2 alt" href="#cert">📜 תעודה של השבוע</a><button class="btn2 alt" id="copyr">📋 העתקת הדוח (למורה / ליום ההורים)</button><a class="btn2 wa" id="wa" target="_blank" rel="noopener">💬 שליחה בוואטסאפ</a></div>`;
  wireReports(app, report);
  wireFocus(app);
  wireBackup(app);
  $<HTMLAnchorElement>('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(lines.join('\n'));
  // the short version: this week in three lines
  const weekly = [
    `📚 ${p.name} השבוע: ${ws.n} תרגולים${ws.avg != null ? `, ציון ממוצע ${ws.avg}` : ''}${trend ? ` (${trend})` : ''}`,
    allStrong.length ? `💪 ${gx('חזק', 'חזקה', p)} ב: ${allStrong.slice(0, 3).join(', ')}` : '',
    allWeak.length
      ? `🎯 כדאי לתרגל: ${allWeak
          .toSorted((a, b) => a[1] - b[1])
          .slice(0, 3)
          .map((w) => w[0])
          .join(', ')}`
      : '',
  ].filter(Boolean);
  $<HTMLAnchorElement>('#waw').href = 'https://wa.me/?text=' + encodeURIComponent(weekly.join('\n'));
  $('#copyr').onclick = () => {
    navigator.clipboard.writeText(lines.join('\n')).then(
      () => toast('📋 הועתק!'),
      () => toast('לא הצלחתי להעתיק'),
    );
  };
}
