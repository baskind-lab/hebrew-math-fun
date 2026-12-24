/** Every emoji the site shows has its 3D picture (tools/emoji_fonts.py makes them). */
import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { joined, single } from '../../src/cabin/pictures.json';

const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|svelte)$/.test(f));

it('a new emoji has a picture: python3 tools/emoji_fonts.py', () => {
  const used = new Set(files.flatMap((f) => readFileSync(`src/${f}`, 'utf8').match(/[\u{1F300}-\u{1FAFF}]/gu) ?? []));
  const drawn = new Set([...single, ...joined.toLowerCase().replaceAll('u+', '').split(',')]);
  const missing = [...used].filter((c) => !drawn.has(c.codePointAt(0)!.toString(16)));
  expect(missing).toEqual([]);
});
it('every picture on the list has its font, and no other', () => {
  expect(readdirSync('public/pics').toSorted()).toEqual([...single, 'joined'].map((n) => `${n}.woff2`).toSorted());
});
