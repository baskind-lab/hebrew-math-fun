// A new version reaches the phone on the first visit, and an open page switches when it comes back to the screen,
// but never in the middle of a game; without a network the saved copy opens.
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
const server = serveDist(dir),
  url = server.url.replace('index.html?e2e', ''),
  browser = await launch(),
  context = await browser.newContext();
let page = await context.newPage();
const version = () => page.evaluate(() => /index-(.*)\.js/.exec(document.querySelector('script[type=module]').src)[1]);
const visible = async () => {
  await page.waitForSelector('.logo'); // the site has started and listens
  await page.evaluate(() => dispatchEvent(new Event('visibilitychange')));
};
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

await publish('two');
await visit();
check('one visit brings the new version', (await version()) === 'two', await version());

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
await page.waitForTimeout(800);
check('a game is not interrupted by a new version', (await version()) === 'two');
await page.evaluate(() => (location.hash = 'math'));
await page.waitForFunction(() => document.querySelector('script[type=module]').src.includes('three'));
check('after the game the open page switches', (await page.evaluate(() => location.hash)) === '#math');
await page.waitForSelector('.logo'); // it has all its files, before the next version replaces them

await publish('four');
await page.evaluate(() => sessionStorage.removeItem('reload')); // as if a while has passed since the last switch
await visible();
await page.waitForFunction(() => document.querySelector('script[type=module]').src.includes('four'));
check('a page back on the screen switches by itself', true);

// without a network
await page.waitForFunction(async () =>
  (await (await caches.match('index.html', { ignoreSearch: true })).text()).includes('four'),
);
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
