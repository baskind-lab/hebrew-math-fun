/** The memory model (ts-fsrs) as the site uses it: when to ask again, and what an answer does to a memory. */
import { describe, expect, it } from 'vitest';
import { type Mem, dueAt, gradeOf, recall, review } from '../../src/spaced-review.ts';

const DAY = 864e5,
  GRADES = [1, 2, 3, 4] as const;

describe('the memory model', () => {
  it('asks again when recall falls to 90%', () => {
    const m = { s: 4, d: 5, t: 0 };
    expect(recall(m, 0)).toBe(1);
    expect(recall(m, dueAt(m))).toBeCloseTo(0.9, 6);
    expect(recall(m, 60 * DAY)).toBeLessThan(0.75);
  });
  it('waits longer after an easier review, the first time and later', () => {
    for (const before of [undefined, { s: 4, d: 5, t: 0 }]) {
      const waits = GRADES.map((g) => review(before, g, 4 * DAY).s);
      expect(waits).toEqual(waits.toSorted((a, b) => a - b));
      expect(new Set(waits).size).toBe(4);
    }
  });
  it('right answers on their days make the memory longer each time, and forgetting makes it short again', () => {
    let m = review(undefined, 3, 0);
    for (let i = 0; i < 4; i++) {
      const next = review(m, 3, dueAt(m) + DAY);
      expect(next.s).toBeGreaterThan(m.s * 1.5);
      m = next;
    }
    expect(review(m, 1, dueAt(m)).s).toBeLessThan(m.s / 3);
  });
  it('an answer again on the same day adds little, and never takes away', () => {
    const m = { s: 4, d: 5, t: 0 },
      sameDay = review(m, 3, DAY / 4).s;
    expect(sameDay).toBeGreaterThanOrEqual(m.s);
    expect(sameDay).toBeLessThan(review(m, 3, 4 * DAY).s);
  });
  it('goes on from what children saved with the version before (FSRS-5), also when the clock was set back', () => {
    const saved: Mem[] = [
      { s: 0.1, d: 10, t: 5 * DAY },
      { s: 15.69105, d: 1, t: 0 },
      { s: 400, d: 3.2, t: 0 },
    ];
    for (const m of saved)
      for (const g of GRADES)
        for (const now of [0, m.t, 9 * DAY]) {
          const { s, d, t } = review(m, g, now);
          expect(t).toBe(now);
          expect(s).toBeGreaterThan(0);
          expect(d).toBeGreaterThanOrEqual(1);
          expect(d).toBeLessThanOrEqual(10);
        }
  });
  it('turns a round score into a grade', () => {
    expect([90, 89, 70, 69, 40, 39].map(gradeOf)).toEqual([4, 3, 3, 2, 2, 1]);
  });
});
