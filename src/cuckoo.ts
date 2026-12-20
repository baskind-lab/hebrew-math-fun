/** A wooden cuckoo clock on the home wall: it keeps the real time and calls each quarter hour; a tap makes it call, say the time and open the Time subject. */
import { speak, still, tone } from './core.ts';
import { timeWords } from './games.ts';

const now = () => {
  const d = new Date();
  return [d.getHours() % 12 || 12, d.getMinutes()] as const;
};
const shingles = Array.from({ length: 4 }, (_, row) => {
  const y = 22 + row * 10,
    half = 14 + row * 14;
  return Array.from({ length: Math.ceil((half * 2) / 10) }, (_, i) => {
    const x = 60 - half + i * 10;
    return `<path d="M${x} ${y} a5 5 0 0 0 10 0" fill="none" stroke="#2e1a0b" stroke-width="1.2" opacity=".6"/>`;
  }).join('');
}).join('');
const ticks = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6,
    r1 = i % 3 ? 26 : 23;
  return `<line x1="${(60 + r1 * Math.sin(a)).toFixed(1)}" y1="${(110 - r1 * Math.cos(a)).toFixed(1)}" x2="${(60 + 28 * Math.sin(a)).toFixed(1)}" y2="${(110 - 28 * Math.cos(a)).toFixed(1)}" stroke="#3a2414" stroke-width="${i % 3 ? 1 : 2}"/>`;
}).join('');
const cone = (x: number, y: number) =>
  `<line x1="${x}" y1="150" x2="${x}" y2="${y}" stroke="#8a8a94" stroke-width="1.6" stroke-dasharray="2 1.4"/><ellipse cx="${x}" cy="${y + 9}" rx="5.5" ry="10" fill="#6b3f1a"/>${[0, 1, 2, 3].map((k) => `<path d="M${x - 5} ${y + 3 + k * 4} q5 4 10 0" fill="none" stroke="#3b2410" stroke-width="1"/>`).join('')}`;

/** The clock dresses for the season: snow and icicles in winter, flowers in spring, falling leaves in autumn. */
const flower = (x: number, y: number, c: string) =>
  `${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + 3 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(y + 3 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="2.4" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${y}" r="1.8" fill="#f2c14e"/>`;
const leaf = (x: number, y: number, r: number, c: string) =>
  `<path d="M0 0 q5-6 10 0 q-5 6-10 0Z" transform="translate(${x} ${y}) rotate(${r})" fill="${c}"/>`;
const SEASON = [
  // winter: Dec–Feb
  `<path d="M-2 57 L60 5 L122 57 L117 61 q-3 4-6 0 L60 14 L9 61 q-3 4-6 0Z" fill="#fbfdff" stroke="#c8d6e8" stroke-width=".8"/>${[14, 24, 96, 106].map((x, i) => `<path d="M${x - 2} 62 L${x} ${69 + (i % 2) * 4} L${x + 2} 62Z" fill="#e6f2ff" stroke="#a9c4e0" stroke-width=".5"/>`).join('')}<path d="M14 147 q8-5 16 0 M90 147 q8-5 16 0" stroke="#fbfdff" stroke-width="4" stroke-linecap="round"/>`,
  // spring: Mar–May
  `${flower(24, 143, '#f08fb4')}${flower(36, 145, '#fff')}${flower(96, 143, '#b98be0')}${flower(84, 145, '#f08fb4')}`,
  '',
  // autumn: Sep–Nov
  `${leaf(26, 46, 30, '#c8641e')}${leaf(88, 40, -20, '#d9a21e')}${leaf(100, 150, 60, '#a8442f')}${leaf(14, 152, -40, '#d9a21e')}`,
][Math.floor(((new Date().getMonth() + 1) % 12) / 3)];

const SVG = `<svg viewBox="0 0 120 212" aria-hidden="true">
<defs><linearGradient id="cqw" x1="0" x2="1"><stop offset="0" stop-color="#a8703a"/><stop offset=".5" stop-color="#c99158"/><stop offset="1" stop-color="#8a5a30"/></linearGradient></defs>
${cone(40, 168)}${cone(80, 176)}
<g class="cq-pend"><line x1="60" y1="150" x2="60" y2="190" stroke="#8a6420" stroke-width="2"/><circle cx="60" cy="194" r="10" fill="#d4a23a" stroke="#7a5214" stroke-width="2"/><path d="M55 194 q5-7 10 0 q-5 7-10 0Z" fill="#7a5214" opacity=".6"/></g>
<g filter="url(#lit3d)">
<rect x="16" y="50" width="88" height="100" rx="4" fill="url(#cqw)"/>
${[64, 78, 92, 106, 120, 134].map((y) => `<path d="M18 ${y} q20 2 42 0 t42 0" fill="none" stroke="#5a3519" stroke-width=".6" opacity=".35"/>`).join('')}
<path d="M12 146 h96 v6 q-6 6-12 0 q-6 6-12 0 q-6 6-12 0 q-6 6-12 0 q-6 6-12 0 q-6 6-12 0 q-6 6-12 0 q-6 6-12 0Z" fill="#6b4222"/>
<path d="M0 58 L60 8 L120 58 L110 62 L60 22 L10 62Z" fill="#4a2a12"/><path d="M10 58 L60 16 L110 58Z" fill="#5e3a1e"/>${shingles}
<path d="M54 10 q6-12 12 0" fill="#4f7d3a"/><path d="M60 8 q-12-6-14 4 q8 2 14-4Z M60 8 q12-6 14 4 q-8 2-14-4Z" fill="#5f8a4a"/><circle cx="60" cy="6" r="3" fill="#a8442f"/>
${SEASON}
<circle cx="60" cy="110" r="31" fill="#5a3519"/><circle cx="60" cy="110" r="28" fill="#fbf3df"/>${ticks}
<g font-family="Rubik Variable,sans-serif" font-weight="800" font-size="9" fill="#3a2414" text-anchor="middle"><text x="60" y="94">12</text><text x="80" y="113">3</text><text x="60" y="132">6</text><text x="40" y="113">9</text></g>
</g>
<rect x="48" y="58" width="24" height="24" rx="12" fill="#1a0d03"/>
<g class="cq-bird"><circle cx="60" cy="72" r="8" fill="#f2c14e"/><circle cx="57" cy="69" r="1.6" fill="#1a0d03"/><circle cx="63" cy="69" r="1.6" fill="#1a0d03"/><path d="M57 73 L60 79 L63 73Z" fill="#e07a2b"/><circle cx="54.5" cy="73" r="1.6" fill="#f0a090"/><circle cx="65.5" cy="73" r="1.6" fill="#f0a090"/><path d="M53 64 q7-6 14 0" fill="none" stroke="#c99a3a" stroke-width="2"/></g>
<rect class="cq-door l" x="48" y="58" width="12" height="24" rx="2" fill="#8a5a30" stroke="#3b2410" stroke-width=".8"/><rect class="cq-door r" x="60" y="58" width="12" height="24" rx="2" fill="#8a5a30" stroke="#3b2410" stroke-width=".8"/>
<g class="cq-h"><path d="M58.5 112 L60 92 L61.5 112Z" fill="#2e1a0b"/></g>
<g class="cq-m"><path d="M59.2 113 L60 85 L60.8 113Z" fill="#a8442f"/></g>
<circle cx="60" cy="110" r="3" fill="#c99a3a" stroke="#2e1a0b" stroke-width="1"/>
</svg>`;

/** Cuck-oo, cuck-oo. */
const cuckooCall = () =>
  tone([
    [784, 0.32],
    [622, 0.5],
    [784, 0.32],
    [622, 0.5],
  ]);

export const cuckooHTML = () => `<a class="cuckoo" href="#time"><span class="sr">זמן – שעון קוקיה</span>${SVG}</a>`;

/** Sets the hands to now and calls on the quarter hours while the clock is on screen; a tap calls, then goes in. */
export function wireCuckoo(el: HTMLAnchorElement) {
  let last = -1;
  const call = (say: boolean) => {
    cuckooCall();
    if (say) speak(timeWords(...now()));
    if (still()) return;
    el.classList.remove('call');
    void el.offsetWidth; // restart the animation
    el.classList.add('call');
  };
  const set = () => {
    if (!el.isConnected) return clearInterval(id);
    const [h, m] = now();
    el.style.setProperty('--h', `${(h % 12) * 30 + m / 2}deg`);
    el.style.setProperty('--m', `${m * 6}deg`);
    if (m % 15 === 0 && m !== last && last !== -1) call(false);
    last = m;
  };
  const id = setInterval(set, 10_000);
  set();
  el.onclick = (e) => {
    call(true);
    if (still() || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const h = location.hash;
    setTimeout(() => location.hash === h && (location.hash = 'time'), 1400);
  };
}

/* ---------- rest: after 20 minutes of practice the cuckoo calls for a short break ---------- */
const REST_MS = 20 * 60_000;
let since = Date.now();
/** Called when a round ends: true once the child has played 20 minutes since the last break. */
export function restDue(): boolean {
  if (Date.now() - since < REST_MS) return false;
  since = Date.now();
  cuckooCall();
  return true;
}
