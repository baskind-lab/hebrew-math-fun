/** Saying English words: what was heard is scored against the target word. */
import { describe, expect, it } from 'vitest';
import { alike, sayScore } from '../../src/device/speech.ts';

describe('pronunciation score', () => {
  it('measures how alike two words are', () => {
    expect(alike('cat', 'cat')).toBe(1);
    expect(alike('cat', 'cap')).toBeCloseTo(2 / 3);
    expect(alike('', 'cat')).toBe(0);
  });
  it('finds the word inside a longer phrase and among the alternatives', () => {
    expect(sayScore(['a cat'], 'cat')).toEqual({ score: 1, heard: 'cat' });
    expect(sayScore(['the red apple'], 'red apple').score).toBe(1);
    expect(sayScore(['cut', 'cat'], 'cat').score).toBe(1);
    expect(sayScore(['Cat!'], 'cat').score).toBe(1); // case and punctuation do not count
  });
  it('says "almost" for a near miss and nothing for silence', () => {
    const near = sayScore(['dock'], 'duck');
    expect(near.score).toBeGreaterThanOrEqual(0.6);
    expect(near.score).toBeLessThan(1);
    expect(near.heard).toBe('dock');
    expect(sayScore([], 'duck')).toEqual({ score: 0, heard: '' });
  });
});
