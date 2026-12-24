// Every kind of answer in a practice round, by its own controls: a wrong try is marked and explained, a right one moves on.
// Run: npm run e2e (after the build), or node tests/answers.mjs once dist/ exists.
import { check, endRound, finish, launch, openPage, signUp } from './browser.mjs';
import { serveDist } from './serve.mjs';

const server = serveDist(),
  browser = await launch(),
  { page, errors, wait, go, set } = await openPage(browser);
page.setDefaultTimeout(5000);
// speech recognition that hears what the test tells it
await page.addInitScript(() => {
  globalThis.HEARD = '';
  const Rec = class {
    start() {
      setTimeout(() => {
        this.onresult?.({ results: [[{ transcript: globalThis.HEARD }]] });
        this.onend?.();
      }, 30);
    }
  };
  for (const k of ['SpeechRecognition', 'webkitSpeechRecognition'])
    Object.defineProperty(globalThis, k, { value: Rec, configurable: true });
});
await page.goto(server.url);
await signUp(page);

/** Opens rounds of a topic until its question passes `ok` (a function run in the page). */
async function open(topic, ok) {
  for (let i = 0; i < 80; i++) {
    await go('', 50);
    await go(`${topic}-play`, 150);
    await page.waitForFunction(() => location.hash === '#game' && G?.q && !G.busy);
    if (await page.evaluate(ok)) return;
  }
  throw new Error(`${topic}: this kind of question never came up`);
}
const fb = () => page.locator('#fb').innerText();
const wrong = () => page.evaluate(() => G.wrong);
/** The answer was accepted: the squishy got a part and the next question opened. */
async function accepted(kind) {
  await page.waitForFunction(() => G.i === 1 && !G.busy, null, { timeout: 5000 }).catch(() => {});
  const [i, part] = [await page.evaluate(() => G.i), await page.locator('.sqlab').innerText()];
  check(`${kind}: a right answer moves on`, i === 1 && part.includes('נוסף'), part);
}
/** One kind of answer; a missing control fails that kind only. */
async function kind(name, run) {
  try {
    await run();
    await accepted(name);
  } catch (e) {
    check(name, false, e.message.split('\n')[0]);
  }
}
const right = () => page.evaluate(() => G.q.opts.findIndex((o) => o.v === G.q.ans));
const notRight = () => page.evaluate(() => G.q.opts.findIndex((o) => o.v !== G.q.ans));
const key = (k) => page.evaluate((key) => dispatchEvent(new KeyboardEvent('keydown', { key })), k);
const bare = (t) => t.normalize('NFD').replace(/[\u0591-\u05C7]/g, '');

await kind('choosing', async () => {
  await open('math-addsub', () => !G.q.type);
  await page
    .locator('.opt')
    .nth(await notRight())
    .click();
  check(
    'choosing: a wrong option is marked, and the level slips',
    (await page.locator('.opt.no').count()) === 1 && (await wrong()) === 1,
  );
  check('choosing: the way to solve waits behind its button', (await page.locator('.slate').count()) === 0);
  for (let n = 1; await page.locator('#how').count(); n++) {
    await page.click('#how');
    check(`the way to solve: tap ${n} shows step ${n}`, (await page.locator('.slate li').count()) === n);
  }
  const last = await page.locator('.slate li').last().innerText();
  check('the way to solve ends at the answer', last.includes(String(await page.evaluate(() => G.q.ans))), last);
  await page
    .locator('.opt')
    .nth(await right())
    .click();
});
await kind('choosing by voice', async () => {
  await open('heb-ksay', () => !!G.q.talk);
  await page.evaluate(() => (HEARD = 'קשקוש'));
  await page.click('#talk');
  await wait(200);
  check('choosing by voice: what was not understood is asked again', (await fb()).includes('לא שמעתי'));
  await page.evaluate(() => {
    const o = G.q.opts.find((x) => x.v === G.q.ans);
    HEARD = String(o.say ?? o.l ?? o.v);
  });
  await page.click('#talk');
});
await kind('typing', async () => {
  await open('heb-write', () => G.q.type === 'write' && !G.q.nik);
  await key('א');
  await key('Enter');
  check('typing: a wrong word is turned back', (await wrong()) === 1 && (await fb()).includes('נסו שוב'));
  await page.click('[data-hint]');
  check('typing: the hint shows the word', (await fb()) === (await page.evaluate(() => G.q.target)));
  await page.click('[data-bs]');
  for (const c of bare(await page.evaluate(() => G.q.target)))
    await page.locator(`.kb [data-k="${c}"]`).first().click();
  await page.click('[data-ok]');
});
await kind('nikud', async () => {
  await set({ lv: { 'heb-write': 10 } });
  await open('heb-write', () => G.q.type === 'write' && G.q.nik);
  const word = await page.evaluate(() => G.q.target.normalize('NFD'));
  for (const c of bare(word)) await page.locator(`.kb:not(.nik) [data-k="${c}"]`).first().click();
  await page.click('[data-ok]');
  check('nikud: letters alone are not enough', (await fb()).includes('בדקו את הניקוד'));
  await wait(700); // the word stops shaking
  let at = -1,
    dragged = false;
  for (const ch of word) {
    if (bare(ch)) {
      at++;
      continue;
    }
    // the first mark is dragged; for the others the letter is chosen and the mark tapped
    const mark = page.locator(`.nkk[data-k="${ch}"]`),
      letter = page.locator('.tc').nth(at);
    if (dragged) {
      if (!(await letter.evaluate((e) => e.classList.contains('sel')))) await letter.click();
      await mark.click();
    } else {
      await page.locator('#typed').evaluate((e) => e.scrollIntoView({ block: 'center' }));
      await wait(100);
      const [a, b] = [await mark.boundingBox(), await letter.boundingBox()],
        { height } = page.viewportSize();
      check('nikud: the word and the marks fit on a phone screen together', b.y > 0 && a.y + a.height < height);
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
      check(
        'nikud: the letter under a dragged mark lights up',
        (await page.locator('.tc.hov').getAttribute('data-ci')) === String(at),
      );
      await page.mouse.up();
      dragged = true;
    }
  }
  await page.click('[data-ok]');
});
await kind('building a sentence', async () => {
  await open('heb-sentence', () => G.q.type === 'order');
  const tap = async (words) => {
    for (const w of words) {
      const all = await page.locator('#tiles button').allInnerTexts();
      await page.locator('#tiles button').nth(all.indexOf(w)).click();
    }
  };
  const [good, bad] = await page.evaluate(() => {
    const perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm(a.toSpliced(i, 1)).map((r) => [x, ...r])));
    const good = G.q.alts[0].split(' ');
    return [good, perm(good).find((x) => !G.q.alts.includes(x.join(' ')))];
  });
  await tap(good.slice(0, 1));
  await page.locator('#line button').click();
  check('building a sentence: a word goes back when tapped', (await page.locator('#line button').count()) === 0);
  await tap(bad);
  check('building a sentence: a wrong order is turned back', (await wrong()) === 1 && !!(await fb()));
  await page.click('#how');
  check(
    'building a sentence: the help starts with its first word',
    (await page.locator('.slate').innerText()).includes(good[0]),
  );
  await page.click('[data-clr]');
  await tap(good);
});
await kind('a story in order', async () => {
  await open('tanakh-creation', () => G.q.scenes);
  const scenes = await page.evaluate(() => Object.keys(G.q.scenes)); // in their order
  const tap = async (list) => {
    for (const s of list) await page.locator('#tiles button', { hasText: s }).click();
  };
  await tap(scenes.toReversed());
  check('a story in order: from the end to the beginning is turned back', (await wrong()) === 1 && !!(await fb()));
  await page.click('[data-clr]');
  await tap(scenes);
});
await kind('paying', async () => {
  await open('fin-money', () => G.q.type === 'pay');
  const pay = async (left) => {
    for (const v of [100, 50, 20, 10, 5, 2, 1])
      while (left >= v && (await page.locator(`[data-add="${v}"]`).count())) {
        await page.click(`[data-add="${v}"]`);
        left -= v;
      }
  };
  const price = await page.evaluate(() => G.q.price);
  await pay(price);
  await page.locator('[data-rm]').first().click();
  await page.click('[data-pay]');
  check('paying: too little is turned back', (await wrong()) === 1 && (await fb()).includes('חסר'));
  await page.click('[data-clr]');
  await pay(price);
  await page.click('[data-pay]');
});
/** A line on the drawing pad, between points given as parts of its size. */
async function draw(...pts) {
  const b = await page.locator('#padink').boundingBox();
  await page.mouse.move(b.x + b.width * pts[0][0], b.y + b.height * pts[0][1]);
  await page.mouse.down();
  for (const [x, y] of pts.slice(1)) await page.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 8 });
  await page.mouse.up();
}
await kind('writing by hand', async () => {
  await open('heb-write', () => G.q.type === 'draw' && G.q.target.length > 1);
  await wait(500);
  await page.click('[data-chk]');
  check('writing by hand: an empty pad is pointed out', (await fb()).includes('עוד לא כתבתם'));
  await draw([0.3, 0.3], [0.6, 0.6]);
  await page.click('[data-undo]');
  await draw([0.3, 0.3], [0.6, 0.6]);
  await page.click('[data-chk]');
  check('writing by hand: the child compares with the answer', (await fb()).includes('הַתְּשׁוּבָה'));
  await page.click('[data-no]');
  check('writing by hand: "no" clears the pad to try again', (await wrong()) === 1 && !(await fb()));
  await draw([0.3, 0.3], [0.6, 0.6]);
  await page.click('[data-chk]');
  await page.locator('#fb button').first().click();
});
await kind('tracing a letter', async () => {
  await set({ lv: { 'heb-write': 1 } });
  await open('heb-write', () => G.q.type === 'draw' && G.q.mode === 'trace');
  await wait(500);
  await draw([0.02, 0.02], [0.1, 0.05]);
  await page.click('[data-chk]');
  check('tracing a letter: a line off the letter is turned back', (await wrong()) === 1 && !!(await fb()));
  await page.click('[data-clr]');
  // scribble over the letter alone: back and forth on its purple pixels (not the blue lines)
  const rows = await page.evaluate(() => {
    const c = document.querySelector('#padbg'),
      d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data,
      out = [];
    for (let y = 0; y < c.height; y += Math.round(c.height / 28)) {
      let from = -1;
      for (let x = 0; x <= c.width; x += 2) {
        const i = (y * c.width + x) * 4,
          on = x < c.width && d[i + 2] - d[i + 1] > 18 && d[i] > d[i + 1] && d[i] < 245;
        if (on && from < 0) from = x;
        if (!on && from >= 0) {
          if (x - from > 8) out.push([(from + 3) / c.width, (x - 3) / c.width, y / c.height]);
          from = -1;
        }
      }
    }
    return out;
  });
  for (const [a, b, y] of rows) await draw([a, y], [b, y]);
  await page.click('[data-chk]');
});
await kind('saying a word', async () => {
  await open('eng-esay', () => G.q.type === 'say');
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => (HEARD = 'zzz'));
    await page.click('#sayb');
    await wait(300);
  }
  check('saying a word: after two tries the child may move on', (await page.locator('#saynext').count()) === 1);
  await page.evaluate(() => (HEARD = G.q.ans));
  await page.click('#sayb');
});

// a whole round, answered with the number keys, is counted once
await set({ lv: {}, hist: [] });
await open('math-addsub', () => true);
for (let i = 0; i < 10; i++) {
  await page.waitForFunction((i) => G.i === i && !G.busy, i);
  if (await page.evaluate(() => !G.q.type)) await key(String(1 + (await right())));
  else await page.evaluate(() => correct());
}
await page.waitForSelector('.score');
check('a full round ends 10 of 10', (await page.locator('.score').innerText()).includes('10 מתוך 10'));
await wait(3200); // the celebration and the coins
const p = await page.evaluate(() => ({ hist: me().hist, lv: me().lv['math-addsub'], coins: me().coins }));
check('the round is written down once', p.hist.length === 1 && p.hist[0].s === 100);
check('ten right answers raise the level', p.lv > 3, String(p.lv));
await endRound(page);
check('showing the finish screen again does not count it again', (await page.evaluate(() => me().hist.length)) === 1);

check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
await finish(browser, server);
