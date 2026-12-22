// @vitest-environment happy-dom
/** 🔍 Finding a topic: by its name, a few letters, another word for it, or what its cards tell. */
import { describe, expect, it } from 'vitest';

await import('./quiet-app.ts');
await (await import('../../src/knowledge.ts')).loadContent();
const { search } = await import('../../src/search.ts');
const { SUBJECTS } = await import('../../src/subjects.ts');

const ids = (q: string, gr = 3) => search(q, gr).mine.map(([s, t]) => `${s.id}-${t.id}`);

describe('search', () => {
  it.each([
    ['כפל', 'math-mul'],
    ['שעון', 'time-clock'],
    ['פלוס', 'math-addsub'],
    ['עודף', 'fin-money'],
    ['צבעים באנגלית', 'eng-colors'],
    ['נח', 'tanakh-noah'],
    ['מפה', 'mol-map'],
    ['סודוקו', 'logic-sudoku'],
  ])('%s → %s', (q, id) => expect(ids(q).slice(0, 3)).toContain(id));
  it('does not mind nikud, final letters, a leading ה, or only the beginning', () => {
    expect(ids('כֶּפֶל')).toEqual(ids('כפל'));
    expect(ids('חשב')).toContain('math-quick');
    expect(ids('חיות')).toContain('sci-ani');
  });
  it('a topic of another grade is offered apart', () => {
    const { mine, others } = search('גימטרייה', 1);
    expect(mine).toEqual([]);
    expect(others.map(([, t]) => t.id)).toContain('gem');
  });
  it('finds every topic by its own name', () => {
    for (const s of SUBJECTS)
      for (const t of s.topics.filter((x) => !x.mix && !x.book)) {
        const { mine, others } = search(t.t);
        expect(
          [...mine, ...others].map(([, x]) => x.id),
          t.t,
        ).toContain(t.id);
      }
  });
  it('nonsense and an empty box find nothing', () => {
    for (const q of ['', '  ', 'קשקושבלבוש', '!!']) expect(search(q)).toEqual({ mine: [], others: [] });
  });
});
