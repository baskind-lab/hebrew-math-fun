/**
 * ✏️ The weekly dictation: a parent pastes the teacher's message, its words go into the writing games of that child,
 * and the home screen reminds them to practise every day until the dictation. Other children get the site's list (words.json).
 */
import { me } from './core.ts';
import { SENT, WINTER, setDict } from './content/word-banks.ts';
import { parseW } from './content/nikud.ts';
import type { Word, WordList } from './types.ts';

const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const SITE: WordList = { title: 'אָלֶף־בֵּית שֶׁל חֹרֶף', words: WINTER.map((x): Word => [...x]), sents: SENT.slice() };
/** Words go into the page as HTML: only Hebrew letters, nikud, spaces, digits and simple punctuation get through. */
const SAFE = /^[\u0590-\u05FF\s\d.,!?:;'"()–-]+$/;
const safe = (x: unknown): x is string => typeof x === 'string' && x.length < 200 && SAFE.test(x);
/** A list from outside (the site's file, a backup) with only what is safe to show; null when no word is left. */
function clean(d: WordList): WordList | null {
  const words = (d.words ?? [])
    .filter((w) => Array.isArray(w) && safe(w[0]) && safe(w[1]))
    .map((w): Word => [
      w[0],
      w[1],
      typeof w[2] === 'string' && w[2].length < 12 && !/[<>&"'\w]/.test(w[2]) ? w[2] : '📝',
    ]);
  return words.length
    ? { title: safe(d.title) ? d.title : SITE.title, words, sents: (d.sents ?? []).filter(safe) }
    : null;
}
/** Puts the week's words in the games: this child's own list until its dictation, else the site's. */
export function weekWords(p = me()) {
  const own = p?.dict && daysTo(p.dict.on) >= 0 ? clean(p.dict) : null,
    d = own ?? SITE;
  WINTER.splice(0, WINTER.length, ...d.words);
  SENT.splice(0, SENT.length, ...d.sents);
  setDict(d.title, !!own);
}
try {
  void fetch('words.json?' + Math.floor(Date.now() / 600000))
    .then((r) => (r.ok ? r.json() : null))
    .then((d: WordList | null) => {
      const list = d && clean(d);
      if (list) Object.assign(SITE, list);
      weekWords();
    })
    .catch(() => {});
} catch {}

/* ---------- when ---------- */
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const iso = (d: Date) => d.toLocaleDateString('sv');
/** Days from today to a date (YYYY-MM-DD): 0 today, negative once it has passed. */
export const daysTo = (on: string, now = new Date()) => Math.round((+new Date(`${on}T00:00`) - +midnight(now)) / 864e5);
export const dayName = (on: string) => DAYS[new Date(`${on}T00:00`).getDay()]!;
/** The next such weekday after today (0 Sunday … 6 Saturday). */
export function nextDay(day: number, now = new Date()) {
  const d = midnight(now);
  d.setDate(d.getDate() + (((day - d.getDay() + 6) % 7) + 1));
  return iso(d);
}
/** The day the message speaks of ("הכתבה ביום רביעי", "יום ד׳"), else the one of the last dictation, else Wednesday. */
export function dayOf(text: string, last?: string) {
  const [, name] =
    /(?:יום|ליום|ביום)\s+(ראשון|שני|שלישי|רביעי|חמישי|שישי|[א-ו](?=['׳\s.,]|$))/.exec(
      text.replace(/[\u0591-\u05C7]/g, ''),
    ) ?? [];
  if (name) return name.length === 1 ? 'אבגדהו'.indexOf(name) : DAYS.indexOf(name);
  return last ? new Date(`${last}T00:00`).getDay() : 3;
}
/** A daily event in the parent's calendar until the day before (opens filled in; no name in it). */
export function calendarURL(on: string, now = new Date()) {
  const from = midnight(now);
  if (now.getHours() >= 17) from.setDate(from.getDate() + 1);
  const n = daysTo(on, from);
  if (n < 1) return null;
  const day = iso(from).replaceAll('-', '');
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: '✏️ מתרגלים להכתבה',
    details: `${location.origin}${location.pathname}#heb-dict-play`,
    dates: `${day}T170000/${day}T171500`,
    recur: `RRULE:FREQ=DAILY;COUNT=${n}`,
  })}`;
}

/* ---------- the teacher's message ---------- */
/** A message shared into the app, until the dictation panel takes it. */
export const shared = { text: '' };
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
/** The message without emoji and hidden marks, its quotes inside words written as geresh and gershayim (ג׳ירפה, צה״ל). */
const tidy = (txt: string) =>
  txt
    .normalize('NFC')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/(?<=[\u05B0-\u05EA])['’`´](?=[\u05D0-\u05EA])/g, '׳')
    .replace(/(?<=[\u05B0-\u05EA])["“”](?=[\u05D0-\u05EA])/g, '״')
    .replace(/[^\u0590-\u05FF\s\d.,!?:;()•|*–-]/g, ' ');
/** The words and sentences of a message; when it has nikud, lines without it (greetings, dates) are left out. */
export function parseTeacher(txt: string) {
  const words = new Map<string, Word>(),
    sents = new Set<string>(),
    text = tidy(txt),
    marked = /[\u05B0-\u05BB]/.test(text);
  for (const line of text.split(/\n+/)) {
    // the heading before a colon, a list's number or bullet, and the greeting are not part of the dictation
    const l = line
      .replace(/^[^:\d]*:/, '')
      .replace(/^[\s•*\d.)–-]+/, '')
      .trim();
    if (!(marked ? /[\u05B0-\u05BB]/ : /[\u05D0-\u05EA]/).test(l) || l.startsWith('הורים')) continue;
    const parts = l
      .split(/[,•|*]|\s[–-]\s/)
      .map((x) => x.trim())
      .filter(Boolean);
    if (parts.length === 1 && l.split(/\s+/).length > 2) {
      for (const x of l.split(/(?<=[.!?])\s+/)) sents.add(x);
      continue;
    }
    for (const x of parts) {
      const w = x.replace(/[^\u05B0-\u05F4\s-]/g, '').trim();
      if (w && w.split(/\s+/).length <= 2) words.set(w, [toMale(w.replace(/[־-]/g, ' ')), w, '📝']);
    }
  }
  return { words: [...words.values()], sents: [...sents].filter(safe) };
}
