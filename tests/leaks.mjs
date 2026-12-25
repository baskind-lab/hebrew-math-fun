// Memory: a child walks round the site again and again, and what the screens they left held must be let go.
// Run after the build: node tests/leaks.mjs
import { check, finish, launch, openPage, signUp } from './browser.mjs';
import { serveDist } from './serve.mjs';

const WALK = [
  '#outside',
  '#',
  '#math',
  '#math-addsub-learn',
  '#math-addsub-play',
  '#heb-write-play',
  '#mol-ilmap-learn',
  '#daily',
  '#story-dragon',
  '#draw',
  '#journey',
  '#shop',
  '#report',
  '#a11y',
];
const [WARM, ROUNDS] = [3, 6]; // what is kept on purpose (pictures, questions, sounds) is there after the first rounds
/** What one more round may leave behind: a leak of a screen leaves hundreds of elements, every time. */
const MOST = { Nodes: 60, JSEventListeners: 10, JSHeapUsedSize: 300_000 };

const server = serveDist(),
  browser = await launch(),
  { page, errors, go } = await openPage(browser);
await page.goto(server.url);
await signUp(page);
const devtools = await page.context().newCDPSession(page);
await devtools.send('Performance.enable');

const walk = async (rounds) => {
  for (let i = 0; i < rounds; i++) for (const h of WALK) await go(h, 250);
  await go('#', 1500);
  await devtools.send('HeapProfiler.collectGarbage');
  const { metrics } = await devtools.send('Performance.getMetrics');
  return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
};
const before = await walk(WARM),
  after = await walk(ROUNDS);
for (const [what, most] of Object.entries(MOST)) {
  const left = Math.round((after[what] - before[what]) / ROUNDS);
  check(`${what}: a round of ${WALK.length} screens leaves ${left} (${most} at most)`, left <= most);
}
check('no page errors', !errors.length, errors.join(' | '));
await finish(browser, server);
