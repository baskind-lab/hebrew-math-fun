import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import subsetFont from 'subset-font';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Strict Content-Security-Policy for the built site: only our own scripts run (no inline JS,
// no eval), and nothing is loaded from other servers (fonts ship with the site). Added at build time so the dev server's
// hot-reload keeps working. Inline style="" attributes are still used by the UI.
const CSP = [
  "default-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval'", // the hand model (src/device/fingers.ts) is WebAssembly
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
  "require-trusted-types-for 'script'", // markup and scripts pass through src/trusted.ts
  'trusted-types default',
].join('; ');

/** What the Latin half of the fonts is used for: English words, digits and signs (they come with 200+ accented letters). */
const LATIN = String.fromCharCode(...Array.from({ length: 95 }, (_, i) => 32 + i)) + '\u00a0©°×÷·–—‘’“”•…→−≠≤≥';

// base './' keeps every URL relative, so the build works on GitHub Pages under /hebrew-math-fun/
// and on any other host or sub-folder without changes.
export default defineConfig({
  base: './',
  server: { port: 8765 },
  test: { dir: 'tests/unit' },
  // unit tests mount the real screens, as a browser does
  ...(process.env.VITEST && { resolve: { conditions: ['browser'] } }),
  // Fonts stay real files (never data: URLs), so the CSP can keep font-src 'self'; photos do not weigh on the scripts.
  build: {
    assetsInlineLimit: (file) => (/\.(woff2|webp)$/.test(file) ? false : undefined),
  },
  plugins: [
    svelte(),
    {
      name: 'csp',
      apply: 'build',
      // Right after <meta charset>, whatever its formatting; fail the build rather than ship without it.
      transformIndexHtml(html) {
        const out = html.replace(
          /<meta charset[^>]*>/,
          (m) =>
            `${m}\n<meta http-equiv="Content-Security-Policy" content="${CSP}">\n<meta name="referrer" content="no-referrer">`,
        );
        if (out === html) throw new Error('CSP: <meta charset> not found in index.html');
        return out;
      },
    },
    {
      name: 'small-fonts',
      apply: 'build',
      async generateBundle(_, bundle) {
        for (const f of Object.values(bundle))
          if (f.type === 'asset' && /-latin-.*\.woff2$/.test(f.fileName))
            f.source = await subsetFont(Buffer.from(f.source), LATIN, { targetFormat: 'woff2' });
      },
    },
    VitePWA({
      injectRegister: false, // src/update.ts registers it
      manifest: {
        name: 'לומדים בכיף!',
        short_name: 'לומדים בכיף',
        description: 'משחקי לימוד מטרום חובה עד כיתה ד׳ – מתמטיקה, שפה, אנגלית, תורה, מדע ומולדת',
        lang: 'he',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#3b2412',
        theme_color: '#5e3a1e',
        // the parent shares the teacher's message from WhatsApp straight into the dictation (main.ts reads it)
        share_target: { action: './', method: 'GET', params: { text: 'text' } },
        shortcuts: [
          { name: 'המסלול היומי', url: './#daily' },
          { name: 'מתרגלים להכתבה', url: './#heb-dict-play' },
        ],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Scripts, styles and words are cached up front so the app opens offline too; fonts are cached
        // once they are actually used.
        globPatterns: ['**/*.{js,css,html,svg,json,webp,mp3}'],
        // the view from the window is fetched in its season
        globIgnores: ['**/e2e-hooks-*.js', '**/vision_*.js', '**/{winter,spring,summer,autumn}-*.webp'],
        // the page itself comes from the network, so one visit is enough to get a new version;
        // the saved copy opens when there is no network (or it is very slow)
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: null,
        directoryIndex: '',
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: async ({ url }) => {
              const saved = () => caches.match('index.html', { ignoreSearch: true }) as Promise<Response>;
              // only the path goes out: what was shared into the site (?text=…) stays on the phone
              try {
                const slow = new Promise<never>((_, no) => setTimeout(no, 4000));
                const page = await Promise.race([fetch(url.pathname, { cache: 'no-cache' }), slow]);
                return page.ok ? page : await saved();
              } catch {
                return saved();
              }
            },
          },
          {
            urlPattern: ({ url }) => /\/(words|weather)\.json$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: { cacheName: 'words' },
          },
          {
            urlPattern: ({ url }) => /\.(woff2?|webp)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'fonts' },
          },
          {
            urlPattern: ({ url }) => url.pathname.endsWith('.ogg'),
            handler: 'CacheFirst',
            options: { cacheName: 'voice' },
          },
          {
            urlPattern: ({ url }) => /\/(vision|hand_landmarker)[^/]*$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'hands' },
          },
        ],
      },
    }),
  ],
});
