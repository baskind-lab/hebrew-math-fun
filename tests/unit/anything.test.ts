// @vitest-environment happy-dom
/** Whatever comes from outside: fast-check makes up the input, and cuts what breaks a rule down to the shortest example. */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Grade, Mem } from '../../src/spaced-review.ts';

await import('./quiet-app.ts');
const { newPlayer } = await import('./player.ts');
const { backupText, parseBackup } = await import('../../src/backup.ts');
const { nextDay, daysTo, parseTeacher } = await import('../../src/dictation.ts');
const { joinW, parseW } = await import('../../src/content/nikud.ts');
const { search } = await import('../../src/search.ts');
const { dueAt, review } = await import('../../src/spaced-review.ts');
const { esc, numOpts } = await import('../../src/util.ts');

/** QUESTIONS: more of them once a week, as in content-check.test.ts. */
fc.configureGlobal({ numRuns: Number(process.env.QUESTIONS ?? 100) });

/** The rule holds for everything of this kind. */
function always<T>(kind: fc.Arbitrary<T>, rule: (made: T) => void) {
  fc.assert(fc.property(kind, (made) => void rule(made)));
}
const letters = [...'אבגדהוזחטיכךלמםנןסעפףצץקרשת'],
  marks = [...'ְֱֲֳִֵֶַָֹֻּׁׂ'];
const written = fc.string({ unit: fc.constantFrom(...letters, ...marks, ...' \n,.:•-–"\'1<>&'), maxLength: 80 });
const text = fc.oneof(fc.string({ unit: 'binary' }), written);

describe('a backup file', () => {
  const kid = { name: 'נועה', hist: [], coins: 1, squishies: [] };
  /** The strings in it, but for the keys of mistakes, which are only compared. */
  const words = (x: unknown): string[] =>
    typeof x === 'string'
      ? [x]
      : x && typeof x === 'object'
        ? Object.entries(x).flatMap(([k, v]) => (k === 'k' ? [] : words(v)))
        : [];
  it('of any text is read or turned away, without an error', () =>
    always(text, (t) => expect(Object.keys(parseBackup(t))).toHaveLength(1)));
  it('with anything in a player is read or turned away, and brings no markup', () => {
    const player = fc.record(
      { name: text, coins: fc.anything(), hist: fc.anything(), mist: fc.anything(), pals: fc.anything() },
      { requiredKeys: [] },
    );
    always(player, (p) => {
      const read = parseBackup(backupText({ players: [{ ...kid, ...p }] }));
      if ('data' in read) expect(words(read.data).join('')).not.toMatch(/[<>]/);
    });
  });
});
describe('the teacher’s message', () => {
  it('of any text brings only what is safe to show', () =>
    always(text, (t) => {
      const { words, sents } = parseTeacher(t);
      expect([...words.flat(), ...sents].join('')).not.toMatch(/[<>&]/);
    }));
  it('puts the dictation on the right day of the coming week', () => {
    const day = fc.integer({ min: 0, max: 6 }),
      now = fc.date({ min: new Date(2020, 0), max: new Date(2040, 0), noInvalidDate: true });
    always(fc.tuple(day, now), ([day, now]) => {
      const on = nextDay(day, now);
      expect(new Date(`${on}T00:00`).getDay()).toBe(day);
      expect(daysTo(on, now)).toBeGreaterThanOrEqual(1);
      expect(daysTo(on, now)).toBeLessThanOrEqual(7);
    });
  });
});
it('any search finds topics or nothing', () => {
  newPlayer();
  always(text, (t) => expect(search(t)).toHaveProperty('mine'));
});
it('any text is shown as text', () =>
  always(text, (t) => {
    const el = document.createElement('p');
    el.innerHTML = esc(t);
    expect(el.children).toHaveLength(0);
  }));
it('a word taken apart is put together as it was', () =>
  always(written, (w) => expect(joinW(parseW(w))).toBe(w.normalize('NFC'))));
it('a number has four different answers, the right one among them', () =>
  always(fc.integer({ min: 0, max: 100_000 }), (n) => {
    const answers = numOpts(n).map((o) => Number(o.v));
    expect(new Set(answers).size).toBe(4);
    expect(answers).toContain(n);
    expect(Math.min(...answers)).toBeGreaterThanOrEqual(0);
  }));
it('after any row of reviews the next one is ahead, and a better answer is remembered at least as long', () => {
  const grade = fc.constantFrom<Grade[]>(1, 2, 3, 4),
    days = fc.double({ min: 0, max: 400, noNaN: true });
  always(fc.array(fc.tuple(grade, days), { minLength: 1, maxLength: 30 }), (reviews) => {
    let now = 1e12,
      m: Mem | undefined;
    for (const [g, later] of reviews) {
      now += later * 864e5;
      expect(dueAt(review(m, 1, now))).toBeLessThanOrEqual(dueAt(review(m, 4, now)));
      m = review(m, g, now);
      expect(dueAt(m)).toBeGreaterThan(now);
      expect(m.d).toBeGreaterThanOrEqual(1);
      expect(m.d).toBeLessThanOrEqual(10);
    }
  });
});
