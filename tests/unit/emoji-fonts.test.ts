/** Every emoji the site shows has its 3D picture (tools/emoji_fonts.py makes them). */
import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';

const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|svelte)$/.test(f));
const css = readFileSync('src/css/pics.css', 'utf8');

it('a new emoji has a picture: python3 tools/emoji_fonts.py', () => {
  const used = new Set(files.flatMap((f) => readFileSync(`src/${f}`, 'utf8').match(/[\u{1F300}-\u{1FAFF}]/gu) ?? []));
  const missing = [...used].filter((c) => !css.includes(`u+${c.codePointAt(0)!.toString(16)}`));
  expect(missing).toEqual([]);
});
