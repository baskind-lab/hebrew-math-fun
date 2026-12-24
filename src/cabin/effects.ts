/** Visual effects: night, particle bursts and the hero "buddy" that cheers in games. */
import { one, rnd } from '../util.ts';
import { lookOutside, outside } from './weather.svelte.ts';
import { me, setFx, setQuiet, still } from '../core.ts';
import { heroPic } from './heroes.ts';
import { addCoins } from '../shop.ts';
import type { Act } from './friends3d.ts';

const GAME_HASHES = ['#game', '#speed', '#balloons'];

/** Last tap position: bursts start where the child tapped. */
export let PX = innerWidth / 2;
export let PY = innerHeight / 2;
addEventListener('pointerdown', (e) => ((PX = e.clientX), (PY = e.clientY)), true);

/* ---------------- the light of the hour, and snow on the roof in winter ---------------- */
const light = () => {
  const now = new Date(),
    h = now.getHours(),
    root = document.documentElement.classList;
  root.toggle('dawn', h >= 6 && h < 9);
  root.toggle('dusk', h >= 16 && h < 19);
  root.toggle('night', h >= 19 || h < 6);
  root.toggle('winter', outside().looks === 'winter');
  setQuiet();
};
light();
setInterval(light, 60_000);
void lookOutside().then(light);
setInterval(() => void lookOutside(), 60 * 60_000);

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
canvas.hidden = true; // a layer as large as the screen, there only while something flies
canvas.setAttribute('aria-hidden', 'true');
document.body.append(canvas);
const ctx = canvas.getContext('2d')!;
let parts: Particle[] = [];
let raf = 0;
const COLORS = ['#ffc933', '#ff6fae', '#3fa7ff', '#2fc47a', '#a855f7', '#ff8a3d', '#ffffff'];

function unfold() {
  canvas.hidden = false;
  const d = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * d;
  canvas.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}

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
  canvas.hidden = !parts.length;
  raf = parts.length ? requestAnimationFrame(frame) : 0;
}

export function burst(x: number, y: number, n = 28, speed = 7, types = 'sc', colours = COLORS) {
  if (still()) return;
  if (!raf) unfold();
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
      c: one(colours),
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

/** The hero in `box` starts to move, in 3D. */
export const bringToLife = (box: Element, act?: () => Act) =>
  void import('./friends3d.ts').then((f) => f.alive(box, act)).catch(() => {}); // without it, the picture stays

/* ---------------- hero buddy ---------------- */
type Mood = 'ok' | 'no' | 'win' | 'tap' | 'think';
const MOODS: Mood[] = ['ok', 'no', 'win', 'tap', 'think'];
const SAY: Record<Exclude<Mood, 'win'>, string[]> = {
  ok: ['יש!', 'מדהים!', 'וואו!', 'כל הכבוד!', 'בול!', '🔥 על האש!', 'סופר!'],
  no: ['כמעט!', 'עוד ניסיון 💪', 'לא נורא!', 'חושבים שוב 🤔', 'טעויות עוזרות ללמוד 🌱', 'אני מאמין בך! 💛'],
  tap: ['היי! 👋', 'אני איתך!', 'קדימה! 🚀'],
  think: ['לוקחים את הזמן 🙂', 'חושבים... 🤔', 'אני כאן איתך 💛', 'אפשר לנסות! 💪'],
};
let bud: HTMLElement | null = null;
let budTimer = 0;
/** What the buddy feels and until when, and where it looks. */
let mood: Mood = 'ok',
  moodEnds = 0,
  gaze: [x: number, y: number] = [0, 0];
/** Right answers in a row: the buddy celebrates every third one. */
let run = 0;

/** The buddy's place in a round: on the squishy's board, where it covers nothing the child needs. */
export function buddySeat(board: HTMLElement) {
  const avatar = me()?.avatar;
  bud = document.createElement('div');
  bud.id = 'buddy';
  bud.innerHTML = `<div class="bb"></div><div class="bh">${heroPic(avatar?.startsWith('h:') ? avatar.slice(2) : 'bear')}</div>`;
  bud.addEventListener('click', () => buddy('tap'));
  board.append(bud);
  bringToLife(bud, () => {
    const on = (...moods: Mood[]) => +moods.some((m) => mood === m && Date.now() < moodEnds);
    return { look: gaze, wave: on('tap', 'think'), cheer: on('ok', 'win'), sad: on('no') };
  });
  return () => {
    bud?.remove();
    bud = null;
  };
}

function buddy(now: Mood) {
  if (!bud) return;
  mood = now;
  moodEnds = Date.now() + 1400;
  const bubble = bud.querySelector<HTMLElement>('.bb')!;
  bud.classList.remove(...MOODS);
  void bud.offsetWidth; // restart the CSS animation
  bud.classList.add(mood);
  bubble.textContent = mood === 'win' ? `🔥 ${run} ברצף!` : one(SAY[mood]);
  bubble.classList.add('show');
  clearTimeout(budTimer);
  budTimer = window.setTimeout(() => {
    bud?.classList.remove(...MOODS);
    bubble.classList.remove('show');
  }, 1400);
}

/* the buddy is alive: its head follows the child's finger, and after a quiet while it says a kind word */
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
    gaze = [dx / d, dy / d];
  });
});
setInterval(() => {
  if (bud && !spoke && !still() && Date.now() - quietSince > 15_000) {
    spoke = true;
    buddy('think');
  }
}, 2000);

setFx({
  ok() {
    burst(PX, PY);
    run++;
    buddy(run % 3 ? 'ok' : 'win');
    if (GAME_HASHES.includes(location.hash)) addCoins(1, '');
  },
  no() {
    run = 0;
    buddy('no');
  },
  win() {
    fireworks();
    run = 0;
  },
});
