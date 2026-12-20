/** Test-only handles, loaded when the page is opened with ?e2e (never for real users). */
import { me, save } from './core.ts';
import { G_, SUBJECTS, ask } from './games.ts';
import { loadContent } from './knowledge.ts';
import { taskDone } from './shop.ts';
import { topicsFor } from './grades.ts';
import * as router from './app.ts';
import * as arcade from './arcade.ts';
import { ROUTES } from './routes.ts';

Object.assign(globalThis, {
  me,
  save,
  render: router.render,
  correct: router.correct,
  taskDone,
  G_,
  ask,
  loadContent,
  SUBJECTS,
  topicsFor,
  ROUTES,
});
Object.defineProperty(globalThis, 'G', { get: () => router.G });
Object.defineProperty(globalThis, 'B', { get: () => arcade.B });
Object.defineProperty(globalThis, 'SP', { get: () => arcade.SP });
