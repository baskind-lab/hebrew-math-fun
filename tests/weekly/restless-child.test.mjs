// A child who presses everything: thousands of presses in no order, the same ones for the same seed. No error may happen
// (site.mjs), and the site must always show something.
import { expect, test } from '../browser/site.mjs';

const PRESSES = 1500;
test.setTimeout(20 * 60_000);

for (const seed of [1, 2, 3, 4, 5, 6])
  test(`a restless child, number ${seed}`, async ({ page, site }) => {
    let luck = seed;
    const upTo = (n) => (luck = (luck * 48271) % 2147483647) % n;
    page.on('crash', () => console.log('CRASH', seed, JSON.stringify(test.info().annotations), page.url()));
    page.on('dialog', (d) => (upTo(2) ? d.accept() : d.dismiss()));
    await page.context().route(/^http(?!:\/\/localhost)/, (r) => r.abort()); // a reported mistake opens GitHub
    page.on('filechooser', () => {}); // no files here
    await site.set({ gr: seed - 1, coins: 300 });
    for (let i = 0; i < PRESSES; i++) {
      const what = page.locator('button:visible, a[href^="#"]:visible, summary:visible, .opt:visible'),
        n = await what.count();
      if (!n || !upTo(15)) await page.goBack({ timeout: 2000 }).catch(() => {});
      else {
        // straight at it, as a finger that is faster than what still moves; it may be gone by then
        const text = await what
          .nth(upTo(n))
          .evaluate((el) => (el.click(), el.textContent.trim().slice(0, 30)), null, { timeout: 1000 })
          .catch(() => '');
        test.info().annotations.splice(0, 1, { type: 'last press', description: `${i}: ${text}` });
      }
      if (!page.url().includes('4173')) await page.goto('?e2e'); // back too far
      if (i % 25 === 0)
        await expect.poll(() => page.locator('#app').textContent(), `press ${i}: something shows`).toMatch(/\S{2}/);
      await page.waitForTimeout(upTo(120));
    }
  });
