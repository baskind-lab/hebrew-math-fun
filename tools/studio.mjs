/** The studio where photographed models (Poly Haven, CC0) stand for their pictures: a page with three.js that reads files from one folder. */
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from '@playwright/test';
import { chrome } from '../playwright.config.mjs';

const TYPES = { '.js': 'text/javascript', '.gltf': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };

/** Opens the studio over `folder`, which holds node_modules/three and the models, each in a folder of its name. */
export async function studio(folder) {
  const browser = await chromium.launch(chrome(true)),
    page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e));
  await page.route('http://studio/**', async (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname),
      file = resolve(folder, `.${path}`);
    if (path === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: `<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/":"/node_modules/three/examples/jsm/"}}</script>`,
      });
    if (!file.startsWith(resolve(folder) + sep)) return route.abort();
    return route.fulfill({
      contentType: TYPES[extname(file)] ?? 'application/octet-stream',
      body: await readFile(file),
    });
  });
  await page.goto('http://studio/');
  await page.evaluate(async () => {
    const T = await import('three'),
      { GLTFLoader } = await import('three/loaders/GLTFLoader.js');
    /** A photographed model, `size` wide or tall (the larger), standing at x, z. Only the parts asked for, if any, each back in the middle, and glazed in a colour. */
    globalThis.photo = async (name, size, at = [0, 0, 0], turn = 0, parts, enamel) => {
      const { scene } = await new GLTFLoader().loadAsync(`/${name}/${name}.gltf`),
        it = new T.Group().add(...(parts?.map((i) => scene.children[i]) ?? [scene]));
      if (parts) for (const x of it.children) x.position.set(0, 0, 0);
      const g = new T.Group().add(it),
        box = new T.Box3().setFromObject(g),
        d = box.getSize(new T.Vector3()),
        mid = box.getCenter(new T.Vector3());
      it.position.set(-mid.x, -box.min.y, -mid.z);
      g.scale.setScalar(size / Math.max(d.x, d.y, d.z));
      g.position.set(...at);
      g.rotation.y = turn;
      if (enamel) g.traverse((m) => m.material?.color.set(enamel));
      return g;
    };
    /** A part of what is drawn on `canvas` ([left, top, width, height], in shares of it), as a file `w` pixels wide. */
    globalThis.picture = (canvas, w, quality, [x, y, dx, dy] = [0, 0, 1, 1]) => {
      const { width: W, height: H } = canvas,
        c = Object.assign(document.createElement('canvas'), { width: w, height: Math.round((w * dy * H) / (dx * W)) }),
        g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(canvas, x * W, y * H, dx * W, dy * H, 0, 0, c.width, c.height);
      return c.toDataURL('image/webp', quality);
    };
  });
  return { browser, page };
}
/** The file inside a data: address. */
export const fileOf = (url) => Buffer.from(url.split(',')[1], 'base64');
