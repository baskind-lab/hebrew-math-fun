// @vitest-environment happy-dom
/** The weekly chest counts the days of this week (from Sunday) that had practice. */
import { afterAll, describe, expect, it, vi } from 'vitest';
import type { Player } from '../../src/types.ts';

await import('./quiet-app.ts');
const { newPlayer, played, saved } = await import('./player.ts');
const { chestOpen, chestReady, openChest, weekDays } = await import('../../src/chest.ts');

// Thursday 24 Dec 2026, midday; the week began on Sunday the 20th
const now = new Date(2026, 11, 24, 12);
const at = (d: number, h = 10) => played('math-add', +new Date(2026, 11, d, h));
const player = (hist: ReturnType<typeof at>[]) => ({ hist }) as unknown as Player;

describe('the weekly chest', () => {
  it('counts each day once, and only days of this week', () => {
    expect(weekDays(player([at(19), at(20), at(20, 18), at(22), at(24)]), now)).toBe(3);
  });
  it('starts again on Sunday', () => {
    expect(weekDays(player([at(14), at(15), at(16), at(17), at(18), at(19)]), now)).toBe(0);
    expect(weekDays(player([at(19, 23), at(20, 0)]), new Date(2026, 11, 20, 0, 30))).toBe(1);
  });
  afterAll(() => void vi.setSystemTime(new Date().setHours(12)));
  it('is ready after five days, opens once with a rare squishy, and closes again on Sunday', () => {
    vi.setSystemTime(now);
    const p = newPlayer({ hist: [at(20), at(21), at(22), at(23)] });
    expect([chestReady(p), chestOpen(p)]).toEqual([false, false]);
    p.hist.push(at(24));
    expect([chestReady(p), chestOpen(p)]).toEqual([true, false]);
    openChest(p);
    expect([chestReady(p), chestOpen(p)]).toEqual([false, true]);
    expect(saved()).toMatchObject({ chest: '2026-12-20', squishies: [{ acc: '👑', item: '🌟' }] });
    expect(document.querySelector('.celebr')!.textContent).toContain(p.squishies[0]!.name);
    vi.setSystemTime(new Date(2026, 11, 27));
    expect([chestReady(p), chestOpen(p)]).toEqual([false, false]);
  });
});
