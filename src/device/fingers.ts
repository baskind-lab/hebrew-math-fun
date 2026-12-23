/**
 * 🖐️ Fingers held up to the camera. MediaPipe's hand model runs here, on the device; the picture goes nowhere
 * (the page's Content-Security-Policy lets nothing out). It is fetched the first time a child answers with fingers.
 */
import loader from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import wasm from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import model from './hand_landmarker.task?url';

export interface Point {
  x: number;
  y: number;
  z: number;
}
const far = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** How many fingers of one hand are up, from the model's 21 points: the wrist, then four on each finger from its root to its tip. */
export function fingersUp(hand: Point[]) {
  const span = (a: number, b: number) => far(hand[a]!, hand[b]!),
    // a finger is up when its tip is farther from the wrist than its middle joint; the thumb, when its tip is away from the palm
    four = [5, 9, 13, 17].filter((root) => span(root + 3, 0) > 1.1 * span(root + 1, 0)),
    thumb = span(4, 9) > span(5, 17);
  return four.length + Number(thumb);
}
/** Tells a number once it was held for a moment, and not again until the hands change. */
export function steady(told: (n: number) => void, hold = 900) {
  let last = 0,
    since = 0,
    done = false;
  return (n: number, now: number) => {
    if (n !== last) [last, since, done] = [n, now, false];
    if (done || !n || now - since < hold) return;
    done = true;
    told(n);
  };
}

const load = async () => {
  const { HandLandmarker } = await import('@mediapipe/tasks-vision');
  return HandLandmarker.createFromOptions(
    { wasmLoaderPath: loader, wasmBinaryPath: wasm },
    { baseOptions: { modelAssetPath: model, delegate: 'CPU' }, runningMode: 'VIDEO', numHands: 2 },
  );
};
let reader: ReturnType<typeof load> | undefined;
/** Counts the fingers in the camera's picture five times a second, until stopped. Fails without a camera, or a permission to use it. */
export async function watchFingers(video: HTMLVideoElement, seen: (n: number) => void, stop: AbortSignal) {
  const camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 360 } }),
    off = () => camera.getTracks().forEach((t) => t.stop());
  if (stop.aborted) return off();
  stop.addEventListener('abort', off);
  video.srcObject = camera;
  await video.play();
  const eyes = await (reader ??= load());
  while (!stop.aborted) {
    if (!document.hidden)
      seen(eyes.detectForVideo(video, performance.now()).worldLandmarks.reduce((n, hand) => n + fingersUp(hand), 0));
    await new Promise((next) => setTimeout(next, 200));
  }
}
