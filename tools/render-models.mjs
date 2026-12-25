/** Takes the pictures of the 3D models, src/images/friends and src/images/squishies: node tools/render-models.mjs [name…] */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { chrome } from '../playwright.config.mjs';

const server = await createServer({ server: { port: 0 }, logLevel: 'error' }).then((s) => s.listen()),
  browser = await chromium.launch(chrome(true)),
  page = await browser.newPage(),
  only = process.argv.slice(2);
await page.route('**/studio', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
await page.goto(`${server.resolvedUrls.local[0]}studio`);
const names = await page.evaluate(async () => {
  const [{ GENIE, HEROES }, { bust, friend, poses, whole }, { pictures, take }] = await Promise.all(
    ['/src/cabin/heroes.ts', '/src/cabin/friends3d.ts', '/tools/squishy-models.ts'].map((f) => import(f)),
  );
  /** Painted three times larger, so its edges are smooth. */
  globalThis.shoot = async (kind, name) => {
    const size = kind === 'friends' ? 320 : 240,
      standing = name.endsWith('-standing'),
      [big, c] = [3, 1].map((k) =>
        Object.assign(document.createElement('canvas'), { width: size * k, height: size * k * (standing ? 1.25 : 1) }),
      ),
      g = c.getContext('2d');
    if (standing) whole(big, await friend(name.replace('-standing', '')), poses(1));
    else if (kind === 'friends') bust(big, await friend(name), poses(1));
    else await take(big, name);
    g.imageSmoothingQuality = 'high';
    g.drawImage(big, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', 0.62);
  };
  return [
    ...[...HEROES, GENIE].map((h) => ['friends', h.id]),
    ...HEROES.map((h) => ['friends', `${h.id}-standing`]),
    ...pictures.map(([n]) => ['squishies', n]),
  ];
});
const wanted = names.filter(([, n]) => !only.length || only.includes(n));
for (const kind of ['friends', 'squishies'])
  mkdirSync(new URL(`../src/images/${kind}`, import.meta.url), { recursive: true });
// four at a time: each is modelled in a worker of its own
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next; (next = wanted.shift());) {
      const url = await page.evaluate((n) => shoot(...n), next);
      writeFileSync(
        new URL(`../src/images/${next.join('/')}.webp`, import.meta.url),
        Buffer.from(url.split(',')[1], 'base64'),
      );
    }
  }),
);
await browser.close();
await server.close();
