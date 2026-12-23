// @vitest-environment happy-dom
/** Spaced review (FSRS): a mistake comes back at growing gaps, then leaves the notebook. */
import { describe, expect, it, vi } from 'vitest';
import type { Player, Question } from '../../src/types.ts';

await import('./quiet-app.ts');
const { mistAdd, mistHit, mistPick } = await import('../../src/progress.ts');
const { ask } = await import('../../src/content/games.ts');

const DAY = 864e5;
const q: Question = { q: '2 + 2', g: 'add', ans: 4, opts: [{ v: 4 }, { v: 5 }] };

describe('spaced review', () => {
  it('moves a mistake through the gaps and out of the notebook', () => {
    vi.useFakeTimers({ now: 0 });
    const p = { mist: [] } as unknown as Player;
    mistAdd(p, q);
    expect(mistPick(p, 'math')).toBeNull(); // a fresh mistake waits a few hours
    vi.advanceTimersByTime(DAY); // the next day
    const k = mistPick(p, 'math')!.mistKey!;
    const gaps: number[] = [];
    for (let gap = mistHit(p, k)!; gap; gap = mistHit(p, k)!) {
      gaps.push(gap);
      expect(mistPick(p, 'math')).toBeNull(); // not due yet
      vi.advanceTimersByTime(gap * DAY);
      expect(mistPick(p, 'math')?.mistKey).toBe(k);
    }
    expect(gaps.length).toBeGreaterThanOrEqual(3); // a few reviews, each gap longer than the last
    expect(gaps).toEqual(gaps.toSorted((a, b) => a - b));
    expect(p.mist).toEqual([]);
    vi.useRealTimers();
  });
  it('keeps only the recipe of an asked question, and builds the same question when it is due', () => {
    vi.useFakeTimers({ now: 0 });
    const p = { mist: [] } as unknown as Player,
      asked = ask('mul', 6);
    mistAdd(p, asked);
    expect(p.mist![0]).not.toHaveProperty('q');
    expect(JSON.stringify(p.mist![0]).length).toBeLessThan(200);
    vi.advanceTimersByTime(DAY);
    const back = mistPick(p, 'math')!;
    expect([back.html, back.ans]).toEqual([asked.html, asked.ans]);
    vi.useRealTimers();
  });
  it('a new mistake on the same question shortens the memory again', () => {
    vi.useFakeTimers({ now: 0 });
    const p = { mist: [] } as unknown as Player;
    mistAdd(p, q);
    vi.advanceTimersByTime(DAY);
    mistHit(p, mistPick(p)!.mistKey!);
    const after = p.mist![0]!.m!.s;
    vi.advanceTimersByTime(DAY);
    mistAdd(p, q);
    expect(p.mist![0]!.m!.s).toBeLessThan(after);
    vi.useRealTimers();
  });
  it('a notebook saved before the memory model is due at once', () => {
    const p = { mist: [{ k: 'x', sub: 'math', q }] } as unknown as Player;
    expect(mistPick(p)?.mistKey).toBe('x');
  });
});
