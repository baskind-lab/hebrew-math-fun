/** Visual effects: layered animated sky, particle bursts and the hero "buddy" that cheers in games. */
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
  const h = new Date().getHours();
  document.documentElement.classList.toggle('night', h >= 19 || h < 6);
};
night();
setInterval(night, 60_000);

/* ---------------- background: a soft sky with slowly drifting colour glows ---------------- */
{
  const bg = document.createElement('div');
  bg.id = 'bg';
  bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = '<i class="blob b1"></i><i class="blob b2"></i><i class="blob b3"></i>';
  document.body.prepend(bg);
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
type Mood = 'ok' | 'no' | 'win' | 'tap';
const MOODS: Mood[] = ['ok', 'no', 'win', 'tap'];
const SAY: Record<Mood, string[]> = {
  ok: ['יש!', 'מדהים!', 'וואו!', 'כל הכבוד!', 'בול!', '🔥 על האש!', 'סופר!'],
  no: ['כמעט!', 'עוד ניסיון 💪', 'לא נורא!', 'חושבים שוב 🤔'],
  win: ['ניצחנו! 🏆'],
  tap: ['היי! 👋', 'אני איתך!', 'קדימה! 🚀'],
};
let bud: HTMLElement | null = null;
let budTimer = 0;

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

function buddy(mood: Mood) {
  if (!bud) return;
  const bubble = bud.querySelector<HTMLElement>('.bb')!;
  bud.classList.remove(...MOODS);
  void bud.offsetWidth; // restart the CSS animation
  bud.classList.add(mood);
  bubble.textContent = one(SAY[mood]);
  bubble.classList.add('show');
  clearTimeout(budTimer);
  budTimer = window.setTimeout(() => {
    bud?.classList.remove(...MOODS);
    bubble.classList.remove('show');
  }, 1400);
}
addEventListener('hashchange', () => setTimeout(buddySync, 0));
setTimeout(buddySync, 60);

setFx({
  ok() {
    burst(PX, PY);
    buddy('ok');
    if (inGame()) addCoins(1, '');
  },
  no: () => buddy('no'),
  win() {
    fireworks();
    buddy('win');
  },
});
