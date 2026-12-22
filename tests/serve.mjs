// Serves dist/ (what GitHub Pages serves) on a free local port, for the browser tests.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

export const ROOT = new URL('../dist/', import.meta.url).pathname;
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};
export function serveDist(root = ROOT) {
  const server = createServer(async (req, res) => {
    try {
      const path = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
      if (!path.startsWith(root)) throw new Error('outside root');
      const file = path.endsWith('/') ? join(path, 'index.html') : path;
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  }).listen(0);
  return { url: `http://localhost:${server.address().port}/index.html?e2e`, close: () => server.close() };
}
