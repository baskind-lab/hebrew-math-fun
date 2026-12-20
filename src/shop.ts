import { esc, numOpts } from './util.ts';
import { grOf, me, sNo, save, toast, tone } from './core.ts';
import { squish, squishySVG } from './squishy.ts';
import { app, topbar } from './app.ts';
import { PX, PY, burst } from './fx.ts';

/* Coins and the shop (squishies). */
import type { OwnedSquishy, Player } from './types.ts';
import { streakTouch } from './streak.ts';
import { stickersHTML } from './stickers.ts';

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
type Tab = 'sq' | 'mine';
let SHOPTAB: Tab = 'sq';
export function shop() {
  const p = me();
  if (!p) return;
  const own = new Set(p.squishies.map((x) => x.shopId));
  app.innerHTML = `${topbar('', '🛍️ החנות')}<div class="shophead"><div class="wallet">🪙 <b id="wal">${coinsOf(p)}</b><small>מטבעות</small></div></div>
 <div class="tabs"><button class="${SHOPTAB === 'sq' ? 'on' : ''}" data-tab="sq">🧸 סקווישים</button><button class="${SHOPTAB === 'mine' ? 'on' : ''}" data-tab="mine">💝 האוסף שלי</button></div>
 ${
   SHOPTAB === 'mine'
     ? stickersHTML(p) + mineHTML(p)
     : `<div class="shopg">${SQ_SHOP.map((it) => {
         const has = own.has(it.id),
           can = coinsOf(p) >= it.p;
         return `<div class="shopi ${it.rare ? 'rare' : ''} ${has ? 'has' : ''}"><div class="sh-img">${squishySVG(it, 10)}</div><b>${esc(it.name)}</b>${it.rare ? '<span class="rtag">✨ נדיר</span>' : ''}
   ${has ? '<span class="owned">✔ שלי!</span>' : `<button class="buy ${can ? '' : 'cant'}" data-buy="${it.id}">🪙 ${it.p}</button>`}</div>`;
       }).join('')}</div>`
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
        const it = SQ_SHOP.find((x) => x.id === b.dataset.buy);
        if (!it) return;
        if (coinsOf(p) < it.p) {
          // not enough coins: the button shakes
          b.classList.remove('shk');
          void b.offsetWidth;
          b.classList.add('shk');
          sNo();
          return toast(`חסרים עוד ${it.p - coinsOf(p)} 🪙`);
        }
        p.coins -= it.p;
        const { p: price, rare: _, ...sq } = it;
        p.squishies.push({ ...sq, id: `s${Date.now()}`, shopId: it.id });
        save();
        if (grOf(p) >= 2) setTimeout(() => changeQuiz(coinsOf(p) + price, price), 900);
        const r = b.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top, 36, 8, 'scr');
        tone([
          [523, 0.1],
          [784, 0.1],
          [1046, 0.25],
        ]);
        toast(`🎉 ${it.name} שלך!`);
        setTimeout(shop, 700);
      }),
  );
}
/** After buying: how many coins are left? A right answer gives 3 more. */
function changeQuiz(before: number, price: number) {
  const left = before - price,
    d = document.createElement('dialog');
  d.className = 'flagd';
  d.innerHTML = `<form method="dialog"><h2>🧮 שאלת בונוס</h2><p class="sub">היו לך ${before} 🪙 וקנית ב־${price} 🪙.<br>כמה מטבעות נשארו?</p>
  <div class="row">${numOpts(left)
    .map((o) => `<button class="btn2" value="${o.v}">${o.v}</button>`)
    .join('')}</div><button class="btn2 alt" value="">אחר כך</button></form>`;
  document.body.append(d);
  d.addEventListener('close', () => {
    d.remove();
    if (d.returnValue === '') return;
    if (Number(d.returnValue) === left) addCoins(3, '🧮 נכון! +3 מטבעות בונוס');
    else toast(`נשארו ${left} 🪙 – בפעם הבאה! 💪`);
    shop();
  });
  d.showModal();
}
function mineHTML(p: Player) {
  if (!p.squishies.length)
    return `<div class="panel center"><div class="big">🛒</div><p>עוד אין לך כלום באוסף. אוספים מטבעות במשימות וקונים כאן!</p></div>`;
  return `<div class="panel"><p class="sub">לחצו כדי למעוך! 🤏</p><div class="mineg">${p.squishies.map((s) => `<button>${squishySVG(s, 10)}<small>${esc(s.name)}</small></button>`).join('')}</div></div>`;
}

/* ---------- a finished task: coins and the day streak ---------- */
export function taskDone() {
  const p = me();
  if (!p) return;
  streakTouch(p);
  addCoins(5, '🪙 +5 על סיום המשימה!');
  save();
}
