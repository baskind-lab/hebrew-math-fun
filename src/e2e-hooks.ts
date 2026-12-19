/** Test-only handles, loaded when the page is opened with ?e2e (never for real users). */
import { me, save } from './core.ts';
import { G_ } from './games.ts';
import { loadContent } from './knowledge.ts';
import { taskDone } from './shop.ts';
import * as router from './app.ts';

Object.assign(globalThis, { me, save, render: router.render, taskDone, G_, loadContent });
Object.defineProperty(globalThis, 'G', { get: () => router.G });
