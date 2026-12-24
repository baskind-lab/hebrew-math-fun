// How the screens look: each is photographed and compared with its picture in tests/looks/, so nothing moves by accident.
// Run after the build: node tests/looks.mjs. When the design changed on purpose: npm run looks takes the pictures again.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { check, devices, finish, launch, openPage, signUp } from './browser.mjs';
import { serveDist } from './serve.mjs';

const update = process.argv.includes('--update');
const KNOWN = new URL('looks/', import.meta.url),
  FOUND = new URL('../.preview/looks/', import.meta.url); // what differs, to look at
const MOST = 0.004; // the part of a screen that may differ: letters are smoothed a little differently on each computer

const DEVICES = {
  phone: devices['Pixel 5'],
  computer: { viewport: { width: 1366, height: 768 } },
  'hot-phone': { ...devices['Pixel 5'], weather: { t: 31, code: 0 }, only: ['home'] },
};
const NOW = new Date('2026-01-14T10:00:00+02:00');
const SCREENS = {
  home: '#',
  maths: '#math',
  learn: '#math-addsub-learn',
  round: '#math-addsub-play',
  hebrew: '#heb',
  map: '#mol-ilmap-learn',
  daily: '#daily',
  stories: '#story',
  drawing: '#draw',
  outside: '#outside',
  journey: '#journey',
  shop: '#shop',
  report: '#report',
  accessibility: '#a11y',
};

/** The same day, the same luck: every run draws the same screens. */
const LUCK = () => {
  let seed;
  Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  globalThis.sameLuck = () => (seed = 7);
  globalThis.sameLuck();
};

/** Half-size pictures: `now` as a small file to keep, and the part of it that differs from `before`. */
const compare = (page, now, before) =>
  page.evaluate(
    async ([now, before]) => {
      const pixels = async (src, w, h, blur = 0) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = w ?? Math.round(img.width / 2);
        c.height = h ?? Math.round(img.height / 2);
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingQuality = 'high';
        ctx.filter = blur ? `blur(${blur}px)` : 'none';
        ctx.drawImage(img, 0, 0, c.width, c.height);
        return { c, img, d: ctx.getImageData(0, 0, c.width, c.height).data };
      };
      const a = await pixels(now),
        file = a.c.toDataURL('image/webp', 0.9);
      if (!before) return { file, off: 1 };
      const [b, again] = await Promise.all([before, file].map((f) => pixels(f, a.c.width, a.c.height, 2))); // both squeezed alike; blurred, letters weigh by where they are, not by how they are smoothed
      if (b.img.width !== a.c.width || b.img.height !== a.c.height) return { file, off: 1 };
      let off = 0;
      for (let i = 0; i < b.d.length; i += 4)
        if (Math.max(...[0, 1, 2].map((k) => Math.abs(again.d[i + k] - b.d[i + k]))) > 24) off++;
      return { file, off: off / (b.d.length / 4) };
    },
    [now, before],
  );

const url = (file, type) => `data:image/${type};base64,${file.toString('base64')}`;
const server = serveDist(),
  browser = await launch(),
  judge = await browser.newPage();
rmSync(FOUND, { recursive: true, force: true });
for (const dir of [KNOWN, FOUND]) mkdirSync(dir, { recursive: true });

await Promise.all(
  Object.entries(DEVICES).map(async ([device, { weather, only, ...options }]) => {
    const { page, go } = await openPage(browser, {
      ...options,
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
      locale: 'he-IL',
      timezoneId: 'Asia/Jerusalem',
    });
    await page.clock.setFixedTime(NOW);
    if (weather) await page.route('**/weather.json', (r) => r.fulfill({ json: { ...weather, at: +NOW } }));
    await page.addInitScript(LUCK);
    await page.goto(server.url);
    await signUp(page, { sex: 'f', gr: 3 });
    await go('#a11y'); // so that the first picture too is of a screen drawn anew, with the same luck
    for (const [name, hash] of Object.entries(SCREENS).filter(([name]) => !only || only.includes(name))) {
      await page.evaluate(() => {
        delete me().path; // every screen draws the day's path anew
        globalThis.sameLuck(); // what moved by itself meanwhile used some of it up
      });
      await go(hash, 900);
      await page.evaluate(() => document.fonts.ready);
      const shot = await page.screenshot({ animations: 'disabled', caret: 'hide' }),
        known = new URL(`${name}-${device}.webp`, KNOWN),
        { file, off } = await compare(
          judge,
          url(shot, 'png'),
          !update && existsSync(known) ? url(readFileSync(known), 'webp') : null,
        ),
        picture = Buffer.from(file.split(',')[1], 'base64');
      if (update) writeFileSync(known, picture);
      else {
        check(`${name} on a ${device} looks as it did`, off <= MOST, `${(off * 100).toFixed(2)}% differs`);
        if (off > MOST) writeFileSync(new URL(`${name}-${device}.webp`, FOUND), picture);
      }
    }
    await page.context().close();
  }),
);
await finish(browser, server);
