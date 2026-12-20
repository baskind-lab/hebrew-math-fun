/** Loads the whole app inside a test: a quiet canvas and fetch, and fake timers so nothing the app starts outlives the test. */
import { vi } from 'vitest';

vi.useFakeTimers();
HTMLCanvasElement.prototype.getContext = (() => new Proxy({}, { get: () => () => {} })) as never;
globalThis.fetch = (() => new Promise(() => {})) as never;
await import('../../src/app.ts');
