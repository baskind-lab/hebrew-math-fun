/**
 * New versions without closing the app. A visit always opens the newest page (the service worker asks the network first,
 * see vite.config.ts); a phone that kept the site open in the background compares versions when it comes back to the
 * screen, and reloads at the next calm moment, never mid-game.
 */
const PLAYING = /^#(game|balloons|speed|memory)$/;
/** The page's own entry script: its name changes with every version. */
const entry = (html: string) => html.match(/<script type="module"[^>]* src="([^"]+)"/)?.[1];
const running = document.querySelector('script[type=module]')?.getAttribute('src');
let newer = false;

async function look() {
  try {
    const r = await fetch(`index.html?now=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return;
    const live = entry(await r.text());
    newer = !!live && live !== running;
    apply();
  } catch {} // offline: try again later
}
function apply() {
  // at most once a minute: a slow network may answer with the saved page, and that must not reload for ever
  if (!newer || PLAYING.test(location.hash) || Date.now() - Number(sessionStorage.getItem('reload')) < 60_000) return;
  sessionStorage.setItem('reload', String(Date.now()));
  location.reload();
}
if (import.meta.env.PROD) {
  void navigator.serviceWorker?.register('sw.js').catch(() => {});
  void look(); // a very slow network opened the saved page: the new one may be within reach by now
  addEventListener('hashchange', apply);
  addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void look());
  setInterval(() => void look(), 30 * 60_000);
}
