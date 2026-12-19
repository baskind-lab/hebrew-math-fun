// @vitest-environment happy-dom
/** Spaced review: a mistake comes back after a day, 3 days and a week, then leaves the notebook. */
import { describe, expect, it, vi } from 'vitest';
import type { Player, Question } from '../../src/types.ts';

HTMLCanvasElement.prototype.getContext = (() => new Proxy({}, { get: () => () => {} })) as never;
globalThis.fetch = (() => new Promise(() => {})) as never;
await import('../../src/app.ts');
const { mistAdd, mistHit, mistPick } = await import('../../src/progress.ts');

const DAY = 864e5;
const q: Question = { q: '2 + 2', g: 'add', ans: 4, opts: [{ v: 4 }, { v: 5 }] };

describe('spaced review', () => {
  it('moves a mistake through the gaps and out of the notebook', () => {
    vi.useFakeTimers({ now: 0 });
    const p = { mist: [] } as unknown as Player;
    mistAdd(p, q);
    const k = mistPick(p, 'math')!.mistKey!;
    for (const gap of [1, 3, 7]) {
      expect(mistHit(p, k)).toBe(gap);
      expect(mistPick(p, 'math')).toBeNull(); // not due yet
      vi.advanceTimersByTime(gap * DAY);
      expect(mistPick(p, 'math')?.mistKey).toBe(k);
    }
    expect(mistHit(p, k)).toBe(0);
    expect(p.mist).toEqual([]);
    vi.useRealTimers();
  });
  it('a new mistake on the same question starts over', () => {
    const p = { mist: [] } as unknown as Player;
    mistAdd(p, q);
    mistHit(p, mistPick(p)!.mistKey!);
    mistAdd(p, q);
    expect(p.mist![0]!.box).toBe(0);
    expect(mistPick(p)).not.toBeNull();
  });
});
