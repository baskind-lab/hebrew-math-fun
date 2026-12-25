// The 3D characters: a picture comes alive and visitors come to the home screen. There is no graphics chip here, so each
// of them is slow: after a few drawings it must give way, and the page must stay quick.
import { expect, signUp, test } from './site.mjs';

test.use({ child: null });
/** Something is painted on the canvas. */
const painted = (page, where) =>
  page.waitForFunction(
    (w) => {
      const c = document.querySelector(`${w} canvas`);
      return c?.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(Boolean);
    },
    where,
    { timeout: 30_000 },
  );

test('the chosen hero comes alive, and is a picture again when that is too slow', async ({ site: { page } }) => {
  await painted(page, '.big-hero .alive');
  await expect(page.locator('.alive, .big-hero canvas')).toHaveCount(0, { timeout: 30_000 });
  await page.click('.heroes .hc:not(.on)');
  await page.waitForTimeout(2500);
  await expect(page.locator('.big-hero canvas')).toHaveCount(0); // the next one does not try
});
test('a visitor comes, in 3D, and leaves', async ({ site: { page } }) => {
  await signUp(page);
  await page.reload(); // a new page tries again: outside, the hero has moved already
  await painted(page, '#visitor');
  await expect(page.locator('#visitor')).toHaveCount(0, { timeout: 30_000 });
});
