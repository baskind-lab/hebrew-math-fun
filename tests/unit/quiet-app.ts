/** Loads the whole app inside a test: a quiet canvas and fetch, and fake timers so nothing the app starts outlives the test. */
import { vi } from 'vitest';

vi.useFakeTimers({ now: new Date().setHours(12) }); // at 19:00 the light goes out, and nobody moves
HTMLCanvasElement.prototype.getContext = (() =>
  new Proxy({}, { get: () => () => ({ width: 1, addColorStop() {} }) })) as never;
globalThis.fetch = (() => new Promise(() => {})) as never;
document.body.innerHTML = '<main id="app"></main>'; // the page's screen area, as in index.html
await (await import('../../src/app.ts')).screens();
