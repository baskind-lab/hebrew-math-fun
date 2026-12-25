// How fast the site opens on a weak phone with a slow network, the first time and again, and how much it weighs: it may not get slower unnoticed.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';
import { signUp } from './site.mjs';

const KB = { js: 60, css: 30 }; // what a phone must fetch before the first screen shows, compressed
test('the first load is light', () => {
  const weight = { js: 0, css: 0 };
  for (const [, file, kind] of readFileSync('dist/index.html', 'utf8').matchAll(
    /(?:src|href)="[^"]*?(assets\/[^"]+\.(js|css))"/g,
  ))
    weight[kind] += gzipSync(readFileSync(`dist/${file}`)).length / 1024;
  for (const kind in KB) {
    expect(weight[kind], kind).toBeGreaterThan(0);
    expect.soft(weight[kind], `KB of ${kind}`).toBeLessThan(KB[kind]);
  }
});

const TRIES = 3; // the fastest counts: a computer that was busy for a moment does not fail the check
const MOST = { 'first visit': 2500, 'opened again': 1800, 'out to the view': 1000, 'a tap on a door': 1900 }; // ms until the screen can be used; a door takes 1100 to open

/** Opens the site as a child does, on a phone about four times slower than this computer, on 4G with poor reception. */
async function slowPhone(page) {
  const devtools = await page.context().newCDPSession(page);
  await devtools.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await devtools.send('Network.enable');
  await devtools.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 1.6e6 / 8,
    uploadThroughput: 0.75e6 / 8,
  });
}
/** Opens the site and waits for `ready` to show; the milliseconds since it was asked for. */
async function open(page, ready) {
  await page.goto('', { waitUntil: 'commit' });
  await page.locator(ready).first().waitFor();
  return page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => setTimeout(() => done(Math.round(performance.now()))))),
  );
}
test('the site opens in time', async ({ browser }) => {
  test.setTimeout(120_000);
  const took = Object.fromEntries(Object.keys(MOST).map((k) => [k, []]));
  for (let i = 0; i < TRIES; i++) {
    const page = await browser.newPage({ serviceWorkers: 'allow' });
    await slowPhone(page);
    took['first visit'].push(await open(page, '#pname'));
    await signUp(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    took['opened again'].push(await open(page, '.door'));
    took['out to the view'].push(
      await page.evaluate(async () => {
        const from = performance.now(),
          picture = () => document.querySelector('.vista .landscape > img');
        location.hash = 'outside';
        while (!picture()) await new Promise(requestAnimationFrame);
        await picture().decode();
        return Math.round(performance.now() - from);
      }),
    );
    await page.evaluate(() => (location.hash = ''));
    await page.locator('.door').first().waitFor();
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
    await page.close();
  }
  console.log(took);
  for (const [when, times] of Object.entries(took))
    expect.soft(Math.min(...times), `${when}: ${times} ms`).toBeLessThan(MOST[when]);
});
