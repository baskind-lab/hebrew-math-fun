// The saved copy opens at once; a new version arrives behind it and the page switches by itself, also when it comes back
// to the screen, but never in the middle of a game; without a network the saved copy opens.
// Run: npm run e2e (after the build), or node tests/update.mjs once dist/ exists.
import { cp, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { check, finish, launch, signIn, signUp } from './browser.mjs';
import { ROOT, serveDist } from './serve.mjs';

const dir = join(await mkdtemp(join(tmpdir(), 'hmf-')), '/');
await cp(ROOT, dir, { recursive: true });
/** Publishes the same site under another version: a new name for the entry script, in the page and the service worker. */
async function publish(name) {
  const old = (await readdir(`${dir}assets`)).find((f) => /^index-.*\.js$/.test(f));
  await rename(`${dir}assets/${old}`, `${dir}assets/index-${name}.js`);
  for (const f of ['index.html', 'sw.js']) {
    const text = (await readFile(dir + f, 'utf8')).replaceAll(old, `index-${name}.js`);
    await writeFile(dir + f, text.replace(/(url:"index.html",revision:")[^"]*/, `$1${name}`));
  }
}
const server = serveDist({ root: dir }),
  url = server.url.replace('index.html?e2e', ''),
  browser = await launch(),
  context = await browser.newContext();
let page = await context.newPage();
const version = () => page.evaluate(() => /index-(.*)\.js/.exec(document.querySelector('script[type=module]').src)[1]);
const visible = async () => {
  await page.waitForSelector('.logo'); // the site has started and listens
  await page.evaluate(() => dispatchEvent(new Event('visibilitychange')));
};
/** The page switched to this version by itself. */
const becomes = (name) =>
  page
    .waitForFunction((n) => document.querySelector('script[type=module]')?.src.includes(`index-${n}.`), name, {
      timeout: 10_000,
    })
    .then(Boolean, () => false);
/** The phone has all of this version. */
const arrived = (name) =>
  page.waitForFunction(
    async (n) => (await (await caches.match('index.html', { ignoreSearch: true })).text()).includes(`index-${n}.`),
    name,
  );
const visit = async () => {
  await page.close();
  page = await context.newPage();
  await page.goto(url);
};
await publish('one');
await page.goto(`${url}?e2e`);
await signUp(page);
await page.waitForFunction(() => navigator.serviceWorker.controller);
await visit();
check('the first version opens', (await version()) === 'one', await version());

await page.evaluate(() => caches.open('voice'));
await publish('two');
await visit();
check('one visit brings the new version', await becomes('two'), await version());
check('the recordings of the former voice are gone', !(await page.evaluate(() => caches.has('voice'))));
await page.waitForSelector('.logo');

await signIn(page);
// a message shared into the app opens in the dictation panel, and its words never leave the phone
const sent = [];
context.on('request', (r) => r.serviceWorker() && sent.push(r.url()));
await page.goto(`${url}?text=${encodeURIComponent('הכתבה ביום רביעי: שמש, ירח, כוכב')}`);
await page.waitForSelector('.dictl li');
check('a shared message becomes the words of the dictation', (await page.locator('.dictl li').count()) === 3);
check('the address is clean again', (await page.evaluate(() => location.href)) === `${url}#report`);
check('the shared text is not sent out', sent.length > 0 && !sent.some((u) => u.includes('text=')), sent.join(' '));

await publish('three');
await page.evaluate(() => (location.hash = 'math-addsub-play'));
await page.waitForFunction(() => location.hash === '#game');
await visible();
await arrived('three');
await page.waitForTimeout(300);
check('a game is not interrupted by a new version', (await version()) === 'two');
await page.evaluate(() => (location.hash = 'math'));
check(
  'after the game the open page switches',
  (await becomes('three')) && (await page.evaluate(() => location.hash)) === '#math',
);
await page.waitForSelector('.logo'); // it has all its files, before the next version replaces them

await publish('four');
await visible();
check('a page back on the screen switches by itself', await becomes('four'));

// without a network
await page.waitForTimeout(1000);
await context.setOffline(true);
server.close();
await visit();
check(
  'without a network the saved copy opens',
  await page.waitForSelector('.pcard', { timeout: 6000 }).then(Boolean, () => false),
);
await rm(dir, { recursive: true });
await finish(browser, server);
