// @vitest-environment happy-dom
/** A backup file opens on another device; anything else is turned away. */
import { describe, expect, it } from 'vitest';

await import('./quiet-app.ts');
const { backupText, parseBackup } = await import('../../src/backup.ts');

const kid = { name: 'נועה', hist: [], coins: 12, album: [], squishies: [], stars: 3 };
const data = { players: [kid, { ...kid, name: 'יואב' }], cur: 1 };

describe('backup', () => {
  it('round-trips every player', () => {
    const r = parseBackup(backupText(data));
    expect('data' in r && r.data.players.map((p) => p.name)).toEqual(['נועה', 'יואב']);
    expect('data' in r && r.data.cur).toBe(1);
  });
  it.each([
    ['not JSON', 'hello'],
    ['another app', JSON.stringify({ app: 'x', v: 1, data })],
    ['no players', backupText({ players: [], cur: 0 })],
    ['a player without a name', backupText({ players: [{ ...kid, name: '' }], cur: 0 })],
    ['a name too long', backupText({ players: [{ ...kid, name: 'א'.repeat(41) }], cur: 0 })],
    ['coins that are not a number', backupText({ players: [{ ...kid, coins: '9' }], cur: 0 })],
    ['a huge file', 'x'.repeat(2_000_001)],
  ])('turns away %s', (_, text) => {
    expect('error' in parseBackup(text)).toBe(true);
  });
  it('fixes a current player that is out of range', () => {
    const r = parseBackup(backupText({ ...data, cur: 7 }));
    expect('data' in r && r.data.cur).toBe(0);
  });
});
