// What draws with the graphics chip. The 3D characters: a picture comes alive and visitors come to the home screen. There is no graphics chip here, so each
// of them is slow: after a few drawings it must give way, and the page must stay quick.
import { check, finish, launch, openPage, signUp } from './browser.mjs';
import { serveDist } from './serve.mjs';

const server = serveDist(),
  browser = await launch({ webgl: true }),
  { page, errors, wait } = await openPage(browser),
  soon = (f, arg) =>
    page.waitForFunction(f, arg, { timeout: 30_000 }).then(
      () => true,
      () => false,
    );
/** Something is painted on the canvas. */
const painted = (where) =>
  soon((w) => {
    const c = document.querySelector(`${w} canvas`);
    return c?.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(Boolean);
  }, where);

await page.goto(server.url);
check('the chosen hero comes alive', await painted('.big-hero .alive'));
check('too slow: its picture is back', await soon(() => !document.querySelector('.alive, .big-hero canvas')));
await page.click('.heroes .hc:not(.on)');
await wait(2500);
check('and the next hero stays a picture', !(await page.$('.big-hero canvas')));

await page.reload(); // a new page tries again
await signUp(page);
await page.reload(); // so does the cabin: outside, the hero has moved already
check('a visitor comes, in 3D', await painted('#visitor'));
check('and leaves', await soon(() => !document.getElementById('visitor')));

check('no page errors', !errors.length, errors.join(' | '));
await finish(browser, server);
