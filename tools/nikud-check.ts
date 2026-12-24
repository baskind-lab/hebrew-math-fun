/** Spell-checks Hebrew written with nikud: rules that hold for every correctly pointed word. */
import { readdirSync } from 'node:fs';

/** Every file that holds text of the site: the modules, the screens and the weekly words. */
export const textFiles = () =>
  [...readdirSync('src', { recursive: true, encoding: 'utf8' }).map((f) => `src/${f}`), 'public/words.json'].filter(
    (f) => /\.(ts|svelte|json)$/.test(f),
  );

const VOWEL = /[\u05B0-\u05BB\u05C7]/; // sheva … qubuts, qamats qatan (not dagesh, not shin/sin dots)
const DAGESH = '\u05BC';
const SHIN_DOTS = /[\u05C1\u05C2]/;
const FINAL = 'ךםןףץ';
const MEDIAL = 'כמנפצ';
const BGDKPT = 'בגדכפת';

/** Bible quotes keep the Bible's own pointing: no dagesh after a word that ends in a vowel. */
const BIBLICAL = new Set(['בְאֵר', 'פְקוּדֵי', 'תִכְבֶּה', 'תִשָּׂא', 'תֵצֵא', 'תַזְרִיעַ', 'תָבוֹא']);

/** How a word cannot open, whatever the word (marks in canonical order: the vowel, then the dagesh). */
const OPENINGS: [RegExp, string][] = [
  [/^[א-ת]\u05B0\u05BC?[\u05C1\u05C2]?[א-ת]\u05B0/, 'שני שוואים בתחילת מילה'],
  [/^[בכלו]\u05B0\u05BC?[בגדכפת][\u05B0-\u05BB]?\u05BC/, 'דגש אחרי אות שימוש בשווא'],
  [/^[בכלו]\u05B0\u05BC?[אהחע][\u05B1-\u05B3]/, 'אות שימוש בשווא לפני חטף'],
  [/^[בכלומ]\u05B4\u05BC?י\u05B0/, 'י בשווא אחרי אות שימוש בחיריק'],
  [
    /^(?:ו\u05B0|ש\u05B6\u05C1)?ה\u05B7[הע]\u05B8|^(?:ו\u05B0|ש\u05B6\u05C1)?ה\u05B7ח[\u05B8\u05B3]/,
    'ה הידיעה לפני גרונית בקמץ: הֶ',
  ],
  [/^[הזטילמנסצקש][\u05B0-\u05BB]?\u05BC/, 'דגש בתחילת מילה באות שאינה בגדכפת'],
];

export interface Finding {
  level: 'error' | 'warn';
  word: string;
  msg: string;
}

/** Split a word into letters with their marks. */
const letters = (w: string) => w.match(/[\u05D0-\u05EA][\u0591-\u05BD\u05BF-\u05C7]*/g) ?? [];

/** Problems in one word (words with no nikud are not checked). */
export function checkWord(word: string): Finding[] {
  if (!/[\u05B0-\u05BC\u05C1\u05C2\u05C7]/.test(word)) return [];
  const out: Finding[] = [];
  const bad = (msg: string, level: Finding['level'] = 'error') => out.push({ level, word, msg });
  const ls = letters(word);
  ls.forEach((g, i) => {
    const ch = g[0]!;
    const marks = g.slice(1);
    const last = i === ls.length - 1;
    if (FINAL.includes(ch) && !last) bad(`אות סופית "${ch}" באמצע מילה`);
    if (MEDIAL.includes(ch) && last && ls.length > 1) bad(`"${ch}" רגילה בסוף מילה (צריך אות סופית)`);
    if (ch === 'ש' && !SHIN_DOTS.test(marks)) bad('ש בלי נקודה (שׁ או שׂ)');
    if (ch !== 'ש' && SHIN_DOTS.test(marks)) bad(`נקודת שין על "${ch}"`);
    if ([...marks].filter((m) => VOWEL.test(m)).length > 1) bad(`שני סימני ניקוד על "${ch}"`);
    if (marks.includes(DAGESH) && 'אחער'.includes(ch)) bad(`דגש ב"${ch}" (אות גרונית)`);
    if (marks.includes(DAGESH) && ch === 'ה' && !last) bad('דגש בה׳ באמצע מילה');
    if (i === 0 && BGDKPT.includes(ch) && !BIBLICAL.has(word) && !marks.includes(DAGESH) && ls.length > 1)
      bad(`"${ch}" בתחילת מילה בלי דגש`, 'warn');
  });
  for (const [rule, msg] of OPENINGS) if (rule.test(word.normalize('NFD'))) bad(msg);
  return out;
}

/** Hebrew words in a text (a maqaf ־ splits words; lone marks, e.g. when teaching nikud names, are skipped). */
export const words = (text: string): string[] =>
  text.match(/(?<!\/)[\u05D0-\u05EA](?:[\u05D0-\u05EA]|[\u0591-\u05BD\u05BF-\u05C7])*/g) ?? [];

/** The bare letters of a word, used to spot one word pointed two different ways. */
export const bare = (w: string) => w.replace(/[\u0591-\u05C7]/g, '');
