/** 🖍️ A child's drawing that lives: it breathes and blinks, and swings its legs when it walks. */
import type { Drawing } from '../types.ts';

/** The size of a kept drawing, in pixels. */
export const SIZE = 184;
/** Where the legs begin, from the top. */
const HIPS = 0.66;

/** Only a picture that this site could have made (a backup file can hold anything). */
const ours = (src: string) => /^data:image\/(webp|png);base64,[\w+/=]+$/.test(src);
export async function loadDrawing(d: Drawing): Promise<HTMLImageElement | null> {
  if (!ours(d.src)) return null;
  const img = new Image();
  img.src = d.src;
  return img.decode().then(
    () => img,
    () => null,
  );
}
/** Draws one moment: `step` is how far the walk has gone (0 = standing), `now` is the clock in ms. */
export function pose(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  { eyes }: Drawing,
  step: number,
  now: number,
) {
  const hips = SIZE * HIPS,
    swing = Math.sin(step) * 0.3,
    bob = Math.abs(Math.sin(step)) * -7 + Math.sin(now / 500) * 1.5,
    half = SIZE / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, SIZE, SIZE);
  // each leg leans from the hip: one forward while the other goes back
  for (const side of [0, 1]) {
    const lean = side ? -swing : swing;
    ctx.setTransform(1, 0, lean, 1, -lean * hips, bob);
    ctx.drawImage(img, side * half, hips, half, SIZE - hips, side * half, hips, half, SIZE - hips);
  }
  ctx.setTransform(1, 0, 0, 1, 0, bob);
  ctx.drawImage(img, 0, 0, SIZE, hips + 1, 0, 0, SIZE, hips + 1);
  const shut = now % 3700 < 160;
  for (const [x, y] of eyes) {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#2b1a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x * SIZE, y * SIZE, 11, shut ? 1.5 : 11, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    if (shut) continue;
    ctx.fillStyle = '#2b1a10';
    ctx.beginPath();
    ctx.arc(x * SIZE + Math.sin(now / 1300) * 4, y * SIZE + 2, 5, 0, 7);
    ctx.fill();
  }
}
