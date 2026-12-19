/**
 * 🎭 The video cast: drawn people (with legs, arms, faces that blink and breathe) and drawn
 * animals in one cartoon style. Plain SVG strings; the motion lives in style.css (.fig, .ani).
 * stories.ts routes its PERSON helper and many emoji through here, so every scene uses the cast.
 */

export interface Look {
  robe: string;
  hair?: string;
  skin?: string;
  /** Long hair or a head scarf instead of short hair. */
  woman?: boolean;
  scarf?: string;
  beard?: string;
  /** Long, flowing beard (elders). */
  longBeard?: boolean;
  sash?: string;
  staff?: boolean;
  crown?: boolean;
  priest?: boolean;
  angel?: boolean;
  arms?: 'down' | 'up' | 'wave';
}

const SHOE = '#5b3716';
const arm = (side: -1 | 1, pose: 'down' | 'up', robe: string, skin: string) => {
  const [hx, hy] = pose === 'up' ? [21 * side, -13] : [17 * side, 38];
  const mid = pose === 'up' ? `${21 * side} 4` : `${20 * side} 26`;
  return `<g class="arm ${side < 0 ? 'l' : 'r'}"><path d="M${11 * side} 14 Q${mid} ${hx} ${hy}" fill="none" stroke="${robe}" stroke-width="7" stroke-linecap="round"/><circle cx="${hx}" cy="${hy + (pose === 'up' ? -2 : 2)}" r="3.6" fill="${skin}"/></g>`;
};

/** A person standing on (x, y+58·s). */
export function figure(x: number, y: number, s: number, o: Look, cls = ''): string {
  const skin = o.skin ?? '#f2c9a0';
  const hair = o.hair ?? '#3b2412';
  const arms = o.arms ?? 'down';
  const delay = `animation-delay:${-((x * 7 + y * 3) % 40) / 10}s`;
  const hairBack = o.woman && !o.scarf ? `<path d="M-14 -10 Q-19 22 -11 30 H11 Q19 22 14 -10Z" fill="${hair}"/>` : '';
  const wings = o.angel
    ? `<g class="wing" fill="#fff" stroke="#e0e7ff" stroke-width="1.5"><path d="M-8 16 Q-40 -4 -34 30 Q-22 26 -8 28Z"/><path d="M8 16 Q40 -4 34 30 Q22 26 8 28Z"/></g>`
    : '';
  const top = o.scarf
    ? `<path d="M-15.5 -3 Q-17 -24 0 -24 Q17 -24 15.5 -3 L17 16 Q10 9 11.5 -4 Q9 -16 0 -16 Q-9 -16 -11.5 -4 Q-10 9 -17 16Z" fill="${o.scarf}"/><path d="M-11 -18 Q0 -23 11 -18" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>`
    : o.priest
      ? `<path d="M-13 -11 Q-14 -27 0 -27 Q14 -27 13 -11Z" fill="#f8fafc" stroke="#cbd5e1"/><rect x="-13" y="-15" width="26" height="4" fill="#3b82f6"/><rect x="-6" y="-14.5" width="12" height="3" rx="1" fill="#facc15"/>`
      : `<path d="M-13 -7 Q-14 -21 0 -21 Q14 -21 13 -7 Q9 -15 0 -15 Q-9 -15 -13 -7Z" fill="${hair}"/>`;
  const beard = o.beard
    ? `<path d="M-11.5 -5 Q-13 ${o.longBeard ? 22 : 12} 0 ${o.longBeard ? 26 : 15} Q13 ${o.longBeard ? 22 : 12} 11.5 -5 Q9 4 0 5 Q-9 4 -11.5 -5Z" fill="${o.beard}"/>`
    : '';
  const extras = [
    o.crown
      ? `<path d="M-10 -19 L-10 -29 L-5 -23 L0 -31 L5 -23 L10 -29 L10 -19Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/>`
      : '',
    o.angel
      ? `<ellipse class="v-glow" cx="0" cy="-25" rx="11" ry="3.5" fill="none" stroke="#facc15" stroke-width="2.5"/>`
      : '',
    o.priest
      ? `<rect x="-7" y="17" width="14" height="13" rx="2" fill="#facc15"/>${[0, 1, 2, 3].map((i) => `<circle cx="${-3.5 + (i % 2) * 7}" cy="${20.5 + Math.floor(i / 2) * 6}" r="2" fill="${['#ef4444', '#22c55e', '#3b82f6', '#a855f7'][i]}"/>`).join('')}`
      : '',
  ].join('');
  const staff = o.staff
    ? `<line class="staff" x1="19" y1="-14" x2="23" y2="58" stroke="#7c4a1e" stroke-width="3.2" stroke-linecap="round"/>`
    : '';
  return `<g transform="translate(${x} ${y}) scale(${s})" class="${cls}"><g class="fig" style="${delay}">
  <ellipse cx="0" cy="58" rx="20" ry="4.5" fill="#000" opacity=".16"/>${wings}
  <g class="leg l"><rect x="-8" y="40" width="6" height="16" rx="3" fill="${skin}"/><ellipse cx="-6.5" cy="57" rx="6" ry="2.8" fill="${SHOE}"/></g>
  <g class="leg r"><rect x="2" y="40" width="6" height="16" rx="3" fill="${skin}"/><ellipse cx="6.5" cy="57" rx="6" ry="2.8" fill="${SHOE}"/></g>
  ${hairBack}<g class="body">
  <path d="M-12 11 Q0 5 12 11 L17 50 Q0 55 -17 50Z" fill="${o.robe}"/>
  <path d="M5 8 Q11 9 12 11 L17 50 Q11 53 6 53Z" fill="#000" opacity=".14"/><path d="M-10 15 L-14 47" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>
  <path d="M-15 31 Q0 35 15 31" fill="none" stroke="${o.sash ?? '#00000033'}" stroke-width="4"/><path d="M-5 9 L0 17 L5 9" fill="#000" opacity=".15"/>
  ${arm(-1, arms === 'up' ? 'up' : 'down', o.robe, skin)}${arm(1, arms === 'down' ? 'down' : 'up', o.robe, skin)}${staff}${extras}
  <rect x="-3.5" y="2" width="7" height="8" fill="${skin}"/><rect x="-3.5" y="2" width="7" height="3" fill="#000" opacity=".1"/>
  <g class="head"><circle cx="-12.5" cy="-5" r="3" fill="${skin}"/><circle cx="12.5" cy="-5" r="3" fill="${skin}"/>
  <circle cy="-6" r="12.5" fill="${skin}"/><circle cx="-4" cy="-11" r="5" fill="#fff" opacity=".18"/>${top}${beard}
  <path d="M-7 -10.5 Q-4.5 -12 -2 -10.5 M2 -10.5 Q4.5 -12 7 -10.5" stroke="${o.scarf || o.priest ? '#3b2412' : hair}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <g class="blink" style="${delay}"><ellipse cx="-4.5" cy="-6" rx="2" ry="2.5" fill="#1f2340"/><ellipse cx="4.5" cy="-6" rx="2" ry="2.5" fill="#1f2340"/><circle cx="-3.8" cy="-6.9" r=".75" fill="#fff"/><circle cx="5.2" cy="-6.9" r=".75" fill="#fff"/></g>
  <path d="M0 -4 q1.6 2 -.2 3" stroke="#d29a74" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <circle cx="-7.5" cy="-1" r="2.4" fill="#fb7185" opacity=".35"/><circle cx="7.5" cy="-1" r="2.4" fill="#fb7185" opacity=".35"/>
  <path d="M-3.2 1.5 Q0 4.3 3.2 1.5" stroke="#9f1239" stroke-width="1.5" fill="${o.beard ? '#9f1239' : 'none'}" stroke-linecap="round"/></g></g></g></g>`;
}

/** The recurring characters, so each one looks the same in every video. */
export const LOOKS = {
  noah: { robe: '#8b5a2b', hair: '#e5e7eb', beard: '#f8fafc', longBeard: true, staff: true, sash: '#d6a15a' },
  moshe: { robe: '#7c3aed', hair: '#e5e7eb', beard: '#f1f5f9', longBeard: true, staff: true, sash: '#fbbf24' },
  aharon: { robe: '#f8fafc', hair: '#9ca3af', beard: '#d1d5db', priest: true, sash: '#3b82f6' },
  king: { robe: '#b91c1c', hair: '#1f2937', beard: '#1f2937', crown: true, sash: '#facc15' },
  angel: { robe: '#f8fafc', hair: '#fcd34d', angel: true, arms: 'up', sash: '#bae6fd' },
} satisfies Record<string, Look>;

/* ---------------- animals (feet on y = 0, about 40 units tall, facing left) ---------------- */
const legs = (xs: number[], top: number, c: string, w = 4) =>
  xs.map((x) => `<rect class="hoof" x="${x}" y="${top}" width="${w}" height="${-top}" rx="1.5" fill="${c}"/>`).join('');
const eye = (x: number, y: number, r = 1.8) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#1f2340"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.35}" fill="#fff"/>`;

const ANIMALS: Record<string, string> = {
  sheep: `${legs([-12, -5, 5, 12], -10, '#334155')}${[-12, -4, 4, 12, -8, 0, 8].map((x, i) => `<circle cx="${x}" cy="${i < 4 ? -16 : -23}" r="8" fill="#fff" stroke="#e2e8f0"/>`).join('')}<ellipse cx="-19" cy="-20" rx="6" ry="7.5" fill="#334155"/><ellipse cx="-24" cy="-23" rx="3" ry="1.5" fill="#334155"/>${eye(-20.5, -21, 1.3)}`,
  goat: `${legs([-12, -5, 5, 12], -10, '#57534e')}<ellipse cx="0" cy="-18" rx="16" ry="9" fill="#a16207"/><path d="M-14 -22 L-20 -34" stroke="#a16207" stroke-width="7" stroke-linecap="round"/><ellipse cx="-22" cy="-34" rx="6" ry="5" fill="#a16207"/><path d="M-20 -38 Q-16 -46 -12 -44 M-24 -38 Q-24 -46 -20 -46" stroke="#57534e" stroke-width="2" fill="none"/><path d="M-25 -30 L-24 -24" stroke="#e7e5e4" stroke-width="2.5"/>${eye(-23, -35, 1.2)}`,
  cow: `${legs([-14, -6, 6, 14], -12, '#334155', 5)}<rect x="-18" y="-30" width="36" height="20" rx="9" fill="#f8fafc" stroke="#cbd5e1"/><circle cx="-4" cy="-22" r="5" fill="#1f2937"/><circle cx="9" cy="-25" r="4" fill="#1f2937"/><ellipse cx="-22" cy="-30" rx="7" ry="8" fill="#f8fafc" stroke="#cbd5e1"/><ellipse cx="-24" cy="-24" rx="6" ry="4" fill="#fda4af"/><path d="M-27 -37 Q-31 -42 -28 -44 M-17 -37 Q-13 -42 -16 -44" stroke="#d6d3d1" stroke-width="2.5" fill="none"/>${eye(-23, -32, 1.3)}`,
  camel: `${legs([-12, -4, 6, 13], -18, '#a16207', 3.5)}<path d="M-16 -18 Q-16 -30 -6 -32 Q0 -44 6 -32 Q14 -30 16 -18Z" fill="#d6a15a"/><path d="M-14 -24 Q-22 -30 -22 -40" stroke="#d6a15a" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="-25" cy="-41" rx="6" ry="4" fill="#d6a15a"/>${eye(-25, -42, 1.2)}<path d="M16 -24 q4 4 2 8" stroke="#a16207" stroke-width="2" fill="none"/>`,
  horse: `${legs([-13, -6, 6, 13], -14, '#78350f', 4)}<ellipse cx="0" cy="-22" rx="17" ry="9" fill="#a16207"/><path d="M-12 -26 L-20 -40" stroke="#a16207" stroke-width="8" stroke-linecap="round"/><ellipse cx="-24" cy="-40" rx="7" ry="4.5" fill="#a16207" transform="rotate(20 -24 -40)"/><path d="M-17 -44 Q-12 -38 -10 -28" stroke="#451a03" stroke-width="3" fill="none"/><path d="M17 -24 Q24 -18 21 -8" stroke="#451a03" stroke-width="3" fill="none"/>${eye(-23, -42, 1.2)}`,
  donkey: `${legs([-13, -6, 6, 13], -12, '#57534e', 4)}<ellipse cx="0" cy="-20" rx="16" ry="9" fill="#9ca3af"/><path d="M-11 -24 L-18 -34" stroke="#9ca3af" stroke-width="8" stroke-linecap="round"/><ellipse cx="-22" cy="-35" rx="7" ry="5" fill="#9ca3af"/><ellipse cx="-26" cy="-33" rx="3.5" ry="2.5" fill="#e5e7eb"/><ellipse cx="-17" cy="-46" rx="2" ry="7" fill="#9ca3af" transform="rotate(-15 -17 -46)"/><ellipse cx="-21" cy="-46" rx="2" ry="7" fill="#6b7280" transform="rotate(-30 -21 -46)"/>${eye(-21, -37, 1.2)}`,
  lion: `${legs([-12, -5, 5, 12], -10, '#d97706', 4.5)}<ellipse cx="2" cy="-18" rx="16" ry="9" fill="#f59e0b"/><path d="M17 -20 Q26 -26 24 -32" stroke="#f59e0b" stroke-width="2.5" fill="none"/><circle cx="24" cy="-33" r="2.5" fill="#b45309"/><circle cx="-14" cy="-26" r="12" fill="#b45309"/><circle cx="-15" cy="-26" r="8" fill="#fbbf24"/>${eye(-18, -28, 1.3)}${eye(-12, -28, 1.3)}<ellipse cx="-15" cy="-23" rx="2" ry="1.4" fill="#451a03"/>`,
  elephant: `${legs([-14, -6, 6, 13], -14, '#64748b', 7)}<ellipse cx="2" cy="-26" rx="20" ry="15" fill="#94a3b8"/><circle cx="-17" cy="-30" r="10" fill="#94a3b8"/><ellipse cx="-11" cy="-30" rx="7" ry="9" fill="#cbd5e1"/><path d="M-25 -28 Q-30 -14 -24 -6" stroke="#94a3b8" stroke-width="5.5" fill="none" stroke-linecap="round"/>${eye(-20, -33, 1.4)}`,
  giraffe: `${legs([-10, -4, 5, 11], -16, '#d97706', 3.5)}<ellipse cx="0" cy="-22" rx="14" ry="8" fill="#fbbf24"/><path d="M-9 -26 L-16 -54" stroke="#fbbf24" stroke-width="7" stroke-linecap="round"/><ellipse cx="-20" cy="-56" rx="7" ry="4" fill="#fbbf24"/><path d="M-17 -60 v-4 M-13 -60 v-4" stroke="#92400e" stroke-width="2"/>${[
    [-4, -22],
    [5, -20],
    [-12, -38],
    [0, -26],
    [-14, -46],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#b45309"/>`)
    .join('')}${eye(-21, -57, 1.2)}`,
  rabbit: `<ellipse cx="2" cy="-9" rx="11" ry="8" fill="#e5e7eb"/><circle cx="12" cy="-10" r="3" fill="#fff"/><circle cx="-8" cy="-16" r="7" fill="#e5e7eb"/><ellipse cx="-10" cy="-30" rx="2.5" ry="9" fill="#e5e7eb"/><ellipse cx="-5" cy="-30" rx="2.5" ry="9" fill="#e5e7eb"/><ellipse cx="-10" cy="-30" rx="1" ry="6" fill="#fda4af"/>${eye(-11, -17, 1.2)}<circle cx="-14" cy="-14" r="1.2" fill="#fb7185"/>`,
  dove: `<g class="flap"><path d="M-2 -22 Q8 -40 18 -30 Q10 -24 2 -18Z" fill="#e2e8f0"/></g><ellipse cx="0" cy="-16" rx="13" ry="8" fill="#fff" stroke="#e2e8f0"/><path d="M12 -16 L22 -20 L21 -11Z" fill="#fff" stroke="#e2e8f0"/><circle cx="-11" cy="-21" r="6" fill="#fff" stroke="#e2e8f0"/><path d="M-17 -21 L-22 -19 L-17 -18Z" fill="#f59e0b"/>${eye(-12, -22, 1.2)}`,
  bird: `<g class="flap"><path d="M-2 -20 Q6 -36 14 -28 Q8 -22 2 -16Z" fill="#2563eb"/></g><ellipse cx="0" cy="-14" rx="11" ry="7.5" fill="#3b82f6"/><ellipse cx="-2" cy="-11" rx="6" ry="4" fill="#fde68a"/><path d="M10 -15 L19 -19 L18 -10Z" fill="#1d4ed8"/><circle cx="-9" cy="-19" r="5.5" fill="#3b82f6"/><path d="M-14 -19 L-19 -17 L-14 -16Z" fill="#f59e0b"/>${eye(-10, -20, 1.1)}`,
  fish: `<path d="M14 -14 L26 -22 L24 -14 L26 -6Z" fill="#f97316"/><ellipse cx="0" cy="-14" rx="16" ry="10" fill="#fb923c"/><path d="M-2 -23 Q4 -30 10 -22" fill="#f97316"/><path d="M2 -20 Q6 -14 2 -8" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>${eye(-9, -16, 1.6)}`,
  snake: `<path d="M22 -4 Q10 -14 0 -6 Q-10 2 -16 -10 Q-20 -20 -12 -26" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round"/><path d="M22 -4 Q10 -14 0 -6 Q-10 2 -16 -10" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="3 5"/><ellipse cx="-12" cy="-29" rx="7" ry="5" fill="#16a34a"/>${eye(-14, -31, 1.2)}<path d="M-19 -28 l-4 1 m4 -1 l-4 -1" stroke="#ef4444" stroke-width="1"/>`,
  frog: `<ellipse cx="0" cy="-9" rx="14" ry="9" fill="#22c55e"/><ellipse cx="0" cy="-6" rx="9" ry="5" fill="#bbf7d0"/><circle cx="-6" cy="-18" r="5" fill="#22c55e"/><circle cx="6" cy="-18" r="5" fill="#22c55e"/>${eye(-6, -18, 2.2)}${eye(6, -18, 2.2)}<path d="M-5 -10 Q0 -7 5 -10" stroke="#14532d" stroke-width="1.4" fill="none"/><ellipse cx="-13" cy="-1" rx="5" ry="2" fill="#16a34a"/><ellipse cx="13" cy="-1" rx="5" ry="2" fill="#16a34a"/>`,
  baby: `<ellipse cx="0" cy="-10" rx="15" ry="9" fill="#bae6fd" stroke="#7dd3fc"/><circle cx="-12" cy="-14" r="8" fill="#f2c9a0"/><path d="M-19 -17 Q-12 -25 -5 -17" fill="#7dd3fc"/>${eye(-14, -14, 1)}<path d="M-12 -10 Q-10 -8.5 -8.5 -10" stroke="#9f1239" stroke-width="1" fill="none"/>`,
};

/** Emoji that are drawn by the cast instead of printed as text. */
const EMOJI: Record<string, string | Look | 'kid' | 'girl'> = {
  '🐑': 'sheep',
  '🐐': 'goat',
  '🐄': 'cow',
  '🐂': 'cow',
  '🐪': 'camel',
  '🐎': 'horse',
  '🐴': 'horse',
  '🫏': 'donkey',
  '🦁': 'lion',
  '🐘': 'elephant',
  '🦒': 'giraffe',
  '🐰': 'rabbit',
  '🐇': 'rabbit',
  '🕊': 'dove',
  '🐦': 'bird',
  '🐟': 'fish',
  '🐠': 'fish',
  '🐍': 'snake',
  '🐸': 'frog',
  '👶': 'baby',
  '🧑': { robe: '#0ea5e9', sash: '#f59e0b' },
  '🧍': { robe: '#16a34a' },
  '🧔': { robe: '#b45309', beard: '#3b2412' },
  '🧍‍♀': { robe: '#db2777', woman: true, hair: '#78350f' },
  '👼': LOOKS.angel,
  '👧': 'girl',
  '👦': 'kid',
};

/** A drawn stand-in for an emoji at (x, baseline y) and font size, or null to keep the emoji. */
export function castEmoji(x: number, y: number, e: string, size: number, cls: string): string | null {
  const hit = EMOJI[e.replace(/\uFE0F/g, '')];
  if (!hit) return null;
  const base = y + size * 0.12;
  if (typeof hit === 'object' || hit === 'kid' || hit === 'girl') {
    const look: Look =
      hit === 'kid' ? { robe: '#0ea5e9' } : hit === 'girl' ? { robe: '#e11d48', woman: true, hair: '#78350f' } : hit;
    const s = size / (hit === 'kid' || hit === 'girl' ? 62 : 52);
    return figure(x, base - 58 * s, s, look, cls);
  }
  const s = size / 34;
  const flip = hit === 'fish' && cls.includes('swim') ? -1 : 1;
  return `<g transform="translate(${x} ${base}) scale(${s * flip} ${s})" class="${cls}"><g class="ani">${ANIMALS[hit]}</g></g>`;
}
