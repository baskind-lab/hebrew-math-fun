/** Home: the brand banner, the hero and a door for each subject that says what is inside. */
import { esc } from './util.ts';
import { me } from './core.ts';
import { SUB } from './games.ts';
import { avHTML } from './heroes.ts';
import { app, topbar } from './app.ts';
import { pruneExpired } from './shop.ts';
import { TONES } from './art.ts';

/* ===================== home: a wooden door for each subject; it swings open and the subject's own things jump out ===================== */
const DOORS = ['math', 'heb', 'eng', 'tanakh', 'sci', 'mol', 'time', 'fin', 'logic'];
/** What jumps out when a subject's door opens. */
const POP: Record<string, string[]> = {
  math: ['1', '2', '3', '+', '−', '×', '=', '7'],
  heb: ['א', 'ב', 'ג', 'ד', 'ה', 'ש', 'ל', 'מ'],
  eng: ['A', 'B', 'C', 'D', 'E', 'F', 'a', 'b'],
  tanakh: ['📜', '🌈', '🕊️', '🌳', '⭐', '🚢'],
  sci: ['🔬', '🧪', '⚛️', '🌱', '🔭', '🦋'],
  mol: ['🗺️', '🧭', '🏔️', '🌊', '🌴', '🏜️'],
  time: ['⏰', '🕐', '📅', '⌛', '🌙', '☀️'],
  fin: ['🪙', '₪', '💰', '🛒', '💵', '🐷'],
  logic: ['🧩', '🔷', '🔺', '💡', '🎲', '🟣'],
};
/** Woods: light oak to dark walnut. */
const WOODS = ['#c8883f', '#a8652f', '#d9a35a', '#8d5a2b', '#b97a3c', '#9c6b3a'];
/** A tiny seeded random generator, so every door is weathered in its own way but the same on every visit. */
const rng = (seed: number) => () =>
  ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x6d2b79f5), (seed >>> 8) % 1000) / 1000;
/** A cabin door: rough planks, knots, a glowing crack, iron straps and a broken edge. Coordinates are in a 100 × 150 box. */
function doorSVG(n: number) {
  const r = rng(n * 7919 + 13),
    f = (v: number) => v.toFixed(1);
  // five planks of different widths
  const ws = Array.from({ length: 5 }, () => 17 + r() * 6),
    sum = ws.reduce((a, b) => a + b, 0);
  let x = 0;
  const planks = ws.map((w) => {
    const px = x,
      pw = (w / sum) * 100;
    x += pw;
    return { x: px, w: pw, bot: 145 + r() * 5, tone: r() };
  });
  // the outline: an arched top, ragged boards at the bottom, one chipped place on the arch
  const arch = (px: number) => 33 * (1 - Math.sqrt(Math.max(0, 1 - ((px - 50) / 50) ** 2))),
    chip = 1 + Math.floor(r() * 3);
  const outline = planks
    .flatMap((p, i) => {
      const bump = i === chip ? 3 + r() * 3 : 0;
      return [0, 0.5, 1].map((k) => {
        const px = p.x + p.w * k;
        return `${f(px)},${f(arch(px) + (k === 0.5 ? bump : 0) + r() * 0.8)}`;
      });
    })
    .concat(
      planks
        .toReversed()
        .flatMap((p) => [
          `${f(p.x + p.w)},${f(p.bot)}`,
          `${f(p.x + p.w * 0.45)},${f(p.bot - 1 - r() * 3)}`,
          `${f(p.x)},${f(p.bot)}`,
        ]),
    )
    .join(' ');
  const wood = planks
    .map(
      (p) =>
        `<rect x="${f(p.x)}" y="0" width="${f(p.w)}" height="150" style="fill:var(--wood)"/><rect x="${f(p.x)}" y="0" width="${f(p.w)}" height="150" fill="${p.tone < 0.5 ? '#000' : '#fff'}" opacity="${f(0.04 + p.tone * 0.16)}"/><rect x="${f(p.x)}" y="0" width="${f(p.w)}" height="150" fill="url(#dedge)"/>`,
    )
    .join('');
  const gaps = planks
    .map((p) => `<rect x="${f(p.x - 0.5)}" y="0" width="1.3" height="150" fill="#1a0d03" opacity=".85"/>`)
    .join('');
  const knots = Array.from({ length: 2 }, () => {
    const kx = 8 + r() * 80,
      ky = 20 + r() * 100;
    return `<g transform="translate(${f(kx)} ${f(ky)})"><ellipse rx="3.4" ry="5" fill="#3a1d07" opacity=".85"/><ellipse rx="2.2" ry="3.4" fill="none" stroke="#1d0d02" stroke-width=".6"/><ellipse rx="5.4" ry="8" fill="none" stroke="#2a1305" stroke-width=".4" opacity=".6"/></g>`;
  }).join('');
  // a second, shorter crack from the bottom, moss at the foot of the boards, a keyhole with light behind it
  const bx = 8 + r() * 80,
    crack2 = `M${f(bx)} 150 L${f(bx + r() * 4 - 2)} 138 L${f(bx + r() * 6 - 3)} 128 L${f(bx + r() * 6 - 3)} 119`;
  let cx = 12 + r() * 70,
    cy = 6,
    path = `M${f(cx)} ${cy}`;
  while (cy < 70 + r() * 30) {
    cx += r() * 5 - 2.5;
    cy += 5 + r() * 6;
    path += ` L${f(cx)} ${f(cy)}`;
  }
  const crack = `<path d="${path}" fill="none" stroke="#ffcf66" stroke-width="1.5" opacity=".75" transform="translate(.6 0)"/><path d="${path}" fill="none" stroke="#120a03" stroke-width="1"/><path d="${crack2}" fill="none" stroke="#ffcf66" stroke-width="1.2" opacity=".7" transform="translate(.5 0)"/><path d="${crack2}" fill="none" stroke="#120a03" stroke-width=".8"/>`;
  const moss = Array.from(
    { length: 4 },
    () =>
      `<ellipse cx="${f(r() * 100)}" cy="${f(144 + r() * 6)}" rx="${f(5 + r() * 8)}" ry="${f(2 + r() * 2.5)}" fill="#5a7d2a" opacity="${f(0.45 + r() * 0.3)}"/>`,
  ).join('');
  const hole = `<g transform="translate(${f(18 + r() * 14)} ${f(92 + r() * 14)})"><ellipse rx="2.6" ry="3.6" fill="#120a03"/><ellipse rx="1.3" ry="2" fill="#ffcf66" opacity=".8"/></g>`;
  const keyhole = `<circle cx="80.5" cy="72" r="2.2" fill="#0d0d10"/><rect x="79.6" y="72" width="1.8" height="4.5" rx=".6" fill="#0d0d10"/>`;
  const strap = (y: number) =>
    `<path d="M0 ${y} H76 L86 ${y + 4.5} L76 ${y + 9} H0Z" fill="url(#diron)"/><circle cx="4" cy="${y + 4.5}" r="4.6" fill="#1b1b1f"/><circle cx="4" cy="${y + 4.5}" r="1.8" fill="#6b6b73"/>${[20, 36, 52, 68].map((rx) => `<rect x="${rx}" y="${y + 9}" width="1.2" height="${f(6 + r() * 10)}" fill="#8a3f12" opacity=".35"/><circle cx="${rx}" cy="${y + 4.5}" r="1.5" fill="#6b6b73"/>`).join('')}`;
  const ring = `<rect x="76" y="64" width="9" height="18" rx="3" fill="#202024"/><circle cx="80.5" cy="87" r="6" fill="none" stroke="#2d2d33" stroke-width="2.2"/><circle cx="80.5" cy="87" r="6" fill="none" stroke="#8a8a94" stroke-width=".5" stroke-dasharray="6 40" transform="rotate(-50 80.5 87)"/>`;
  return `<svg class="dart" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="dc${n}"><polygon points="${outline}"/></clipPath></defs><g clip-path="url(#dc${n})">${wood}<rect width="100" height="150" filter="url(#dgrain)" opacity=".5"/>${gaps}${knots}${hole}${crack}${strap(40)}${strap(112)}${ring}${keyhole}${moss}<rect width="100" height="150" fill="url(#dshade)"/></g></svg>`;
}
/** Shared paint for every door (gradients and the wood-grain filter). */
const DOOR_DEFS = `<svg class="ddefs" width="0" height="0" aria-hidden="true"><defs>
 <linearGradient id="dedge" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
 <linearGradient id="diron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a52"/><stop offset=".5" stop-color="#26262b"/><stop offset="1" stop-color="#141417"/></linearGradient>
 <linearGradient id="dshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#2a1305" stop-opacity="0"/><stop offset="1" stop-color="#2a1305" stop-opacity=".5"/></linearGradient>
 <filter id="dgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.7 0.025" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .01  0 0 0 -1.9 1.15"/></filter></defs></svg>`;
/** What a subject's door says is inside: its first three topics. */
const inside = (id: string) => {
  const ts = SUB[id]!.topics.filter((t) => !t.mix).map((t) => t.t);
  return ts.slice(0, 3).join(' • ') + (ts.length > 3 ? ' …' : '');
};
export function home() {
  const p = me();
  if (!p) return; // the router shows sign-up first
  app.innerHTML = `${topbar(null)}<h1 class="brand"><img class="brandlogo" src="icon.svg" alt="" width="64" height="64">לוֹמְדִים <span>בְּכֵיף!</span></h1>
 <div class="lobby"><span class="av">${avHTML(p.avatar, 84)}</span><p class="bubble">שָׁלוֹם ${esc(p.name)}!<br>לְאֵיזוֹ דֶּלֶת נִכְנָסִים?</p></div>
 <nav class="doors" aria-label="מקצועות">${DOOR_DEFS}${DOORS.map((id, i) => {
   const s = SUB[id]!;
   return `<a class="door" href="#${id}" data-id="${id}" style="--a:${TONES[id]!.a};--wood:${WOODS[i % WOODS.length]};animation-delay:${i * 60}ms"><span class="dframe"><span class="dinside" aria-hidden="true"></span><span class="dleaf">${doorSVG(i)}<b class="plaque" style="--tilt:${[-2, 1.5, -1, 2][i % 4]}deg">${s.t}</b></span></span><small>${inside(id)}</small></a>`;
 }).join('')}</nav>`;
  for (const d of app.querySelectorAll<HTMLAnchorElement>('.door')) d.onclick = (e) => openDoor(e, d);
  pruneExpired(p);
}
/** Opens the door, lets the letters / numbers / pictures of its subject jump out, then goes in. */
function openDoor(e: MouseEvent, d: HTMLAnchorElement) {
  if (d.classList.contains('open')) return e.preventDefault();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  d.classList.add('open');
  const items = POP[d.dataset.id!] ?? [];
  d.querySelector('.dinside')!.innerHTML = items
    .map((t, i) => {
      const a = ((i + 0.5) / items.length) * Math.PI - Math.PI; // spread over the upper half circle
      return `<span class="dpop" style="--dx:${Math.round(Math.cos(a) * 70 + (Math.random() * 20 - 10))}px;--dy:${Math.round(Math.sin(a) * 95 - 20)}px;--r:${Math.round(Math.random() * 60 - 30)}deg;animation-delay:${120 + i * 45}ms">${t}</span>`;
    })
    .join('');
  setTimeout(() => (location.hash = d.dataset.id!), 1300);
}
