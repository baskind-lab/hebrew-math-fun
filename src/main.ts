/** Entry point: the app (all screens), what works on every screen, then the first render. */
import './haptics.ts';
import './a11y.ts';
import './fit.ts';
import './tilt.ts';
import './update.ts';
import { mount } from 'svelte';
import { go, render } from './app.ts';
import { S, applyZoom, keepData, watchIdle } from './core.ts';
import { shared } from './dictation.ts';
import { loadContent } from './knowledge.ts';
import Shelf from './ui/Shelf.svelte';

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
addEventListener('resize', () => applyZoom());
if (S.players.length) keepData(); // there is progress to lose
const foot = document.querySelector('.foot')!;
mount(Shelf, { target: foot, anchor: foot.firstElementChild! }); // above the copyright line, which closes the page
render();
watchIdle(() => go(''));
// the learn cards and question banks follow once the first screen is up
(globalThis.requestIdleCallback ?? setTimeout)(() => void loadContent());
