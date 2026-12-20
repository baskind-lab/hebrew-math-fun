/** Entry point: the app (all screens), then the newer features, then the first render. */
// Fonts ship with the site (no requests to outside servers, works offline).
import '@fontsource-variable/rubik/wght.css';
import '@fontsource-variable/noto-sans-hebrew/wght.css';
import '@fontsource-variable/fredoka/wght.css';
import './app.ts';
import './haptics.ts';
import './a11y.ts';
import { render } from './app.ts';
import { applyZoom, setQuiet } from './core.ts';
import { loadContent } from './knowledge.ts';

// End-to-end tests (tests/smoke.mjs) open the page with ?e2e and drive it through these.
if (new URLSearchParams(location.search).has('e2e')) await import('./e2e-hooks.ts');

// Never shown inside another site's frame (clickjacking); GitHub Pages cannot send a frame-ancestors header.
if (window.top !== window.self) {
  document.documentElement.hidden = true;
  try {
    window.top!.location.href = location.href;
  } catch {}
}
applyZoom();
setQuiet();
render();
// the learn cards and question banks follow once the first screen is up
(globalThis.requestIdleCallback ?? setTimeout)(() => void loadContent());
