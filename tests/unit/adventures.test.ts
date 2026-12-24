// @vitest-environment happy-dom
/** The child's own stories: every way through them ends, they speak to a boy and to a girl, and each page can ask something. */
import { describe, expect, it } from 'vitest';
import { checkWord, words } from '../../tools/nikud-check.ts';

document.body.innerHTML = '<main id="app"></main>';
const { ADVENTURES, endings, finish, found, riddle, told } = await import('../../src/content/adventures.ts');
const { loadContent } = await import('../../src/content/knowledge.ts');
const { newPlayer, saved } = await import('./player.ts');

describe.each(ADVENTURES)('$t', (a) => {
  it('every page can be reached, and every way leads to an ending', () => {
    const seen = new Set<string>();
    const walk = (at: string, way: string[]) => {
      expect(way, 'the story goes round in circles').not.toContain(at);
      seen.add(at);
      const page = a.pages[at];
      expect(page, `no page "${at}"`).toBeDefined();
      expect(!!page!.ask, `${at}: a question on every page but an ending`).toBe(!!page!.next);
      for (const [, , to] of page!.next ?? []) walk(to, [...way, at]);
    };
    walk('start', []);
    expect([...seen].toSorted()).toEqual(Object.keys(a.pages).toSorted());
    expect(endings(a).length).toBeGreaterThanOrEqual(3);
  });
  it('speaks to a boy and to a girl', () => {
    const all = () =>
      Object.values(a.pages)
        .map((p) => told(p.text))
        .join(' ');
    newPlayer({ g: 'm' });
    const boy = all();
    newPlayer({ g: 'f' });
    expect(all()).not.toBe(boy);
    expect(boy + all()).not.toMatch(/[{|}]/);
    expect(words(boy + all()).flatMap(checkWord)).toEqual([]);
  });
});
it('an ending counts once, and is kept', () => {
  const p = newPlayer(),
    [a] = ADVENTURES as [(typeof ADVENTURES)[0]],
    end = endings(a)[0]!;
  expect(finish(p, a, end)).toBe(true);
  expect(finish(p, a, end)).toBe(false);
  expect(found(p, a)).toEqual([end]);
  expect(saved()!.tales).toEqual([`${a.id}-${end}`]);
});
it.each([0, 1, 2, 3, 4, 5])('stage %i: every page has a question with four answers', async (gr) => {
  await loadContent();
  newPlayer({ gr });
  const subjects = new Set(ADVENTURES.flatMap((a) => Object.values(a.pages).flatMap((p) => p.ask ?? [])));
  for (const s of subjects)
    for (let i = 0; i < 25; i++) {
      const q = riddle(s);
      expect(q.type).toBeUndefined();
      expect(q.opts).toHaveLength(4);
      expect(q.opts!.filter((o) => o.v === q.ans)).toHaveLength(1);
    }
});
