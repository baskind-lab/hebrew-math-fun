// What every browser test shares: the browser, a page that notes its errors, signing up, moving around, and the ✅/❌ list.
import { createRequire } from 'node:module';

// require() also finds a globally installed Playwright (NODE_PATH); ESM import would not.
const { chromium, devices } = createRequire(import.meta.url)('playwright');
export { devices };

let failed = 0;
export const check = (name, ok, extra = '') => {
  console.log(`${ok ? '✅' : '❌'} ${name}${extra ? ` – ${extra}` : ''}`);
  if (!ok) failed++;
};
/** Ends the run: closes everything, says how it went, and fails the command if anything failed. */
export async function finish(...open) {
  for (const x of open) await x.close();
  console.log(failed ? `\n${failed} failed` : '\nall passed');
  process.exit(failed ? 1 : 0);
}

/** CHROME_PATH lets a machine with a pre-installed browser skip `playwright install`. */
export const launch = (args = []) =>
  chromium.launch({ args, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });

/** A page on a device, with helpers: `errors` it threw, `wait`, `go` to a screen, and `set` fields of the player. */
export async function openPage(browser, options = devices['Pixel 5']) {
  const page = await (await browser.newContext({ ...options, serviceWorkers: 'block' })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`${new URL(page.url()).hash}: ${e.message}`));
  const wait = (ms) => page.waitForTimeout(ms);
  return {
    page,
    errors,
    wait,
    go: async (hash, ms = 300) => {
      await page.evaluate((h) => (location.hash = h), hash);
      await wait(ms);
    },
    set: (fields) =>
      page.evaluate((f) => {
        Object.assign(me(), f);
        save();
      }, fields),
  };
}
/** Fills in the sign-up screen: hero as offered, secret code 1234. */
export async function signUp(page, { name = 'בודק', sex = 'm', gr = 3, code = [1, 2, 3, 4] } = {}) {
  await page.waitForSelector('#pname');
  await page.fill('#pname', name);
  await page.click(`[data-g="${sex}"]`);
  await page.click(`[data-gr="${gr}"]`);
  await typeCode(page, code);
  await page.click('#go');
  await page.waitForSelector('.door');
}
export async function typeCode(page, code = [1, 2, 3, 4]) {
  for (const k of code) await page.click(`.kp [data-k="${k}"]`);
}
/** Answers the parents' lock (rightly or not) and waits for it to close. */
export async function unlock(page, right = true) {
  await page.waitForSelector('.gate');
  const [a, b] = (await page.textContent('.gate .sub')).match(/\d+/g).map(Number);
  await page.fill('.gate input', String(right ? a * b : 1));
  await page.click('.gate [value="ok"]');
  await page.waitForSelector('.gate', { state: 'detached' });
  await page.waitForTimeout(300);
}
/** Today, as the site writes it (the daily path is done when `quest` is today). */
export const today = () => new Date().toLocaleDateString('sv');
/** Shows the finish screen of the round now playing, without recording it. */
export async function endRound(page) {
  await page.mouse.move(200, 700); // off the top bar, so hovering the ? does not open the help
  await page.evaluate(() => {
    G.done = true;
    render();
  });
  await page.waitForTimeout(300);
}
/** The bonus game is picked at random: shows the finish screen again until it offers game `m`. */
export async function bonus(page, m) {
  for (let i = 0; i < 40; i++) {
    if (await page.locator(`.bonus[data-mode="${m}"]`).count()) return true;
    await endRound(page);
  }
  return false;
}
