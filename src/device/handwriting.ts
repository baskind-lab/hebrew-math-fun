/**
 * ✍️ Reads a handwritten Hebrew letter. A small neural network (three convolutions and two dense layers,
 * trained on letters from 50+ fonts redrawn like a child's handwriting) runs right here in the page:
 * no library, nothing is sent anywhere. Its weights load only when a letter is first checked.
 */
type Point = [x: number, y: number];

/** The 22 letters, in the network's output order. */
export const HAND_LETTERS = 'אבגדהוזחטיכלמנסעפצקרשת';
const S = 28,
  BOX = 22,
  HI = 4,
  PEN = 1.45; // pen radius in output pixels, as in training

/** The network's weights: [height, width, in, out] for convolutions, [in, out] for dense layers. */
export interface Net {
  conv: { w: Float32Array; b: Float32Array; cin: number; cout: number }[];
  dense: { w: Float32Array; b: Float32Array; nin: number; nout: number }[];
}

/** The strokes as the network sees them: fitted (aspect kept) into a 22-pixel box in the middle of 28 × 28, 0–1. */
export function toGrid(strokes: Point[][], draw = canvasDraw): Float32Array {
  const pts = strokes.flat(),
    xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)],
    k = BOX / Math.max(x1 - x0, y1 - y0, 1e-6);
  const fit = (p: Point): Point => [
    ((p[0] - (x0 + x1) / 2) * k + S / 2) * HI,
    ((p[1] - (y0 + y1) / 2) * k + S / 2) * HI,
  ];
  const hi = draw(
    strokes.map((s) => s.map(fit)),
    S * HI,
    PEN * HI * 2,
  );
  const g = new Float32Array(S * S);
  for (let y = 0; y < S * HI; y++)
    for (let x = 0; x < S * HI; x++) g[Math.floor(y / HI) * S + Math.floor(x / HI)]! += hi[y * S * HI + x]! / (HI * HI);
  return g;
}
/** Draws the lines a finger or a pencil made; with `dots`, also a touch that did not move. */
export function drawStrokes(x: CanvasRenderingContext2D, strokes: Point[][], dots = true) {
  for (const s of strokes) {
    x.beginPath();
    s.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
    if (dots && s.length === 1) x.lineTo(s[0]![0] + 0.1, s[0]![1]);
    x.stroke();
  }
}
/** Draws round strokes on a canvas and returns the ink (0–1) of each pixel. */
function canvasDraw(strokes: Point[][], size: number, width: number): Float32Array {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.lineCap = x.lineJoin = 'round';
  x.lineWidth = width;
  drawStrokes(x, strokes);
  const d = x.getImageData(0, 0, size, size).data,
    out = new Float32Array(size * size);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3]! / 255;
  return out;
}

/** Runs the network: the chance of each letter (sums to 1). */
export function classify(net: Net, grid: Float32Array): number[] {
  let h = grid,
    n = S,
    c = 1;
  for (const L of net.conv) {
    // 3 × 3 convolution, zero padding, then ReLU and 2 × 2 max pooling
    const o = new Float32Array(n * n * L.cout);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        for (let f = 0; f < L.cout; f++) {
          let s = L.b[f]!;
          for (let dy = 0; dy < 3; dy++) {
            const yy = y + dy - 1;
            if (yy < 0 || yy >= n) continue;
            for (let dx = 0; dx < 3; dx++) {
              const xx = x + dx - 1;
              if (xx < 0 || xx >= n) continue;
              const hi = (yy * n + xx) * c,
                wi = (dy * 3 + dx) * c * L.cout + f;
              for (let k = 0; k < c; k++) s += h[hi + k]! * L.w[wi + k * L.cout]!;
            }
          }
          o[(y * n + x) * L.cout + f] = Math.max(0, s);
        }
    const m = Math.floor(n / 2),
      p = new Float32Array(m * m * L.cout);
    for (let y = 0; y < m; y++)
      for (let x = 0; x < m; x++)
        for (let f = 0; f < L.cout; f++)
          p[(y * m + x) * L.cout + f] = Math.max(
            o[(2 * y * n + 2 * x) * L.cout + f]!,
            o[(2 * y * n + 2 * x + 1) * L.cout + f]!,
            o[((2 * y + 1) * n + 2 * x) * L.cout + f]!,
            o[((2 * y + 1) * n + 2 * x + 1) * L.cout + f]!,
          );
    h = p;
    n = m;
    c = L.cout;
  }
  net.dense.forEach((L, i) => {
    const o = new Float32Array(L.nout);
    for (let j = 0; j < L.nout; j++) {
      let s = L.b[j]!;
      for (let k = 0; k < L.nin; k++) s += h[k]! * L.w[k * L.nout + j]!;
      o[j] = i < net.dense.length - 1 ? Math.max(0, s) : s;
    }
    h = o;
  });
  const top = Math.max(...h),
    e = Array.from(h, (v) => Math.exp(v - top)),
    sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
}

/** Unpacks the weights: int8 values with one scale per tensor, base64 encoded. */
export function unpack(m: { shapes: number[][]; scales: number[]; data: string }): Net {
  const bytes = Int8Array.from(atob(m.data), (ch) => (ch.charCodeAt(0) << 24) >> 24);
  let at = 0;
  const T = m.shapes.map((sh, i) => {
    const n = sh.reduce((a, b) => a * b, 1),
      t = Float32Array.from(bytes.subarray(at, at + n), (v) => v * m.scales[i]!);
    at += n;
    return t;
  });
  const conv = [0, 1, 2].map((i) => ({
    w: T[2 * i]!,
    b: T[2 * i + 1]!,
    cin: m.shapes[2 * i]![2]!,
    cout: m.shapes[2 * i]![3]!,
  }));
  const dense = [3, 4].map((i) => ({
    w: T[2 * i]!,
    b: T[2 * i + 1]!,
    nin: m.shapes[2 * i]![0]!,
    nout: m.shapes[2 * i]![1]!,
  }));
  return { conv, dense };
}

let net: Promise<Net> | null = null;
/** The chance of each letter for these strokes, best first: [letter, chance][]. */
export async function readLetter(strokes: Point[][]): Promise<[string, number][]> {
  net ??= import('./handwriting-model.ts').then((m) => unpack(m.MODEL));
  const p = classify(await net, toGrid(strokes));
  return [...HAND_LETTERS].map((l, i): [string, number] => [l, p[i]!]).toSorted((a, b) => b[1] - a[1]);
}
