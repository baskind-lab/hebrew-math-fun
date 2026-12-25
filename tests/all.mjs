// Every check of the site, side by side, with the time each one took; what failed prints what it said.
// Run: npm run check, or only some: node tests/all.mjs types lint
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';

/** In this order: what a check needs (the build), and the long ones first, so the short ones fill the gaps. */
const CHECKS = {
  build: 'vite build',
  types:
    'tsc --noEmit --runExternalCode && svelte-check --tsconfig ./tsconfig.json --threshold warning --fail-on-warnings',
  lint: 'oxlint src tests tools && prettier --check src tests tools README.md',
  unused: 'knip',
  nikud: 'python3 -m doctest tools/nikud_sounds.py',
  unit: 'vitest run',
  weight: 'node tests/weight.mjs',
  tour: 'node tests/tour.mjs',
  flows: 'node tests/flows.mjs',
  smoke: 'node tests/smoke.mjs',
  answers: 'node tests/answers.mjs',
  devices: 'node tests/devices.mjs',
  looks: 'node tests/looks.mjs',
  links: 'node tests/links.mjs',
  voices: 'node tests/voices.mjs',
  leaks: 'node tests/leaks.mjs',
  update: 'node tests/update.mjs',
  speed: 'node tests/speed.mjs',
  toys: 'node tests/toys.mjs',
};
/** One check for each core: more of them slow each other down until a page is late and a test fails for nothing. */
const STAGES = [
  [['build', 'types', 'lint', 'unused', 'nikud', 'unit'], availableParallelism()],
  [
    ['weight', 'tour', 'flows', 'smoke', 'answers', 'devices', 'looks', 'links', 'voices', 'leaks', 'update'],
    availableParallelism(),
  ],
  [['speed', 'toys'], 1], // one measures time, the other draws in 3D without a graphics chip: each needs the whole computer
];
const wanted = process.argv.slice(2),
  secs = (from) => `${((Date.now() - from) / 1000).toFixed(0)}s`,
  start = Date.now();
let failed = 0;

const run = (name) =>
  new Promise((done) => {
    const from = Date.now(),
      p = spawn(CHECKS[name], { shell: true, env: { ...process.env, PATH: `node_modules/.bin:${process.env.PATH}` } }),
      said = [];
    for (const out of [p.stdout, p.stderr]) out.on('data', (d) => said.push(d));
    p.on('close', (code) => {
      if (code) {
        failed++;
        console.log(Buffer.concat(said).toString());
      }
      console.log(`${code ? '❌' : '✅'} ${name} ${secs(from)}`);
      done();
    });
  });
for (const [names, lanes] of STAGES) {
  const queue = names.filter((n) => !wanted.length || wanted.includes(n));
  await Promise.all(
    Array.from({ length: lanes }, async () => {
      while (queue.length) await run(queue.shift());
    }),
  );
  if (failed) break; // no point in walking a site that does not compile
}
console.log(`${failed ? `${failed} failed` : 'all passed'} in ${secs(start)}`);
process.exit(failed ? 1 : 0);
