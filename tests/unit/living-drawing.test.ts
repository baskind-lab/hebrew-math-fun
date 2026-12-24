import { expect, it, vi } from 'vitest';
import { SIZE, loadDrawing, pose } from '../../src/cabin/living-drawing.ts';

const paper = () => {
  const calls = { drawImage: vi.fn(), ellipse: vi.fn(), arc: vi.fn(), setTransform: vi.fn() };
  const ctx = new Proxy(calls as unknown as CanvasRenderingContext2D, {
    get: (t, k) => t[k as keyof typeof t] ?? (() => {}),
  });
  return { ctx, ...calls };
};
const EYES = { src: '', eyes: [[0.4, 0.2]] as [number, number][] };

it('a drawing is two legs and a body, and all of the picture is shown', () => {
  const { ctx, drawImage } = paper();
  pose(ctx, {} as CanvasImageSource, EYES, 0, 1000);
  expect(drawImage).toHaveBeenCalledTimes(3);
  const [left, right, body] = drawImage.mock.calls as number[][];
  expect(left![3]! + right![3]!).toBe(SIZE);
  expect(body![4]! + left![4]!).toBeGreaterThanOrEqual(SIZE);
});
it('the legs lean to opposite sides when it walks, and not when it stands', () => {
  const lean = (step: number) => {
    const { ctx, setTransform } = paper();
    pose(ctx, {} as CanvasImageSource, EYES, step, 1000);
    return [setTransform.mock.calls[1]![2], setTransform.mock.calls[2]![2]].map(Number);
  };
  const [a, b] = lean(1) as [number, number];
  expect(a).toBeGreaterThan(0);
  expect(b).toBe(-a);
  expect(lean(0).map(Math.abs)).toEqual([0, 0]);
});
it('the eyes blink', () => {
  const pupils = (now: number) => {
    const { ctx, arc } = paper();
    pose(ctx, {} as CanvasImageSource, EYES, 0, now);
    return arc.mock.calls.length;
  };
  expect(pupils(1000)).toBe(1);
  expect(pupils(3700)).toBe(0);
});
it.each(['https://example.com/a.png', 'data:image/svg+xml;base64,AAAA', 'data:image/png;base64,AA" onload="x'])(
  'a backup cannot bring in a picture from elsewhere: %s',
  async (src) => expect(await loadDrawing({ src, eyes: [] })).toBeNull(),
);
