// @vitest-environment happy-dom
/** The light goes out by itself at 19:00 and comes back at 6:00, whatever the lamp was told before that. */
import { afterAll, beforeEach, expect, it, vi } from 'vitest';

await import('./quiet-app.ts');
const { isQuiet, setQuiet } = await import('../../src/core.ts');
const at = (day: number, hour: number) => vi.setSystemTime(new Date(2026, 11, day, hour));
beforeEach(() => void vi.useFakeTimers());
afterAll(() => void vi.useRealTimers());

it('a lamp that was touched by day still goes out in the evening', () => {
  at(22, 15);
  setQuiet(true);
  expect(isQuiet()).toBe(true);
  setQuiet(false);
  expect(isQuiet()).toBe(false);
  at(22, 19);
  expect(isQuiet()).toBe(true);
});
it('a lamp lit in the evening burns until morning, and not the next evening', () => {
  at(22, 20);
  setQuiet(false);
  at(23, 2);
  expect(isQuiet()).toBe(false);
  at(23, 20);
  expect(isQuiet()).toBe(true);
});
it('a light put out in the evening is on again in the morning', () => {
  at(24, 21);
  setQuiet(true);
  at(25, 6);
  expect(isQuiet()).toBe(false);
});
