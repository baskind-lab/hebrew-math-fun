/** The memory model matches the reference FSRS-5 implementation (py-fsrs 5.1.3) step by step. */
import { describe, expect, it } from 'vitest';
import { type Grade, type Mem, dueAt, gradeOf, recall, review } from '../../src/spaced-review.ts';

const DAY = 864e5;

describe('FSRS-5 memory model', () => {
  it('follows the reference numbers through forgetting, hard, good, easy and a same-day review', () => {
    // [days since the last review, grade] → [stability, difficulty] from py-fsrs
    const steps: [number, Grade, number, number][] = [
      [1, 3, 2.265, 7.1766],
      [3, 3, 7.338, 7.1585],
      [5, 1, 1.6048, 8.0583],
      [2, 2, 2.2372, 8.3497],
      [0.25, 4, 5.2793, 8.0595],
    ];
    let t = 0,
      m: Mem = review(undefined, 1, t);
    expect([m.s, m.d]).toEqual([0.40255, expect.closeTo(7.1949, 4)]);
    for (const [gap, g, s, d] of steps) {
      t += gap * DAY;
      m = review(m, g, t);
      expect(m.s).toBeCloseTo(s, 3);
      expect(m.d).toBeCloseTo(d, 3);
    }
  });
  it('asks again when recall falls to 90%', () => {
    const m = { s: 4, d: 5, t: 0 };
    expect(recall(m, 0)).toBe(1);
    expect(recall(m, dueAt(m))).toBeCloseTo(0.9, 6);
    expect(recall(m, 30 * DAY)).toBeLessThan(0.7);
  });
  it('waits longer after an easier review', () => {
    const waits = ([1, 2, 3, 4] as const).map((g) => review({ s: 4, d: 5, t: 0 }, g, 4 * DAY).s);
    expect(waits).toEqual(waits.toSorted((a, b) => a - b));
    expect(new Set(waits).size).toBe(4);
  });
  it('turns a round score into a grade', () => {
    expect([90, 89, 70, 69, 40, 39].map(gradeOf)).toEqual([4, 3, 3, 2, 2, 1]);
  });
});
