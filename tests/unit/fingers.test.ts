/** Counting fingers from the hand model's points. */
import { expect, it, vi } from 'vitest';
import { type Point, fingersUp, steady } from '../../src/device/fingers.ts';

/** A hand seen from the front: the wrist at 0, each finger straight up or folded back to the palm; thumb first. */
function hand(...up: boolean[]): Point[] {
  const points: Point[] = [{ x: 0, y: 0, z: 0 }],
    [thumb, ...four] = up;
  for (const reach of [0.3, 0.6, 0.9, 1.2])
    points.push({ x: thumb ? -1.1 * reach : -0.3 * reach, y: 0.9 * reach, z: 0 });
  four.forEach((straight, i) => {
    for (const y of straight ? [1, 1.4, 1.7, 1.9] : [1, 1.3, 1.1, 0.8]) points.push({ x: -0.3 + i * 0.2, y, z: 0 });
  });
  return points;
}
it.each([
  [0, [false, false, false, false, false]],
  [1, [false, true, false, false, false]],
  [1, [true, false, false, false, false]],
  [2, [false, true, true, false, false]],
  [3, [true, true, true, false, false]],
  [4, [false, true, true, true, true]],
  [5, [true, true, true, true, true]],
])('counts %i', (n, up) => {
  expect(fingersUp(hand(...up))).toBe(n);
  expect(fingersUp(hand(...up).map((p) => ({ x: p.y, y: -p.x, z: p.z })))).toBe(n); // on its side
});
it('tells a number held for a moment, once', () => {
  const told = vi.fn(),
    see = steady(told, 900);
  see(2, 0);
  see(3, 500); // the third finger was still on its way
  see(3, 1300);
  expect(told).not.toHaveBeenCalled();
  see(3, 1400);
  see(3, 5000);
  expect(told.mock.calls).toEqual([[3]]);
  see(0, 6000);
  see(0, 9000); // no fingers is not an answer
  see(3, 9100);
  see(3, 10_000);
  expect(told).toHaveBeenCalledTimes(2);
});
