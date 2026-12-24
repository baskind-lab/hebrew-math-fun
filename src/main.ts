/** Entry point: the app (all screens), what works on every screen, then the first render. */
import './cabin/pictures.ts';
import './device/haptics.ts';
import './a11y.ts';
import './fit-text.ts';
import './cabin/tilt-depth.ts';
import './update.ts';
import { idle, onNewWidth } from './util.ts';
import { go, render, screens } from './app.ts';
import { S, applyZoom, keepData, shared, watchIdle } from './core.ts';

// End-to-end tests (tests/) open the page with ?e2e and drive it through these.
if (new URLSearchParams(location.search).has('e2e')) await import('./e2e-hooks.ts');

// Never shown inside another site's frame (clickjacking); GitHub Pages cannot send a frame-ancestors header.
if (window.top !== window.self) {
  document.documentElement.hidden = true;
  try {
    window.top!.location.href = location.href;
  } catch {}
}
// a message shared into the installed app (from WhatsApp): off the address bar, into the parents' dictation panel
const text = new URLSearchParams(location.search).get('text');
if (text) {
  shared.text = text.slice(0, 5000);
  history.replaceState(null, '', `${location.pathname}#report`);
}
applyZoom();
onNewWidth(applyZoom);
if (S.players.length) keepData(); // there is progress to lose
render();
watchIdle(() => go(''));
// the other screens come once the first is up, and after them the learn cards and question banks
void screens().then((s) => idle(s.getReady));
