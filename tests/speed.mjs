// How fast the site opens on a weak phone with a slow network, the first time and again: it may not get slower unnoticed.
// Run after the build, on its own: node tests/speed.mjs
import { check, devices, finish, launch, signUp } from './browser.mjs';
import { serveDist } from './serve.mjs';

const TRIES = 3; // the fastest counts: a computer that was busy for a moment does not fail the check
const MOST = { 'first visit': 2500, 'opened again': 1800, 'out to the view': 1000, 'a tap on a door': 1900 }; // ms until the screen can be used; a door takes 1100 to open

const server = serveDist({ gzip: true }),
  site = server.url.replace('?e2e', ''), // as a child opens it
  browser = await launch(),
  took = Object.fromEntries(Object.keys(MOST).map((k) => [k, []]));
/** A phone about four times slower than this computer, on 4G with poor reception. */
async function slowPhone(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 1.6e6 / 8,
    uploadThroughput: 0.75e6 / 8,
  });
}
/** Opens the site and waits for `ready` to show; the milliseconds since it was asked for. */
async function open(page, ready) {
  await page.goto(site, { waitUntil: 'commit' });
  await page.waitForSelector(ready);
  return page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => setTimeout(() => done(Math.round(performance.now()))))),
  );
}
for (let i = 0; i < TRIES; i++) {
  const page = await (await browser.newContext(devices['Pixel 5'])).newPage();
  await slowPhone(page);
  took['first visit'].push(await open(page, '#pname'));
  await signUp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  took['opened again'].push(await open(page, '.door'));
  took['out to the view'].push(
    await page.evaluate(async () => {
      const from = performance.now();
      location.hash = 'outside';
      while (!document.querySelector('.vista')) await new Promise(requestAnimationFrame);
      const picture = new Image();
      picture.src = document.querySelector('.vista').style.backgroundImage.slice(5, -2);
      await picture.decode();
      return Math.round(performance.now() - from);
    }),
  );
  await page.evaluate(() => (location.hash = ''));
  await page.waitForSelector('.door');
  took['a tap on a door'].push(
    await page.evaluate(
      () =>
        new Promise((done) => {
          const from = performance.now(),
            look = () =>
              document.querySelector('.topic')
                ? setTimeout(() => done(Math.round(performance.now() - from)))
                : requestAnimationFrame(look);
          document.querySelector('.door[href="#math"]').click();
          look();
        }),
    ),
  );
  await page.context().close();
}
for (const [when, times] of Object.entries(took)) {
  const best = Math.min(...times);
  check(`${when}: ready within ${MOST[when]} ms on a slow phone`, best <= MOST[when], `${best} ms (${times})`);
}
await finish(browser, server);
