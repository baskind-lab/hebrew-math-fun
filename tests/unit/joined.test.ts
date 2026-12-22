// @vitest-environment happy-dom
/** Topics that were joined: what a child earned in the old one is found in the new one. */
import { expect, it } from 'vitest';

localStorage.setItem(
  'hmf1',
  JSON.stringify({
    players: [
      {
        name: 'נועם',
        lv: { 'eng-wbody': 6, 'eng-wfood': 3, 'math-symm': 2, 'math-vol': 5, 'math-addsub': 4 },
        hist: [
          { sub: 'mol', tp: 'home', l: 2, s: 90, t: 1 },
          { sub: 'math', tp: 'addsub', l: 4, s: 80, t: 2 },
        ],
        focus: 'mol-home',
      },
    ],
  }),
);
const { S } = await import('../../src/core.ts');

it('keeps the higher level, the history and the topic of the week', () => {
  const p = S.players[0]!;
  expect(p.lv).toEqual({ 'eng-wfood': 6, 'math-vol': 5, 'math-addsub': 4 });
  expect(p.hist.map((h) => `${h.sub}-${h.tp}`)).toEqual(['mol-fam', 'math-addsub']);
  expect(p.focus).toBe('mol-fam');
});
