// @vitest-environment happy-dom
/** The parent report: skill levels, scores, what to practise, and the text to send. */
import { expect, it } from 'vitest';
import type { Stat } from '../../src/types.ts';

await import('./quiet-app.ts');
const { newPlayer } = await import('./player.ts');
const { lvName, reportOf } = await import('../../src/report.ts');

const DAY = 864e5,
  t = Date.now();
const stat = (r: string, when = t): Stat => ({ n: r.length, ok: [...r].filter((c) => c === '1').length, r, t: when });
const p = newPlayer({
  g: 'f',
  gs: {
    add: stat('1111111111'),
    sub: stat('1010101010'),
    mul: stat('1111111111', t - 20 * DAY), // mastered, but not touched for almost three weeks
    letter: stat('111'), // too few answers to say
  },
  tags: { 'חיבור עד 20': { n: 5, ok: 4, sub: 'math' }, 'פעם אחת': { n: 1, ok: 1, sub: 'math' } },
  hist: [
    { sub: 'math', tp: 'addsub', l: 1, s: 90, t },
    { sub: 'math', tp: 'addsub', l: 1, s: 70, t: t - DAY },
    { sub: 'heb', tp: 'letters', l: 1, s: 50, t: t - 30 * DAY },
  ],
});
const r = reportOf(p),
  math = r.subs.find((x) => x.s.id === 'math')!,
  level = (name: string) => r.subs.flatMap((x) => x.skills).find(([n]) => n === name)?.[1];

it('tells mastered, faded, on the way and not started apart', () => {
  expect(['חיבור', 'חיסור', 'לוח הכפל', 'זיהוי אותיות', 'קריאת שעון'].map(level)).toEqual(['m', 'w', 'f', 'w', 'n']);
  expect(r.mastered).toBe(2);
  expect(r.total).toBe(r.subs.reduce((a, x) => a + x.skills.length, 0));
});
it('scores the last rounds, for a subject and for all', () => {
  expect([math.gr, r.gr]).toEqual([80, 70]);
});
it('counts the week by day, today last', () => {
  expect(r.week.map(([, n]) => n)).toEqual([0, 0, 0, 0, 0, 1, 1]);
});
it('names what to practise and what is strong, only after enough answers', () => {
  expect(r.weak).toEqual(['חיסור']);
  expect(r.strong).toEqual(expect.arrayContaining(['חיבור', 'לוח הכפל']));
  expect(r.strong).not.toContain('זיהוי אותיות');
  expect(math.details.map(([n]) => n)).toEqual(['חיבור עד 20']);
});
it('speaks of the child as a girl or a boy', () => {
  expect(lvName('m', p)).toBe('שולטת');
  expect(lvName('m', { ...p, g: 'm' })).toBe('שולט');
  expect(r.text).toContain('חזקה ב');
});
it('the text to send has every subject', () => {
  for (const x of r.subs) expect(r.text).toContain(x.s.t);
});
