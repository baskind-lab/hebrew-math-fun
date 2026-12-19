import { describe, expect, it } from 'vitest';
import { NOTES } from '../../src/parasha-notes.ts';
import { PARASHOT, PARASHA_COUNT, bookOf } from '../../src/parashot.ts';

const NIKUD = /[\u05B0-\u05BC\u05C1\u05C2\u05C7]/;

describe('Torah portions', () => {
  it('covers the whole Torah: 54 portions', () => expect(PARASHA_COUNT).toBe(54));

  it.each(Object.entries(PARASHOT))('%s: 4 nikud scenes with balanced SVG', (_, p) => {
    expect(p.title).toMatch(NIKUD);
    expect(p.scenes).toHaveLength(4);
    for (const s of p.scenes) {
      expect(s.say).toMatch(NIKUD);
      const svg = s.svg();
      expect(svg).not.toMatch(/undefined|NaN/);
      expect((svg.match(/<g[\s>]/g) ?? []).length).toBe((svg.match(/<\/g>/g) ?? []).length);
    }
  });

  it('has a kid-friendly idea and story for every portion', () => {
    expect(NOTES).toHaveLength(PARASHA_COUNT);
    for (const [idea, story] of NOTES) {
      expect(idea).toMatch(NIKUD);
      expect(story).toMatch(NIKUD);
    }
  });

  it('knows each portion’s book', () => {
    expect(bookOf(0)).toBe('בְּרֵאשִׁית');
    expect(bookOf(12)).toBe('שְׁמוֹת');
    expect(bookOf(53)).toBe('דְּבָרִים');
  });
});
