// Device test: the main screens on a small phone, a tablet (both ways) and a computer screen.
// Nothing may spill sideways (with large text too), every screen must show its content, and no page error may happen.
// Run: npm run e2e (after the build), or node tests/devices.mjs once dist/ exists.
import { check, devices, finish, launch, openPage, signUp, spills } from './browser.mjs';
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

// large text on a small phone, by the site's own setting and by the phone's: nothing spills out of its place
await Promise.all(
  ['the site', 'the phone'].map(async (by) => {
    const { page, go } = await openPage(browser, { ...devices['Galaxy S8'], reducedMotion: 'reduce' });
    if (by === 'the phone')
      await page.addInitScript(() =>
        addEventListener('DOMContentLoaded', () => (document.documentElement.style.fontSize = '130%')),
      );
    await page.goto(server.url);
    const found = await spills(page);
    await signUp(page, { name: 'אלכסנדרה', sex: 'f', gr: 4 });
    if (by === 'the site') {
      await go('#a11y');
      await page.locator('.zooms button').last().click();
    }
    await page.evaluate(() => loadContent());
    for (const h of [...SCREENS, '#players', '#fin', '#eng-colors-learn', '#fin-smart-play', '#math-meas-play']) {
      await go(h, 400);
      found.push(...(await spills(page)));
      if (!h.endsWith('-play') && !(await page.locator('.mechip').isVisible()))
        found.push(`${h}: the player cannot be reached`);
    }
    await go('#report');
    await page.fill('#dict textarea', 'הכתבה ביום רביעי:\nשָׁלוֹם, אנציקלופדיה');
    await page.getByRole('button', { name: /מוצאים את המילים/ }).click();
    found.push(...(await spills(page)));
    check(`large text by ${by}: nothing spills`, !found.length, found.join(' | '));
    await page.context().close();
  }),
);
await finish(browser, server);
