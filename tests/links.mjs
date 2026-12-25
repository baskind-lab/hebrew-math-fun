// Every screen a link leads to, for children of several ages on a small phone: it opens (and is not the home screen instead),
// its pictures are there, no text leaves its place, no two buttons lie on each other (but for the sign in front of the cabin), and nothing asked for is missing.
// Run after the build: node tests/links.mjs
import { check, devices, finish, launch, openPage, signUp, spills } from './browser.mjs';
import { serveDist } from './serve.mjs';

const GRADES = [0, 1, 2, 3, 4, 5];
const server = serveDist(),
  browser = await launch();

/** What is wrong with the screen that shows now. */
const faults = (page, hash) =>
  page.evaluate((hash) => {
    const out = [],
      at = document.querySelector('.goout') ? '#' : location.hash; // .goout: only on the home screen
    if ((at === '#') !== (hash === '#')) out.push('leads home');
    if ((document.querySelector('#app')?.textContent.trim().length ?? 0) < 20) out.push('is empty');
    for (const img of document.images)
      if (img.complete && !img.naturalWidth && img.checkVisibility())
        out.push(`no picture ${img.src.split('/').pop()}`);
    const boxes = [...document.querySelectorAll('#app :is(button, a[href]:not(.way))')]
      .filter((b) => b.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      .filter((b) => getComputedStyle(b).position !== 'sticky') // it stays while the page moves under it
      .map((b) => [b, b.getBoundingClientRect()])
      .filter(([, r]) => r.width && r.height);
    boxes.forEach(([a, p], i) => {
      for (const [b, q] of boxes.slice(i + 1)) {
        const w = Math.min(p.right, q.right) - Math.max(p.left, q.left),
          h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
        if (w > 4 && h > 4 && !a.contains(b) && !b.contains(a))
          out.push(`"${a.textContent.trim().slice(0, 15)}" is on "${b.textContent.trim().slice(0, 15)}"`);
      }
    });
    return out;
  }, hash);

const lanes = GRADES.values(),
  walk = async () => {
    for (const gr of lanes) {
      const { page, errors, go } = await openPage(browser, { ...devices['Galaxy S8'], reducedMotion: 'reduce' }),
        found = [],
        seen = new Set(['#']);
      page.on(
        'response',
        (r) => r.status() >= 400 && !r.url().endsWith('/weather.json') && found.push(`${r.status()} ${r.url()}`),
      ); // the weather is put there by GitHub
      await page.goto(server.url);
      await signUp(page, { gr });
      await page.evaluate(() => loadContent());
      for (const hash of seen) {
        await go(hash, 200); // a link found on the way joins the end of the line
        found.push(...(await faults(page, hash)).map((f) => `${hash} ${f}`), ...(await spills(page)));
        for (const h of await page.$$eval('a[href^="#"]', (as) => as.map((a) => a.hash || '#'))) seen.add(h);
      }
      check(`grade ${gr}: ${seen.size} screens open as they should`, !found.length, [...new Set(found)].join('\n   '));
      check(`grade ${gr}: no page errors`, !errors.length, errors.join(' | '));
      await page.context().close();
    }
  };
await Promise.all([walk(), walk(), walk()]);
await finish(browser, server);
