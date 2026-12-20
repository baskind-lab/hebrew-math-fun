/**
 * 💾 Backup and moving to another device: the parent saves a file with every player's progress,
 * and opens it on the new phone or tablet (behind the parents' lock). Nothing leaves the device otherwise.
 */
import { S, toast } from './core.ts';
import { adultGate } from './gate.ts';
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

export const backupHTML = () => `<div class="panel"><h2>💾 גיבוי והעברה למכשיר אחר</h2>
  <p class="hint">שומרים קובץ עם ההתקדמות של כל השחקנים, ופותחים אותו באתר במכשיר החדש.</p>
  <div class="center"><button class="btn2 alt" id="bksave">💾 שמירת גיבוי</button>
  <button class="btn2 alt" id="bkopen">📂 טעינת גיבוי</button><input type="file" id="bkload" accept=".json,application/json" hidden></div></div>`;

export function wireBackup(root: HTMLElement) {
  root.querySelector<HTMLElement>('#bksave')!.onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([backupText()], { type: 'application/json' }));
    a.download = `lomdim-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('💾 הגיבוי נשמר');
  };
  const input = root.querySelector<HTMLInputElement>('#bkload')!;
  root.querySelector<HTMLElement>('#bkopen')!.onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const r = parseBackup(await file.text());
    if ('error' in r) return toast(`⚠️ ${r.error}`);
    if (!(await adultGate())) return;
    if (!confirm(`לטעון ${r.data.players.length} שחקנים מהגיבוי? מה שיש עכשיו במכשיר יוחלף.`)) return;
    localStorage.setItem('hmf1', JSON.stringify(r.data));
    location.reload();
  };
}
