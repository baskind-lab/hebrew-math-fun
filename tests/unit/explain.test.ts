// @vitest-environment happy-dom
/** "How do I solve it?": every sum on the board is right, the way ends at the answer, and maths always has a way. */
import { describe, expect, it } from 'vitest';
import { checkWord, words } from '../../tools/nikud.ts';

await import('./quiet-app.ts');
await (await import('../../src/knowledge.ts')).loadContent();
const { explain } = await import('../../src/explain.ts');
const { G_, ask } = await import('../../src/games.ts');
const { ofSum, spoken } = await import('../../src/steps.ts');
const { SUB } = await import('../../src/subjects.ts');

const plain = (h: string) =>
  h
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]*>|&nbsp;/g, ' ')
    .replaceAll('&lt;', '<');
/** Works out the left side of an equation: × and : before + and −. */
const calc = (e: string) =>
  e.split(/(?=[+−])/).reduce((sum, term) => {
    const [first, ...rest] = term
      .replaceAll('−', '-')
      .replace('+', '')
      .split(/(?=[×:])/);
    return sum + rest.reduce((v, f) => (f[0] === '×' ? v * +f.slice(1) : v / +f.slice(1)), Number(first));
  }, 0);
const wrongSums = (text: string) =>
  [
    ...text.replace(/,(?=\d{3})/g, '').matchAll(/(\d[\d.]*(?: [+−×:] \d[\d.]*)+) = (\d[\d.]*)(?![\d.])(?!\s*שארית)/g),
  ].filter(([, sum, res]) => Math.abs(calc(sum!.replaceAll(' ', '')) - Number(res)) > 1e-9);
const questions = (g: string) => [...Array(200).keys()].map((k) => ask(g, 1 + (k % 10), k));

describe.each(Object.keys(G_))('the way to solve: %s', (g) => {
  const all = questions(g).map((q) => [q, explain(q)] as const);
  it('every sum on the board is right, and no text is broken', () => {
    for (const [q, steps] of all) {
      const text = plain(steps.join(' | '));
      expect(wrongSums(text), `${q.q} ${text}`).toEqual([]);
      expect(text).not.toMatch(/undefined|NaN|null|\[object/);
      // half a written word is not a word yet
      const whole = plain(steps.filter((x) => !x.includes('class="blank"')).join(' | '));
      expect(words(whole).flatMap(checkWord)).toEqual([]);
    }
  });
});

const maths = ['math', 'fin', 'logic', 'time'].flatMap((s) =>
  SUB[s]!.topics.filter((t) => !t.mix && !t.book).flatMap((t) => t.g),
);
describe.each([...new Set(maths)].filter((g) => !/_(meas|cal|smart)$/.test(g)))('maths: %s', (g) => {
  it('a mistake always gets an explanation', () => {
    for (const q of questions(g))
      expect(explain(q).length + (q.opts?.some((o) => o.why) ? 1 : 0), q.q).toBeGreaterThan(0);
  });
  it('the last step has the answer, when it is a number', () => {
    for (const q of questions(g)) {
      const steps = explain(q);
      if (typeof q.ans === 'number' && steps.length && !q.opts?.some((o) => o.why) && g !== 'mPay')
        expect(
          plain(steps.at(-1)!)
            .replace(/,(?=\d{3})/g, '')
            .replaceAll('−', '-'),
          q.q,
        ).toMatch(new RegExp(`(?<!\\d)${q.ans}(?!\\d)`));
    }
  });
});

describe('writing, bit by bit', () => {
  it.each(['write', 'dictate', 'sentence'])('%s: up to four steps, and the last one shows it all', (g) => {
    for (const q of questions(g)) {
      const steps = explain(q),
        blanks = steps.map((s) => s.split('class="blank"').length - 1);
      expect(steps.length).toBeLessThanOrEqual(4);
      expect(blanks).toEqual(blanks.toSorted((a, b) => b - a));
      expect(blanks.at(-1)).toBe(0);
      expect(plain(steps.at(-1)!).normalize('NFC')).toContain(q.target!.normalize('NFC'));
      expect(steps.length === 1 || !plain(steps[0]!).includes(q.target!)).toBe(true);
    }
  });
  it('a letter that is still on the pad needs no help; one written from memory does', () => {
    for (const q of questions('pencil')) expect(explain(q).length > 0).toBe(q.mode !== 'trace');
  });
});

describe('taking a sum apart', () => {
  const steps = (t: string) => ofSum(t)!.map((s) => plain(s).replace(/\s+/g, ' ').trim());
  it('adds through the ten, and in tens and ones', () => {
    expect(steps('8 + 5 = ?')[0]).toContain('8 + 2 = 10');
    expect(steps('25 + 49 = ?').slice(-2)).toEqual(['49 + 20 = 69', '69 + 5 = 74']);
  });
  it('multiplies by parts', () => expect(steps('72 × 8 = ?').at(-1)).toContain('560 + 16 = 576'));
  it('divides with a remainder', () => expect(steps('33 : 4 = ?').at(-1)).toContain('33 : 4 = 8 שארית 1'));
  it('does the multiplication first', () => expect(steps('39 − 8 × 3 = ?')[0]).toContain('8 × 3 = 24'));
  it('leaves anything else alone', () => expect([ofSum('🐊'), ofSum(''), ofSum('נ _ ע')]).toEqual([null, null, null]));
  it('is read aloud in words', () =>
    expect(spoken('<b class="eq">1,200 + 5 = 1,205</b>')).toBe('1200 ועוד 5 שווה 1205'));
});
