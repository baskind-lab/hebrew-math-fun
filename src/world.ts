/** Home: the brand banner, the hero and a door for each subject, with an ⓘ note of what is inside. */
import { esc } from './util.ts';
import { GRADES, S, grOf, me, save, setQuiet, still } from './core.ts';
import { gradeButtons, topicsFor } from './grades.ts';
import { PART_OF, SUB } from './games.ts';
import { avHTML } from './heroes.ts';
import { app, topbar } from './app.ts';
import { TONES } from './art.ts';
import { cuckooHTML, wireCuckoo } from './cuckoo.ts';
import { questHTML } from './daily.ts';
import { adultGate } from './gate.ts';
import doorWood from './tex/door.webp'; // weathered wood photo (CC0, Poly Haven), lit by its own relief

/* ===================== home: a wooden door for each subject; it swings open and the subject's own things jump out ===================== */
const DOORS = ['math', 'heb', 'eng', 'tanakh', 'sci', 'mol']; // time, money and thinking open from inside maths
/** What jumps out when a subject's door opens. */
const POP: Record<string, string[]> = {
  math: ['1', '2', '3', '+', '−', '×', '=', '7'],
  heb: ['א', 'ב', 'ג', 'ד', 'ה', 'ש', 'ל', 'מ'],
  eng: ['A', 'B', 'C', 'D', 'E', 'F', 'a', 'b'],
  tanakh: ['📜', '🌈', '🕊️', '🌳', '⭐', '🚢'],
  sci: ['🔬', '🧪', '⚛️', '🌱', '🔭', '🦋'],
  mol: ['🗺️', '🧭', '🏔️', '🌊', '🌴', '🏜️'],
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
  return `<svg class="dart" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="dc${n}"><polygon points="${outline}"/></clipPath></defs><g clip-path="url(#dc${n})" filter="url(#dlitw)">${wood}<image href="${doorWood}" x="${f(-r() * 60)}" y="${f(-r() * 40)}" width="190" height="190" preserveAspectRatio="none" style="mix-blend-mode:overlay" opacity=".7"/>${gaps}${knots}${hole}${crack}${strap(40)}${strap(112)}${ring}${keyhole}${moss}<rect width="100" height="150" fill="url(#dshade)"/></g></svg>`;
}
/** The stone archway around a door: voussoirs with a keystone, quoin blocks down both sides, a threshold, mortar and a little moss. Units match the door's 100 × 150 box. */
function archSVG(n: number) {
  const r = rng(n * 104729 + 7),
    f = (v: number) => v.toFixed(1),
    tone = () => ['#bdb09a', '#a99d87', '#c8bca5', '#9d917c', '#b3a68f'][Math.floor(r() * 5)]!,
    stone = (pts: string) =>
      `<polygon points="${pts}" fill="${tone()}"/><polygon points="${pts}" fill="url(#dstone)"/><polygon points="${pts}" filter="url(#dspeck)" opacity=".5"/>`;
  // voussoirs between the inner arch (rx 51, ry 34) and the outer one (rx 66, ry 50), centred at (50, 34)
  const N = 9,
    at = (a: number, rx: number, ry: number) => `${f(50 + Math.cos(a) * rx)},${f(34 - Math.sin(a) * ry)}`;
  let arch = '';
  for (let k = 0; k < N; k++) {
    const g = 0.012,
      a0 = Math.PI * (1 - k / N) - g,
      a1 = Math.PI * (1 - (k + 1) / N) + g,
      key = k === (N - 1) / 2 ? 5 : 0;
    arch += stone(`${at(a0, 51, 34)} ${at(a0, 66, 50 + key)} ${at(a1, 66, 50 + key)} ${at(a1, 51, 34)}`);
  }
  // quoins: blocks down each side, alternately wide and narrow
  let jambs = '';
  for (const side of [0, 1]) {
    let y = 34;
    let wide = side === 0;
    while (y < 150) {
      const h = Math.min(150 - y, 16 + r() * 10),
        w = wide ? 15 : 11,
        x0 = side ? 101 : -1 - w;
      jambs += stone(
        `${f(x0)},${f(y + 0.6)} ${f(x0 + w)},${f(y + 0.6)} ${f(x0 + w)},${f(y + h - 0.6)} ${f(x0)},${f(y + h - 0.6)}`,
      );
      y += h;
      wide = !wide;
    }
  }
  const sill = stone('-17,150.8 117,150.8 117,156 -17,156');
  const moss = Array.from(
    { length: 3 },
    () =>
      `<ellipse cx="${f(r() < 0.5 ? -8 + r() * 6 : 104 + r() * 8)}" cy="${f(120 + r() * 30)}" rx="${f(3 + r() * 4)}" ry="${f(1.5 + r() * 2)}" fill="#5f7f2c" opacity=".7"/>`,
  ).join('');
  return `<svg class="darch" viewBox="-17 -18 134 174" preserveAspectRatio="none" aria-hidden="true"><g filter="url(#dlight)"><path d="M-17 156 V34 H-1 A51 34 0 0 1 101 34 H117 V156Z" fill="#3e352b"/><ellipse cx="50" cy="34" rx="66" ry="50" fill="#3e352b"/>${arch}${jambs}${sill}${moss}</g></svg>`;
}
/** Shared paint for every door (gradients, stone speckle and the relief light). */
const DOOR_DEFS = `<svg class="ddefs" width="0" height="0" aria-hidden="true"><defs>
 <linearGradient id="dedge" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
 <linearGradient id="diron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a52"/><stop offset=".5" stop-color="#26262b"/><stop offset="1" stop-color="#141417"/></linearGradient>
 <linearGradient id="dshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#2a1305" stop-opacity="0"/><stop offset="1" stop-color="#2a1305" stop-opacity=".5"/></linearGradient>
 <linearGradient id="dstone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
 <filter id="dspeck" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .18 0 0 0 0 .15 0 0 0 1.4 -.55"/></filter>
 <filter id="dlight" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="luminanceToAlpha" result="h"/><feGaussianBlur in="h" stdDeviation=".7" result="hb"/>
  <feDiffuseLighting in="hb" surfaceScale="4" diffuseConstant="1.15" lighting-color="#fff4e0" result="d"><feDistantLight azimuth="235" elevation="48"/></feDiffuseLighting>
  <feSpecularLighting in="hb" surfaceScale="4" specularConstant=".55" specularExponent="18" lighting-color="#ffe2b0" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>
  <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.05" result="lit"/><feComposite in="s" in2="SourceAlpha" operator="in" result="sh"/><feComposite in="lit" in2="sh" operator="arithmetic" k2="1" k3=".45"/></filter>
 <filter id="dlitw" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="luminanceToAlpha" result="h"/><feGaussianBlur in="h" stdDeviation=".7" result="hb"/>
  <feDiffuseLighting in="hb" surfaceScale="1.8" diffuseConstant="1.15" lighting-color="#fff4e0" result="d"><feDistantLight azimuth="235" elevation="48"/></feDiffuseLighting>
  <feSpecularLighting in="hb" surfaceScale="1.8" specularConstant=".3" specularExponent="18" lighting-color="#ffe2b0" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>
  <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.05" result="lit"/><feComposite in="s" in2="SourceAlpha" operator="in" result="sh"/><feComposite in="lit" in2="sh" operator="arithmetic" k2="1" k3=".45"/></filter></defs></svg>`;
/** The ⓘ note beside a door: every topic behind it. */
const note = (id: string) =>
  `<ul>${[
    ...topicsFor(SUB[id]!),
    ...Object.keys(PART_OF)
      .filter((k) => PART_OF[k] === id)
      .map((k) => SUB[k]!),
  ]
    .map((t) => `<li>${t.t}</li>`)
    .join('')}</ul>`;
export function home() {
  const p = me();
  if (!p) return; // the router shows sign-up first
  app.innerHTML = `${topbar(null)}<h1 class="brand"><img class="brandlogo" src="icon.svg" alt="" width="64" height="64">לוֹמְדִים <span>בְּכֵיף!</span></h1>
 <div class="lobby"><span class="av">${avHTML(p.avatar, 84)}</span><p class="bubble">שָׁלוֹם ${esc(p.name)}!<br>לְאֵיזוֹ דֶּלֶת נִכְנָסִים?<button class="grchip" popovertarget="grpop" aria-label="${GRADES[grOf()]} – החלפת כיתה">🎒 ${GRADES[grOf()]}</button><button class="grchip" data-quiet aria-pressed="${!!S.quiet}">${S.quiet ? '☀️ חזרה ליום' : '🌙 לפני השינה'}</button></p>${cuckooHTML()}</div>
 <div id="grpop" class="dnote grpop" popover><b>בְּאֵיזוֹ כִּתָּה?</b><div class="grades">${gradeButtons(grOf())}</div></div>
 <nav class="doors" aria-label="מקצועות">${DOOR_DEFS}${DOORS.filter((id) => topicsFor(SUB[id]!).length)
   .map((id, i) => {
     const s = SUB[id]!;
     return `<div class="dcell"><a class="door" href="#${id}" data-id="${id}" style="--a:${TONES[id]!.a};--wood:${WOODS[i % WOODS.length]};animation-delay:${i * 60}ms"><span class="dframe">${archSVG(i)}<span class="dinside" aria-hidden="true"></span><span class="dleaf">${doorSVG(i)}<b class="plaque" style="--tilt:${[-2, 1.5, -1, 2][i % 4]}deg">${s.t}</b></span></span></a>
   <button class="dinfo" popovertarget="di-${id}" aria-label="מה יש מאחורי הדלת של ${s.t}">i</button><div class="dnote" id="di-${id}" popover><b>${s.t}</b>${note(id)}</div></div>`;
   })
   .join('')}</nav>
 ${S.quiet ? '<p class="bedtime">🌙 לילה טוב! הכול שקט ורגוע</p>' : questHTML(p)}`;
  for (const d of app.querySelectorAll<HTMLAnchorElement>('.door')) d.onclick = (e) => openDoor(e, d);
  app.querySelector<HTMLElement>('[data-quiet]')!.onclick = () => {
    setQuiet(!S.quiet);
    save();
    home();
  };
  for (const b of app.querySelectorAll<HTMLElement>('#grpop [data-gr]'))
    b.onclick = async () => {
      const gr = Number(b.dataset.gr);
      if (gr === grOf()) return;
      if (!(await adultGate())) return;
      p.gr = gr;
      save();
      home();
    };
  wireCuckoo(app.querySelector<HTMLAnchorElement>('.cuckoo')!);
}
/** Opens the door, lets the letters / numbers / pictures of its subject jump out, then goes in. */
function openDoor(e: MouseEvent, d: HTMLAnchorElement) {
  if (d.classList.contains('open')) return e.preventDefault();
  if (still() || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  d.classList.add('open');
  const items = POP[d.dataset.id!] ?? [];
  d.querySelector('.dinside')!.innerHTML = items
    .map((t, i) => {
      const a = ((i + 0.5) / items.length) * Math.PI - Math.PI; // spread over the upper half circle
      return `<span class="dpop" style="--dx:${Math.round(Math.cos(a) * 70 + (Math.random() * 20 - 10))}px;--dy:${Math.round(Math.sin(a) * 95 - 20)}px;--r:${Math.round(Math.random() * 60 - 30)}deg;animation-delay:${120 + i * 45}ms">${t}</span>`;
    })
    .join('');
  const h = location.hash;
  setTimeout(() => location.hash === h && (location.hash = d.dataset.id!), 1300);
}
