// @vitest-environment happy-dom
/** The parent report: skill levels, scores, what to practise, and the text to send. */
import { describe, expect, it, vi } from 'vitest';
import type { Player, Stat } from '../../src/types.ts';

await import('./quiet-app.ts');
const { newPlayer, played } = await import('./player.ts');
const { lvName, pct, reportOf } = await import('../../src/report.ts');

const DAY = 864e5,
  t = Date.now();
const stat = (r: string, when = t): Stat => ({ n: r.length, ok: r.replaceAll('0', '').length, r, t: when });
const girl = (more: Partial<Player> = {}) =>
  newPlayer({
    g: 'f',
    gs: {
      add: stat('1111111111'),
      sub: stat('1010101010'),
      mul: stat('1111111111', t - 20 * DAY), // mastered, but not touched for almost three weeks
      letter: stat('111'), // too few answers to say
    },
    tags: {
      'חיבור עד 20': { n: 5, ok: 4, sub: 'math' },
      'חיסור עד 20': { n: 2, ok: 1, sub: 'math' },
      'פעם אחת': { n: 1, ok: 1, sub: 'math' },
      אותיות: { n: 9, ok: 1, sub: 'heb' },
    },
    hist: [played('math-addsub', t), played('math-addsub', t - DAY, 70), played('heb-letters', t - 30 * DAY, 50)],
    ...more,
  });
const of = (more?: Partial<Player>) => {
  const r = reportOf(girl(more));
  return { r, math: r.subs.find((x) => x.s.id === 'math')!, heb: r.subs.find((x) => x.s.id === 'heb')! };
};
const levels = (gs: Record<string, Stat>, ...names: string[]) => {
  const skills = new Map(of({ gs }).r.subs.flatMap((x) => x.skills));
  return names.map((n) => skills.get(n)).join('');
};

describe('skills', () => {
  it('tells mastered, faded, on the way and not started apart', () => {
    expect(levels(girl().gs!, 'חיבור', 'חיסור', 'לוח הכפל', 'זיהוי אותיות', 'קריאת שעון')).toBe('mwfwn');
    expect(
      levels({ add: stat('11111111', t - 14 * DAY), sub: stat('11111111', t - 14 * DAY - 1) }, 'חיבור', 'חיסור'),
    ).toBe('mf');
    expect(levels({ add: { n: 9, ok: 9 } }, 'חיבור')).toBe('m'); // from before the time was kept
  });
  it('two games of one skill count together', () => {
    // both are "the days of creation"
    const both = (a: string, b: string) => levels({ dayWhat: stat(a, t - 20 * DAY), dayWhich: stat(b) }, 'ימי הבריאה');
    expect([both('1111', '1111'), both('1111', '000'), both('0000000000', '1111111111')]).toEqual(['m', 'w', 'm']);
    const bible = of({ gs: { dayWhat: stat('1100'), dayWhich: stat('1111') } }).r.subs.find(
      (x) => x.s.id === 'tanakh',
    )!;
    expect(bible.rows).toEqual([['ימי הבריאה', { n: 8, ok: 6 }]]);
    expect(bible.skills.filter(([n]) => n === 'ימי הבריאה')).toHaveLength(1);
  });
  it('are counted per subject and for all', () => {
    const { r, math, heb } = of();
    expect([math.done, heb.done, r.mastered]).toEqual([2, 0, 2]);
    expect(math.share).toBe(Math.round(200 / math.skills.length));
    expect(r.total).toBe(r.subs.reduce((a, x) => a + x.skills.length, 0));
    expect(r.total).toBeGreaterThan(50);
    expect(r.share).toBe(Math.round((2 / r.total) * 100));
    expect(new Set(r.subs.flatMap((x) => x.skills.map(([n]) => `${x.s.id} ${n}`))).size).toBe(r.total);
  });
  it('a new child has an empty report', () => {
    const r = reportOf(newPlayer());
    expect(r).toMatchObject({ mastered: 0, share: 0, gr: null, strong: [], together: undefined });
    expect(r.subs.every((x) => !x.rows.length && !x.weak.length && x.gr === null)).toBe(true);
  });
});

it('percents', () => expect([pct({ n: 3, ok: 2 }), pct({ n: 4, ok: 4 }), pct({ n: 5, ok: 0 })]).toEqual([67, 100, 0]));
it('scores the last rounds, for a subject and for all', () => {
  const { r, math } = of();
  expect([math.gr, r.gr]).toEqual([80, 70]);
});
it('counts the week by day, today last, also when the clock changes', () => {
  const zone = process.env.TZ;
  try {
    expect(of().r.week.map(([, n]) => n)).toEqual([0, 0, 0, 0, 0, 1, 1]);
    process.env.TZ = 'Asia/Jerusalem';
    vi.setSystemTime(new Date(2026, 9, 26, 0, 30)); // after a Sunday of 25 hours
    const hist = [20, 21, 22, 23, 24, 25, 26].flatMap((d, i) =>
      Array.from({ length: i + 1 }, () => played('math-mul', +new Date(2026, 9, d))),
    );
    expect(of({ hist }).r.week).toEqual(['ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳', 'א׳', 'ב׳'].map((d, i) => [d, i + 1]));
  } finally {
    if (zone) process.env.TZ = zone;
    else delete process.env.TZ;
    vi.setSystemTime(t);
  }
});

describe('what to practise and what is strong', () => {
  it('only after five answers: strong from 85%, weak under 70%, the weakest first', () => {
    const n = (ok: number, all = 20): Stat => ({ n: all, ok });
    const { math, r } = of({
      gs: { add: n(17), sub: n(16), mul: n(13), carry: n(14), cmp: n(6), count: n(4, 4), ten: n(5, 5), tens: n(0, 4) },
    });
    expect(math.strong).toEqual(['השלמה ל־10/20/100', 'חיבור']);
    expect(math.weak.map(([x]) => x)).toEqual(['גדול / קטן', 'לוח הכפל']);
    expect(math.rows.map(([, a]) => pct(a))).toEqual([100, 100, 85, 80, 70, 65, 30, 0]);
    expect(r.strong).toEqual(math.strong);
  });
  it('names five strong skills at most', () =>
    expect(
      of({
        gs: Object.fromEntries(['add', 'sub', 'mul', 'carry', 'cmp', 'count', 'ten'].map((g) => [g, stat('111111')])),
      }).r.strong,
    ).toHaveLength(5));
  it('the details of a subject, the hardest first, seen at least twice', () => {
    const { math, heb } = of();
    expect(math.details.map(([n]) => n)).toEqual(['חיסור עד 20', 'חיבור עד 20']);
    expect(heb.details.map(([n]) => n)).toEqual(['אותיות']);
  });
  it('one topic to do together: the lowest of the last answers, and none when all goes well', () => {
    const child = (gs: Record<string, Stat>) => reportOf(newPlayer({ gr: 2, gs })).together;
    expect(child({ add: stat('1111111110'), sub: stat('0101010000') })).toEqual({
      key: 'math-addsub',
      name: 'חיבור וחיסור',
      share: 60,
    });
    expect(child({ add: stat('11100'), letter: stat('00001') })?.share).toBe(20);
    expect(child({ add: stat('11110') })).toBeUndefined(); // 80% is well enough
    expect(child({ sub: stat('0000') })).toBeUndefined(); // too few answers to say
  });
});

describe('in words', () => {
  it('speaks of the child as a girl or a boy', () => {
    const p = girl();
    expect((['m', 'f', 'w', 'n'] as const).map((l) => lvName(l, p))).toEqual([
      'שולטת',
      'כדאי לרענן',
      'בדרך',
      'עוד לא התחילה',
    ]);
    expect((['m', 'n'] as const).map((l) => lvName(l, { ...p, g: 'm' }))).toEqual(['שולט', 'עוד לא התחיל']);
  });
  it('the text to send: the whole, then each subject', () => {
    const { r, math, heb } = of(),
      parts = r.text.split('\n\n');
    expect(parts).toHaveLength(r.subs.length + 1);
    expect(parts[0]).toBe(`דוח התקדמות – נועם\nשולטת ב־2 מתוך ${r.total} מיומנויות`);
    expect(parts[1 + r.subs.indexOf(math)]).toBe(
      [
        `מתמטיקה – ציון ממוצע 80 – שולטת ב־2 מתוך ${math.skills.length} מיומנויות`,
        '  חיבור: 100% (10 שאלות)',
        '  לוח הכפל: 100% (10 שאלות)',
        '  חיסור: 50% (10 שאלות)',
        '  חזקה ב: חיבור, לוח הכפל',
        '  כדאי לתרגל: חיסור',
      ].join('\n'),
    );
    expect(parts[1 + r.subs.indexOf(heb)]).toBe(
      `שפה – ציון ממוצע 50 – שולטת ב־0 מתוך ${heb.skills.length} מיומנויות\n  זיהוי אותיות: 100% (3 שאלות)`,
    );
    const eng = r.subs.find((x) => x.s.id === 'eng')!;
    expect(parts).toContain(`אנגלית – שולטת ב־0 מתוך ${eng.skills.length} מיומנויות`);
  });
});
