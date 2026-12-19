/** 🔥 Day streak: days in a row on which the child finished at least one task. */
import { today } from './util.ts';
import { toast } from './core.ts';
import type { Player } from './types.ts';

/** Count today (called when a task is finished). */
export function streakTouch(p: Player) {
  const s = (p.streak ??= { d: '', n: 0, best: 0 });
  if (s.d === today()) return;
  s.n = s.d === today(1) ? s.n + 1 : 1;
  s.d = today();
  s.best = Math.max(s.best, s.n);
  if (s.n > 1) setTimeout(() => toast(`🔥 ${s.n} יָמִים בָּרֶצֶף!`, 'fire'), 2600);
}
