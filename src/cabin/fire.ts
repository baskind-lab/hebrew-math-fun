/**
 * 🔥 The fire in the stove: soft tongues of light that rise, shrink and cool, and a spark now and then. One round of it is
 * drawn once in a visit, a few pictures at a time when the phone is free, picture under picture, and the styles run the strip past the glass: a fire that costs the phone nothing.
 */
import { idle } from '../util.ts';

const FRAMES = 32, // as in .flames (home.css)
  W = 132,
  H = 96;
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** The strip of pictures. */
let strip: HTMLCanvasElement | undefined;
function draw(canvas: HTMLCanvasElement) {
  canvas.width = W;
  canvas.height = H * FRAMES;
  const c = canvas.getContext('2d')!;
  c.globalCompositeOperation = 'lighter';
  /** One tongue from birth to its end; what outlives the last picture goes on in the first, so the round has no seam. */
  function tongue(born: number, x: number, y: number, vx: number, vy: number, r: number, fade: number) {
    for (let life = 1, i = born; life > 0; life -= fade, i++) {
      x += vx + Math.sin(y / 9 + r) * 0.45;
      y += vy;
      const size = r * (0.35 + 0.65 * life),
        glow = c.createRadialGradient(x, y, 0, x, y, size);
      // white-hot at the bottom, then yellow, orange and a dark red at the tips
      glow.addColorStop(0, `hsla(${8 + 40 * life}, 100%, ${38 + 24 * life}%, ${0.55 * life})`);
      glow.addColorStop(1, `hsla(${40 * life}, 100%, 30%, 0)`);
      c.save();
      c.translate(0, (i % FRAMES) * H);
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      c.fillStyle = glow;
      c.beginPath();
      c.ellipse(x, y, size * 0.8, size * 1.5, 0, 0, 7);
      c.fill();
      c.restore();
    }
  }
  let i = 0;
  function some() {
    for (const end = i + 4; i < end; i++) kindle();
    if (i < FRAMES) idle(some);
  }
  function kindle() {
    for (let n = 0; n < 4; n++) {
      const x = between(-1, 1), // the middle burns higher
        rise = H * between(0.018, 0.037) * (1.25 - Math.abs(x));
      tongue(
        i,
        W * (0.5 + x * 0.3),
        H * 0.93,
        between(-0.25, 0.25) - x * 0.3,
        -rise,
        W * between(0.07, 0.13),
        between(0.027, 0.048),
      );
    }
    if (Math.random() < 0.1) tongue(i, W * between(0.35, 0.65), H * 0.7, between(-0.9, 0.9), -H * 0.03, 1.3, 0.03);
  }
  idle(some);
}
/** Lights the fire in this place. */
export function burn(place: HTMLElement) {
  if (!strip) draw((strip = document.createElement('canvas')));
  place.append(strip);
}
