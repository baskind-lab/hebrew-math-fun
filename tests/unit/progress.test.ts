// @vitest-environment happy-dom
/** What is remembered of each answer: counts per skill, the mistakes notebook, and when a skill is mastered. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mistake, Player, Question } from '../../src/types.ts';

await import('./quiet-app.ts');
const { newPlayer } = await import('./player.ts');
const { isMastered, mistAdd, mistHit, mistPick, redraw, statAdd, subOf } = await import('../../src/progress.ts');

const DAY = 864e5;
let p: Player;
beforeEach(() => void (p = newPlayer()));

describe('the count of answers', () => {
  it('per skill and per detail: how many, how many right, and the last ten', () => {
    for (let i = 0; i < 12; i++) statAdd(p, 'add', i > 2, i % 2 ? 'עד 20' : undefined);
    expect(p.gs).toEqual({ add: { n: 12, ok: 9, r: '0111111111', t: Date.now() } });
    expect(p.tags).toEqual({ 'עד 20': { n: 6, ok: 5, sub: 'math' } });
    statAdd(p, 'letter', false);
    expect(p.gs!.letter).toMatchObject({ n: 1, ok: 0, r: '0' });
    expect(p.gs!.add!.n).toBe(12);
  });
  it('continues counts from before the last ten were kept', () => {
    p.gs = { add: { n: 5, ok: 5 } };
    statAdd(p, 'add', true);
    expect(p.gs.add).toMatchObject({ n: 6, ok: 6, r: '1' });
  });
  it('nothing without a child, or a question of no skill', () => {
    expect(() => statAdd(undefined, 'add', true)).not.toThrow();
    statAdd(p, undefined, true, 'x');
    expect([p.gs, p.tags]).toEqual([undefined, undefined]);
  });
  it('a skill belongs to one subject', () =>
    expect(['add', 'letter', 'abcCase', 'none'].map(subOf)).toEqual(['math', 'heb', 'eng', undefined]));
});

it.each([
  ['8 answers, 80% of the last ones right', { n: 8, ok: 1, r: '1111111100' }, true],
  ['too few answers', { n: 7, ok: 7, r: '1111111' }, false],
  ['less than 80% of the last ones', { n: 50, ok: 49, r: '1111111000' }, false],
  ['counts from before, 80%', { n: 10, ok: 8 }, true],
  ['counts from before, less', { n: 10, ok: 7 }, false],
])('mastered? %s', (_, a, yes) => expect(isMastered(a)).toBe(yes));

describe('the mistakes notebook', () => {
  const q = (n: number, more: Partial<Question> = {}): Question => ({
    q: 'כמה?',
    html: `${n}`,
    g: 'add',
    ans: 4,
    ...more,
  });
  const keys = () => p.mist!.map((m) => m.k);
  it('writes each question once, whatever tells it apart, and no drawings', () => {
    for (const x of [q(1), q(1), q(2), q(1, { ans: 5 }), q(1, { q: 'מי?' }), q(1, { g: 'sub' })]) mistAdd(p, x);
    mistAdd(p, q(9, { type: 'draw' }));
    expect(new Set(keys()).size).toBe(5);
    expect(p.mist).toHaveLength(5);
    expect(() => mistAdd(undefined, q(1))).not.toThrow();
  });
  it('keeps a whole question when it cannot be asked again by its seed', () => {
    mistAdd(p, q(1, { lv: 2 }));
    mistAdd(p, q(2, { lv: 2, seed: 0 }));
    expect(p.mist![0]!.q).toMatchObject({ html: '1' });
    expect(p.mist![1]).toMatchObject({ g: 'add', lv: 2, seed: 0, sub: 'math' });
    expect(p.mist![1]).not.toHaveProperty('q');
  });
  it('holds the last 80', () => {
    for (let i = 0; i < 80; i++) mistAdd(p, q(i));
    const all = keys();
    expect(all).toHaveLength(80);
    mistAdd(p, q(80));
    expect(p.mist).toHaveLength(80);
    expect(keys().slice(0, 79)).toEqual(all.slice(1));
  });
  it('a right answer moves only its own question', () => {
    vi.setSystemTime(0);
    mistAdd(p, q(1));
    mistAdd(p, q(2));
    const [first, second] = structuredClone(p.mist!) as [Mistake, Mistake];
    vi.setSystemTime(DAY);
    expect(mistHit(p, second.k)).toBeGreaterThan(1);
    expect(p.mist![0]).toEqual(first);
    p.mist![1]!.m!.s = 60;
    expect(mistHit(p, second.k)).toBe(0); // learned
    expect(keys()).toEqual([first.k]);
    expect([mistHit(p, 'none'), mistHit(newPlayer(), 'none')]).toEqual([null, null]);
  });
  it('offers what is due, of the asked subject and skills, and nothing of a skill that is gone', () => {
    const due = (k: string, g: string, sub: string, m?: Mistake['m']): Mistake => ({ k, g, sub, lv: 1, seed: 1, m });
    p.mist = [
      due('a', 'add', 'math'),
      due('b', 'letter', 'heb'),
      due('c', 'gone', 'math'),
      due('d', 'sub', 'math', { s: 5, d: 5, t: Date.now() }),
      { k: 'e', sub: 'eng', q: { q: 'x', ans: 1, g: 'abcCase' } },
    ];
    const offered = (sub?: string, gens?: string[]) =>
      [...new Set(Array.from({ length: 60 }, () => mistPick(p, sub, gens)?.mistKey))].toSorted();
    expect(offered()).toEqual(['a', 'b', 'e']);
    expect(offered('math')).toEqual(['a']);
    expect(offered(undefined, ['letter', 'sub'])).toEqual(['b']);
    expect(offered(undefined, ['abcCase'])).toEqual(['e']);
    expect([mistPick(p, 'tanakh'), mistPick(undefined)]).toEqual([null, null]);
    p.mist = [due('d', 'sub', 'math', { s: 1, d: 5, t: Date.now() - DAY })]; // due this very moment
    expect(mistPick(p)?.mistKey).toBe('d');
  });
  it('asks the same again with its answers in another order, and leaves the notebook as it was', () => {
    const kept = q(1, { opts: [1, 2, 3, 4].map((v) => ({ v })) }),
      first = new Set(Array.from({ length: 60 }, () => redraw({}, kept).opts![0]!.v));
    expect(first.size).toBe(4);
    expect(kept.opts!.map((o) => o.v)).toEqual([1, 2, 3, 4]);
    expect(redraw({}, q(1))).toEqual(q(1));
  });
});
