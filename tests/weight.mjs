// What a phone must fetch before the home screen shows, compressed: it may not grow unnoticed. Run after `vite build`.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const MOST = { js: 180, css: 38 }; // KB
const html = readFileSync('dist/index.html', 'utf8');
const weight = { js: 0, css: 0 };
for (const [, file, kind] of html.matchAll(/(?:src|href)="[^"]*?(assets\/[^"]+\.(js|css))"/g))
  weight[kind] += gzipSync(readFileSync(`dist/${file}`)).length / 1024;
for (const kind in MOST) {
  console.log(`${kind}: ${weight[kind].toFixed(0)} KB of ${MOST[kind]}`);
  if (!weight[kind] || weight[kind] > MOST[kind]) process.exitCode = 1;
}
