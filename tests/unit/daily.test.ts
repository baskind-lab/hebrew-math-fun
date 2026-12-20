// @vitest-environment happy-dom
/** The daily path picks the topic of the week first, then the weakest topic, then the one the memory model says is fading. */
import { describe, expect, it } from 'vitest';
import type { Player } from '../../src/types.ts';

await import('./quiet-app.ts');
const { choosePath } = await import('../../src/daily.ts');

const DAY = 864e5,
  now = Date.UTC(2026, 11, 20);
const KEYS = ['math-add', 'math-mul', 'heb-letters', 'eng-abc', 'sci-ani'];
const player = (p: Partial<Player>) => ({ hist: [], ...p }) as Player;

describe('the daily path', () => {
  it('starts with the topic of the week, then the weakest, then an old one to review', () => {
    const p = player({
      focus: 'eng-abc',
      lv: { 'math-add': 6, 'math-mul': 2, 'heb-letters': 5 },
      // remembered for about 3 days, last seen 20 days ago: fading; letters were seen yesterday
      mem: { 'math-add': { s: 3, d: 5, t: now - 20 * DAY }, 'heb-letters': { s: 3, d: 5, t: now - DAY } },
      hist: [
        { sub: 'math', tp: 'add', l: 6, s: 90, t: now - 20 * DAY },
        { sub: 'math', tp: 'mul', l: 2, s: 40, t: now - DAY },
        { sub: 'heb', tp: 'letters', l: 5, s: 80, t: now - 2 * DAY },
      ],
    });
    expect(choosePath(p, KEYS, now)).toEqual([
      ['focus', 'eng-abc'],
      ['weak', 'math-mul'],
      ['review', 'math-add'],
    ]);
  });
  it('offers something new when no topic of the week is set, and never the same stop twice', () => {
    const p = player({ lv: { 'math-add': 3 } });
    const stops = choosePath(p, KEYS, now);
    expect(stops).toHaveLength(3);
    expect(stops[0]![0]).toBe('new');
    expect(new Set(stops.map(([, k]) => k)).size).toBe(3);
  });
  it('ignores a topic of the week that is not in the child’s stage', () => {
    expect(choosePath(player({ focus: 'math-gone' }), KEYS, now)[0]![0]).toBe('new');
  });
  it('a brand-new child gets three new topics', () => {
    expect(choosePath(player({}), KEYS, now).map(([kind]) => kind)).toEqual(['new', 'new', 'new']);
  });
});
