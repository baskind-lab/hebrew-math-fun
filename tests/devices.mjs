// Device test: the main screens on a small phone, a tablet (both ways) and a computer screen.
// Nothing may spill sideways, every screen must show its content, and no page error may happen.
// Run: npm run e2e (after the build), or node tests/devices.mjs once dist/ exists.
import { check, devices, finish, launch, openPage, signUp } from './browser.mjs';
import { serveDist } from './serve.mjs';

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

const browser = await launch();
for (const [name, device] of Object.entries(DEVICES)) {
  const { page, errors, go } = await openPage(browser, { ...device, reducedMotion: 'reduce' });
  await page.goto(server.url);
  await signUp(page, { sex: 'f', gr: 4 });
  const spills = [];
  for (const h of SCREENS) {
    await go(h, 700);
    const { over, text } = await page.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth,
      text: document.querySelector('#app')?.textContent?.trim().length ?? 0,
    }));
    if (over > 1) spills.push(`${h} (+${over}px)`);
    if (text < 20) spills.push(`${h} is empty`);
  }
  // a practice round starts and shows four answers
  await go('#math-addsub-play');
  await page.waitForSelector('.opt');
  check(`${name}: a round shows four answers`, (await page.locator('.opt').count()) === 4);
  check(`${name}: every screen fits the width and shows its content`, !spills.length, spills.join(', '));
  check(`${name}: no page errors`, !errors.length, errors.join(' | '));
  await page.context().close();
}
await finish(browser, server);
