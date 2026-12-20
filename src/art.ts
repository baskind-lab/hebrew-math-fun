/**
 * Menu art: a "world" scene for each subject, laid in wood (subject headers)
 * and a gradient app-style icon for each topic. Plain SVG, drawn here; no images to load.
 */

/** Subject colors: light → deep for icons, and the dark sky of each world. */
export const TONES: Record<string, { a: string; b: string; sky: string }> = {
  math: { a: '#38bdf8', b: '#2563eb', sky: '#0b1640' },
  heb: { a: '#f472b6', b: '#9333ea', sky: '#1e0b3d' },
  eng: { a: '#34d399', b: '#0e7490', sky: '#062a3a' },
  tanakh: { a: '#fbbf24', b: '#ea580c', sky: '#1e1b4b' },
  sci: { a: '#2dd4bf', b: '#0d9488', sky: '#042f2e' },
  mol: { a: '#fb7185', b: '#e11d48', sky: '#2a0a14' },
  logic: { a: '#a78bfa', b: '#6d28d9', sky: '#170b3b' },
  time: { a: '#38bdf8', b: '#0e7490', sky: '#082f49' },
  fin: { a: '#facc15', b: '#ca8a04', sky: '#1c1405' },
};

const GLOW = (id: string, d = 2.6) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${d}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
/** A few twinkling stars, placed the same way every time. */
const stars = (n: number, maxY: number) =>
  Array.from({ length: n }, (_, i) => {
    const x = ((i * 73 + 17) % 600) - 200,
      y = (i * 41 + 9) % maxY,
      r = i % 3 ? 0.8 : 1.4;
    return `<circle class="tw" style="animation-delay:${-(i % 7) * 0.4}s" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
  }).join('');
// Cards crop the scene to fill (slice); the wide subject header shows all of it (meet).
// The scene is laid in wood: its light and dark are mapped onto bands of walnut, cherry, oak and maple.
const WOOD = `<filter id="Xwd" filterUnits="userSpaceOnUse" x="-200" y="0" width="600" height="140" color-interpolation-filters="sRGB">
<feColorMatrix values=".3 .55 .15 0 0 .3 .55 .15 0 0 .3 .55 .15 0 0 0 0 0 1 0"/>
<feComponentTransfer><feFuncR type="discrete" tableValues=".2 .42 .62 .8 .93 .99"/><feFuncG type="discrete" tableValues=".1 .21 .36 .55 .76 .9"/><feFuncB type="discrete" tableValues=".04 .09 .17 .3 .5 .68"/></feComponentTransfer></filter>`;
const svg = (id: string, body: string) =>
  `<svg class="wart" viewBox="0 0 200 140" preserveAspectRatio="xMidYMid ${id.endsWith('1') ? 'meet' : 'slice'}" aria-hidden="true">${(WOOD + '<g filter="url(#Xwd)">' + body + '</g>').replaceAll('#X', `#${id}`).replaceAll('"X', `"${id}`)}</svg>`;

/** The world scene of a subject: `n` 0 for the home card, 1 for the subject header (ids stay unique). */
export function worldArt(sub: string, n = 0): string {
  const id = `w${sub}${n}`;
  switch (sub) {
    case 'math': // a ringed number planet over a neon grid
      return svg(
        id,
        `<defs><radialGradient id="Xbg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#1d4ed8"/><stop offset="1" stop-color="#0b1640"/></radialGradient>
<radialGradient id="Xpl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#a5f3fc"/><stop offset=".45" stop-color="#38bdf8"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient>${GLOW('Xg')}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(48, 80)}
<g stroke="#38bdf8" stroke-opacity=".35" stroke-width="1">${[-6, -4, -2, 0, 2, 4, 6].map((k) => `<line x1="${100 + k * 9}" y1="96" x2="${100 + k * 40}" y2="140"/>`).join('')}${[100, 107, 117, 132].map((y) => `<line x1="-200" y1="${y}" x2="400" y2="${y}"/>`).join('')}</g>
<g class="fl1"><path d="M58 62 A44 11 -14 0 1 142 44" fill="none" stroke="#67e8f9" stroke-width="3" opacity=".7"/>
<circle cx="100" cy="56" r="25" fill="url(#Xpl)"/><circle cx="91" cy="46" r="6" fill="#fff" opacity=".35"/>
<path d="M142 44 A44 11 -14 0 1 58 62" fill="none" stroke="#a5f3fc" stroke-width="3.5"/></g>
<g filter="url(#Xg)" font-family="Fredoka Variable,Rubik Variable,sans-serif" font-weight="700" text-anchor="middle">
<text class="fl2" x="66" y="96" font-size="34" fill="#fde047">3</text><text class="fl3" x="136" y="100" font-size="38" fill="#f472b6">7</text>
<g class="fl3"><circle cx="70" cy="22" r="10" fill="#22d3ee" opacity=".9"/><text x="70" y="28" font-size="17" fill="#fff">+</text></g>
<g class="fl2"><circle cx="134" cy="18" r="9" fill="#a78bfa"/><text x="134" y="24" font-size="15" fill="#fff">×</text></g>
<g class="fl1"><circle cx="100" cy="100" r="8" fill="#34d399"/><text x="100" y="105" font-size="14" fill="#fff">=</text></g></g>`,
      );
    case 'heb': // an open book shining letters up into the night
      return svg(
        id,
        `<defs><radialGradient id="Xbg" cx=".5" cy=".7" r=".9"><stop offset="0" stop-color="#7e22ce"/><stop offset="1" stop-color="#1e0b3d"/></radialGradient>
<linearGradient id="Xbm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff7d6" stop-opacity=".75"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></linearGradient>
<linearGradient id="Xpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e9d5ff"/></linearGradient>${GLOW('Xg', 3)}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(42, 100)}
<path class="beam" d="M72 104 L128 104 L176 -4 L24 -4Z" fill="url(#Xbm)"/>
<path d="M30 112 Q65 98 99 110 L99 128 Q65 116 30 130Z" fill="url(#Xpg)"/><path d="M170 112 Q135 98 101 110 L101 128 Q135 116 170 130Z" fill="url(#Xpg)"/>
<path d="M26 128 Q64 114 100 128 Q136 114 174 128 L174 134 Q136 122 100 136 Q64 122 26 134Z" fill="#581c87"/>
<g stroke="#c4b5fd" stroke-width="1.2" opacity=".7">${[0, 1, 2].map((i) => `<path d="M42 ${114 + i * 4} Q66 ${105 + i * 4} 90 ${114 + i * 4}" fill="none"/><path d="M110 ${114 + i * 4} Q134 ${105 + i * 4} 158 ${114 + i * 4}" fill="none"/>`).join('')}</g>
<g filter="url(#Xg)" font-family="Noto Sans Hebrew Variable,Rubik Variable,sans-serif" font-weight="800" text-anchor="middle">
<text class="fl1" x="100" y="76" font-size="42" fill="#fff">א</text><text class="fl2" x="64" y="50" font-size="26" fill="#f9a8d4">ב</text>
<text class="fl3" x="138" y="56" font-size="28" fill="#c4b5fd">ג</text><text class="fl2" x="114" y="26" font-size="18" fill="#fde68a">ש</text><text class="fl3" x="80" y="20" font-size="14" fill="#a5f3fc">ל</text></g>`,
      );
    case 'eng': // a rocket blasting off past the moon, A-B-C in its trail
      return svg(
        id,
        `<defs><radialGradient id="Xbg" cx=".3" cy=".8" r="1"><stop offset="0" stop-color="#0e7490"/><stop offset="1" stop-color="#062a3a"/></radialGradient>
<linearGradient id="Xbd" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>
<linearGradient id="Xfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></linearGradient>${GLOW('Xg')}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(54, 140)}
<circle cx="150" cy="26" r="14" fill="#e2e8f0"/><circle cx="145" cy="22" r="3" fill="#cbd5e1"/><circle cx="154" cy="31" r="2.2" fill="#cbd5e1"/>
<path d="M40 140 Q66 120 92 88" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 14"/>
<g class="fl1" transform="translate(104 66) rotate(38)"><path class="flame" d="M-8 26 Q0 58 8 26Z" fill="url(#Xfl)"/>
<path d="M-11 12 L-20 28 L-9 24Z M11 12 L20 28 L9 24Z" fill="#ef4444"/><path d="M0 -34 C15 -20 14 12 10 26 H-10 C-14 12 -15 -20 0 -34Z" fill="url(#Xbd)"/>
<path d="M0 -34 C7 -28 10 -22 11 -16 H-11 C-10 -22 -7 -28 0 -34Z" fill="#ef4444"/><circle cy="-2" r="6.5" fill="#38bdf8" stroke="#1e293b" stroke-width="2.5"/></g>
<g filter="url(#Xg)" font-family="Fredoka Variable,Rubik Variable,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">
${(
  [
    ['A', 62, 80, '#f43f5e', 'fl2'],
    ['B', 68, 54, '#f59e0b', 'fl3'],
    ['C', 86, 30, '#8b5cf6', 'fl1'],
  ] as const
)
  .map(
    ([l, x, y, c, f]) =>
      `<g class="${f}"><circle cx="${x}" cy="${y}" r="11" fill="${c}"/><text x="${x}" y="${y + 6}" font-size="16">${l}</text></g>`,
  )
  .join('')}</g>`,
      );
    case 'sci': // a bubbling flask, an atom and a leaf in a dark lab
      return svg(
        id,
        `<defs><radialGradient id="Xbg" cx=".5" cy=".6" r=".9"><stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#042f2e"/></radialGradient>
<linearGradient id="Xlq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#0891b2"/></linearGradient>${GLOW('Xg', 3)}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(36, 140)}
<g class="fl3" stroke="#99f6e4" stroke-width="2" fill="none" opacity=".9"><ellipse cx="58" cy="40" rx="20" ry="7"/><ellipse cx="58" cy="40" rx="20" ry="7" transform="rotate(60 58 40)"/><ellipse cx="58" cy="40" rx="20" ry="7" transform="rotate(-60 58 40)"/><circle cx="58" cy="40" r="4" fill="#f472b6" stroke="none" filter="url(#Xg)"/></g>
<g class="fl2" transform="translate(140 34) rotate(20)"><path d="M0 14 C-12 4 -6 -12 10 -14 C12 2 8 12 0 14Z" fill="#4ade80"/><path d="M0 14 C2 4 6 -4 10 -14" stroke="#166534" stroke-width="1.5" fill="none"/></g>
<path d="M70 96 L130 96 L140 112 Q142 121 133 121 H67 Q58 121 60 112Z" fill="url(#Xlq)" filter="url(#Xg)"/>
<path d="M89 34 H111 V64 L140 112 Q142 121 133 121 H67 Q58 121 60 112 L89 64Z" fill="#fff" fill-opacity=".1" stroke="#ccfbf1" stroke-width="3" stroke-linejoin="round"/>
<rect x="85" y="28" width="30" height="7" rx="3" fill="#ccfbf1"/><path d="M76 106 Q86 100 94 106" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none"/>
<g fill="#a5f3fc">${[
          [94, 88, 4, 'fl1'],
          [108, 74, 3, 'fl2'],
          [100, 56, 2.5, 'fl3'],
          [112, 44, 3.5, 'fl1'],
        ]
          .map(([x, y, r, c]) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`)
          .join('')}</g>`,
      );
    case 'mol': // a folded map with a glowing route, a pin and a compass, hills at dusk
      return svg(
        id,
        `<defs><linearGradient id="Xbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0a14"/><stop offset=".7" stop-color="#9f1239"/><stop offset="1" stop-color="#fb923c"/></linearGradient>
<radialGradient id="Xpn" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fda4af"/><stop offset="1" stop-color="#e11d48"/></radialGradient>${GLOW('Xg', 2.5)}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(40, 60)}
<path d="M-200 140 L-200 112 L-80 104 L0 114 L60 100 L120 112 L180 98 L260 110 L400 102 L400 140Z" fill="#4c0519"/>
<g transform="translate(0 6)"><path d="M52 70 L84 60 L116 70 L148 60 L148 112 L116 122 L84 112 L52 122Z" fill="#fef3c7"/><path d="M84 60 L84 112 L116 122 L116 70Z" fill="#fde68a"/><path d="M116 70 L148 60 L148 112 L116 122Z" fill="#fef3c7" opacity=".85"/>
<path d="M60 108 L72 96 L86 101 L100 88 L114 92 L126 78" fill="none" stroke="#e11d48" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6" filter="url(#Xg)"/>
<path d="M70 82 q8 -6 14 2 q6 8 12 0" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><circle cx="132" cy="98" r="5" fill="#86efac"/></g>
<g class="fl1" filter="url(#Xg)"><path d="M126 52 C126 40 144 40 144 52 C144 60 135 68 135 74 C135 68 126 60 126 52Z" fill="url(#Xpn)"/><circle cx="135" cy="52" r="3.5" fill="#fff"/></g>
<g class="fl3" transform="translate(64 34)"><circle r="15" fill="#1f2937" stroke="#fde68a" stroke-width="2.5"/><path d="M0 -11 L4 0 L0 11 L-4 0Z" fill="#fde68a"/><path d="M0 -11 L4 0 L-4 0Z" fill="#f43f5e"/><text y="-17" font-size="8" fill="#fde68a" text-anchor="middle" font-family="Rubik Variable,sans-serif" font-weight="800">צ</text></g>`,
      );
    case 'logic': // a floating glowing cube of puzzle cells, a lit bulb and orbiting shapes
      return svg(
        id,
        `<defs><radialGradient id="Xbg" cx=".5" cy=".45" r=".85"><stop offset="0" stop-color="#5b21b6"/><stop offset="1" stop-color="#170b3b"/></radialGradient>
<linearGradient id="Xt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ddd6fe"/><stop offset="1" stop-color="#a78bfa"/></linearGradient>
<linearGradient id="Xl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#4c1d95"/></linearGradient>
<linearGradient id="Xr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d28d9"/><stop offset="1" stop-color="#2e1065"/></linearGradient>${GLOW('Xg', 3)}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(46, 140)}
<ellipse cx="100" cy="126" rx="44" ry="6" fill="#000" opacity=".35"/>
<g class="fl1"><path d="M100 40 L140 58 L100 76 L60 58Z" fill="url(#Xt)"/><path d="M60 58 L100 76 L100 116 L60 98Z" fill="url(#Xl)"/><path d="M140 58 L100 76 L100 116 L140 98Z" fill="url(#Xr)"/>
<g stroke="#ede9fe" stroke-opacity=".55" stroke-width="1.2" fill="none"><path d="M80 49 L120 67M120 49 L80 67"/><path d="M60 78 L100 96M80 67 L80 107"/><path d="M140 78 L100 96M120 67 L120 107"/></g>
<text x="100" y="66" font-size="20" font-weight="700" text-anchor="middle" fill="#fde047" filter="url(#Xg)" font-family="Fredoka Variable,sans-serif">?</text></g>
<g class="fl2" filter="url(#Xg)"><circle cx="150" cy="30" r="11" fill="#fde047"/><rect x="145" y="40" width="10" height="7" rx="2" fill="#e5e7eb"/><path d="M146 30 l4 5 4-5" stroke="#a16207" stroke-width="1.6" fill="none"/>
${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${150 + 15 * Math.cos(i - 2.6)} ${30 + 15 * Math.sin(i - 2.6)} L${150 + 20 * Math.cos(i - 2.6)} ${30 + 20 * Math.sin(i - 2.6)}" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>`).join('')}</g>
<g class="fl3" filter="url(#Xg)"><path d="M44 30 L52 44 L36 44Z" fill="#f472b6"/><rect x="34" y="84" width="12" height="12" rx="2" fill="#22d3ee" transform="rotate(18 40 90)"/><circle cx="164" cy="92" r="6" fill="#34d399"/></g>`,
      );
    case 'time': // a glowing clock tower face over a sunset-to-night sky, with a sun and a moon
      return svg(
        id,
        `<defs><linearGradient id="Xbg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f59e0b"/><stop offset=".45" stop-color="#0e7490"/><stop offset="1" stop-color="#082f49"/></linearGradient>
<radialGradient id="Xcf" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#bae6fd"/></radialGradient>${GLOW('Xg', 3)}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(30, 90)}
<circle class="fl2" cx="34" cy="30" r="13" fill="#fde047" filter="url(#Xg)"/>
<path class="fl3" d="M172 20 a12 12 0 1 0 8 20 a10 10 0 1 1 -8 -20Z" fill="#fef3c7" filter="url(#Xg)"/>
<path d="M-200 140 L-200 118 L-60 112 L40 120 L100 110 L160 120 L260 112 L400 118 L400 140Z" fill="#042f2e"/>
<g class="fl1"><circle cx="100" cy="66" r="40" fill="#0c4a6e" filter="url(#Xg)"/><circle cx="100" cy="66" r="34" fill="url(#Xcf)"/>
${Array.from({ length: 12 }, (_, i) => `<circle cx="${(100 + 28 * Math.sin((i * Math.PI) / 6)).toFixed(1)}" cy="${(66 - 28 * Math.cos((i * Math.PI) / 6)).toFixed(1)}" r="${i % 3 ? 1.6 : 2.6}" fill="#0c4a6e"/>`).join('')}
<path d="M100 66 L100 44" stroke="#0c4a6e" stroke-width="4" stroke-linecap="round"/><path d="M100 66 L118 74" stroke="#e11d48" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="66" r="3.5" fill="#0c4a6e"/></g>`,
      );
    case 'fin': // a golden piggy bank with coins raining in, over a city at night
      return svg(
        id,
        `<defs><radialGradient id="Xbg" cx=".5" cy=".4" r=".9"><stop offset="0" stop-color="#713f12"/><stop offset="1" stop-color="#1c1405"/></radialGradient>
<radialGradient id="Xpg" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fbcfe8"/><stop offset="1" stop-color="#db2777"/></radialGradient>
<radialGradient id="Xcn" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fef9c3"/><stop offset="1" stop-color="#ca8a04"/></radialGradient>${GLOW('Xg', 2.5)}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(36, 70)}
<g fill="#422006">${[-40, -10, 20, 150, 175, 205].map((x, i) => `<rect x="${x}" y="${84 - (i % 3) * 14}" width="24" height="${60 + (i % 3) * 14}"/>`).join('')}</g>
<g fill="#fde047" opacity=".7">${[-34, -4, 156, 181].map((x) => `<rect x="${x}" y="96" width="4" height="5"/><rect x="${x + 9}" y="106" width="4" height="5"/>`).join('')}</g>
<g class="fl1"><ellipse cx="100" cy="92" rx="40" ry="28" fill="url(#Xpg)"/><circle cx="136" cy="86" r="11" fill="#f9a8d4"/><circle cx="133" cy="84" r="1.8" fill="#831843"/><circle cx="139" cy="84" r="1.8" fill="#831843"/>
<path d="M78 66 L84 56 L92 66Z" fill="#f472b6"/><circle cx="114" cy="78" r="3" fill="#1c1405"/><rect x="88" y="64" width="22" height="4" rx="2" fill="#831843"/>
<rect x="74" y="114" width="9" height="10" rx="3" fill="#db2777"/><rect x="112" y="114" width="9" height="10" rx="3" fill="#db2777"/></g>
<g filter="url(#Xg)">${[
          [99, 26, 'fl2'],
          [78, 40, 'fl3'],
          [122, 44, 'fl1'],
        ]
          .map(
            ([x, y, c]) =>
              `<g class="${c}"><circle cx="${x}" cy="${y}" r="9" fill="url(#Xcn)"/><text x="${x}" y="${Number(y) + 4}" font-size="11" font-weight="800" text-anchor="middle" fill="#854d0e" font-family="Rubik Variable,sans-serif">₪</text></g>`,
          )
          .join('')}</g>`,
      );
    default: // tanakh: the ark on a mountain under stars, a rainbow and a dove
      return svg(
        id,
        `<defs><linearGradient id="Xbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset=".6" stop-color="#5b21b6"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>
<linearGradient id="Xhl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b45309"/><stop offset="1" stop-color="#78350f"/></linearGradient>
<mask id="Xmn"><rect width="200" height="140" fill="#fff"/><circle cx="68" cy="19" r="11" fill="#000"/></mask>${GLOW('Xg', 2)}</defs>
<rect x="-200" width="600" height="140" fill="url(#Xbg)"/>${stars(48, 70)}
<circle cx="62" cy="24" r="12" fill="#fef3c7" mask="url(#Xmn)" filter="url(#Xg)"/>
<g fill="none" stroke-width="4" opacity=".55">${['#f43f5e', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => `<path d="M${30 + i * 5} 118 A${70 - i * 5} ${62 - i * 5} 0 0 1 ${170 - i * 5} 118" stroke="${c}"/>`).join('')}</g>
<path d="M-200 140 L-200 104 L-120 96 L-50 108 L0 112 L40 92 L70 104 L100 76 L132 100 L160 88 L200 108 L260 96 L330 106 L400 100 L400 140Z" fill="#1e1b4b"/><path d="M-200 140 L-200 122 L-100 114 L0 124 L50 110 L100 122 L150 108 L200 122 L300 112 L400 120 L400 140Z" fill="#0f0d2e"/>
<g class="fl1"><path d="M70 74 H130 L122 90 Q100 95 78 90Z" fill="url(#Xhl)"/><rect x="84" y="60" width="32" height="15" fill="#d97706"/>
<path d="M80 61 L100 49 L120 61Z" fill="#b91c1c"/><rect x="95" y="64" width="10" height="8" rx="2" fill="#fde047" filter="url(#Xg)"/></g>
<g class="fl2" transform="translate(136 40)"><path d="M0 0 Q8 -8 16 -2 Q10 0 8 6 Q4 2 0 0Z" fill="#fff"/><path d="M16 -2 l6 2" stroke="#84cc16" stroke-width="2" stroke-linecap="round"/></g>`,
      );
  }
}

/* ---------- topic icons: a drawing burnt into a round of wood ---------- */
const T = (t: string, size = 11, y = 12) =>
  `<text x="12" y="${y + size * 0.36}" font-size="${size}" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none" font-family="Fredoka Variable,Noto Sans Hebrew Variable,sans-serif">${t}</text>`;
const GLYPH: Record<string, string> = {
  addsub: '<path d="M5 8h7M8.5 4.5v7M13 17h6M17 5 7 19"/>',
  mul: '<path d="M7 7l10 10M17 7 7 17"/>',
  numbers: T('123', 10),
  story: '<path d="M3 6c3-1.6 6-1.6 9 0v13c-3-1.6-6-1.6-9 0zM12 6c3-1.6 6-1.6 9 0v13c-3-1.6-6-1.6-9 0z"/>',
  money: `<circle cx="12" cy="12" r="8.5"/>${T('₪', 10)}`,
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 14h2M14 14h2M8 17h2"/>',
  smart:
    '<path d="M5 12a7 5.5 0 0 1 13.5-2H20v4h-1.5A7 5.5 0 0 1 14 17.3V19h-3v-1.3A7 5.5 0 0 1 5 12zM10 7.5h4M8.5 11h.01"/>',
  letters: T('אב', 13),
  write: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  dict: '<path d="M4 9.5h3l4-3v11l-4-3H4zM15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  pos: '<rect x="4" y="4" width="10" height="5" rx="2"/><rect x="4" y="10" width="16" height="5" rx="2"/><rect x="4" y="16" width="7" height="4.5" rx="2"/>',
  sentence: '<path d="M4 5h16v11H10l-4 3.5V16H4zM8 9h8M8 12.5h5"/>',
  comp: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.5 14.5 20 20"/>',
  abc: T('Ab', 13),
  vocab:
    '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 15l3-4 2 2.5L15 11l2 4z"/><circle cx="9" cy="9" r="1.2"/>',
  colors: '<circle cx="9" cy="9.5" r="4.5"/><circle cx="15" cy="9.5" r="4.5"/><circle cx="12" cy="14.5" r="4.5"/>',
  kscript: '<path d="M4 20c3-6 5-12 9-12 3 0 2 5-1 7 3-1 6 0 6 3M15 4l5 5"/>',
  kwrite: '<path d="M4 20l3-1 11-11-2-2L5 17zM14 6l2 2M4 4h7M7.5 4v6"/>',
  ksay: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M8 21h8"/>',
  kpaint: '<path d="M4 20c3 0 4-2 4-4l9-9 2 2-9 9c-2 0-4 1-4 4zM15 5l2-2 4 4-2 2"/>',
  khear:
    '<circle cx="9" cy="9.5" r="4.5"/><circle cx="15" cy="9.5" r="4.5"/><circle cx="12" cy="14.5" r="4.5"/><path d="M20 4.5a5 5 0 0 1 0 6"/>',
  creation:
    '<circle cx="12" cy="12" r="5.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  eden: '<path d="M12 21v-7M12 14c-5 0-7.5-3-7.5-6.2a7.5 7.5 0 0 1 15 0C19.5 11 17 14 12 14zM9 21h6"/>',
  noah: '<path d="M3 14h18l-3 5.5H6zM8 14V9.5h8V14M7 9.5l5-3.5 5 3.5"/>',
  babel: '<path d="M9.5 3.5h5v4h-5zM7.5 7.5h9v5h-9zM5.5 12.5h13v8h-13zM10.5 20.5v-3h3v3"/>',
  mat: '<path d="M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10"/>',
  ani: '<circle cx="6.5" cy="10" r="2"/><circle cx="17.5" cy="10" r="2"/><circle cx="9.5" cy="5.5" r="2"/><circle cx="14.5" cy="5.5" r="2"/><path d="M12 12c-3 0-5.5 3-5.5 5.5 0 2 2 2.5 5.5 2.5s5.5-.5 5.5-2.5C17.5 15 15 12 12 12z"/>',
  plant: '<path d="M12 21v-9M12 12C12 7 8.5 5 4 5c0 4 3 7 8 7zM12 15c0-4 3-6.5 8-6.5 0 4-3 6.5-8 6.5z"/>',
  body: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  water: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  isr: '<path d="M3 19 9 9l4 6 3-4 5 8z"/><circle cx="17" cy="6" r="2"/>',
  map: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  hol: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C10 3 6 4 7.5 7M12 7c2-4 6-3 4.5 0"/>',
  fam: '<circle cx="8" cy="7" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6M14 20c.3-3 1.3-5 2.5-5s3.7 1.5 4 5"/>',
  pattern:
    '<circle cx="5" cy="12" r="2.5"/><path d="M10 9.5h5v5h-5z"/><circle cx="19.5" cy="12" r="2.5" stroke-dasharray="2 2"/>',
  sudoku:
    '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16M8 4v16M16 4v16M4 8h16M4 16h16" stroke-width="1"/>',
  odd: '<circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="7" r="2.6"/><circle cx="7" cy="17" r="2.6"/><path d="M14.5 14.5h5v5h-5z"/>',
  sym: `<path d="M12 7c-2-2.5-7-1.5-7 3.5 0 4 3 8 5 8 .8 0 1.2-.5 2-.5s1.2.5 2 .5c2 0 5-4 5-8 0-5-5-6-7-3.5zM12 7c0-2 1-3.5 2.5-4"/>`,
  kcount: '<path d="M5 5v14M9 5v14M13 5v14M17 5v14M3 15l18-6"/>',
  kmore: '<path d="M12 4v16M8 20h8M5 7h14M5 7 2.5 13h5zM19 7l-2.5 6h5z"/>',
  kadd: '<circle cx="6.5" cy="13" r="3.5"/><circle cx="17.5" cy="13" r="3.5"/><path d="M6.5 9.5V7M17.5 9.5V7M12 11.5v3M10.5 13h3"/>',
  kshape:
    '<path d="M7 3l4 7H3z"/><circle cx="17" cy="7" r="3.5"/><rect x="4" y="14" width="7" height="7"/><path d="M17.5 14l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z"/>',
  ksound: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0M10 9a2 2 0 0 1 4 0M19.5 5.5a8 8 0 0 1 0 7"/>',
  // math
  shapes: '<path d="M8 3l6 10H2z"/><circle cx="17" cy="16" r="4.5"/>',
  frac: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M12 12h8.5"/>',
  meas: '<path d="M3 15 15 3l6 6L9 21zM7 11l2 2M10 8l2 2M13 5l2 2"/>',
  angles: '<path d="M4 20h16M4 20 15 6M9 20a5 5 0 0 0-1.8-3.8"/>',
  ksyl: `${T('בָּ', 12, 15)}<path d="M5 20h14"/>`,
  kten: '<rect x="2" y="7" width="20" height="10" rx="1"/><path d="M6 7v10M10 7v10M14 7v10M18 7v10M2 12h20"/>',
  compx: '<path d="M4 4h16v16H4zM7 8h10M7 11h10M7 14h10M7 17h6"/>',
  ephon: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  books: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>',
  word2: '<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h4"/>',
  gem: `<path d="M4 4h16v16H4z"/>${T('א=1', 7, 14.5)}`,
  prime: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M17 12v4M20 12v3"/>',
  symm: '<path d="M12 3v18M12 6C7 2 2 6 5 11c1.5 2 4 2 7 1M12 6c5-4 10 0 7 5-1.5 2-4 2-7 1M12 13c-4 0-6 3-4 6 1 1.5 3 1 4-1M12 13c4 0 6 3 4 6-1 1.5-3 1-4-1"/>',
  data: '<path d="M4 20h16M6 20v-6M10 20V8M14 20v-9M18 20V5"/>',
  vol: '<path d="M3 9h12v11H3zM3 9l5-5h12l-5 5M15 20l5-5V4M7 13h4M9 11v4"/>',
  ilmap: '<path d="M10 3l3 2-1 4 2 3-2 9-2-6-3-3 2-5z"/><circle cx="18" cy="6" r="2"/>',
  quick: '<path d="M13 2 5 13h6l-1 9 8-11h-6z"/>',
  big: T('1000', 9),
  muldiv: '<path d="M5 5l6 6M11 5 5 11M14 8h6M17 5.5h.01M17 10.5h.01M4 17h7M15 14v6M12 17h6"/>',
  frac2:
    '<rect x="3" y="8" width="18" height="8" rx="1"/><path d="M9 8v8M15 8v8"/><path d="M3.5 8.5h5v7h-5z" fill="currentColor"/>',
  area: '<rect x="4" y="6" width="16" height="12"/><path d="M4 12h16M9.3 6v12M14.6 6v12"/>',
  // language
  gram: T('ים', 14),
  make: T('+א', 13),
  roots:
    '<path d="M3 11h18M12 11V5M12 7.5C10 5 6.5 5 6.5 5s.5 3.5 5.5 2.5M12 7.5C14 5 17.5 5 17.5 5s-.5 3.5-5.5 2.5M12 11v4l-3.5 4M12 15l3.5 4M12 13l-4.5 1M12 13l4.5 1"/>',
  plain:
    '<circle cx="7" cy="13" r="3.5"/><circle cx="17" cy="13" r="3.5"/><path d="M10.5 13h3M3.5 13 2 9M20.5 13 22 9"/>',
  esent: `<path d="M4 4h16v11H10l-4 3.5V15H4z"/>${T('Hi', 8, 9.5)}`,
  // science
  life: '<path d="M8 20v-6M8 14c0-3-2-5-5-5 0 3 2 5 5 5zM8 14c0-3 2-5 5-5 0 3-2 5-5 5zM14 20l2-4h4l2 4z"/>',
  sky: '<path d="M15 4a8 8 0 1 0 5 13 6.5 6.5 0 0 1-5-13zM6 4v3M4.5 5.5h3"/>',
  env: '<path d="M20 12a8 8 0 1 1-3-6.2M17 3v3h-3M9 15c0-4 2-6 6-6 0 4-2 6-6 6zM9 15l3-3"/>',
  elec: '<path d="M13 2 5 13h6l-1 9 8-11h-6z"/>',
  mix: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9"/>',
  sys: '<path d="M12 20s-8-4.6-8-10.5A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.5C20 15.4 12 20 12 20zM5 12h4l1.5-2.5 2 5 1.5-2.5h5"/>',
  energy: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
  space: '<circle cx="12" cy="12" r="5"/><path d="M4.5 16C2.5 13.5 7 9.5 12.5 7.5S22 5.5 20 8.5"/>',
  adapt: '<path d="M10 21V6a2 2 0 0 1 4 0v15M10 13H7a2 2 0 0 1-2-2V8M14 11h3a2 2 0 0 0 2-2V6M7 21h10"/>',
  // homeland
  road: '<rect x="8" y="2.5" width="8" height="15" rx="2"/><circle cx="12" cy="6.5" r="1.5"/><circle cx="12" cy="10" r="1.5"/><circle cx="12" cy="13.5" r="1.5"/><path d="M12 17.5V22"/>',
  class: '<path d="M3 21V10l9-6 9 6v11zM9 21v-6h6v6M12 7v3"/>',
  home: '<path d="M3 11 12 4l9 7M5 9.5V20h14V9.5M10 20v-5h4v5"/>',
  town: '<path d="M3 21V9h6v12M9 21V4h7v17M16 21v-9h5v9M2 21h20M12 8h1M12 12h1M12 16h1"/>',
  regions: '<path d="M2 15l6-9 4 6 2-3 5 6M2 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>',
  water2:
    '<path d="M3 8h10a3 3 0 0 1 3 3v2M3 5v6M8 5v3M16 16c0 1.5 1.5 2 1.5 3.5a1.5 1.5 0 0 1-3 0c0-1.5 1.5-2 1.5-3.5z"/>',
  state: '<path d="M5 21V4h14v10H5"/><path d="M12 6.5l2.2 3.8H9.8zM12 11.8l2.2-3.8H9.8z" stroke-width="1.3"/>',
};
/** A topic icon: the drawing for `id` on the subject's gradient (falls back to the topic's emoji). */
export function topicIcon(sub: string, id: string, emoji: string): string {
  const t = TONES[sub] ?? TONES.math!,
    g = GLYPH[id];
  return `<span class="ticon" style="--a:${t.a};--b:${t.b}">${
    g
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g}</svg>`
      : `<span class="temo">${emoji}</span>`
  }</span>`;
}
