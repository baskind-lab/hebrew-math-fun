import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Strict Content-Security-Policy for the built site: only our own scripts run (no inline JS,
// no eval), and nothing is loaded from other servers (fonts ship with the site). Added at build time so the dev server's
// hot-reload keeps working. Inline style="" attributes are still used by the UI.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
].join('; ');

// base './' keeps every URL relative, so the build works on GitHub Pages under /hebrew-math-fun/
// and on any other host or sub-folder without changes.
export default defineConfig({
  base: './',
  server: { port: 8765 },
  // unit tests mount the real screens, as a browser does
  ...(process.env.VITEST && { resolve: { conditions: ['browser'] } }),
  // Fonts stay real files (never data: URLs), so the CSP can keep font-src 'self'.
  build: {
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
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
    VitePWA({
      injectRegister: false, // src/update.ts registers it, and switches to a new version at a calm moment
      registerType: 'prompt',
      includeAssets: ['icon.svg'],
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
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Scripts, styles and words are cached up front so the app opens offline too; the install icons
        // and the 3D library (only the shapes pages use it) are cached once they are actually used.
        globPatterns: ['**/*.{js,css,html,svg,json,webp}'],
        globIgnores: ['**/e2e-hooks-*.js', '**/solids3d-*.js'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith('/words.json'),
            handler: 'NetworkFirst',
            options: { cacheName: 'words' },
          },
          {
            urlPattern: ({ url }) => /\/solids3d-[\w-]+\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'solids3d' },
          },
          {
            urlPattern: ({ url }) => /\.woff2?$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'fonts' },
          },
        ],
      },
    }),
  ],
});
