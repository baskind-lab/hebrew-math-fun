/**
 * 💡 "How do I solve it?": the steps to show for a question after a mistake; the last one is the answer.
 * A generator with numbers of its own writes them (`how`); a sum is taken apart from the way it is written, whichever
 * generator asked it; a question about a text or about facts gets the sentence or the learn card that holds its answer;
 * a word or a sentence to write is written bit by bit.
 */
import { LNAME } from './word-banks.ts';
import { STORIES } from './torah.ts';
import { NIKUD, joinW, parseW, stripN, type Glyph } from './nikud.ts';
import { cardsOf } from './knowledge.ts';
import { ofSum } from './solution-steps.ts';
import type { Question } from '../types.ts';

/** The rule of a question bank that has no learn cards of its own. */
const RULES: Record<string, string> = {
  plural: 'רַבִּים – הַרְבֵּה מֵאוֹתוֹ דָּבָר. בְּדֶרֶךְ כְּלָל מוֹסִיפִים "ִים" אוֹ "וֹת", וְיֵשׁ מִלִּים מְיֻחָדוֹת שֶׁמִּשְׁתַּנּוֹת.',
  gender: 'זָכָר – הוּא, נְקֵבָה – הִיא. אוֹמְרִים מִשְׁפָּט קָצָר: "הִיא..." וּמַקְשִׁיבִים מָה נִשְׁמָע נָכוֹן.',
  opp: 'הֵפֶךְ – הַדָּבָר הֲכִי שׁוֹנֶה. אוֹמְרִים: "זֶה לֹא ..., זֶה ...".',
  syn: 'מִלִּים נִרְדָּפוֹת אוֹמְרוֹת כִּמְעַט אוֹתוֹ דָּבָר. מַחְלִיפִים אֶת הַמִּלָּה בְּמִשְׁפָּט, וּבוֹדְקִים שֶׁהַמַּשְׁמָעוּת נִשְׁאֲרָה.',
  rhyme: 'חָרוּז – מִלִּים שֶׁהַסּוֹף שֶׁלָּהֶן נִשְׁמָע אוֹתוֹ דָּבָר. אוֹמְרִים אוֹתָן בְּקוֹל אַחַת אַחֲרֵי הַשְּׁנִיָּה.',
  solid: 'מְדַמְיְנִים שֶׁמַּחְזִיקִים אֶת הַגּוּף בַּיָּד: אֵיפֹה הוּא שָׁטוּחַ? אֵיפֹה הוּא עָגֹל? אֵיפֹה יֵשׁ פִּנּוֹת?',
};
const text = (h: unknown) => String(h ?? '').replace(/<[^>]*>|&nbsp;/g, ' ');
/** The words that say something, without a leading ה/ב/ל/ו/מ/ש/כ. */
const words = (t: string) =>
  (stripN(t).match(/[א-ת]{3,}/g) ?? []).map((w) => (w.length > 4 ? w.replace(/^[הבלומשכ]/, '') : w));
/** Of a few texts, the one that shares the most words with the question and has its answer (null when none does). */
function best(texts: string[], q: Question): string | null {
  const ans = stripN(text(q.ans)).trim(),
    want = new Set([...words(text(q.q)), ...words(ans)]),
    has = (t: string) => ans.length > 1 && (stripN(t).includes(ans) || words(ans).some((w) => words(t).includes(w))),
    score = (t: string) => words(t).filter((w) => want.has(w)).length + (stripN(t).includes(ans) ? 3 : 0);
  return texts.filter(has).toSorted((a, b) => score(b) - score(a))[0] ?? null;
}
const sentences = (t: string) => t.split(/(?<=[.!?])\s+/);

/** Something written in at most four steps: the parts so far, and a line for each one still missing. */
function bitByBit<T>(
  parts: T[],
  step: (now: T[], from: number, shown: string) => string,
  show: (x: T) => string,
  gap: string,
) {
  const size = Math.ceil(parts.length / 4),
    out: string[] = [];
  for (let from = 0; from < parts.length; from += size) {
    const upTo = from + size,
      shown = parts.map((x, i) => (i < upTo ? show(x) : '<i class="blank"></i>')).join(gap);
    out.push(step(parts.slice(from, upTo), from, `<b class="nk">${shown}</b>`));
  }
  return out;
}
const MARK = new Map(NIKUD.map(([mark, name]) => [mark, name]));
/** A letter by name, with its nikud: "שִׁין יְמָנִית עִם סֶגּוֹל". */
function letterName({ b, m }: Glyph) {
  const dot = m.find((x) => /[\u05C1\u05C2]/.test(x)),
    rest = m.filter((x) => x !== dot).map((x) => MARK.get(x)!);
  return ((dot && MARK.get(dot)) || LNAME[b] || '') + (rest.length ? ` עִם ${rest.join(', ')}` : '');
}
const spelled = (word: string) =>
  bitByBit(
    parseW(word),
    (now, from, shown) =>
      `${from ? 'אַחַר כָּךְ' : 'אוֹמְרִים אֶת הַמִּלָּה לְאַט. בַּהַתְחָלָה'}: ${now.map(letterName).filter(Boolean).join('<br>')}<br><span>${shown}</span>`,
    (c) => joinW([c]),
    '',
  );
const ordered = (sentence: string) =>
  bitByBit(sentence.split(/\s+/), (_, from, shown) => `${from ? 'מַמְשִׁיכִים' : 'הַמִּשְׁפָּט מַתְחִיל כָּאן'}: ${shown}`, String, ' ');

export function explain(q: Question): string[] {
  if (q.how) return q.how;
  if (q.type === 'order') return ordered(q.target!);
  if (q.type === 'write' || (q.type === 'draw' && q.target!.length > 1 && q.mode !== 'trace'))
    return spelled(q.target!);
  if (q.type === 'draw')
    return q.mode === 'trace'
      ? []
      : [`כָּכָה כּוֹתְבִים ${LNAME[q.target!]}: <b class="${q.script ? 'scr' : 'nk'}">${q.target}</b>`];
  const sum = ofSum(text(q.html));
  if (sum) return sum;
  const passage = /<div class="passage">([\s\S]*?)<\/div>/.exec(q.html ?? '')?.[1];
  if (passage) {
    const hit = best(sentences(text(passage)), q);
    return hit ? ['קוראים שוב את השאלה, ומחפשים בקטע מילים מתוכה.', `התשובה מתחבאת כאן: <q>${hit}</q>`] : [];
  }
  const story = STORIES[q.g ?? ''],
    hit = best(story ? story.parts.flatMap(([, t]) => sentences(t)) : cardsOf(q.g ?? ''), q);
  const rule = RULES[q.g ?? ''];
  return hit ? [`נזכרים במה שלמדנו: <q>${hit}</q>`] : rule ? [rule] : [];
}
