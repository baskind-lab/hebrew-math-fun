// @vitest-environment happy-dom
/** The weekly chest counts the days of this week (from Sunday) that had practice. */
import { describe, expect, it } from 'vitest';
import type { Player } from '../../src/types.ts';

await import('./quiet-app.ts');
const { weekDays } = await import('../../src/chest.ts');

// Thursday 24 Dec 2026, midday; the week began on Sunday the 20th
const now = new Date(2026, 11, 24, 12);
const at = (d: number, h = 10) => ({ sub: 'math', tp: 'add', l: 1, s: 90, t: +new Date(2026, 11, d, h) });
const player = (hist: ReturnType<typeof at>[]) => ({ hist }) as unknown as Player;

describe('the weekly chest', () => {
  it('counts each day once, and only days of this week', () => {
    expect(weekDays(player([at(19), at(20), at(20, 18), at(22), at(24)]), now)).toBe(3);
  });
  it('starts again on Sunday', () => {
    expect(weekDays(player([at(14), at(15), at(16), at(17), at(18), at(19)]), now)).toBe(0);
  });
});
