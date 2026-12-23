// @vitest-environment happy-dom
/** Visitors come to the home screen only, one at a time, and leave when their visit ends or the screen changes. */
import { beforeAll, expect, it, vi } from 'vitest';

const guests = () => document.querySelectorAll('#visitor').length;
beforeAll(async () => {
  vi.useFakeTimers({ now: new Date().setHours(12) }); // at 19:00 the light goes out, and nobody comes
  await import('../../src/cabin/visitors.ts');
});

it('nobody comes outside the home screen', () => {
  vi.advanceTimersByTime(60_000);
  expect(guests()).toBe(0);
});
it('seven different visits, one at a time', () => {
  document.body.innerHTML = '<nav class="doors"></nav>';
  const seen = new Set<string>();
  for (let i = 0; i < 7; i++) {
    vi.advanceTimersByTime(28_000);
    expect(guests()).toBe(1);
    const el = document.getElementById('visitor')!;
    seen.add(el.className);
    el.dispatchEvent(new Event('animationend'));
    expect(guests()).toBe(0);
  }
  expect(seen.size).toBe(7);
});
it('a visitor leaves with the screen', () => {
  vi.advanceTimersByTime(28_000);
  expect(guests()).toBe(1);
  dispatchEvent(new Event('hashchange'));
  expect(guests()).toBe(0);
});
