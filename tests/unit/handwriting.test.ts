/** The handwriting network in the page gives the same answers as the Python model it was trained as. */
import { describe, expect, it } from 'vitest';
import { HAND_LETTERS, classify, toGrid, unpack } from '../../src/device/handwriting.ts';
import { MODEL } from '../../src/device/handwriting-model.ts';
import fixture from './handwriting-fixture.json' with { type: 'json' };

const net = unpack(MODEL);

describe('handwriting network', () => {
  it('has 22 letters and the trained shapes', () => {
    expect(HAND_LETTERS).toHaveLength(22);
    expect(net.dense.at(-1)!.nout).toBe(22);
    expect(net.conv[0]!.cin).toBe(1);
  });
  it('matches the reference forward pass and reads the letters', () => {
    fixture.x.forEach((x, i) => {
      const p = classify(net, Float32Array.from(x)),
        ref = fixture.logits[i]!,
        e = ref.map((v) => Math.exp(v - Math.max(...ref))),
        sum = e.reduce((a, b) => a + b, 0);
      p.forEach((v, j) => expect(v).toBeCloseTo(e[j]! / sum, 3));
      expect(p.indexOf(Math.max(...p))).toBe(fixture.y[i]);
    });
  });
  it('fits the strokes into the middle of the grid, whatever their size', () => {
    // a fake pen that marks each point, so the fitting can be checked without a canvas
    const dots = (strokes: [number, number][][], size: number) => {
      const g = new Float32Array(size * size);
      for (const [x, y] of strokes.flat()) g[Math.floor(y) * size + Math.floor(x)] = 1;
      return g;
    };
    const small = toGrid(
        [
          [
            [10, 10],
            [10, 30],
          ],
        ],
        dots,
      ),
      big = toGrid(
        [
          [
            [100, 100],
            [100, 300],
          ],
        ],
        dots,
      );
    expect(small).toEqual(big);
    // a vertical line 22 pixels tall, centred: rows 3 and 25 of column 14
    expect(small[3 * 28 + 14]).toBeGreaterThan(0);
    expect(small[25 * 28 + 14]).toBeGreaterThan(0);
  });
});
