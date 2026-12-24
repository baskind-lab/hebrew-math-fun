/** The wrong spellings that the dictation offers: likely mistakes, and never one that is right too. */
import { expect, it } from 'vitest';
import { nikudMistakes, stripN } from '../../src/content/nikud.ts';
import { WINTER, WORDS } from '../../src/content/word-banks.ts';
import { checkWord } from '../../tools/nikud-check.ts';

const words = [...WINTER, ...WORDS].map(([, w]) => w);
const wrong = (w: string) => nikudMistakes(w).map((m) => m.w);

it.each(words)('%s: the word is not among its mistakes', (w) => {
  expect(wrong(w)).not.toContain(w.normalize('NFC'));
});
it.each(words)('%s: a longer spelling (כתיב מלא) is not called a mistake', (w) => {
  expect(wrong(w).filter((x) => stripN(x).length > stripN(w).length)).toEqual([]);
});
it.each(words)('%s: every mistake is a word that Hebrew could write', (w) => {
  expect(
    wrong(w)
      .flatMap(checkWord)
      .filter((f) => f.level === 'error'),
  ).toEqual([]);
});
it('a dagesh goes with ת at the start of a word or after a sheva, and not with ט', () => {
  expect(wrong('טִפְטוּף')).toEqual(expect.arrayContaining(['תִּפְטוּף', 'טִפְתּוּף'].map((x) => x.normalize('NFC'))));
  expect(wrong('תַּפּוּחַ')).toContain('טַפּוּחַ'.normalize('NFC'));
});
it('explains the vowel under a last ח', () => {
  expect(nikudMistakes('תַּפּוּחַ').find((m) => m.w.endsWith('חָ'))?.why).toContain('פתח גנובה');
});
