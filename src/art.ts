/**
 * Each subject's colours, and an icon for each topic, burnt into a round of wood. Plain SVG, drawn here; no images to load.
 */

/** Subject colours: light → deep. */
export const TONES: Record<string, { a: string; b: string }> = {
  math: { a: '#38bdf8', b: '#2563eb' },
  heb: { a: '#f472b6', b: '#9333ea' },
  eng: { a: '#34d399', b: '#0e7490' },
  tanakh: { a: '#fbbf24', b: '#ea580c' },
  sci: { a: '#2dd4bf', b: '#0d9488' },
  mol: { a: '#fb7185', b: '#e11d48' },
  logic: { a: '#a78bfa', b: '#6d28d9' },
  time: { a: '#38bdf8', b: '#0e7490' },
  fin: { a: '#facc15', b: '#ca8a04' },
};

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
  matmix: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9"/>',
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
