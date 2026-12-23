// @vitest-environment happy-dom
/** The daily path picks the topic of the week first, then the weakest topic, then the one the memory model says is fading. */
import { beforeEach, describe, expect, it } from 'vitest';
import type { Player } from '../../src/types.ts';

await import('./quiet-app.ts');
const { newPlayer, played, saved } = await import('./player.ts');
const { choosePath, doneToday, nameOf, pathOf, progress, questReward, topicKeys, topicOf } =
  await import('../../src/daily.ts');
const { today } = await import('../../src/util.ts');

const DAY = 864e5,
  now = Date.UTC(2026, 11, 20);
const KEYS = ['math-add', 'math-mul', 'heb-letters', 'eng-abc', 'sci-ani'];
const player = (p: Partial<Player>) => ({ hist: [], ...p }) as Player;

describe('the daily path', () => {
  it('starts with the topic of the week, then the weakest, then an old one to review', () => {
    const p = player({
      focus: 'eng-abc',
      lv: { 'math-add': 6, 'math-mul': 2, 'heb-letters': 5 },
      // remembered for about 3 days, last seen 20 days ago: fading; letters were seen yesterday
      mem: { 'math-add': { s: 3, d: 5, t: now - 20 * DAY }, 'heb-letters': { s: 3, d: 5, t: now - DAY } },
      hist: [
        { sub: 'math', tp: 'add', l: 6, s: 90, t: now - 20 * DAY },
        { sub: 'math', tp: 'mul', l: 2, s: 40, t: now - DAY },
        { sub: 'heb', tp: 'letters', l: 5, s: 80, t: now - 2 * DAY },
      ],
    });
    expect(choosePath(p, KEYS, now)).toEqual([
      ['focus', 'eng-abc'],
      ['weak', 'math-mul'],
      ['review', 'math-add'],
    ]);
  });
  it('offers something new when no topic of the week is set, and never the same stop twice', () => {
    const p = player({ lv: { 'math-add': 3 } });
    const stops = choosePath(p, KEYS, now);
    expect(stops).toHaveLength(3);
    expect(stops[0]![0]).toBe('new');
    expect(new Set(stops.map(([, k]) => k)).size).toBe(3);
  });
  it('ignores a topic of the week that is not in the child’s stage', () => {
    expect(choosePath(player({ focus: 'math-gone' }), KEYS, now)[0]![0]).toBe('new');
  });
  it('a brand-new child gets three new topics', () => {
    expect(choosePath(player({}), KEYS, now).map(([kind]) => kind)).toEqual(['new', 'new', 'new']);
  });
});

describe('choosing with care', () => {
  const mem = (t: number, s = 3) => ({ s, d: 5, t });
  it('something new is really new, and any new topic may come', () => {
    const p = player({ lv: { 'math-add': 3, 'math-mul': 4 } }),
      first = new Set(Array.from({ length: 100 }, () => choosePath(p, KEYS, now)[0]![1]));
    expect(first).toEqual(new Set(['heb-letters', 'eng-abc', 'sci-ani']));
  });
  it('what is remembered well is not reviewed; of the fading ones, the most forgotten is', () => {
    const lv = { 'math-add': 5, 'math-mul': 1, 'heb-letters': 6, 'eng-abc': 7 },
      kinds = (m: Player['mem']) => choosePath(player({ lv, mem: m }), KEYS, now).filter(([kind]) => kind === 'review');
    expect(kinds({ 'math-add': mem(now), 'heb-letters': mem(now - DAY) })).toEqual([]);
    expect(
      kinds({ 'math-add': mem(now - 9 * DAY), 'heb-letters': mem(now - 30 * DAY), 'eng-abc': mem(now - 5 * DAY) }),
    ).toEqual([['review', 'heb-letters']]);
    expect(kinds({ 'math-mul': mem(now - 30 * DAY) })).toEqual([]); // it is already there, as the weakest
  });
  it('a topic of the week that is also the weakest comes once', () => {
    const p = player({ focus: 'math-add', lv: { 'math-add': 1, 'math-mul': 5 } });
    expect(choosePath(p, KEYS, now).slice(0, 2)).toEqual([
      ['focus', 'math-add'],
      ['weak', 'math-mul'],
    ]);
  });
});

describe('the day', () => {
  let p: Player;
  beforeEach(() => void (p = newPlayer({ coins: 10 })));
  const finish = (k: string, t = Date.now()) => p.hist.push(played(k, t));
  it('has one path, saved until tomorrow or until its topics are gone', () => {
    const first = pathOf(p);
    expect(pathOf(p)).toBe(first);
    expect(saved()!.path).toEqual({ d: today(), stops: first });
    p.path = { d: today(1), stops: first };
    pathOf(p);
    expect(p.path.d).toBe(today());
    p.path = { d: today(), stops: [first[0]!, ['new', 'math-gone']] };
    expect(pathOf(p)).toHaveLength(3);
  });
  it('counts what was finished since midnight', () => {
    const [[, a], [, b]] = pathOf(p) as [[string, string], [string, string]],
      midnight = new Date().setHours(0, 0, 0, 0);
    finish(a, midnight - 1);
    expect([doneToday(p, a), progress(p)]).toEqual([false, 0]);
    finish(a, midnight);
    finish('math-other');
    expect([doneToday(p, a), doneToday(p, b), progress(p)]).toEqual([true, false, 1]);
  });
  it('the whole path pays its bonus once', () => {
    const stops = pathOf(p).map(([, k]) => k);
    for (const k of stops) {
      questReward(p);
      expect([p.coins, p.quest]).toEqual([10, undefined]);
      finish(k);
    }
    questReward(p);
    questReward(p);
    expect(saved()).toMatchObject({ coins: 30, quest: today() });
    expect([...document.querySelectorAll('.toast')].at(-1)!.textContent).toBe('📜 המסלול היומי הושלם! +20 🪙');
  });
  it('knows its topics by name', () => {
    expect(nameOf('math-addsub')).toBe('➕ חיבור וחיסור');
    expect([nameOf('math-gone'), nameOf('gone-x'), topicOf('gone-x')]).toEqual(['math-gone', 'gone-x', undefined]);
    expect(topicKeys()).toContain('math-addsub');
  });
});
