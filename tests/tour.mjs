// Tour: walks the whole site like a child would – every school stage, subject, topic (learn and practice),
// every game mode and every screen – on the source files, and reports how much of each file's code ran.
// Run: npm run tour      (COVER_MIN sets the lowest total coverage that passes, default 80)
import { createServer } from 'vite';
import {
  check,
  devices,
  endRound,
  finish,
  launch,
  openPage,
  pickGrade,
  signIn,
  signUp,
  today,
  typeCode,
  unlock,
} from './browser.mjs';

const vite = await createServer({ server: { port: 0 }, logLevel: 'error' });
await vite.listen();
const base = `http://localhost:${vite.httpServer.address().port}/index.html?e2e`;

const OPTIONS = { ...devices['Pixel 5'], reducedMotion: 'reduce' };
const browser = await launch(),
  { page, errors, wait, go, set } = await openPage(browser, OPTIONS);
page.setDefaultTimeout(8000);
page.setDefaultNavigationTimeout(40_000); // all the source files, from a server that has just started
await page.coverage.startJSCoverage({ resetOnNavigation: false });
/** Coverage taken so far: a reload throws away what the old page ran, so it is taken before one. */
const covSoFar = [];
const takeCoverage = async () => {
  covSoFar.push(...(await page.coverage.stopJSCoverage()));
  await page.coverage.startJSCoverage({ resetOnNavigation: false });
};
/** Answers the current question right: taps the right option, or finishes the other kinds directly. */
const answer = (page) =>
  page.evaluate(() => {
    const q = G?.q;
    if (!q || G.busy) return false;
    const i = q.opts ? q.opts.findIndex((o) => o.v === q.ans) : -1;
    const b = i >= 0 && document.querySelector(`.opt[data-k="${i}"]`);
    if (b) b.click();
    else correct();
    return true;
  });

// sign up
await page.goto(base);
await signUp(page, { name: 'סיור', gr: 0 });
await page.evaluate(() => loadContent());
// today's path is done, so the arcade games are open
await set({ quest: today() });

/** Starts a practice round and answers `n` questions right (all of them when n is 0); true if the round finished. */
async function play(page, s, t, n) {
  await page.evaluate((h) => (location.hash = h), `#${s}-${t}-play`);
  await page.waitForFunction(() => location.hash === '#game' && G?.q, null, { timeout: 5000 });
  for (let k = 0; n === 0 || k < n; k++) {
    const i = await page.evaluate(() => G.i);
    if (i >= (await page.evaluate(() => G.n))) break;
    await answer(page);
    await page.waitForFunction((i) => G.i > i && (G.i >= G.n || (G.q && !G.busy)), i, { timeout: 8000 });
  }
  const done = await page.evaluate(() => G.i >= G.n);
  if (done && n === 0) await page.waitForSelector('.score, .celebr', { timeout: 6000 }).catch(() => {});
  return done;
}
// every stage (five pages side by side, sharing what was already seen): home, then every subject and topic it sees
const seen = new Set(),
  modesSeen = new Set();
async function tourStage(gr, { page, go, set, wait }) {
  await set({ gr, coins: 1000 });
  await go('#');
  const doors = await page.locator('.door').count();
  check(`stage ${gr}: home shows doors`, doors > 0, String(doors));
  const plan = await page.evaluate(() => SUBJECTS.flatMap((s) => topicsFor(s).map((t) => [s.id, t.id])));
  let full = false;
  for (const [s, t] of plan) {
    if (seen.has(`${s}-${t}`)) continue;
    seen.add(`${s}-${t}`);
    await go(`#${s}`);
    await go(`#${s}-${t}-learn`);
    if (!(await page.evaluate(() => (document.querySelector('#lp')?.innerHTML.length ?? 1) > 0)))
      check(`${s}-${t}: learn page has content`, false);
    // practice: one full round a stage, two right answers elsewhere
    try {
      const done = await play(page, s, t, full ? 2 : 0);
      if (!full) check(`stage ${gr}: a round of right answers finishes (${s}-${t})`, done);
      full = true;
    } catch (e) {
      check(`${s}-${t}: practice answers`, false, e.message.split('\n')[0]);
    }
    // each game once: the bonus under a finished round (a random one each time)
    await go(`#${s}-${t}-play`);
    await page.waitForFunction(() => location.hash === '#game' && G?.q, null, { timeout: 5000 });
    await endRound(page);
    for (const m of await page.locator('[data-mode]').evaluateAll((bs) => bs.map((b) => b.dataset.mode))) {
      if (modesSeen.has(m)) continue;
      modesSeen.add(m);
      await page.click(`[data-mode="${m}"]`, { force: true }); // it bounces
      await wait(1500);
      if (m === 'memory') {
        // turn the cards two by two to learn them, then match the pairs
        const n = await page.locator('.memc').count(),
          seen = [];
        for (let i = 0; i < n; i += 2) {
          for (const k of [i, i + 1]) {
            // turned and read in one go: it soon turns back
            seen[k] = await page
              .locator('.memc')
              .nth(k)
              .evaluate(async (b) => {
                b.click();
                await new Promise((done) => setTimeout(done));
                return b.ariaLabel;
              });
          }
          await wait(1300);
        }
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++)
            if (
              seen[i] === seen[j] &&
              !(await page
                .locator('.memc')
                .nth(i)
                .evaluate((b) => b.classList.contains('got')))
            ) {
              await page.locator('.memc').nth(i).click();
              await page.locator('.memc').nth(j).click();
              await wait(300);
            }
        await page.waitForSelector('#again', { timeout: 4000 }).catch(() => {});
        check('the memory game can be won', (await page.locator('#again').count()) === 1);
      }
      if (m === 'speed') {
        await page
          .locator('#sp .opt')
          .first()
          .click()
          .catch(() => {});
        await page.evaluate(() => (SP.left = 0));
        await page.waitForSelector('#again', { timeout: 5000 }).catch(() => {});
        check('the time challenge ends with a score', (await page.locator('#again').count()) === 1);
      }
      if (m === 'balloons') {
        await page.evaluate(() => {
          B.qn = B.total;
          const b = B.bals.find((x) => x.o.v !== B.q.ans);
          b?.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          b?.el.click();
        });
        await wait(1500);
        await page.evaluate(() => {
          const b = B.bals.find((x) => x.o.v === B.q.ans && !x.popped);
          b?.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          b?.el.click();
        });
        await page.waitForSelector('#again', { timeout: 5000 }).catch(() => {});
        check('the balloon race ends with a score', (await page.locator('#again').count()) === 1);
      }
      check(`game mode ${m} opens`, (await page.locator('#app').innerHTML()).length > 200);
      await go('#');
    }
  }
  check(`stage ${gr}: every topic opens`, true, `${seen.size} topics so far`);
}
/** Practice by the book: every book of a grade opens a full round. */
async function tourBooks(sub, gr, { page, go, set }) {
  await set({ gr });
  await go(`#books-${sub}`);
  for (const h of await page.$$eval('.bookc', (as) => as.map((a) => a.hash))) {
    const [, s, t] = h.split(/[#-]/);
    check(`book ${s}-${t}: a full round`, await play(page, s, t, 0));
  }
}
/** Another child on another page, whose coverage counts too. */
async function anotherPage() {
  const p = await openPage(browser, OPTIONS);
  p.page.setDefaultTimeout(8000);
  p.page.setDefaultNavigationTimeout(40_000);
  await p.page.coverage.startJSCoverage({ resetOnNavigation: false });
  await p.page.goto(base);
  await signUp(p.page, { name: 'סיור', gr: 0 });
  await p.page.evaluate(() => loadContent());
  await p.set({ quest: today() });
  return p;
}
const jobs = [0, 1, 2, 3, 4, 5].map((gr) => (w) => tourStage(gr, w));
jobs.push(
  (w) => tourBooks('math', 4, w),
  (w) => tourBooks('heb', 2, w),
  (w) => tourBooks('heb', 3, w),
  (w) => tourBooks('heb', 5, w),
  (w) => tourBooks('eng', 4, w),
  (w) => tourBooks('sci', 3, w),
  (w) => tourBooks('mol', 5, w),
);
if (process.env.TOUR_FAST) jobs.length = 1;
const workers = [{ page, go, set, wait }, ...(await Promise.all(Array.from({ length: 4 }, anotherPage)))];
await Promise.all(
  workers.map(async (w, i) => {
    while (jobs.length) await jobs.shift()(w);
    if (!i) return;
    covSoFar.push(...(await w.page.coverage.stopJSCoverage()));
    errors.push(...w.errors);
    await w.page.context().close();
  }),
);
await set({ gr: 1 });
// report a mistake
await go('#math-addsub-play');
await wait(900);
await page.click('.menub');
await page.click('[data-flag]');
await page.fill('.flagd[open] textarea', 'בדיקה');
await page.click('.flagd[open] [value="send"]');
await wait(300);
await go('#report');
check('a reported mistake shows in the report', (await page.locator('.flags li').count()) >= 1);
await takeCoverage();
page.once('dialog', (d) => d.accept());
await page.getByRole('button', { name: /ניקוי/ }).click();
check('clearing the reports empties the list', (await page.locator('.flags li').count()) === 0);
await page.getByRole('button', { name: /העתקת הדוח/ }).click();
// the teacher's message: words to check, the day it names, and a reminder on the home screen
await go('#report');
await page.fill('#dict textarea', 'הורים יקרים, הכתבה ביום רביעי:\nשָׁלוֹם, בַּיִת\nיֶלֶד יָפֶה');
await page.getByRole('button', { name: /מוצאים את המילים/ }).click();
check("the teacher's words can be checked", (await page.locator('.dictl li').count()) === 3);
await page.fill('.dicton input', today(5));
await page.getByRole('button', { name: /✔ שמירה/ }).click();
await unlock(page);
check('a daily reminder for the phone', (await page.locator('#dict a[href*="calendar.google.com"]').count()) === 1);
await go('');
check('the home screen reminds of the dictation', (await page.locator('#dictn').innerText()).includes('עוד 5 ימים'));
await go('#heb-dict-learn');
check("the lesson shows the teacher's words", (await page.locator('.wl').first().innerText()).includes('שָׁלוֹם'));
await go('#report');
await page.locator('#dict').getByRole('button', { name: /מחיקה/ }).click();
await unlock(page);
check('a dictation can be removed', (await page.locator('#dict textarea').count()) === 1);
// the grade, in the player's menu: a wrong answer to the parents' lock keeps it, the right one changes it
for (const right of [false, true]) {
  await go('');
  await pickGrade(page, 3, right);
  check(
    `the lock ${right ? 'opens with the right answer' : 'stays shut on a wrong answer'}`,
    (await page.evaluate(() => me().gr)) === (right ? 3 : 1),
  );
}
// players: a second player, switching with the code, deleting behind the lock
await go('#players');
await page.click('.lotto');
await unlock(page);
await signUp(page, { name: 'שני', sex: 'f', gr: 2, code: [5, 6, 7, 8] });
await go('#players');
await page.locator('.hc').first().click();
await typeCode(page, [9, 9, 9, 9]);
await wait(200);
await typeCode(page);
await wait(600);
check('switching player asks for the code', (await page.evaluate(() => me().name)) === 'סיור');
await go('#players');
await page.locator('.hc').nth(1).click();
await page.click('.pcard .x');
await page.click('.pcard .x');
await unlock(page);
check(
  'a player is deleted behind the lock',
  await page.evaluate(() => !JSON.parse(localStorage.hmf1).players.some((p) => p.name === 'שני')),
);
await go('#players');
await page.locator('.hc').first().click();
await typeCode(page);
await wait(600);

// five days of practice this week open the treasure chest
const owned = await page.evaluate(() => {
  const p = me(),
    sun = new Date();
  sun.setHours(12, 0, 0, 0);
  sun.setDate(sun.getDate() - sun.getDay());
  for (let d = 0; d < 5; d++) p.hist.push({ sub: 'math', tp: 'add', l: 1, s: 90, t: +sun + d * 864e5 });
  p.chest = undefined;
  save();
  return p.squishies.length;
});
await go('#shop');
await go('');
await page.click('.mechip.ready');
await page.click('#chest.ready');
await wait(300);
check('the weekly chest gives a squishy', (await page.evaluate(() => me().squishies.length)) === owned + 1);

await page.click('.mechip');
await page.click('#chest');
check(
  'the opened chest tells when the next one comes',
  (await page.locator('.toast').innerText()).includes('יום ראשון'),
);

// the other screens
for (const h of ['#shop', '#report', '#cert', '#players', '#daily', '#time', '#a11y']) {
  await go(h);
  await wait(400);
  check(`${h} opens`, (await page.locator('#app').innerHTML()).length > 200);
}
await set({ gr: 4 });
// the daily path: a stop opens its round, and the path shows it done
await go('#daily');
const stop = await page.locator('.path a').first().getAttribute('href');
const [, ps, pt] = stop.split(/[#-]/);
check('a daily-path stop plays a full round', await play(page, ps, pt, 0));
await go('#daily');
check('the daily path marks the stop done', (await page.locator('.path li.done').count()) >= 1);
// the topic of the week, chosen behind the parents' lock
await go('#report');
await page.selectOption('.focus select', { index: 1 });
await page.click('.focus button');
await unlock(page);
check('a parent sets the topic of the week', await page.evaluate(() => !!me().focus && !me().path));
await go('#daily');
check(
  'the topic of the week leads the daily path',
  (await page.locator('.path li small').first().textContent()).includes('נושא השבוע'),
);
// backup: save a file, then open it again (behind the lock)
await go('#report');
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#bksave')]);
const saved = await (await dl.createReadStream()).toArray();
await takeCoverage(); // opening it reloads the page
page.once('dialog', (d) => d.accept());
await page.setInputFiles('#bkload', {
  name: 'backup.json',
  mimeType: 'application/json',
  buffer: Buffer.concat(saved),
});
await unlock(page).catch(() => {});
await page.waitForLoadState('load');
await wait(1500);
await signIn(page);
check('a saved backup opens again', await page.evaluate(() => me()?.name === 'סיור'));
await page.evaluate(() => loadContent());
await go('#report');
await page.setInputFiles('#bkload', {
  name: 'bad.json',
  mimeType: 'application/json',
  buffer: Buffer.from('{"app":"x"}'),
});
await wait(300);
check('a wrong file is turned away', (await page.locator('.gate').count()) === 0);
// the old lamp puts the light in the cabin out and on again
await go('#');
await page.click('.menub');
await page.click('#menu > .lamp');
check('the lamp puts the light out', await page.evaluate(() => document.documentElement.classList.contains('quiet')));
await page.click('#menu > .lamp');
check('and on again', await page.evaluate(() => !document.documentElement.classList.contains('quiet')));
await go('#shop');
await set({ coins: 500 });
await page.locator('.buy').first().click();
await wait(1200);
await page
  .locator('.flagd[open] button[value=""]')
  .click()
  .catch(() => {});
await go('#shop');
await page.click('.tabs button:last-child');
check('a bought squishy is in the collection', (await page.locator('.mineg button').count()) >= 1);
const kept = await page.locator('.mineg button').count();
await page.evaluate(() => {
  for (let i = 0; i < 10; i++) document.querySelector('.mineg button').click();
});
await wait(600);
await go('');
await go('#shop');
await page.click('.tabs button:last-child');
check('a burst squishy is gone for good', (await page.locator('.mineg button').count()) === kept - 1);

// coverage of the site's own source files
const cov = [...covSoFar, ...(await page.coverage.stopJSCoverage())].filter((e) =>
  /\/src\/(ui\/)?[\w-]+\.(ts|svelte)$/.test(new URL(e.url).pathname),
);
const gaps = [];
// a page reload (opening a backup) loads every file again: merge what ran before and after
const ran = new Map();
for (const e of cov) {
  // the source Vite serves ends with an inline source map: not code
  const end = e.source.indexOf('//# sourceMappingURL');
  const len = end < 0 ? e.source.length : end;
  const file = new URL(e.url).pathname.slice(5);
  const used = ran.get(file)?.used ?? new Uint8Array(len);
  const now = new Uint8Array(len);
  for (const f of e.functions)
    for (const r of f.ranges) now.fill(r.count > 0 ? 1 : 0, r.startOffset, Math.min(r.endOffset, len));
  for (let i = 0; i < len; i++) used[i] |= now[i];
  ran.set(file, { used, source: e.source, len });
}
const rows = [...ran].map(([file, { used, source, len }]) => {
  // the longest stretches that never ran, for TOUR_GAPS=1
  for (let i = 0; i < len;) {
    if (used[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j < len && !used[j]) j++;
    if (j - i > 80) gaps.push([j - i, file, source.slice(i, Math.min(j, i + 160)).replace(/\s+/g, ' ')]);
    i = j;
  }
  return [file, used.reduce((a, b) => a + b, 0), len];
});
if (process.env.TOUR_GAPS)
  for (const [n, f, code] of gaps.toSorted((a, b) => b[0] - a[0]).slice(0, Number(process.env.TOUR_GAPS) || 60))
    console.log(`${String(n).padStart(6)}  ${f}: ${code}`);
const tot = rows.reduce((a, r) => [a[0] + r[1], a[1] + r[2]], [0, 0]);
console.log('\ncode that ran, by file:');
for (const [f, n, all] of rows.toSorted((a, b) => a[1] / a[2] - b[1] / b[2]))
  console.log(`${String(Math.round((n / all) * 100)).padStart(4)}%  ${f}`);
const pct = Math.round((tot[0] / tot[1]) * 100);
check(`total coverage ${pct}%`, pct >= Number(process.env.COVER_MIN ?? 80));
check('no page errors', !errors.length, errors.slice(0, 5).join('\n'));

await finish(browser, vite);
