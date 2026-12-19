// Smoke test: serves the site locally and plays through the main flows in a phone-sized browser.
// Run: npm run e2e   (builds with Vite first, then tests dist/ – what GitHub Pages serves)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// require() also finds a globally installed Playwright (NODE_PATH); ESM import would not.
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const ROOT = new URL('../dist/', import.meta.url).pathname;
const built = await readFile(join(ROOT, 'index.html'), 'utf8');
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};
const server = createServer(async (req, res) => {
  try {
    const path = normalize(join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!path.startsWith(ROOT)) throw new Error('outside root');
    const file = path.endsWith('/') ? join(path, 'index.html') : path;
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const url = `http://localhost:${server.address().port}/index.html?e2e`;

let failed = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? '✅' : '❌'} ${name}${extra ? ` – ${extra}` : ''}`);
  if (!ok) failed++;
};

check('built page carries the strict CSP', /http-equiv="Content-Security-Policy"[^>]*script-src 'self'/.test(built));

// CHROME_PATH lets a machine with a pre-installed browser skip `playwright install`.
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], // software WebGL for the 3D world
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});
const page = await (await browser.newContext({ ...devices['Pixel 5'], serviceWorkers: 'block' })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => /Content Security Policy/i.test(m.text()) && errors.push(m.text()));
// A children's site: nothing may be fetched from other servers (fonts included).
const outside = [];
page.on(
  'request',
  (r) => !r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && outside.push(r.url()),
);
const wait = (ms) => page.waitForTimeout(ms);
const answerRight = () =>
  page.evaluate(() => {
    const q = G.q;
    document.querySelectorAll('.opt')[q.opts.findIndex((o) => o.v === q.ans)].click();
  });

await page.goto(url);
await wait(500);
check('sign-up is required first', await page.isVisible('#pname'));
await page.fill('#pname', 'בודק');
await page.click('[data-g="f"]');
for (const k of [1, 2, 3, 4]) await page.click(`[data-k="${k}"]`);
await page.click('#go');
await wait(800);
check('home shows a door for each of the 9 subjects', (await page.locator('.door').count()) === 9);

// every generator produces a valid question
const bad = await page.evaluate(async () => {
  await loadContent();
  const out = [];
  for (const [name, gen] of Object.entries(G_))
    for (let l = 1; l <= 3; l++)
      for (let i = 0; i < 30; i++) {
        try {
          const q = gen(l);
          if (q.opts && q.opts.filter((o) => o.v === q.ans).length !== 1) out.push(name);
        } catch (e) {
          out.push(`${name}: ${e.message}`);
        }
      }
  return [...new Set(out)];
});
check('question generators are valid', bad.length === 0, bad.join(', '));

// a full practice round
await page.evaluate(() => (location.hash = 'math-addsub-play'));
await wait(400);
check('practice offers a choice of games', (await page.locator('.games .gm').count()) === 4);
await page.click('[data-round="squishy"]');
await wait(1200);
for (let i = 0; i < 10; i++) {
  await answerRight();
  await wait(1200);
}
await wait(2500); // let the end-of-round reward land
check('coins for correct answers', (await page.evaluate(() => me().coins)) >= 10);

// shop: buy, expiry, feeding
await page.evaluate(() => {
  me().coins = 500;
  save();
  location.hash = 'shop';
});
await wait(500);
await page.click('[data-buy="d1"]');
await wait(900);
const life = await page.evaluate(() => me().dumplings[0].exp - Date.now());
check('bought items get an expiry', life > 2.9 * 864e5 && life <= 3 * 864e5, String(life / 864e5));
await page.evaluate(() => taskDone());
check('finishing a task adds a day', (await page.evaluate(() => me().dumplings[0].exp - Date.now())) > 3.9 * 864e5);
await page.evaluate(() => {
  me().dumplings[0].exp = Date.now() - 1;
  save();
  render();
});
await wait(500);
check(
  'expired items are removed',
  (await page.evaluate(() => me().dumplings.length)) === 0,
  await page.evaluate(() => JSON.stringify(me().dumplings)),
);

// songs, story and Torah-portion videos
await page.evaluate(() => (location.hash = 'tanakh-noah-learn'));
await wait(500);
await page.click('a[href="#video-noah"]');
await wait(800);
check('story video plays its first scene', (await page.locator('#vs .vscene').count()) === 1);
await page.click('#vplay');
await page.click('#vnext');
await wait(400);
check('video moves to the next scene', (await page.locator('.vdots i.on').count()) >= 2);
await page.evaluate(() => (location.hash = 'parashot'));
await wait(400);
check('all 54 Torah portions are listed', (await page.locator('details.book .pchip').count()) === 54);
await page.evaluate(() => (location.hash = 'parasha-15'));
await wait(400);
check('a portion page has its idea and story', (await page.locator('.pcard').count()) === 3);
await page.click('[data-flag]');
await page.click('.flagd label:nth-child(2)');
await page.fill('.flagd textarea', 'ניקוד');
await page.click('.flagd button[value="send"]');
await page.evaluate(() => (location.hash = 'report'));
await wait(300);
await page.click('.top .help');
check('the ? opens the help', await page.locator('#howto').isVisible());
await page.keyboard.press('Escape');
await page.mouse.move(5, 400);
await wait(400);
check('a reported mistake reaches the progress report', (await page.locator('.flags li').count()) === 1);
await page.evaluate(() => (location.hash = 'heb-lib-learn'));
await page.waitForSelector('.books .bk', { timeout: 5000 }).catch(() => {});
check('the library shelf lists the books', (await page.locator('.books .bk').count()) >= 6);
await page.evaluate(() => (location.hash = 'book-rain'));
await wait(400);
await page.click('.rd-play');
await wait(1600);
check('a book is read with the words lighting up', (await page.locator('.rd-text .lit').count()) === 1);
await page.evaluate(() => (location.hash = 'heb-letters-learn'));
await wait(400);
check('songs live inside their topic', (await page.locator('a[href="#song-alefbet"]').count()) === 1);
await page.evaluate(() => (location.hash = 'video-parasha-15'));
await wait(800);
check('a Torah portion video plays', (await page.locator('#vs .vscene').count()) === 1);

// day streak, a plain home screen, time challenge
await page.evaluate(() => taskDone());
check('a finished task starts a day streak', await page.evaluate(() => me().streak?.n === 1));
await page.evaluate(() => (location.hash = ''));
await wait(700);
check('home stays simple: no extra tiles', (await page.locator('.hometiles').count()) === 0);
await page.evaluate(() => (location.hash = 'math-addsub-play'));
await wait(400);
await page.click('[data-mode="speed"]');
await wait(300);
check('the time challenge opens', (await page.locator('.timer').count()) === 1);

await page.evaluate(() => (location.hash = 'report'));
await wait(500);
check('the report maps the skills of every subject', (await page.locator('.skills').count()) === 9);
// Accessibility (IS 5568 / WCAG 2.2 AA): axe finds no WCAG problems on the main screens.
const AXE = await readFile(fileURLToPath(import.meta.resolve('axe-core/axe.min.js')), 'utf8');
const wcag = [];
for (const h of ['', 'math', 'math-addsub-learn', 'math-addsub-play', 'report', 'shop', 'a11y']) {
  await page.evaluate((h) => (location.hash = h), h);
  await wait(600);
  await page.evaluate(AXE);
  const v = await page.evaluate(async () =>
    (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map(
      (x) => `${x.id} (${x.nodes[0]?.target})`,
    ),
  );
  wcag.push(...v.map((x) => `#${h}: ${x}`));
}
check('no WCAG problems (axe)', wcag.length === 0, wcag.join(' | '));

// "Back" answers a tap straight away, even while the new screen is still sliding in.
let backOk = 0;
for (let i = 0; i < 3; i++) {
  await page.evaluate(() => (location.hash = 'math'));
  await wait(400);
  await page.evaluate(() => (location.hash = 'math-addsub-learn'));
  await wait(120);
  const box = await page.locator('.top .back').boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await wait(300);
  if ((await page.evaluate(() => location.hash)) === '#math') backOk++;
}
check('back works the moment a screen opens', backOk === 3, `${backOk}/3`);

// Keyboard only: Tab reaches a topic, Enter opens it, a number key answers.
await page.evaluate(() => (location.hash = 'math'));
await wait(600);
let reached = false;
for (let i = 0; i < 40 && !reached; i++) {
  await page.keyboard.press('Tab');
  reached = await page.evaluate(() => document.activeElement?.matches('a.play') ?? false);
}
await page.keyboard.press('Enter');
await wait(600);
await page.locator('[data-round="reveal"]').focus();
await page.keyboard.press('Enter');
await wait(1500);
const before = await page.evaluate(() => G.i);
await page.keyboard.press(String(1 + (await page.evaluate(() => G.q.opts.findIndex((o) => o.v === G.q.ans)))));
await wait(1600);
check('the site works with the keyboard alone', reached && (await page.evaluate(() => G.i)) > before);
check('every screen has a title', (await page.title()).includes('לומדים בכיף'));

check('no requests to other servers', outside.length === 0, outside.join(' | '));
check('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
