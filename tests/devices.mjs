// Device test: the main screens on a small phone, a tablet (both ways) and a computer screen.
// Nothing may spill sideways, every screen must show its content, and no page error may happen.
// Run: npm run devices   (after `vite build`)
import { createRequire } from 'node:module';
import { serveDist } from './serve.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const server = serveDist();

const DEVICES = {
  'small phone': devices['Galaxy S8'],
  'tablet (portrait)': devices['Galaxy Tab S4'],
  'tablet (landscape)': devices['Galaxy Tab S4 landscape'],
  computer: { viewport: { width: 1366, height: 768 } },
};
const SCREENS = [
  '#',
  '#math',
  '#math-addsub-learn',
  '#math-addsub-play',
  '#heb',
  '#mol-ilmap-learn',
  '#daily',
  '#books-math',
  '#books-heb',
  '#shop',
  '#report',
  '#cert',
  '#a11y',
];

let failed = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? '✅' : '❌'} ${name}${extra ? ` – ${extra}` : ''}`);
  if (!ok) failed++;
};

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const [name, device] of Object.entries(DEVICES)) {
  const page = await (
    await browser.newContext({ ...device, serviceWorkers: 'block', reducedMotion: 'reduce' })
  ).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(server.url);
  await page.fill('#pname', 'בדיקה');
  await page.click('[data-g="f"]');
  await page.click('[data-gr="4"]');
  for (const k of [1, 2, 3, 4]) await page.click(`[data-k="${k}"]`);
  await page.click('#go');
  await page.waitForSelector('.door');
  const spills = [];
  for (const h of SCREENS) {
    await page.evaluate((h) => (location.hash = h), h);
    await page.waitForTimeout(700);
    const { over, text } = await page.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth,
      text: document.querySelector('#app')?.textContent?.trim().length ?? 0,
    }));
    if (over > 1) spills.push(`${h} (+${over}px)`);
    if (text < 20) spills.push(`${h} is empty`);
  }
  // a practice round starts and shows four answers
  await page.evaluate(() => (location.hash = '#math-addsub-play'));
  await page.click('.games .gm[data-round]');
  await page.waitForSelector('.opt');
  check(`${name}: a round shows four answers`, (await page.locator('.opt').count()) === 4);
  check(`${name}: every screen fits the width and shows its content`, !spills.length, spills.join(', '));
  check(`${name}: no page errors`, !errors.length, errors.join(' | '));
  await page.context().close();
}
await browser.close();
server.close();
if (failed) {
  console.log(`\n${failed} failed`);
  process.exit(1);
}
console.log('\nall devices passed');
