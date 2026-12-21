/** 🔥 Day streak: days in a row on which the child finished at least one task. */
import { today } from './util.ts';
import { toast } from './core.ts';
import type { Player } from './types.ts';

/** Badges for the best streak, in days. */
export const STREAK_BADGES = [3, 7, 30];

/** Count today (called when a task is finished). */
export function streakTouch(p: Player) {
  const s = (p.streak ??= { d: '', n: 0, best: 0 });
  if (s.d === today()) return;
  s.n = s.d === today(1) ? s.n + 1 : 1;
  s.d = today();
  s.best = Math.max(s.best, s.n);
  if (STREAK_BADGES.includes(s.n)) setTimeout(() => toast(`🏅 תָּג חָדָשׁ: ${s.n} יָמִים בָּרֶצֶף!`, 'fire'), 2600);
  else if (s.n > 1) setTimeout(() => toast(`🔥 ${s.n} יָמִים בָּרֶצֶף!`, 'fire'), 2600);
}
