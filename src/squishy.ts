import { one, rnd } from './util.ts';
import { tone } from './core.ts';

/** An emoji drawn at (x, y) inside an SVG. */
const E = (x: number, y: number, s: number, ch: string) =>
  `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${ch}</text>`;

/* Squishies: a random squishy is built part by part, one part per right answer. */
const SQ_COLORS = ['#ffb3d1', '#b5e8ff', '#c9f7c1', '#fff0a8', '#e2c9ff', '#ffd2a8', '#ffc4c4', '#a8f0e6'];
const SQ_NAMES = [
  'מוצ׳י',
  'פופי',
  'ג׳לי',
  'בובו',
  'לולי',
  'צ׳יקי',
  'מרשי',
  'פיצי',
  'טופי',
  'דאמפי',
  'קוקו',
  'נוני',
  'בלובי',
  'שוגי',
];
export const SQ_STEPS = ['צורה', 'צבע', 'עיניים', 'פה', 'לחיים', 'קישוטים', 'אביזר', 'ברק', 'חבר קטן', 'שם!'];
/** A squishy toy: random shape, colour and face. */
export type Squishy = ReturnType<typeof newSquishy>;
export function newSquishy() {
  return {
    id: 's' + Date.now() + rnd(0, 999),
    shape: one(['round', 'cat', 'bunny', 'bear']),
    color: one(SQ_COLORS),
    eyes: one(['dots', 'sparkle', 'happy', 'big']),
    mouth: one(['smile', 'cat', 'open', 'tongue']),
    pat: one(['sprinkles', 'spots', 'hearts']),
    acc: one(['🎀', '👑', '🌸', '⭐', '🍃', '🌈']),
    item: one(['🍓', '🧁', '🍩', '🍭', '💖', '🍦', '🌟']),
    name: one(SQ_NAMES),
  };
}
export function squishySVG(s: Squishy, stage = 10) {
  if (stage < 1)
    return `<svg viewBox="0 0 200 200" class="sqsvg"><ellipse cx="100" cy="118" rx="78" ry="64" fill="#fff" stroke="#c9bdf5" stroke-width="4" stroke-dasharray="10 8"/>${E(100, 118, 60, '❔')}</svg>`;
  const c = stage >= 2 ? s.color : '#e5e7eb';
  let g = '';
  if (stage >= 10)
    g +=
      `<circle cx="100" cy="108" r="96" fill="#fff" opacity=".6"/>` +
      E(22, 38, 22, '✨') +
      E(178, 40, 22, '✨') +
      E(26, 178, 18, '💫') +
      E(180, 175, 18, '✨');
  if (s.shape === 'cat')
    g += `<path d="M46 82 L58 26 L94 60Z" fill="${c}"/><path d="M154 82 L142 26 L106 60Z" fill="${c}"/><path d="M58 70 L62 42 L80 60Z" fill="#fff" opacity=".45"/><path d="M142 70 L138 42 L120 60Z" fill="#fff" opacity=".45"/>`;
  if (s.shape === 'bunny')
    g += `<ellipse cx="72" cy="40" rx="15" ry="38" fill="${c}"/><ellipse cx="128" cy="40" rx="15" ry="38" fill="${c}"/><ellipse cx="72" cy="42" rx="7" ry="26" fill="#fff" opacity=".45"/><ellipse cx="128" cy="42" rx="7" ry="26" fill="#fff" opacity=".45"/>`;
  if (s.shape === 'bear')
    g += `<circle cx="52" cy="66" r="21" fill="${c}"/><circle cx="148" cy="66" r="21" fill="${c}"/><circle cx="52" cy="66" r="10" fill="#fff" opacity=".45"/><circle cx="148" cy="66" r="10" fill="#fff" opacity=".45"/>`;
  g += `<ellipse cx="100" cy="118" rx="78" ry="64" fill="${c}" stroke="rgba(0,0,0,.08)" stroke-width="3"/>`;
  const P = [
    [55, 88],
    [80, 70],
    [122, 72],
    [148, 92],
    [150, 150],
    [52, 148],
    [100, 172],
    [70, 165],
    [132, 168],
  ];
  if (stage >= 6) {
    if (s.pat === 'sprinkles') {
      const K = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7'];
      g += P.map(
        ([x, y], i) =>
          `<rect x="${x - 6}" y="${y - 2}" width="12" height="4" rx="2" fill="${K[i % 5]}" transform="rotate(${i * 47} ${x} ${y})"/>`,
      ).join('');
    } else if (s.pat === 'spots')
      g += P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${5 + (i % 3) * 2}" fill="#fff" opacity=".5"/>`).join(
        '',
      );
    else g += P.map(([x, y]) => E(x, y, 12, '💗')).join('');
  }
  if (stage >= 3) {
    if (s.eyes === 'happy')
      g += `<path d="M64 114 Q75 100 86 114" stroke="#2b2d42" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M114 114 Q125 100 136 114" stroke="#2b2d42" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    else {
      const r = s.eyes === 'dots' ? 7 : s.eyes === 'sparkle' ? 11 : 10,
        ry = s.eyes === 'big' ? 14 : r;
      g += [75, 125]
        .map(
          (x) =>
            `<ellipse cx="${x}" cy="110" rx="${r}" ry="${ry}" fill="#2b2d42"/><circle cx="${x + 3}" cy="${106}" r="${r / 3}" fill="#fff"/>${s.eyes === 'sparkle' ? `<circle cx="${x - 3}" cy="114" r="2" fill="#fff"/>` : ''}`,
        )
        .join('');
    }
  }
  if (stage >= 4) {
    if (s.mouth === 'smile')
      g += `<path d="M91 128 Q100 138 109 128" stroke="#2b2d42" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (s.mouth === 'cat')
      g += `<path d="M88 127 Q94 134 100 127 Q106 134 112 127" stroke="#2b2d42" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (s.mouth === 'open') g += `<ellipse cx="100" cy="131" rx="8" ry="7" fill="#b4234a"/>`;
    if (s.mouth === 'tongue')
      g += `<path d="M90 127 Q100 136 110 127" stroke="#2b2d42" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M96 132 Q100 142 104 132Z" fill="#ff6f91"/>`;
  }
  if (stage >= 5)
    g += `<ellipse cx="58" cy="128" rx="11" ry="7" fill="#ff8fb8" opacity=".75"/><ellipse cx="142" cy="128" rx="11" ry="7" fill="#ff8fb8" opacity=".75"/>`;
  if (stage >= 7) g += E(s.shape === 'round' ? 100 : 140, s.shape === 'round' ? 56 : 66, 34, s.acc);
  if (stage >= 8)
    g += `<ellipse cx="62" cy="88" rx="13" ry="7" fill="#fff" opacity=".7" transform="rotate(-30 62 88)"/><circle cx="80" cy="80" r="3.5" fill="#fff" opacity=".8"/>`;
  if (stage >= 9) g += E(162, 168, 32, s.item);
  return `<svg viewBox="0 0 200 200" class="sqsvg">${g}</svg>`;
}
function squeak() {
  tone([
    [520, 0.07],
    [760, 0.09],
    [440, 0.12],
  ]);
}
export function squish(el: Element) {
  el.classList.remove('squish');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('squish');
  squeak();
}
