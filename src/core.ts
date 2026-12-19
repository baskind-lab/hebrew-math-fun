/** Core services every screen uses: saved data, sounds, voice, levels and small effects. */
import { one, rnd } from './util.ts';
import type { Player } from './types.ts';

/* ---------------- saved data (localStorage) ---------------- */
interface Store {
  players: Player[];
  cur: number;
  mute?: boolean;
  /** text size for the whole site (1 = normal) */
  zoom?: number;
  /** accessibility settings (see a11y.ts) */
  a11y?: Partial<Record<A11y, boolean>>;
}
export type A11y = 'contrast' | 'still' | 'links' | 'font' | 'slow';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function store(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage full or blocked (private mode)
  }
}

export const S: Store = load('hmf1', { players: [], cur: -1 });
// Players saved by older versions may miss newer fields.
for (const p of S.players) {
  p.hist ??= [];
  p.album ??= [];
  p.squishies ??= [];
  p.dumplings ??= [];
  if (typeof p.coins !== 'number') p.coins = 0;
}
/** Recently asked questions, so the same one does not come back too soon. */
export let RECENT: string[] = load('hmf_recent', []);

export const save = () => void store('hmf1', S);
export function saveRecent() {
  RECENT = RECENT.slice(-400);
  store('hmf_recent', RECENT);
}
export const me = (): Player | undefined => S.players[S.cur];
export const isMuted = (): boolean => !!S.mute;
/** Apply the saved text size (the whole page scales, layout included). */
/** Timed games run twice as long with the "more time" setting. */
export const slowX = () => (S.a11y?.slow ? 2 : 1);
/** No moving effects: the "stop animations" setting or the device's reduce-motion setting. */
export const still = () => !!S.a11y?.still || matchMedia('(prefers-reduced-motion: reduce)').matches;
export function applyZoom(z = S.zoom ?? 1) {
  S.zoom = z;
  document.documentElement.style.zoom = String(z);
}

/* ---------------- grades ---------------- */
type Hist = Player['hist'][number] & { g?: string };
const OLD_MATH = 'add sub mul count cmp ten groups carry clock clock2';
/** Subject of a history entry (old entries only stored the game id). */
export const subOf = (h: Hist): string => h.sub || (OLD_MATH.includes(h.g ?? '-') ? 'math' : 'heb');
/** Average score of the last 10 rounds (in one subject, or all). */
export function grade(p: Player, sub?: string): number | null {
  const h = (p.hist as Hist[]).filter((x) => !sub || subOf(x) === sub).slice(-10);
  return h.length ? Math.round(h.reduce((a, x) => a + x.s, 0) / h.length) : null;
}

/* ---------------- sounds ---------------- */
let ac: AudioContext | undefined;
type Note = [freq: number, dur: number, type?: OscillatorType];
/** Play a short melody of synthesized notes (silent when muted). */
export function tone(seq: Note[]) {
  if (S.mute) return;
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
    let t = ac.currentTime;
    for (const [f, d, type] of seq) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type ?? 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + d);
      t += d * 0.85;
    }
  } catch {
    /* no audio on this device */
  }
}

/** Visual effects for right / wrong / win; fx.ts registers them (keeps core free of upward imports). */
type Fx = Record<'ok' | 'no' | 'win', () => void>;
let fx: Fx | null = null;
export const setFx = (f: Fx) => void (fx = f);

export const sOk = () => (
  tone([
    [660, 0.12],
    [880, 0.12],
    [1175, 0.22],
  ]),
  fx?.ok()
);
export const sNo = () => (
  tone([
    [300, 0.15, 'triangle'],
    [220, 0.25, 'triangle'],
  ]),
  fx?.no()
);
export const sWin = () => (
  tone([
    [523, 0.12],
    [659, 0.12],
    [784, 0.12],
    [1046, 0.35],
  ]),
  fx?.win()
);
export const sPop = () =>
  tone([
    [900, 0.06],
    [1300, 0.08],
  ]);

/* ---------------- voice ---------------- */
/** Read text aloud with the device's voice (Hebrew, or English with lang 'en'). */
export function speak(text: string, lang = 'he') {
  if (!text || !('speechSynthesis' in globalThis)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'en' ? 'en-US' : 'he-IL';
  u.rate = 0.8;
  speechSynthesis.speak(u);
}
// Any element with data-say="..." reads its text when tapped.
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-say]');
  if (b?.dataset.say) speak(b.dataset.say, b.dataset.lang || 'he');
});

/* ---------------- small effects ---------------- */
export function confetti(n = 24) {
  if (still()) return;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.textContent = one(['🎉', '⭐', '✨', '💖', '🌈', '🎈']);
    c.style.left = `${rnd(0, 95)}vw`;
    c.style.animationDelay = `${Math.random() * 0.5}s`;
    c.style.fontSize = `${rnd(16, 34)}px`;
    document.body.append(c);
    setTimeout(() => c.remove(), 2400);
  }
}
export function toast(text: string, cls = '') {
  const d = document.createElement('div');
  d.className = `toast ${cls}`;
  d.textContent = text;
  d.setAttribute('aria-hidden', 'true'); // read through the live region instead
  const live = document.getElementById('live');
  if (live) live.textContent = text;
  document.body.append(d);
  setTimeout(() => d.remove(), 1300);
}
/** Pick the word that fits the child: boy or girl. */
export const gx = (m: string, f: string, p = me()): string => (p?.g === 'f' ? f : m);
export const praise = (): string =>
  one([
    'מעולה!',
    'וואו!',
    'כל הכבוד!',
    gx('אלוף!', 'אלופה!'),
    gx('גאון!', 'גאונה!'),
    'מדהים!',
    'יש!',
    'סופר!',
    'מושלם!',
  ]);

/* ---------------- adaptive level (1.00 – 10.99 per topic and game) ---------------- */
const MAX_LV = 10;
export const lvGet = (key: string): number => me()?.lv?.[key] || 1;
/** Level to play now: the fraction is the chance of the next level up. */
export const lvPick = (x: number): number =>
  Math.min(MAX_LV, Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0));
/** About three right answers in a row climb a level; a mistake slips back half a level. */
export function lvAdj(key: string, ok: boolean) {
  const p = me();
  if (!p || !key) return;
  p.lv ??= {};
  const old = lvGet(key);
  const next = Math.max(1, Math.min(MAX_LV + 0.99, old + (ok ? 0.34 : -0.5)));
  p.lv[key] = next;
  if (Math.floor(next) > Math.floor(old))
    setTimeout(() => {
      toast(`⬆️ ${gx('עָלִיתָ', 'עָלִית')} לְשָׁלָב ${Math.floor(next)} ${stageOf(next)[0]}`, 'fire');
      tone([
        [523, 0.1],
        [784, 0.1],
        [1046, 0.25],
      ]);
    }, 500);
}
/** Ten stages, each an animal that grows stronger, so children see more than a bare number. */
const STAGES = [
  ['🐣', 'אֶפְרוֹחַ'],
  ['🐰', 'אַרְנָב'],
  ['🦊', 'שׁוּעָל'],
  ['🐼', 'פַּנְדָּה'],
  ['🐬', 'דּוֹלְפִין'],
  ['🐯', 'נָמֵר'],
  ['🦁', 'אַרְיֵה'],
  ['🦅', 'נֶשֶׁר'],
  ['🐉', 'דְּרָקוֹן'],
  ['🦄', 'חַד־קֶרֶן'],
] as const;
const stageOf = (x: number) => STAGES[Math.min(MAX_LV, Math.floor(x)) - 1]!;
/** Level badge: stage number and animal, and a bar that fills toward the next one. */
export function lvBadge(x: number, compact = false): string {
  const n = Math.floor(x),
    [ic, name] = stageOf(x),
    top = n >= MAX_LV,
    f = top ? 100 : Math.round((x - n) * 100);
  if (compact) return `<span class="lvb c" aria-label="שָׁלָב ${n}">${ic}<b>${n}</b><i style="--f:${f}%"></i></span>`;
  return `<span class="lvb"><span class="lvi">${ic}</span><b>שָׁלָב ${n} מִתּוֹךְ ${MAX_LV} · ${name}</b><i style="--f:${f}%"></i><small>${top ? 'הַפִּסְגָּה! 🏆' : `עוֹד קְצָת וְ${STAGES[n]![0]}`}</small></span>`;
}
