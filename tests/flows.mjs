// Every way into practice and back out: from the board, a schoolbook, the daily path and a learn page,
// into a round, its finish screen, each game it opens, and back again – by the ✕, the back arrow and the phone's back button.
// Run: npm run e2e (after the build), or node tests/flows.mjs once dist/ exists.
import { bonus, check, endRound, finish, goIn, launch, openPage, signIn, signUp, today, typeCode } from './browser.mjs';
import { serveDist } from './serve.mjs';

const server = serveDist(),
  browser = await launch(),
  { page, errors, wait, go, set } = await openPage(browser);
const hash = () => page.evaluate(() => location.hash);
const backHref = () => page.locator('.top a.back').first().getAttribute('href');
/** Clicks `link` and waits for the new round it starts (not the one before it). */
const startRound = async (link) => {
  await page.evaluate(() => G && (G.old = true));
  await page.locator(link).first().click();
  await page.waitForFunction(() => location.hash === '#game' && G?.q && !G.old, null, { timeout: 5000 });
};
// sign up, grade ב, today's daily path done (so the games are open)
await page.goto(server.url);
await signUp(page);
await set({ quest: today() });

/**
 * From page `from`, the link `link` starts a round; ✕, every finish-screen game, and both ways back lead to `from`.
 * `games` lists the games the finish screen must offer.
 */
async function flow(name, from, link, games) {
  await go(from);
  await startRound(link);
  check(`${name}: "practise" opens the round at once`, true);
  check(`${name}: ✕ in the round leads back`, (await backHref()) === `#${from}`, await backHref());
  // the phone's back button: back where the child was, not into another round
  await page.goBack();
  await wait(400);
  check(`${name}: the phone's back button leads back`, (await hash()) === `#${from}`, await hash());

  await startRound(link);
  await endRound(page);
  check(`${name}: the finish screen's back arrow leads back`, (await backHref()) === `#${from}`, await backHref());
  check(`${name}: the finish screen offers one bonus game`, (await page.locator('[data-mode]').count()) === 1);

  for (const m of games) {
    check(`${name}: the bonus can be ${m}`, await bonus(page, m));
    await page.click(`.bonus[data-mode="${m}"]`, { force: true }); // it bounces
    await wait(500);
    check(`${name}: ${m} opens its own screen`, (await hash()) === `#${m}`, await hash());
    check(`${name}: ${m} leads back`, (await backHref()) === `#${from}`, await backHref());
    await page.locator('.top a.back').first().click();
    await wait(400);
    check(`${name}: leaving ${m} returns to the start`, (await hash()) === `#${from}`, await hash());
    // the next game starts from a fresh finish screen
    await startRound(link);
    await endRound(page);
  }
  // "again" starts a new round with the same way back
  await startRound('#again');
  check(`${name}: "again" keeps the way back`, (await backHref()) === `#${from}`, await backHref());
}

// every topic offers "learn" and "practise"; mixed practice only practises
for (const gr of [0, 1, 2, 3, 4, 5]) {
  await set({ gr });
  const subs = await page.evaluate(() => SUBJECTS.map((s) => s.id));
  const bad = [];
  for (const sub of subs) {
    await go(sub);
    bad.push(
      ...(await page.evaluate(() =>
        [...document.querySelectorAll('.topic')]
          .filter((c) => c.querySelector('a.play'))
          .filter((c) => {
            const learn = c.querySelector('a.learn[href$="-learn"]'),
              mix = c.querySelector('a.play').getAttribute('href').endsWith('-mix-play');
            return mix ? !!learn : !learn;
          })
          .map((c) => c.querySelector('a.play').getAttribute('href')),
      )),
    );
  }
  check(`stage ${gr}: every topic offers learn and practise`, !bad.length, bad.join(', '));
}
await set({ gr: 3 });

await flow('the board', 'math', 'a.play[href="#math-addsub-play"]', ['balloons', 'speed']);
// boards inside maths: "learn" opens their topics, "practise" a round of all of them mixed
for (const sub of ['fin', 'logic']) {
  await go('math');
  check(
    `${sub}: the card's "learn" opens its topics`,
    (await page.locator(`.topic a.learn[href="#${sub}"]`).count()) === 1,
  );
  await flow(`the ${sub} card`, 'math', `a.play[href="#${sub}-mix-play"]`, []);
}
await flow('a Shvilim book', 'books-math', '.bookc', ['balloons', 'speed']);
await flow('a Kesem ve-Haverim book', 'books-heb', '.bookc', ['speed']);
await flow('a learn page', 'math-addsub-learn', 'a.lgo', ['balloons', 'speed']);
// today's path is random, and some topics (writing) have no games: start it from a fixed topic
await set({ path: { d: today(), stops: [['new', 'math-addsub']] } });
await flow('the daily path', 'daily', '.path a', ['speed']);

// memory pairs: on the colours topic for the youngest
await set({ gr: 1 });
const pairs = await page.evaluate(() =>
  SUBJECTS.flatMap((s) =>
    topicsFor(s)
      .filter((t) => t.pairs && !t.mix)
      .map((t) => [s.id, t.id]),
  ),
);
check('a topic offers memory pairs', pairs.length > 0);
if (pairs.length) {
  const [s, t] = pairs[0];
  await flow('memory pairs', s, `a.play[href="#${s}-${t}-play"]`, ['speed', 'memory']);
}

// a story of the child's own, to its end: each page's question, then a choice
await go('story');
await page.click('a[href="#story-dragon"]');
await page.waitForSelector('.tale');
while (!(await page.locator('#again').count())) {
  while (await page.locator('.qpic').count()) {
    await page.locator('.opt:not(.ok, .no)').first().click();
    await wait(300);
  }
  await page.locator('.ways button').first().click();
}
check(
  'a story of my own is read to its end, which is kept',
  await page.evaluate(() => me().tales.length === 1 && me().tales[0].startsWith('dragon-')),
);
await page.click('header a.back, .top a.back');
check('the way back from a story is to the shelf', (await hash()) === '#story');

// the first screen: in through the door, or away on a journey
const trip = () => page.evaluate(() => me().trip);
await set({ trip: undefined });
await go('');
await page.click('.goout');
await page.click('.way.in');
await page.waitForSelector('.door');
check('the hero walks into the cabin', (await hash()) === '');
await go('outside');
await page.click('.way:not(.in)');
await page.waitForSelector('.subjects');
check('and out on a journey', (await hash()) === '#journey' && (await trip()).n === 0);
check('first it shows what will stand here', (await page.locator('.part').count()) === 10);
await page.locator('.part.next').waitFor();
check('then only the part to build now', (await page.locator('.part').count()) === 1);

/** A task in a subject, with so many questions right at the first try. */
async function task(subject, right) {
  await page.click(`[data-subject="${subject}"]`);
  await page.waitForFunction(() => window.G?.task && G.q && !G.done && location.hash === '#game');
  const at = await page.evaluate(() => [G.key.split('-')[0], G.n, G.l]);
  await page.evaluate((good) => {
    G.i = G.n - 1;
    G.good = good - 1;
    correct();
  }, right);
  await page.waitForSelector('.subjects, #newtrip');
  await wait(400);
  return at;
}
const [asked, questions, first] = await task('eng', 4);
check('a task is six questions in the subject chosen', asked === 'eng' && questions === 6);
check(
  'passed: a part stands, and there is one step less',
  (await trip()).n === 1 && (await page.locator('.steps .on').count()) === 1,
);
await task('math', 3);
check(
  'half right is not enough: the part breaks',
  (await trip()).n === 1 && (await page.locator('.part.broke').count()) === 1,
);
check('and the journey is part of the history', await page.evaluate(() => me().hist.at(-1).sub === 'math'));
await page.evaluate(() => (me().trip.n = 9));
const purse = await page.evaluate(() => me().coins);
await go('');
await go('journey');
const [, , last] = await task('eng', 6);
check('the tasks get harder on the way', last > first, `${first} → ${last}`);
check('the tenth part ends the journey, for coins', (await page.evaluate(() => me().coins)) >= purse + 50);
await page.click('.celebr', { timeout: 2000 }).catch(() => {});
const { build } = await trip();
await page.click('#newtrip');
check('the next journey builds something else', (await trip()).n === 0 && (await trip()).build !== build);

// a drawing gets up and moves into the cabin
await go('draw');
await page.click('#wake');
check('an empty sheet does not wake up', (await page.evaluate(() => me().pals ?? [])).length === 0);
const sheet = await page.locator('.sheet').boundingBox();
await page.mouse.move(sheet.x + 100, sheet.y + 100);
await page.mouse.down();
await page.mouse.move(sheet.x + 200, sheet.y + 250, { steps: 5 });
await page.mouse.up();
await page.click('#wake');
await page.waitForSelector('.doors .pal');
check('a drawing wakes up and lives in the cabin', await page.evaluate(() => me().pals[0].eyes.length === 2));

// before today's path the finish screen only says the games are coming
await set({ gr: 3, quest: '' });
await go('math');
await startRound('a.play[href="#math-addsub-play"]');
await endRound(page);
check(
  'the games stay closed before the daily path',
  (await page.locator('[data-mode]').count()) === 0 &&
    (await page.getByText('אחרי המסלול היומי נפתח כאן משחק בונוס').count()) === 1,
);
// a round opened from a shared link (no screen before it) leads home
await page.goto('about:blank');
await page.goto(server.url.replace('?e2e', '?e2e#math-sh5-play'));
await page.waitForFunction(() => window.G?.q, null, { timeout: 5000 });
check('a round opened from a link leads home', (await backHref()) === '#', await backHref());

// the logo is on every screen, and leads home even out of a round
for (const h of ['math', 'math-addsub-learn', 'math-addsub-play', 'report', 'shop', 'players']) {
  await go(h);
  await page.click('.top .logo');
  await wait(300);
  check(`the logo on #${h} leads home`, (await page.locator('.door').count()) > 0);
}
// signing out: as if nobody has signed in, and the player is still on the list
await page.click('.mechip');
await page.click('[data-exit]');
await wait(300);
check('after signing out the site asks who plays', (await page.locator('.pcard').count()) === 1);
await go('shop');
check('and no screen opens without a player', (await page.locator('.pcard').count()) === 1);

// a guest looks around without signing up: picks a grade, plays, and leaves nothing behind
await page.click('#guest');
await page.click('.reg [data-gr="2"]');
await wait(300);
check(
  'a guest gets in with one choice, the grade – to the screen asked for before',
  (await hash()) === '#shop' && (await page.evaluate(() => me().name === 'אורח' && me().gr === 2)),
);
await go('math');
await startRound('a.play[href="#math-addsub-play"]');
await endRound(page);
check('a guest can play a round', (await page.locator('#again').count()) === 1);
await page.reload();
await page.waitForSelector('.pcard');
check(
  'nothing of the guest is kept, and the real player is untouched',
  await page.evaluate(() => !me() && !localStorage.hmf1.includes('אורח')),
);

// whoever leaves the site, or leaves the phone lying, is signed out
await signIn(page);
await goIn(page);
await page.reload();
await page.waitForSelector('.door');
check('a refresh does not sign out', true);
const visit = await page.context().newPage();
await visit.clock.install();
await visit.goto(server.url);
await visit.waitForSelector('.pcard');
check('a new visit asks who plays', true);
await signIn(visit);
await visit.clock.fastForward(14 * 60_000);
check('14 quiet minutes do not sign out', (await visit.locator('.outside').count()) > 0);
await visit.clock.fastForward(2 * 60_000);
check('after 15 the site asks who plays', (await visit.locator('.pcard').count()) === 1);
// guessing a brother's code: after five wrong ones even the right one has to wait
await visit.locator('.pcard .hc').first().click();
for (let i = 0; i < 6; i++) {
  await typeCode(visit, i < 5 ? [9, 9, 9, 9] : [1, 2, 3, 4]);
  await visit.waitForTimeout(300);
}
check('five wrong codes make the next one wait', (await visit.locator('.fb').textContent()).includes('חצי דקה'));
await visit.clock.runFor(31_000);
await typeCode(visit);
await visit.waitForSelector('.outside');
check('and then the right code opens', true);

check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
await finish(browser, server);
