// @vitest-environment happy-dom
/** A practice round: what counts as right at the first try, how the level moves, and what the end of a round writes down. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Player } from '../../src/types.ts';

await import('./quiet-app.ts');
const { newPlayer } = await import('./player.ts');
const round = await import('../../src/round.ts');
const { SUB } = await import('../../src/content/subjects.ts');

const math = SUB.math!,
  topic = math.topics.find((t) => t.id === 'addsub')!;
let p: Player;
/** Answers the open question: right, after `misses` wrong tries. */
const answer = (misses = 0) => {
  round.nextQuestion();
  for (let i = 0; i < misses; i++) round.miss();
  round.correct();
};
const endRound = () => {
  round.G!.fresh = round.G!.done = true;
  const shown = round.roundFinish();
  vi.advanceTimersByTime(3000); // the coins land
  return shown;
};

beforeEach(() => {
  p = newPlayer();
  round.start(math, topic, 'math');
});

describe('a practice round', () => {
  it('counts only what was right at the first try, and keeps mistakes for review', () => {
    answer();
    answer(2);
    answer();
    expect(round.G).toMatchObject({ i: 3, good: 2, streak: 1 });
    expect(p.mist).toHaveLength(1);
    const n = Object.values(p.gs!).reduce((a, s) => [a[0]! + s.n, a[1]! + s.ok], [0, 0]);
    expect(n).toEqual([3, 2]);
  });
  it('a question lowers the level once, however many wrong tries', () => {
    p.lv = { 'math-addsub': 5 };
    answer(1);
    expect(p.lv['math-addsub']).toBeCloseTo(4.5);
    p.lv = { 'math-addsub': 5 };
    answer(4);
    expect(p.lv['math-addsub']).toBeCloseTo(4.5);
  });
  it('right answers climb, and the level stays within 1–10', () => {
    for (let i = 0; i < 60; i++) answer();
    expect(Math.floor(p.lv!['math-addsub']!)).toBe(10);
    for (let i = 0; i < 60; i++) answer(1);
    expect(p.lv!['math-addsub']).toBe(1);
  });
  it('does not repeat a question within a round', () => {
    const seen = Array.from({ length: 10 }, () => round.nextQuestion()).map((q) => `${q.q}|${q.html}|${q.ans}`);
    expect(new Set(seen).size).toBe(10);
  });
  it('a question missed early comes back at the end of the round, answers in place, and not twice in a row', () => {
    const asked: string[] = [];
    for (let i = 0; i < 10; i++) {
      const q = round.nextQuestion();
      asked.push(`${q.q}|${q.html}|${q.ans}`);
      expect(q.opts?.some((o) => o.v === q.ans) ?? true).toBe(true);
      if (i === 2 || i === 8) round.miss();
      round.correct();
    }
    expect(asked[7]).toBe(asked[2]);
    expect(new Set(asked).size).toBe(9);
  });
  it('a hard round offers the learn page, a good one the way home', () => {
    for (let i = 0; i < 10; i++) answer(1);
    expect(endRound().learn).toBe('math-addsub');
    round.start(math, topic, 'math');
    for (let i = 0; i < 10; i++) answer();
    expect(endRound().learn).toBeUndefined();
  });
  it('the end is written down once: history, a squishy, coins for the task', () => {
    for (let i = 0; i < 10; i++) answer(i < 3 ? 1 : 0);
    expect(endRound()).toMatchObject({ back: 'math', score: '⭐ 7 מתוך 10', msg: 'כל הכבוד! 👏' });
    round.roundFinish(); // shown again, e.g. after bedtime was switched on
    expect(p.hist).toMatchObject([{ sub: 'math', tp: 'addsub', s: 70 }]);
    expect(p.squishies).toHaveLength(1);
    expect(p.coins).toBeGreaterThanOrEqual(5 + 7);
    expect(p.streak!.n).toBe(1);
  });
  it('mixed practice asks only from topics of the child’s stage', () => {
    newPlayer({ gr: 0 });
    round.start(math, math.topics[0]!, 'math');
    expect(round.G!.t.g).not.toContain('mul');
    expect(round.G!.t.g).toContain('kcount');
  });
});
