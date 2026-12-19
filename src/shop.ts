import { esc } from './util.ts';
import { me, sNo, save, toast, tone } from './core.ts';
import { squish, squishySVG } from './squishy.ts';
import { shade } from './heroes.ts';
import { app, topbar } from './app.ts';
import { PX, PY, burst } from './fx.ts';

/* Coins, the shop (dumplings & squishies) and item expiry. */
import type { OwnedSquishy, Player } from './types.ts';
import { streakTouch } from './streak.ts';

export const coinsOf = (p: Player | undefined): number => p?.coins || 0;
/** Give coins: updates the coin chip and flies "+n 🪙" from the last tap. */
export function addCoins(n: number, why = '') {
  const p = me();
  if (!p || !n) return;
  p.coins = coinsOf(p) + n;
  save();
  const c = document.querySelector<HTMLElement>('.chip .coins');
  if (c) {
    const chip = c.parentElement!;
    c.textContent = String(p.coins);
    chip.setAttribute('aria-label', `${p.coins} מטבעות – לחנות`);
    chip.classList.remove('cpop');
    void chip.offsetWidth;
    chip.classList.add('cpop');
  }
  const f = document.createElement('div');
  f.className = 'coinfly';
  f.textContent = `+${n} 🪙`;
  f.style.left = PX + 'px';
  f.style.top = PY + 'px';
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 1100);
  if (why) toast(why);
}
/* dumplings */
const DUMPS: Dumpling[] = [
  { id: 'd1', n: 'דאמפי קלאסי', c: '#fff3dc', k: 'gyoza', p: 45 },
  { id: 'd2', n: 'דאמפי תות', c: '#ffc9de', k: 'gyoza', p: 60, a: '🍓' },
  { id: 'd3', n: 'מאצ׳ה', c: '#c6eebc', k: 'bao', p: 60, a: '🍃' },
  { id: 'd4', n: 'שוקו־באו', c: '#c9a27e', k: 'bao', p: 75, a: '🍫' },
  { id: 'd5', n: 'ענני', c: '#cfe6ff', k: 'gyoza', p: 75, a: '☁️' },
  { id: 'd6', n: 'טארו', c: '#dccbff', k: 'bao', p: 90, a: '🌸' },
  { id: 'd7', n: 'דאמפי ים', c: '#a9f0ea', k: 'gyoza', p: 105, a: '🐚' },
  { id: 'd8', n: 'שף דאמפי', c: '#fff3dc', k: 'bao', p: 120, a: '👨‍🍳' },
  { id: 'd9', n: 'דאמפי זהב', c: '#ffd95e', k: 'gyoza', p: 180, a: '👑', rare: 1 },
  { id: 'd10', n: 'קשת־באו', c: 'rainbow', k: 'bao', p: 240, a: '🌈', rare: 1 },
];
let DUID = 0;
interface Dumpling {
  id: string;
  /** name */
  n: string;
  /** colour, or 'rainbow' */
  c: string;
  /** kind of dough */
  k: 'bao' | 'gyoza';
  /** price */
  p: number;
  /** accessory emoji */
  a?: string;
  rare?: number;
}
function dumpSVG(d: Dumpling) {
  const u = 'dp' + ++DUID,
    rb = d.c === 'rainbow',
    c = rb ? '#ffd1e8' : d.c,
    dk = shade(c, -0.25),
    lt = shade(c, 0.6),
    D = '#3b2a1a';
  const fill = rb ? `url(#${u}r)` : `url(#${u}g)`;
  const defs = `<defs><radialGradient id="${u}g" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="${lt}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${dk}"/></radialGradient>
 <linearGradient id="${u}r" x1="0" x2="1"><stop offset="0" stop-color="#ffb3c7"/><stop offset=".25" stop-color="#ffe08a"/><stop offset=".5" stop-color="#b9f3c4"/><stop offset=".75" stop-color="#b8dcff"/><stop offset="1" stop-color="#e2c9ff"/></linearGradient></defs>`;
  let body;
  if (d.k === 'gyoza')
    body = `<path d="M18 132 Q14 70 100 58 Q186 70 182 132 Q100 156 18 132Z" fill="${fill}" stroke="${dk}" stroke-width="3"/>
  <path d="M30 86 q10 -14 20 -2 q10 -16 22 -4 q12 -16 28 -6 q16 -10 28 6 q12 -12 22 4 q10 -12 20 2" fill="none" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>
  <path d="M34 92 Q100 74 166 92" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>`;
  else
    body = `<path d="M22 128 Q16 60 100 52 Q184 60 178 128 Q100 150 22 128Z" fill="${fill}" stroke="${dk}" stroke-width="3"/>
  <path d="M100 56 q-8 10 0 18 q8 8 -2 16" fill="none" stroke="${dk}" stroke-width="3" stroke-linecap="round"/><path d="M84 60 q6 8 14 6 M116 60 q-6 8 -14 6" fill="none" stroke="${dk}" stroke-width="2.5" stroke-linecap="round"/>`;
  const face = `<ellipse cx="76" cy="108" rx="6" ry="7" fill="${D}"/><ellipse cx="124" cy="108" rx="6" ry="7" fill="${D}"/><circle cx="78" cy="105" r="2.2" fill="#fff"/><circle cx="126" cy="105" r="2.2" fill="#fff"/>
  <ellipse cx="62" cy="120" rx="9" ry="5" fill="#ff8fb3" opacity=".6"/><ellipse cx="138" cy="120" rx="9" ry="5" fill="#ff8fb3" opacity=".6"/><path d="M92 116 Q100 126 108 116" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="66" cy="78" rx="16" ry="7" fill="#fff" opacity=".45" transform="rotate(-18 66 78)"/>`;
  const acc = d.a
    ? `<text x="${d.k === 'bao' ? 136 : 150}" y="${d.k === 'bao' ? 66 : 74}" font-size="30" text-anchor="middle">${d.a}</text>`
    : '';
  const rare = d.rare
    ? `<text x="30" y="40" font-size="22">✨</text><text x="168" y="44" font-size="18">✨</text>`
    : '';
  return `<svg viewBox="0 0 200 170" class="dsvg">${defs}<ellipse cx="100" cy="150" rx="74" ry="9" fill="#000" opacity=".13"/>${rare}<g class="dbody">${body}${face}${acc}</g></svg>`;
}
/* squishy catalogue (fixed, so the shop looks the same every visit) */
/** shape, colour, eyes, mouth, pattern, accessory, item, name, price, rare */
type SquishyRow = [string, string, string, string, string, string, string, string, number, number?];
const SQ_SHOP = (
  [
    ['round', '#ffb3d1', 'sparkle', 'smile', 'sprinkles', '🎀', '🍓', 'מוצ׳י', 15],
    ['cat', '#b5e8ff', 'big', 'cat', 'spots', '⭐', '🧁', 'פופי', 20],
    ['bunny', '#e2c9ff', 'happy', 'tongue', 'hearts', '🌸', '🍭', 'לולי', 25],
    ['bear', '#ffd2a8', 'dots', 'open', 'spots', '🍃', '🍩', 'בובו', 25],
    ['cat', '#fff0a8', 'sparkle', 'tongue', 'sprinkles', '👑', '🌟', 'מרשי', 30],
    ['round', '#a8f0e6', 'big', 'smile', 'hearts', '🌈', '🍦', 'ג׳לי', 30],
    ['bunny', '#ffc4c4', 'sparkle', 'cat', 'sprinkles', '🎀', '💖', 'צ׳יקי', 35],
    ['bear', '#c9f7c1', 'happy', 'smile', 'hearts', '⭐', '🍓', 'טופי', 40],
    ['cat', '#ffb3d1', 'sparkle', 'open', 'hearts', '👑', '🧁', 'קוקו המלכה', 60, 1],
    ['round', '#e2c9ff', 'big', 'tongue', 'sprinkles', '🌈', '🌟', 'קשתי הנדירה', 75, 1],
  ] as SquishyRow[]
).map(([shape, color, eyes, mouth, pat, acc, item, name, price, rare], i): ShopSquishy => ({
  id: `sq${i}`,
  shape,
  color,
  eyes,
  mouth,
  pat,
  acc,
  item,
  name,
  p: price * 3,
  rare,
}));
type ShopSquishy = OwnedSquishy & { p: number; rare?: number };
type Tab = 'dump' | 'sq' | 'mine';
let SHOPTAB: Tab = 'dump';
export function shop() {
  const p = me();
  if (!p) return;
  pruneExpired(p);
  const own = new Set(
    [...(p.squishies || []).map((x) => x.shopId), ...(p.dumplings || []).map((d) => d.id)].filter(Boolean),
  );
  const items: (Dumpling | ShopSquishy)[] = SHOPTAB === 'dump' ? DUMPS : SQ_SHOP;
  const label = (it: Dumpling | ShopSquishy) => ('n' in it ? it.n : it.name);
  app.innerHTML = `${topbar('', '🛍️ החנות')}<div class="shophead"><div class="wallet">🪙 <b id="wal">${coinsOf(p)}</b><small>מטבעות</small></div></div>
 <div class="tabs"><button class="${SHOPTAB === 'dump' ? 'on' : ''}" data-tab="dump">🥟 דאמפלינגים</button><button class="${SHOPTAB === 'sq' ? 'on' : ''}" data-tab="sq">🧸 סקווישים</button><button class="${SHOPTAB === 'mine' ? 'on' : ''}" data-tab="mine">💝 האוסף שלי</button></div>
 ${
   SHOPTAB === 'mine'
     ? mineHTML(p)
     : `<div class="shopg">${items
         .map((it) => {
           const has = own.has(it.id),
             can = coinsOf(p) >= it.p;
           return `<div class="shopi ${it.rare ? 'rare' : ''} ${has ? 'has' : ''}"><div class="sh-img">${'k' in it ? dumpSVG(it) : squishySVG(it, 10)}</div><b>${esc(label(it))}</b>${it.rare ? '<span class="rtag">✨ נדיר</span>' : ''}
   ${has ? '<span class="owned">✔ שלי!</span>' : `<button class="buy ${can ? '' : 'cant'}" data-buy="${it.id}">🪙 ${it.p}</button>`}</div>`;
         })
         .join('')}</div>`
 }`;
  app.querySelectorAll<HTMLElement>('[data-tab]').forEach(
    (b) =>
      (b.onclick = () => {
        SHOPTAB = b.dataset.tab as Tab;
        shop();
      }),
  );
  app
    .querySelectorAll<HTMLElement>('.mineg button')
    .forEach((b) => (b.onclick = () => squish(b.querySelector('svg')!)));
  app.querySelectorAll<HTMLElement>('[data-buy]').forEach(
    (b) =>
      (b.onclick = () => {
        const it = items.find((x) => x.id === b.dataset.buy);
        if (!it) return;
        if (coinsOf(p) < it.p) {
          b.classList.remove('shk');
          void b.offsetWidth;
          b.classList.add('shk');
          sNo();
          toast(`חסרים עוד ${it.p - coinsOf(p)} 🪙`);
          return;
        }
        p.coins -= it.p;
        const exp = Date.now() + LIFE_START;
        if ('k' in it) p.dumplings.push({ id: it.id, exp });
        else p.squishies.push({ ...it, id: `s${Date.now()}`, shopId: it.id, exp });
        save();
        const r = b.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top, 36, 8, 'scr');
        tone([
          [523, 0.1],
          [784, 0.1],
          [1046, 0.25],
        ]);
        toast(`🎉 ${label(it)} שלך!`);
        setTimeout(shop, 700);
      }),
  );
}
function mineHTML(p: Player) {
  const ds = p.dumplings.flatMap((o) => {
      const d = DUMPS.find((x) => x.id === o.id);
      return d ? [{ ...d, exp: o.exp }] : [];
    }),
    sq = p.squishies;
  if (!ds.length && !sq.length)
    return `<div class="panel center"><div class="big">🛒</div><p>עוד אין לך כלום באוסף. אוספים מטבעות במשימות וקונים כאן!</p></div>`;
  return `<div class="panel"><p class="sub">לחצו כדי למעוך! 🤏<br>⏳ מה שקונים נשאר ${LIFE_START / DAY} ימים. <b>כל משימה שמסיימים מוסיפה יום</b> (עד ${LIFE_MAX / DAY} ימים).</p><div class="mineg">${ds.map((d) => `<button>${dumpSVG(d)}<small>${esc(d.n)}</small>${lifeHTML(d.exp)}</button>`).join('')}${sq.map((s) => `<button>${squishySVG(s, 10)}<small>${esc(s.name)}</small>${lifeHTML(s.exp)}</button>`).join('')}</div></div>`;
}

/* ---------- expiry: bought items stay only while the child keeps practising ---------- */
const DAY = 864e5,
  LIFE_START = 3 * DAY,
  LIFE_MAX = 7 * DAY;
function lifeHTML(exp?: number) {
  if (!exp) return '<span class="life forever">💖 לתמיד</span>';
  const left = exp - Date.now(),
    d = Math.floor(left / DAY),
    h = Math.max(1, Math.ceil((left % DAY) / 36e5));
  const pct = Math.max(4, Math.min(100, (left / LIFE_MAX) * 100));
  return `<span class="life ${left < DAY ? 'low' : ''}"><i style="width:${pct}%"></i><em>⏳ ${d ? `${d} ימים` : `${h} שעות`}</em></span>`;
}
/** Remove expired items (and tell the child, gently). */
export function pruneExpired(p: Player | undefined) {
  if (!p) return;
  const now = Date.now(),
    gone: (string | undefined)[] = [];
  p.dumplings = p.dumplings.filter((d) => {
    if (d.exp < now) {
      gone.push(DUMPS.find((x) => x.id === d.id)?.n);
      return false;
    }
    return true;
  });
  p.squishies = p.squishies.filter((x) => {
    if (x.exp && x.exp < now) {
      gone.push(x.name);
      return false;
    }
    return true;
  });
  if (gone.length) {
    save();
    setTimeout(() => toast(`😢 ${gone.filter(Boolean).join(', ')} חזר הביתה... תרגלו כדי לשמור על האוסף!`), 600);
  }
}
/** Every finished task adds a day to each item (up to LIFE_MAX). */
function feedCollection(p: Player) {
  const now = Date.now(),
    bump = (o: { exp?: number }) => {
      if (o.exp) o.exp = Math.min(now + LIFE_MAX, Math.max(o.exp, now) + DAY);
    };
  p.dumplings.forEach(bump);
  p.squishies.forEach(bump);
}
/** 2 coins for a video or a book, once a day each. */
export function rewardOnce(id: string, what: string) {
  const p = me();
  if (!p) return;
  p.watched ??= {};
  const d = new Date().toDateString();
  if (p.watched[id] === d) return;
  p.watched[id] = d;
  save();
  addCoins(2, what);
}

/* ---------- a finished task: coins and the day streak ---------- */
export function taskDone() {
  const p = me();
  if (!p) return;
  feedCollection(p);
  streakTouch(p);
  addCoins(5, '🪙 +5 על סיום המשימה!');
  save();
}
