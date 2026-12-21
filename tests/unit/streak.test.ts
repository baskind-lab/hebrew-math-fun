// @vitest-environment happy-dom
/** The day streak: counted once a day, broken by a missed day, and the best is kept. */
import { expect, it, vi } from 'vitest';

await import('./quiet-app.ts');
const { newPlayer } = await import('./player.ts');
const { streakTouch } = await import('../../src/streak.ts');
const { taskDone } = await import('../../src/shop.ts');

const day = (d: number, h = 17) => vi.setSystemTime(new Date(2026, 11, d, h));

it('grows a day at a time, starts over after a missed day, and remembers the best', () => {
  const p = newPlayer();
  for (const d of [1, 2, 2, 3]) {
    day(d);
    streakTouch(p);
  }
  expect(p.streak).toMatchObject({ n: 3, best: 3 });
  day(5);
  streakTouch(p);
  expect(p.streak).toMatchObject({ n: 1, best: 3 });
});
it('days change at the child’s midnight', () => {
  const p = newPlayer();
  day(1, 23);
  streakTouch(p);
  day(2, 0);
  streakTouch(p);
  expect(p.streak!.n).toBe(2);
});
it('a finished task pays 5 coins and one for every right answer', () => {
  const p = newPlayer({ coins: 10 });
  taskDone(8);
  expect(p.coins).toBe(23);
});
