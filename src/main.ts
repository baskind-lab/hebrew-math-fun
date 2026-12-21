/** Entry point: fonts, the app (all screens), what works on every screen, then the first render. */
// Fonts ship with the site (no requests to outside servers, works offline).
import '@fontsource-variable/rubik/wght.css';
import '@fontsource-variable/noto-sans-hebrew/wght.css';
import '@fontsource-variable/fredoka/wght.css';
import './haptics.ts';
import './a11y.ts';
import './update.ts';
import { render } from './app.ts';
import { applyZoom, setQuiet } from './core.ts';
import { loadContent } from './knowledge.ts';

// End-to-end tests (tests/) open the page with ?e2e and drive it through these.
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
setInterval(setQuiet, 60_000); // bedtime comes on by itself at 19:00
render();
// the learn cards and question banks follow once the first screen is up
(globalThis.requestIdleCallback ?? setTimeout)(() => void loadContent());
