// Every topic of every stage on each of the ten levels, on a small phone: the question and the way to solve it are in their places.
import { devices } from '@playwright/test';
import { expect, faults, inRound, test } from '../browser/site.mjs';

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
test.use({ viewport: devices['Galaxy S8'].viewport, reducedMotion: 'reduce' });
test.setTimeout(30 * 60_000);

for (const gr of [0, 1, 2, 3, 4, 5])
  test(`the questions of stage ${gr}`, async ({ page, site }) => {
    await site.set({ gr });
    await page.evaluate(() => loadContent());
    const topics = await page.evaluate(() => SUBJECTS.flatMap((s) => topicsFor(s).map((t) => `${s.id}-${t.id}`))),
      found = new Set();
    for (const topic of topics)
      for (const level of LEVELS) {
        await site.set({ lv: { [topic]: level } });
        await site.go('', 30);
        await site.go(`${topic}-play`, 100);
        await inRound(page);
        const look = async () => {
          await page.evaluate(() => scrollTo(0, 0)); // from under the top bar, which stays while the page moves
          for (const f of await faults(page)) found.add(`${topic} level ${level}: ${f}`);
        };
        await look();
        if (await page.evaluate(() => !G.q.type)) {
          await expect(page.locator('.opt'), `${topic} level ${level}`).toHaveCount(4);
          // a wrong answer brings the help
          await page
            .locator('.opt')
            .nth(await page.evaluate(() => G.q.opts.findIndex((o) => o.v !== G.q.ans)))
            .click();
          while (await page.locator('#how').count()) await page.click('#how');
          await look();
        }
      }
    expect([...found]).toEqual([]);
  });
