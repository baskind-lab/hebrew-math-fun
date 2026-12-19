/* Original picture scenes (400x300 SVG). Pieces of them are earned in the games. */
export const E = (x: number, y: number, s: number, ch: string) =>
  `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${ch}</text>`;
const SKY = (id: string, c1: string, c2: string) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="400" height="300" fill="url(#${id})"/>`;
function dots(n: number, seed: number, fill = '#fff') {
  let s = '',
    x = seed;
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++)
    s += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 300).toFixed(0)}" r="${(1 + r() * 2.2).toFixed(1)}" fill="${fill}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  return s;
}
function alien(cx: number, cy: number, body = '#4aa3ff', dark = '#2f6fd1') {
  return `<g>
<line x1="${cx - 25}" y1="${cy - 60}" x2="${cx - 50}" y2="${cy - 112}" stroke="${dark}" stroke-width="7" stroke-linecap="round"/><circle cx="${cx - 50}" cy="${cy - 116}" r="12" fill="#ff6fae"/>
<line x1="${cx + 25}" y1="${cy - 60}" x2="${cx + 50}" y2="${cy - 112}" stroke="${dark}" stroke-width="7" stroke-linecap="round"/><circle cx="${cx + 50}" cy="${cy + -116}" r="12" fill="#ffd23f"/>
<ellipse cx="${cx - 48}" cy="${cy + 112}" rx="26" ry="12" fill="${dark}"/><ellipse cx="${cx + 48}" cy="${cy + 112}" rx="26" ry="12" fill="${dark}"/>
<ellipse cx="${cx - 62}" cy="${cy + 70}" rx="16" ry="30" fill="${body}" transform="rotate(25 ${cx - 62} ${cy + 70})"/><ellipse cx="${cx + 62}" cy="${cy + 60}" rx="16" ry="32" fill="${body}" transform="rotate(-40 ${cx + 62} ${cy + 60})"/>
<ellipse cx="${cx}" cy="${cy + 72}" rx="58" ry="48" fill="${body}"/><ellipse cx="${cx}" cy="${cy + 80}" rx="36" ry="30" fill="#cfe9ff"/>
<circle cx="${cx}" cy="${cy}" r="66" fill="${body}"/>
<ellipse cx="${cx - 24}" cy="${cy - 6}" rx="19" ry="24" fill="#fff"/><ellipse cx="${cx + 24}" cy="${cy - 6}" rx="19" ry="24" fill="#fff"/>
<circle cx="${cx - 21}" cy="${cy - 2}" r="12" fill="#1b1250"/><circle cx="${cx + 27}" cy="${cy - 2}" r="12" fill="#1b1250"/>
<circle cx="${cx - 17}" cy="${cy - 7}" r="4" fill="#fff"/><circle cx="${cx + 31}" cy="${cy - 7}" r="4" fill="#fff"/>
<circle cx="${cx - 46}" cy="${cy + 22}" r="9" fill="#ff9ec7"/><circle cx="${cx + 46}" cy="${cy + 22}" r="9" fill="#ff9ec7"/>
<path d="M${cx - 22} ${cy + 28} Q${cx} ${cy + 50} ${cx + 22} ${cy + 28}" stroke="#1b1250" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
}
function rainbow(cx: number, cy: number, r: number) {
  const C = ['#ef4444', '#fb923c', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
  return C.map(
    (c, i) =>
      `<path d="M${cx - r + i * 12} ${cy} A${r - i * 12} ${r - i * 12} 0 0 1 ${cx + r - i * 12} ${cy}" stroke="${c}" stroke-width="12" fill="none"/>`,
  ).join('');
}
/** A picture to reveal or assemble: id, Hebrew name, SVG inside a 400×300 viewBox. */
export interface Scene {
  id: string;
  n: string;
  svg: () => string;
}
export const SCENES: Scene[] = [
  {
    id: 'alien',
    n: 'בלו – חבר מהחלל',
    svg: () =>
      SKY('gA', '#1b1250', '#5b2a9a') +
      dots(45, 7) +
      `<circle cx="335" cy="65" r="32" fill="#ffb347"/><ellipse cx="335" cy="65" rx="56" ry="11" fill="none" stroke="#ffe08a" stroke-width="6"/>` +
      alien(200, 150) +
      E(62, 230, 58, '🚀') +
      E(345, 235, 40, '⭐'),
  },
  {
    id: 'pinkie',
    n: 'פינקי – החברה של בלו',
    svg: () =>
      SKY('gP', '#ffd6ec', '#c3b5ff') +
      rainbow(200, 300, 190) +
      alien(200, 150, '#ff8fc8', '#e2559f') +
      E(60, 60, 44, '💖') +
      E(345, 70, 44, '✨') +
      E(340, 250, 50, '🌸'),
  },
  {
    id: 'mermaid',
    n: 'בת הים',
    svg: () =>
      SKY('gM', '#7dd3fc', '#1e40af') +
      dots(25, 3, '#e0f2fe') +
      `<path d="M0 260 Q100 240 200 262 T400 255 V300 H0Z" fill="#fde68a"/>` +
      E(200, 150, 150, '🧜‍♀️') +
      E(70, 90, 52, '🐠') +
      E(330, 110, 48, '🐙') +
      E(90, 265, 40, '🐚') +
      E(320, 265, 40, '🦀') +
      E(250, 50, 34, '🫧'),
  },
  {
    id: 'hero',
    n: 'גיבורת־על',
    svg: () =>
      SKY('gH', '#fb923c', '#7c3aed') +
      `<g fill="#312e81" opacity=".85"><rect x="10" y="170" width="60" height="130"/><rect x="80" y="130" width="50" height="170"/><rect x="280" y="150" width="55" height="150"/><rect x="345" y="110" width="50" height="190"/></g>` +
      E(200, 140, 150, '🦸‍♀️') +
      E(330, 50, 50, '⚡') +
      E(60, 60, 40, '⭐'),
  },
  {
    id: 'fairy',
    n: 'פיה ביער',
    svg: () =>
      SKY('gF', '#bbf7d0', '#15803d') +
      E(60, 190, 110, '🌳') +
      E(345, 180, 110, '🌳') +
      E(200, 130, 130, '🧚‍♀️') +
      E(110, 265, 50, '🍄') +
      E(290, 265, 50, '🍄') +
      E(300, 60, 40, '🦋') +
      E(90, 60, 34, '✨'),
  },
  {
    id: 'unicorn',
    n: 'חד־קרן בקשת',
    svg: () =>
      SKY('gU', '#e0f2fe', '#fbcfe8') +
      rainbow(200, 250, 180) +
      E(80, 250, 60, '☁️') +
      E(320, 250, 60, '☁️') +
      E(200, 180, 140, '🦄') +
      E(340, 60, 40, '✨'),
  },
  {
    id: 'castle',
    n: 'הנסיכה והדרקון',
    svg: () =>
      SKY('gC', '#a5b4fc', '#fde68a') +
      `<path d="M0 240 Q200 210 400 240 V300 H0Z" fill="#86efac"/>` +
      E(280, 150, 150, '🏰') +
      E(100, 190, 110, '👸') +
      E(90, 60, 70, '🐉') +
      E(350, 50, 40, '🌤️'),
  },
  {
    id: 'space',
    n: 'מסע לירח',
    svg: () =>
      SKY('gS', '#020617', '#1e3a8a') +
      dots(60, 11) +
      E(320, 80, 90, '🌙') +
      E(130, 160, 120, '👩‍🚀') +
      E(300, 220, 80, '🚀') +
      E(60, 50, 40, '🪐'),
  },
  {
    id: 'dino',
    n: 'ארץ הדינוזאורים',
    svg: () =>
      SKY('gD', '#fed7aa', '#fef3c7') +
      `<path d="M0 230 Q200 200 400 235 V300 H0Z" fill="#a3e635"/>` +
      E(320, 120, 110, '🌋') +
      E(160, 170, 150, '🦖') +
      E(50, 190, 90, '🌴') +
      E(360, 260, 40, '🥚'),
  },
  {
    id: 'panda',
    n: 'פנדה בבמבוק',
    svg: () =>
      SKY('gN', '#dcfce7', '#86efac') +
      E(50, 150, 120, '🎋') +
      E(350, 150, 120, '🎋') +
      E(200, 160, 160, '🐼') +
      E(200, 40, 40, '🌸'),
  },
  {
    id: 'party',
    n: 'מסיבת חתולים',
    svg: () =>
      SKY('gT', '#fce7f3', '#fbcfe8') +
      E(200, 170, 150, '🐱') +
      E(70, 80, 60, '🎈') +
      E(330, 80, 60, '🎈') +
      E(80, 250, 60, '🎂') +
      E(320, 250, 60, '🎁') +
      E(200, 40, 40, '🎀'),
  },
  {
    id: 'puppy',
    n: 'גור בגינה',
    svg: () =>
      SKY('gG', '#bae6fd', '#bbf7d0') +
      `<path d="M0 220 Q200 200 400 222 V300 H0Z" fill="#4ade80"/>` +
      E(200, 175, 150, '🐶') +
      E(60, 250, 50, '🌼') +
      E(340, 250, 50, '🌷') +
      E(330, 55, 60, '☀️') +
      E(80, 70, 40, '🦋'),
  },
];
