// @vitest-environment happy-dom
/** Weighing: every question can be solved, and the scales tell the truth. */
import Matter from 'matter-js';
import { describe, expect, it } from 'vitest';
import type { Load } from '../../src/cabin/scales.ts';

await import('./quiet-app.ts');
const { newScales } = await import('../../src/cabin/scales.ts');
const { loadContent } = await import('../../src/content/knowledge.ts');
await loadContent();
const { ask } = await import('../../src/content/games.ts');

const weigh = (loads: Load[]) => loads.reduce((sum, { v }) => sum + v, 0);
/** Every sum that some of the weights make. */
const sums = (ns: number[]) => ns.reduce((all, n) => new Set([...all, ...[...all].map((x) => x + n)]), new Set([0]));

it.each(['kscale', 'scale', 'scaleMul'])('%s: what is offered can level the scales, and not before a tap', (g) => {
  for (let seed = 0; seed < 600; seed++) {
    const { left, right, stock, times = 1 } = ask(g, 1 + (seed % 10), seed).weigh!,
      missing = weigh(right) - weigh(left);
    expect(missing, `${seed}`).toBeGreaterThan(0);
    expect(sums(stock.map(({ v }) => v * times)).has(missing), `${seed}`).toBe(true);
  }
});
describe('the scales', () => {
  /** Where the beam comes to rest. */
  function rest(left: number[], right: number[]) {
    const scales = newScales(Matter);
    scales.show(
      left.map((v) => ({ v })),
      right.map((v) => ({ v })),
    );
    let moments = 0;
    while (!scales.step() && moments < 900) moments++;
    expect(moments, 'comes to rest').toBeLessThan(900);
    return scales;
  }
  it('are level when both sides weigh the same, and lean to the heavier', () => {
    expect(rest([3, 5], [8]).lean()).toBeCloseTo(0, 2);
    expect(rest([9], [8]).lean()).toBeGreaterThan(0.04);
    expect(rest([7], [8]).lean()).toBeLessThan(-0.04);
    expect(rest([], []).lean()).toBe(0);
  });
  it('lose nothing: all that was put on lies on its pan', () => {
    const { things, pans } = rest([1, 1, 1, 1, 1, 1, 1, 1], [2]);
    expect(things.size).toBe(9);
    for (const [{ v }, { position }] of things) {
      const pan = pans[v - 1]!.parts[0]!.position;
      expect(Math.abs(position.x - pan.x)).toBeLessThan(70);
      expect(position.y).toBeLessThan(pan.y);
    }
  });
});
