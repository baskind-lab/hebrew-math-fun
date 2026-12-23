// @vitest-environment happy-dom
/** Every hero has a 3D model and its picture, and a child who chose one of the older heroes still has a friend. */
import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';

await import('./quiet-app.ts');
const { HEROES, avHTML, heroOf } = await import('../../src/cabin/heroes.ts');
const { pieces } = await import('../../src/cabin/friends3d.ts');

it.each(HEROES)('$id is modelled, and photographed by tools/render-models.mjs', ({ id, n }) => {
  expect(existsSync(`src/images/friends/${id}.webp`)).toBe(true);
  expect(avHTML(`h:${id}`)).toContain(`alt="${n}"`);
  expect(JSON.stringify(pieces(id))).not.toContain('null'); // no NaN
});
it('older heroes became friends from the woods', () => {
  for (const id of ['dragon', 'robot', 'unicorn', 'alien', 'wizard', 'dino', 'mermaid', 'bat'])
    expect(avHTML(`h:${id}`)).toContain(`alt="${heroOf(id).n}"`);
  expect(heroOf('unicorn').id).toBe('deer');
});
