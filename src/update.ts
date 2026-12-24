/**
 * New versions without closing the app. The site opens at once from the copy on the phone, and the service worker (see
 * vite.config.ts) fetches a newer one behind it; when it is all there, the page switches at the next calm moment, never
 * in the middle of a game, or of what a parent writes in the report.
 */
const BUSY = /^#(game|balloons|speed|memory|report)$/;
let newer = false;

function apply() {
  if (newer && !BUSY.test(location.hash)) location.reload();
}
async function keepUp(sw: ServiceWorkerContainer) {
  let first = !sw.controller; // the first visit has the newest version already
  sw.addEventListener('controllerchange', () => {
    newer = !first;
    first = false;
    apply();
  });
  const site = await sw.register('sw.js'),
    look = () => void site.update().catch(() => {}); // offline: try again later
  addEventListener('hashchange', apply);
  addEventListener('visibilitychange', () => document.visibilityState === 'visible' && look());
  setInterval(look, 30 * 60_000);
}
if (import.meta.env.PROD && navigator.serviceWorker) {
  void keepUp(navigator.serviceWorker).catch(() => {});
  void caches.delete('voice'); // the recordings of the voice before Noa, still kept on phones
}
