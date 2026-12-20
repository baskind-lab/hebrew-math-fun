// Smoke test: serves the site locally and plays through the main flows in a phone-sized browser.
// Run: npm run e2e   (builds with Vite first, then tests dist/ – what GitHub Pages serves)
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ROOT, serveDist } from './serve.mjs';

// require() also finds a globally installed Playwright (NODE_PATH); ESM import would not.
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const built = await readFile(join(ROOT, 'index.html'), 'utf8');
const server = serveDist(),
  url = server.url;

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
await page.click('[data-gr="3"]');
for (const k of [1, 2, 3, 4]) await page.click(`[data-k="${k}"]`);
await page.click('#go');
await wait(800);
check(
  'home shows 6 subject doors and the cuckoo clock that leads to Time',
  (await page.locator('.door').count()) === 6 && (await page.locator('a.cuckoo[href="#time"]').count()) === 1,
);
// time, money and thinking open from cards inside maths, and their back button returns there
await page.evaluate(() => (location.hash = 'math'));
await wait(400);
check(
  'maths holds money, time and thinking',
  (await page.locator('.topic a[href="#fin"], .topic a[href="#time"], .topic a[href="#logic"]').count()) === 3,
);
await page.evaluate(() => (location.hash = 'fin'));
await wait(400);
check('back from money goes to maths', (await page.locator('.top .back').getAttribute('href')) === '#math');
await page.evaluate(() => (location.hash = ''));
await wait(400);
// the parents' lock: answer its sum
const parent = async () => {
  const [a, b] = (await page.textContent('.gate .sub')).match(/\d+/g).map(Number);
  await page.fill('.gate input', String(a * b));
  await page.click('.gate [value="ok"]');
};
// the school stage picks the doors: kindergarten sees fewer subjects, and they come back in grade 2
await page.click('.grchip');
await page.click('#grpop [data-gr="1"]');
await parent();
await wait(300);
const kDoors = await page.locator('.door').count();
await page.click('.grchip');
await page.click('#grpop [data-gr="3"]');
await parent();
await wait(300);
check("home offers today's quest", (await page.locator('a.quest[href="#daily"]').count()) === 1);
check(
  'kindergarten sees only doors with topics for its stage',
  kDoors > 0 && kDoors <= 6 && (await page.locator('.door').count()) === 6,
  String(kDoors),
);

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

// shop: buy, then the change question
await page.evaluate(() => {
  me().coins = 500;
  save();
  location.hash = 'shop';
});
await wait(500);
await page.click('[data-buy="sq0"]');
await wait(1100);
// the bonus question: how many coins are left?
await page.click('.flagd button[value="455"]');
await wait(300);
check(
  'the change question gives a bonus',
  (await page.evaluate(() => me().coins)) === 458,
  String(await page.evaluate(() => me().coins)),
);
check(
  'a bought squishy joins the collection',
  await page.evaluate(() => me().squishies.some((x) => x.shopId === 'sq0')),
);

// report a mistake from a question
await page.evaluate(() => (location.hash = 'math-addsub-play'));
await wait(400);
await page.click('.games .gm[data-round]');
await wait(500);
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

// 3D solids: the shapes page turns its solids into WebGL canvases (Three.js loads only here)
await page.evaluate(() => (location.hash = 'math-shapes-learn'));
await page
  .waitForFunction(() => document.querySelectorAll('.solid3d canvas').length === 6, null, { timeout: 15000 })
  .catch(() => {});
check('the solids turn in 3D', (await page.locator('.solid3d canvas').count()) === 6);
const box = await page.locator('.solid3d canvas').first().boundingBox();
await page.mouse.move(box.x + 40, box.y + 60);
await page.mouse.down();
await page.mouse.move(box.x + 120, box.y + 90, { steps: 6 });
await page.mouse.up();

// handwriting: a letter drawn with the mouse on the pad is read by the network and passes
const arc = (a0, a1, n = 16) =>
  Array.from({ length: n + 1 }, (_, i) => [
    0.5 + 0.35 * Math.cos(a0 + ((a1 - a0) * i) / n),
    0.5 + 0.35 * Math.sin(a0 + ((a1 - a0) * i) / n),
  ]);
const SHAPES = {
  ר: [
    [
      [0.2, 0.15],
      [0.75, 0.15],
      [0.76, 0.9],
    ],
  ],
  ד: [
    [
      [0.1, 0.15],
      [0.9, 0.15],
    ],
    [
      [0.72, 0.15],
      [0.73, 0.9],
    ],
  ],
  ס: [arc(0, 2 * Math.PI, 24)],
  ל: [
    [
      [0.25, 0.05],
      [0.25, 0.3],
      [0.75, 0.3],
      [0.5, 0.95],
    ],
  ],
  ה: [
    [
      [0.1, 0.15],
      [0.85, 0.15],
      [0.85, 0.9],
    ],
    [
      [0.22, 0.45],
      [0.22, 0.9],
    ],
  ],
  ו: [
    [
      [0.5, 0.1],
      [0.52, 0.9],
    ],
  ],
  ת: [
    [
      [0.1, 0.15],
      [0.85, 0.15],
      [0.85, 0.9],
    ],
    [
      [0.28, 0.15],
      [0.28, 0.9],
      [0.15, 0.9],
    ],
  ],
  נ: [
    [
      [0.35, 0.1],
      [0.6, 0.1],
      [0.6, 0.9],
      [0.3, 0.9],
    ],
  ],
  ג: [
    [
      [0.5, 0.1],
      [0.5, 0.7],
    ],
    [
      [0.5, 0.7],
      [0.3, 0.9],
    ],
    [
      [0.5, 0.65],
      [0.7, 0.9],
    ],
  ],
};
await page.evaluate(() => {
  me().gr = 2;
  save();
});
let wrote = false;
// a seeded random number generator, tried seed after seed until the round opens with a letter this test can draw
for (let seed = 1; seed < 40 && !wrote; seed++) {
  await page.evaluate(() => (location.hash = 'heb-kwrite-play'));
  await page.reload();
  await wait(800);
  await page.evaluate((seed) => {
    let a = seed;
    Math.random = () => ((a = (a * 1103515245 + 12345) % 2147483648), a / 2147483648);
  }, seed);
  await page.locator('.games .gm[data-round]').first().click();
  await page.waitForFunction(() => G?.q, null, { timeout: 5000 });
  await wait(500);
  const target = await page.evaluate(() => G.q.target);
  if (!SHAPES[target]) continue;
  const pad = await page.locator('#padink').boundingBox(),
    at = ([x, y]) => [pad.x + pad.width * (0.25 + x * 0.5), pad.y + pad.height * (0.1 + y * 0.8)];
  for (const stroke of SHAPES[target]) {
    const pts = stroke.flatMap((p, i) =>
      i ? Array.from({ length: 8 }, (_, k) => stroke[i - 1].map((v, j) => v + ((p[j] - v) * (k + 1)) / 8)) : [p],
    );
    await page.mouse.move(...at(pts[0]));
    await page.mouse.down();
    for (const p of pts.slice(1)) await page.mouse.move(...at(p));
    await page.mouse.up();
  }
  const before = await page.evaluate(() => G.i);
  await page.click('[data-chk]');
  await wait(1500);
  check(
    `the network reads a handwritten ${target}`,
    (await page.evaluate(() => G.i)) > before,
    await page.locator('#fb').textContent(),
  );
  wrote = true;
}
check('a letter to write came up', wrote);
await page.reload(); // the real Math.random again
await wait(600);
await page.evaluate(() => {
  me().gr = 3;
  save();
});

// day streak, a plain home screen, time challenge
await page.evaluate(() => taskDone());
check('a finished task starts a day streak', await page.evaluate(() => me().streak?.n === 1));
await page.evaluate(() => (location.hash = ''));
await wait(700);
check('home stays simple: no extra tiles', (await page.locator('.hometiles').count()) === 0);
await page.evaluate(() => (location.hash = 'math-addsub-play'));
await wait(400);
await page.click('[data-mode="speed"]');
await wait(900); // the chest opens first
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
