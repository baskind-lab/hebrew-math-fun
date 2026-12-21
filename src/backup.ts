/**
 * 💾 Backup and moving to another device: the parent saves a file with every player's progress,
 * and opens it on the new phone or tablet (behind the parents' lock). Nothing leaves the device otherwise.
 */
import { S } from './core.ts';
import type { Player } from './types.ts';

const APP = 'lomdim';
const MAX_BYTES = 2_000_000;

/** The backup file's text. */
export const backupText = (data: unknown = S) => JSON.stringify({ app: APP, v: 1, at: new Date().toISOString(), data });

const isPlayer = (p: unknown): p is Player => {
  const x = p as Player;
  return (
    !!x &&
    typeof x === 'object' &&
    typeof x.name === 'string' &&
    x.name.length > 0 &&
    x.name.length <= 40 &&
    Array.isArray(x.hist) &&
    typeof x.coins === 'number'
  );
};
/** Reads a backup file: the saved data, or why it cannot be used. */
export function parseBackup(text: string): { data: typeof S } | { error: string } {
  if (text.length > MAX_BYTES) return { error: 'הקובץ גדול מדי' };
  let f: { app?: string; v?: number; data?: typeof S };
  try {
    f = JSON.parse(text);
  } catch {
    return { error: 'זה לא קובץ גיבוי' };
  }
  if (f?.app !== APP || f.v !== 1 || !f.data) return { error: 'זה לא קובץ גיבוי של האתר' };
  const { players, cur } = f.data;
  if (!Array.isArray(players) || !players.length || players.length > 20 || !players.every(isPlayer))
    return { error: 'בקובץ אין שחקנים תקינים' };
  return { data: { ...f.data, cur: Number.isInteger(cur) && cur >= 0 && cur < players.length ? cur : 0 } };
}
