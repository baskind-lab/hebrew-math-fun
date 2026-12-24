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

/** `webgl`: draw in 3D. There is no graphics chip here, so it slows everything down; only toys.mjs is about it.
 * CHROME_PATH lets a machine with a pre-installed browser skip `playwright install`. */
export const launch = ({ webgl = false } = {}) =>
  chromium.launch({
    args: [
      ...(webgl ? [] : ['--disable-3d-apis']),
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      '--font-render-hinting=none',
    ],
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  });

/** The site's own pauses (a cheer before the next question, a toast) pass four times faster: tests check where things lead. */
const HURRY = () => {
  const real = globalThis.setTimeout;
  globalThis.setTimeout = (f, ms = 0, ...args) => real(f, ms / 4, ...args);
};
/** A page on a device, with helpers: `errors` it threw, `wait`, `go` to a screen, and `set` fields of the player. */
export async function openPage(browser, options = devices['Pixel 5']) {
  const page = await (await browser.newContext({ ...options, serviceWorkers: 'block' })).newPage();
  await page.addInitScript(HURRY);
  const errors = [];
  page.on('pageerror', (e) => errors.push(`${new URL(page.url()).hash}: ${e.message}`));
  const wait = (ms) => page.waitForTimeout(ms);
  return {
    page,
    errors,
    wait,
    go: async (hash, ms = 150) => {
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
/** The first screen of a child who is in is outside the cabin; tests go on from the doors inside. */
export async function goIn(page) {
  await page.waitForSelector('.mechip');
  await page.evaluate(() => (location.hash = ''));
  await page.waitForSelector('.door');
}
/** Fills in the sign-up screen: hero as offered, secret code 1234; and into the cabin. */
export async function signUp(page, { name = 'בודק', sex = 'm', gr = 3, code = [1, 2, 3, 4] } = {}) {
  await page.waitForSelector('#pname');
  await page.fill('#pname', name);
  await page.click(`[data-g="${sex}"]`);
  await page.click(`.reg [data-gr="${gr}"]`);
  await typeCode(page, code);
  await page.click('#go');
  await goIn(page);
}
export async function typeCode(page, code = [1, 2, 3, 4]) {
  for (const k of code) await page.click(`.kp [data-k="${k}"]`);
}
/** The first player on the list comes back with their code. */
export async function signIn(page) {
  await page.locator('.pcard .hc').first().click();
  await typeCode(page);
  await page.waitForFunction(() => !document.querySelector('.pcard'));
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
/** A parent picks another grade in the player's menu, on any screen that has it (or fails the lock). */
export async function pickGrade(page, gr, right = true) {
  await page.click('.mechip');
  await page.click('#grade');
  await page.click(`dialog [data-gr="${gr}"]`);
  await unlock(page, right);
}
/** Today (or a few days on), as the site writes it (the daily path is done when `quest` is today). */
export const today = (plus = 0) => new Date(Date.now() + plus * 864e5).toLocaleDateString('sv');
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

/** Texts on the screen that spill out of it, or out of their button or sheet: "where, by how much, what". */
export const spills = (page) =>
  page.evaluate(() => {
    const out = [],
      walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT),
      range = document.createRange();
    for (let n; (n = walk.nextNode());) {
      const p = n.parentElement;
      if (!n.data.trim() || p.closest('svg, script, style, .sr, .skip, #live, .kid')) continue;
      if (!p.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      range.selectNodeContents(n);
      const t = range.getBoundingClientRect(),
        box = p.closest('button, a, .ttl, .opt, .plaque, .panel')?.getBoundingClientRect();
      if (t.width < 2) continue;
      const over = Math.max(-t.left, t.right - innerWidth, box ? box.left - t.left : 0, box ? t.right - box.right : 0);
      if (over > 2) out.push(`${location.hash} +${Math.round(over)}px "${n.data.trim().slice(0, 20)}"`);
    }
    return out;
  });
