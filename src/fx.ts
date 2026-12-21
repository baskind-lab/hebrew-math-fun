/** Visual effects: the cabin's wall and lamp, night, particle bursts and the hero "buddy" that cheers in games. */
import { one, rnd } from './util.ts';
import { me, setFx, still } from './core.ts';
import { heroSVG } from './heroes.ts';
import { addCoins } from './shop.ts';

const GAME_HASHES = ['#game', '#speed', '#balloons'];
const inGame = () => GAME_HASHES.includes(location.hash);

/** Last tap position: bursts start where the child tapped. */
export let PX = innerWidth / 2;
export let PY = innerHeight / 2;
addEventListener('pointerdown', (e) => ((PX = e.clientX), (PY = e.clientY)), true);

/* ---------------- night sky from 19:00 to 6:00 ---------------- */
const night = () => {
  const h = new Date().getHours(),
    root = document.documentElement.classList;
  root.toggle('night', h >= 19 || h < 6);
};
night();
setInterval(night, 60_000);

/* ---------------- background: the cabin's plank wall (painted by CSS) ---------------- */
{
  const bg = document.createElement('div');
  bg.id = 'bg';
  bg.setAttribute('aria-hidden', 'true');
  document.body.prepend(bg);
  // one lamp lights the whole cabin; things get volume from the same light (top left), characters look like felt toys, every hero has real fur
  const lamp = document.createElement('div');
  lamp.id = 'lamp';
  lamp.setAttribute('aria-hidden', 'true');
  lamp.innerHTML = `<svg width="0" height="0"><filter id="lit3d" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/>
<feDiffuseLighting in="b" surfaceScale="5" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="45"/></feDiffuseLighting>
<feSpecularLighting in="b" surfaceScale="5" specularConstant=".7" specularExponent="22" lighting-color="#fff1d6" result="s"><feDistantLight azimuth="225" elevation="45"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.35" result="lit"/>
<feComposite in="lit" in2="s2" operator="arithmetic" k2="1" k3=".45"/></filter>
<filter id="toy" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="5" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G" result="fz"/>
<feGaussianBlur in="fz" stdDeviation="3" result="b0"/><feColorMatrix in="b0" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="b"/>
<feDiffuseLighting in="b" surfaceScale="5" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="45"/></feDiffuseLighting>
<feSpecularLighting in="b" surfaceScale="5" specularConstant=".35" specularExponent="12" lighting-color="#fff1d6" result="s"><feDistantLight azimuth="225" elevation="45"/></feSpecularLighting>
<feComposite in="fz" in2="d" operator="arithmetic" k1="1.35" result="lit"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.5 .24" result="fib"/><feComposite in="fib" in2="fz" operator="in" result="fib2"/>
<feComposite in="s" in2="fz" operator="in" result="s2"/>
<feMerge result="m"><feMergeNode in="lit"/><feMergeNode in="fib2"/></feMerge>
<feComposite in="m" in2="s2" operator="arithmetic" k2="1" k3=".35"/></filter>
<filter id="fur" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="2.4 .3" numOctaves="3" seed="9" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="fz"/>
<feGaussianBlur in="fz" stdDeviation="4" result="b0"/><feColorMatrix in="b0" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="b"/>
<feDiffuseLighting in="b" surfaceScale="6" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="45"/></feDiffuseLighting>
<feComposite in="fz" in2="d" operator="arithmetic" k1="1.3" result="lit"/>
<feColorMatrix in="n" type="matrix" values=".9 0 0 0 .32 .9 0 0 0 .32 .9 0 0 0 .32 0 0 0 0 1" result="hair"/>
<feComposite in="lit" in2="hair" operator="arithmetic" k1="1.2" result="haired"/>
<feDiffuseLighting in="n" surfaceScale="1.6" lighting-color="#fff4e0" result="sd"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting>
<feComposite in="sd" in2="fz" operator="in" result="sheen"/>
<feComposite in="haired" in2="fz" operator="in" result="h2"/>
<feComposite in="h2" in2="sheen" operator="arithmetic" k1=".35" k2=".85"/></filter>
<filter id="fur-s" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".9 .14" numOctaves="3" seed="9" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G" result="fz"/>
<feGaussianBlur in="fz" stdDeviation="4" result="b0"/><feColorMatrix in="b0" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="b"/>
<feDiffuseLighting in="b" surfaceScale="6" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="45"/></feDiffuseLighting>
<feComposite in="fz" in2="d" operator="arithmetic" k1="1.3" result="lit"/>
<feColorMatrix in="n" type="matrix" values=".5 0 0 0 .55 .5 0 0 0 .55 .5 0 0 0 .55 0 0 0 0 1" result="hair"/>
<feComposite in="lit" in2="hair" operator="arithmetic" k1="1.2" result="haired"/>
<feDiffuseLighting in="n" surfaceScale="1.6" lighting-color="#fff4e0" result="sd"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting>
<feComposite in="sd" in2="fz" operator="in" result="sheen"/>
<feComposite in="haired" in2="fz" operator="in" result="h2"/>
<feComposite in="h2" in2="sheen" operator="arithmetic" k1=".35" k2=".85"/></filter></svg>`;
  document.body.append(lamp);
}

/* ---------------- a friendly witch flies past the home screen now and then ---------------- */
{
  const w = document.createElement('div');
  w.id = 'witch';
  w.setAttribute('aria-hidden', 'true');
  w.innerHTML = `<svg viewBox="0 -4 150 94"><defs><linearGradient id="wDr" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#a874ab"/><stop offset=".55" stop-color="#7f4f82"/><stop offset="1" stop-color="#4c2a50"/></linearGradient><linearGradient id="wCp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a4294"/><stop offset="1" stop-color="#22143f"/></linearGradient><linearGradient id="wHt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3468"/><stop offset="1" stop-color="#150c22"/></linearGradient><radialGradient id="wSk" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#ffe6cc"/><stop offset=".7" stop-color="#f2c69c"/><stop offset="1" stop-color="#cf9a70"/></radialGradient><linearGradient id="wSt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a06a3c"/><stop offset="1" stop-color="#4a2c14"/></linearGradient><linearGradient id="wHr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e48a4a"/><stop offset="1" stop-color="#8f3f18"/></linearGradient></defs><path d="M70 40 C92 38 104 50 118 62 C100 60 88 58 74 56Z" fill="url(#wCp)"/><path d="M14 58 L124 46" stroke="url(#wSt)" stroke-width="3.4" stroke-linecap="round"/><g stroke-linecap="round" stroke-width="2"><path d="M120 46 L146 34" stroke="#d4a94a"/><path d="M120 47 L148 42" stroke="#e8c46a"/><path d="M121 48 L148 50" stroke="#b98a35"/><path d="M121 49 L146 58" stroke="#d4a94a"/><path d="M120 50 L142 64" stroke="#c99a3f"/><path d="M120 46 L140 28" stroke="#c99a3f"/></g><path d="M118 44 Q121 48 118 52" stroke="#8a3424" stroke-width="3" fill="none"/><path d="M56 54 L82 52 L76 30 L62 30Z" fill="url(#wDr)"/><path d="M60 54 L54 66 L60 66 L66 54Z" fill="#2e1a0b"/><path d="M53 66 h8" stroke="#2e1a0b" stroke-width="3" stroke-linecap="round"/><path d="M64 36 Q54 44 50 54" stroke="#7f4f82" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="50" cy="55" r="3" fill="#f5cfa8"/><path d="M70 20 C78 22 82 30 80 38 C76 32 74 28 70 26Z" fill="url(#wHr)"/><circle cx="66" cy="25" r="8" fill="url(#wSk)"/><circle cx="62.5" cy="24" r="1.3" fill="#2e1a0b"/><circle cx="68" cy="24" r="1.3" fill="#2e1a0b"/><path d="M62 28 Q65 31 68 28" stroke="#8a3424" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="60.5" cy="27" r="1.6" fill="#f0a090" opacity=".7"/><path d="M53 18 Q66 13 80 17 Q67 21 53 18Z" fill="url(#wHt)"/><path d="M59 17 Q64 4 76 -1 Q75 4 77 8 Q74 10 74 16Z" fill="url(#wHt)"/><path d="M59.5 15.5 Q66 13.5 74 15" stroke="#d4a23a" stroke-width="2.2" fill="none"/></svg>`;
  document.body.append(w);
  const home = () => document.documentElement.classList.toggle('at-home', location.hash.length < 2);
  home();
  addEventListener('hashchange', home);
}

/* ---------------- particles (one canvas over the page) ---------------- */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  r: number;
  rot: number;
  vr: number;
  c: string;
  /** s = star, r = ribbon, c = circle */
  t: string;
  life: number;
}
const canvas = document.createElement('canvas');
canvas.id = 'fx';
canvas.setAttribute('aria-hidden', 'true');
document.body.append(canvas);
const ctx = canvas.getContext('2d')!;
let parts: Particle[] = [];
let raf = 0;
const COLORS = ['#ffc933', '#ff6fae', '#3fa7ff', '#2fc47a', '#a855f7', '#ff8a3d', '#ffffff'];

function fit() {
  const d = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * d;
  canvas.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
fit();
addEventListener('resize', fit);

function star(x: number, y: number, r: number, rot: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

function frame() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life > 0);
  for (const p of parts) {
    p.vy += p.g;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life--;
    ctx.globalAlpha = Math.min(1, p.life / 25);
    ctx.fillStyle = p.c;
    if (p.t === 's') star(p.x, p.y, p.r, p.rot);
    else if (p.t === 'r') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.r, -p.r / 2.5, p.r * 2, p.r / 1.25);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.7, 0, 7);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  raf = parts.length ? requestAnimationFrame(frame) : 0;
}

export function burst(x: number, y: number, n = 28, speed = 7, types = 'sc') {
  if (still()) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random());
    parts.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 2.5,
      g: 0.2,
      r: rnd(5, 10),
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.35,
      c: one(COLORS),
      t: types[i % types.length]!,
      life: rnd(45, 80),
    });
  }
  raf ||= requestAnimationFrame(frame);
}

export function fireworks(k = 5) {
  for (let i = 0; i < k; i++)
    setTimeout(() => burst((rnd(12, 88) * innerWidth) / 100, (rnd(12, 45) * innerHeight) / 100, 42, 9, 'scr'), i * 280);
}

/* ---------------- hero buddy ---------------- */
type Mood = 'ok' | 'no' | 'win' | 'tap' | 'think';
const MOODS: Mood[] = ['ok', 'no', 'win', 'tap', 'think'];
const SAY: Record<Mood, string[]> = {
  ok: ['יש!', 'מדהים!', 'וואו!', 'כל הכבוד!', 'בול!', '🔥 על האש!', 'סופר!'],
  no: ['כמעט!', 'עוד ניסיון 💪', 'לא נורא!', 'חושבים שוב 🤔', 'טעויות עוזרות ללמוד 🌱', 'אני מאמין בך! 💛'],
  win: ['ניצחנו! 🏆', 'איזה סיבוב! 🎉', 'אלופים! 🥇'],
  tap: ['היי! 👋', 'אני איתך!', 'קדימה! 🚀'],
  think: ['לוקחים את הזמן 🙂', 'חושבים... 🤔', 'אני כאן איתך 💛', 'אפשר לנסות! 💪'],
};
let bud: HTMLElement | null = null;
let budTimer = 0;
/** Right answers in a row: the buddy celebrates every third one. */
let run = 0;

function buddySync() {
  if (!inGame()) {
    bud?.remove();
    bud = null;
    return;
  }
  const avatar = me()?.avatar;
  const id = avatar?.startsWith('h:') ? avatar.slice(2) : 'alien';
  if (bud?.dataset.id === id) return;
  bud?.remove();
  bud = document.createElement('div');
  bud.id = 'buddy';
  bud.dataset.id = id;
  bud.innerHTML = `<div class="bb"></div><div class="bh">${heroSVG(id)}</div>`;
  bud.addEventListener('click', () => buddy('tap'));
  document.body.append(bud);
}

function buddy(mood: Mood, say = one(SAY[mood])) {
  if (!bud) return;
  const bubble = bud.querySelector<HTMLElement>('.bb')!;
  bud.classList.remove(...MOODS);
  void bud.offsetWidth; // restart the CSS animation
  bud.classList.add(mood);
  bubble.textContent = say;
  bubble.classList.add('show');
  clearTimeout(budTimer);
  budTimer = window.setTimeout(() => {
    bud?.classList.remove(...MOODS);
    bubble.classList.remove('show');
  }, 1400);
}
addEventListener('hashchange', () => setTimeout(buddySync, 0));

/* the buddy is alive: its eyes follow the child's finger, and after a quiet while it says a kind word */
let quietSince = Date.now(),
  spoke = false,
  look = 0;
addEventListener(
  'pointerdown',
  () => {
    quietSince = Date.now();
    spoke = false;
  },
  true,
);
addEventListener('pointermove', (e) => {
  if (!bud || look) return;
  look = requestAnimationFrame(() => {
    look = 0;
    if (!bud) return;
    const r = bud.getBoundingClientRect(),
      dx = e.clientX - (r.left + r.width / 2),
      dy = e.clientY - (r.top + r.height * 0.4),
      d = Math.hypot(dx, dy) || 1;
    bud.style.setProperty('--lx', `${((dx / d) * 2).toFixed(2)}px`);
    bud.style.setProperty('--ly', `${((dy / d) * 2).toFixed(2)}px`);
  });
});
setInterval(() => {
  if (bud && !spoke && !still() && Date.now() - quietSince > 15_000) {
    spoke = true;
    buddy('think');
  }
}, 2000);
setTimeout(buddySync, 60);

setFx({
  ok() {
    burst(PX, PY);
    run++;
    if (run % 3) buddy('ok');
    else buddy('win', `🔥 ${run} ברצף!`);
    if (inGame()) addCoins(1, '');
  },
  no() {
    run = 0;
    buddy('no');
  },
  win() {
    fireworks();
    run = 0;
    buddy('win');
  },
});
