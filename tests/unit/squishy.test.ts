// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest';

await import('./quiet-app.ts');
const { newPlayer } = await import('./player.ts');
const { SQ_SHOP } = await import('../../src/shop.ts');
const { KINDS } = await import('../../src/cabin/squishy-kinds.ts');
const { newSquishy, squish, squishySVG, wobble } = await import('../../src/cabin/squishy.ts');

it('every squishy has a picture for each of its parts', () => {
  const all = [...SQ_SHOP, ...Array.from({ length: 400 }, newSquishy)];
  for (const s of all)
    for (let stage = 1; stage <= 10; stage++)
      expect(squishySVG(s, stage), `${s.name}, part ${stage}`).not.toContain('undefined');
});
it('the shop sells every kind, the cheapest first, each with its own name', () => {
  expect(new Set(SQ_SHOP.map((s) => s.shape))).toEqual(new Set(Object.keys(KINDS)));
  expect(SQ_SHOP.map((s) => s.p)).toEqual(SQ_SHOP.map((s) => s.p).toSorted((a, b) => a - b));
  for (const key of ['id', 'name'] as const) expect(new Set(SQ_SHOP.map((s) => s[key])).size, key).toBe(SQ_SHOP.length);
});
it('every right answer adds something to it', () => {
  const s = newSquishy(),
    steps = Array.from({ length: 11 }, (_, i) => squishySVG(s, i));
  expect(new Set(steps).size).toBe(11);
});

it('pressed too many times in a row it bursts, and leaves the collection for good', () => {
  vi.useFakeTimers();
  const sq = newSquishy(),
    other = newSquishy(),
    p = newPlayer({ squishies: [other, sq] }),
    gone = vi.fn(),
    b = document.createElement('button');
  b.innerHTML = squishySVG(sq);
  b.addEventListener('click', (e) => squish(e as never, sq, gone));
  const press = (times: number) => Array.from({ length: times }, () => b.click());
  press(6);
  expect(b.classList.contains('full')).toBe(false);
  press(3);
  expect(b.classList.contains('full')).toBe(true); // the warning, before it is too late
  vi.advanceTimersByTime(3000); // a rest: it calms down
  expect(b.classList.contains('full')).toBe(false);
  press(9);
  expect(b.classList.contains('squish')).toBe(true);
  expect(p.squishies).toHaveLength(2);
  press(1);
  expect(b.className).toBe('burst');
  press(3);
  expect(gone).toHaveBeenCalledTimes(1);
  expect(p.squishies).toEqual([other]);
  wobble(b); // another one takes its place
  expect(b.className).toBe('squish');
  vi.useRealTimers();
});
