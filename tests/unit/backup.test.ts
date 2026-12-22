// @vitest-environment happy-dom
/** A backup file opens on another device; anything else is turned away. */
import { describe, expect, it } from 'vitest';

await import('./quiet-app.ts');
const { backupText, parseBackup } = await import('../../src/backup.ts');

const kid = { name: 'נועה', hist: [], coins: 12, squishies: [] };
const data = { players: [kid, { ...kid, name: 'יואב' }] };

describe('backup', () => {
  it('round-trips every player', () => {
    const r = parseBackup(backupText(data));
    expect('data' in r && r.data.players.map((p) => p.name)).toEqual(['נועה', 'יואב']);
  });
  it.each([
    ['not JSON', 'hello'],
    ['another app', JSON.stringify({ app: 'x', v: 1, data })],
    ['no players', backupText({ players: [] })],
    ['a player without a name', backupText({ players: [{ ...kid, name: '' }] })],
    ['a name too long', backupText({ players: [{ ...kid, name: 'א'.repeat(41) }] })],
    ['coins that are not a number', backupText({ players: [{ ...kid, coins: '9' }] })],
    ['a huge file', 'x'.repeat(2_000_001)],
  ])('turns away %s', (_, text) => {
    expect('error' in parseBackup(text)).toBe(true);
  });
  it('lets no markup in with a name', () => {
    const r = parseBackup(backupText({ players: [{ ...kid, name: '<img src=x>נועה' }] }));
    expect('data' in r && r.data.players[0]!.name).toBe('img src=xנועה');
  });
  it('keeps the mistakes that can be drawn again', () => {
    const kept = { k: 'add|<b>', sub: 'math', g: 'add', lv: 1, seed: 7 },
      drawn = { k: 'x', sub: 'heb', q: { q: '', html: '<svg></svg>' } };
    const r = parseBackup(backupText({ players: [{ ...kid, mist: [kept, drawn] }] }));
    expect('data' in r && r.data.players[0]!.mist).toEqual([kept]);
  });
});
