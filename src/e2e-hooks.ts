/** Test-only handles, loaded when the page is opened with ?e2e (never for real users). */
import { me, save, setQuiet, toast } from './core.ts';
import { G_, ask } from './content/games.ts';
import { SUBJECTS } from './content/subjects.ts';
import { loadContent } from './content/knowledge.ts';
import { taskDone } from './shop.ts';
import { topicsFor } from './grades.ts';
import { render } from './app.ts';
import * as round from './round.ts';
import * as arcade from './arcade.ts';

// tests run the same at any hour: bedtime only when a test turns it on
setQuiet(false);

Object.assign(globalThis, {
  me,
  save,
  render,
  toast,
  correct: round.correct,
  taskDone,
  G_,
  ask,
  loadContent,
  SUBJECTS,
  topicsFor,
});
Object.defineProperty(globalThis, 'G', { get: () => round.G });
Object.defineProperty(globalThis, 'B', { get: () => arcade.B });
Object.defineProperty(globalThis, 'SP', { get: () => arcade.SP });
