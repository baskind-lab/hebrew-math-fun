/**
 * New versions without closing the app: a phone keeps the site open in the background, so it looks for an update
 * each time the site comes back to the screen (and every half hour), and switches at the next calm moment, never mid-game.
 */
import { registerSW } from 'virtual:pwa-register';

const PLAYING = /^#(game|balloons|speed|memory)$/;
let waiting = false;
const switchNow = registerSW({
  onNeedRefresh() {
    waiting = true;
    apply();
  },
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    const look = () => void reg.update().catch(() => {}); // offline: try again later
    setInterval(look, 30 * 60_000);
    addEventListener('visibilitychange', () => document.visibilityState === 'visible' && look());
  },
});
function apply() {
  if (waiting && !PLAYING.test(location.hash)) void switchNow(true); // reloads on the same screen
}
addEventListener('hashchange', apply);
