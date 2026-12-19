import { describe, expect, it } from 'vitest';
import { STORIES } from '../../src/stories.ts';

// Hebrew letters + nikud marks; every narration must be readable Hebrew with nikud.
const NIKUD = /[\u05B0-\u05BC\u05C1\u05C2\u05C7]/;

describe('Torah story videos', () => {
  for (const [id, story] of Object.entries(STORIES)) {
    describe(id, () => {
      it('has a title, a practice link and at least 4 scenes', () => {
        expect(story.title).toMatch(NIKUD);
        expect(story.practice).toBe(`tanakh-${id}-play`);
        expect(story.scenes.length).toBeGreaterThanOrEqual(4);
      });
      it.each(story.scenes.map((s, i) => [i, s] as const))('scene %i: nikud narration + well-formed SVG', (_, s) => {
        expect(s.say).toMatch(NIKUD);
        const svg = s.svg();
        expect(svg.length).toBeGreaterThan(50);
        // tags open and close in balance (cheap check that the markup is not broken)
        const opens = (svg.match(/<g[\s>]/g) ?? []).length;
        const closes = (svg.match(/<\/g>/g) ?? []).length;
        expect(opens).toBe(closes);
      });
    });
  }
});
