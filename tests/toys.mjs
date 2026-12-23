// What draws with the graphics chip. The 3D characters: a picture comes alive and visitors come to the home screen. There is no graphics chip here, so each
// of them is slow: after a few drawings it must give way, and the page must stay quick.
import { check, finish, launch, openPage, signUp } from './browser.mjs';
import { serveDist } from './serve.mjs';

const server = serveDist(),
  browser = await launch({ webgl: true }),
  { page, errors, wait } = await openPage(browser),
  soon = (f, arg) =>
    page.waitForFunction(f, arg, { timeout: 30_000 }).then(
      () => true,
      () => false,
    );
/** Something is painted on the canvas. */
const painted = (where) =>
  soon((w) => {
    const c = document.querySelector(`${w} canvas`);
    return c?.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(Boolean);
  }, where);

await page.goto(server.url);
check('the chosen hero comes alive', await painted('.big-hero .alive'));
check('too slow: its picture is back', await soon(() => !document.querySelector('.alive, .big-hero canvas')));
await page.click('.heroes .hc:not(.on)');
await wait(2500);
check('and the next hero stays a picture', !(await page.$('.big-hero canvas')));

await page.reload(); // a new page tries again
await signUp(page);
check('a visitor comes, in 3D', await painted('#visitor'));
check('and leaves', await soon(() => !document.getElementById('visitor')));

// answering with fingers: the hand model loads under the page's security policy and looks at the camera (a test picture, no hand in it)
await page.context().grantPermissions(['camera']);
await page.evaluate(() => (location.hash = 'math-kadd-play'));
const warned = [];
page.on('console', (m) => m.type() === 'warning' && warned.push(m.text()));
await page.click('#fingers');
const looks = await soon(() => document.querySelector('.fingers b')?.textContent === '🖐️');
check('the camera looks for fingers', looks, looks ? '' : warned.join(' | '));
await page.click('#fingers');
check('and closes', !(await page.$('.fingers video')));
// a solid in the room: an emulated phone that looks down at a table
await page.addInitScript({ path: 'node_modules/iwer/build/iwer.min.js' });
await page.addInitScript(() => {
  const phone = new IWER.XRDevice(IWER.metaQuest3);
  phone.installRuntime({ forceInstall: true });
  phone.position.set(0, 1.3, 0);
  phone.quaternion.set(-0.3, 0, 0, 0.954);
  phone.installSEM(
    class {
      environmentCanvas = document.createElement('canvas');
      trackedPlanes = new Set();
      trackedMeshes = new Set();
      render() {}
      /** The table's top, wherever the phone looks. */
      computeHitTestResults = () => [new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0.7, -0.8, 1])];
    },
  );
  globalThis.phone = phone;
});
const words = (text) => soon((t) => document.querySelector('.ar-view p')?.textContent.includes(t), text);
await page.reload();
await page.evaluate(() => (location.hash = 'math-shapes-learn'));
await page.click('[data-solid="pyramid"] .toroom');
check('the phone finds the table', await words('להניח'));
await page.evaluate(async () => {
  const hand = phone.controllers.right;
  hand.updateButtonValue('trigger', 1);
  await new Promise((r) => setTimeout(r, 1500));
  hand.updateButtonValue('trigger', 0);
});
check('a tap stands the pyramid on it', await words('סופרים'));
await page.evaluate(() => document.querySelector('.ar-view button').click());
check('and back to the page', await soon(() => !document.querySelector('.ar-view')));
check('no page errors', !errors.length, errors.join(' | '));
await finish(browser, server);
