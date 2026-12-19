import { $, esc, one, rnd, shuffle, tile } from './util.ts';
import { flagHTML } from './feedback.ts';
import {
  praise,
  gx,
  RECENT,
  confetti,
  lvAdj,
  lvGet,
  lvPick,
  me,
  sNo,
  sOk,
  sWin,
  save,
  saveRecent,
  slowX,
  speak,
  toast,
  tone,
} from './core.ts';
import { newSquishy, squish, squishySVG } from './squishy.ts';
import { ask, optsHTML } from './games.ts';
import { mistAdd, statAdd } from './progress.ts';
import { app, go, topbar } from './app.ts';
import { taskDone } from './shop.ts';

/* Arcade games for every topic: balloon race and the one-minute time challenge. */
import type { ArcadeGame, QOption, Question, Subject, Topic } from './types.ts';
import type { Squishy } from './squishy.ts';
import { celebrate } from './celebrate.ts';

/** What every arcade round has. */
interface ArcadeRound {
  s: Subject;
  t: Topic;
  l: number;
  key: string;
  gens: string[];
  good: number;
  back: string;
  fin: boolean;
  /** true until the finish screen has been counted once */
  fresh?: boolean;
  sq: Squishy;
  q?: Question;
  raf: number;
  last: number;
}
interface Balloon {
  el: HTMLButtonElement;
  o: QOption;
  x: number;
  y: number;
  /** rising speed (px/ms) */
  v: number;
  /** sway phase */
  ph: number;
  popped: boolean;
}
interface BalloonRound extends ArcadeRound {
  qn: number;
  hearts: number;
  total: number;
  bals: Balloon[];
  arena?: HTMLElement;
  resolved?: boolean;
}
interface SpeedRound extends ArcadeRound {
  bad: number;
  streak: number;
  /** ms left */
  left: number;
  seen: Set<string>;
  busy?: boolean;
}
export let B: BalloonRound | null = null;
export let SP: SpeedRound | null = null;
const ARC: Record<string, ArcadeGame> = {
  balloons: {
    start: (s, t, l) => balStart(s, t, l),
    btn: '🎈 בלונים',
    cls: 'tbal',
    gens: (t) => balGens(t),
  },
  speed: {
    start: (s, t, l) => spStart(s, t, l),
    btn: '⏱️ אתגר זמן',
    cls: 'tspd',
    gens: (t) => spGens(t),
  },
};
const SP_NO = ['write', 'comp', 'mPay', 'pencil', 'sentence', 'story'],
  BAL_OK = ['add', 'sub', 'carry', 'mul', 'ten'];
/** Generators that fit a fast game (no writing, paying or long stories). */
const spGens = (t: Topic) => t.g.filter((g) => !SP_NO.includes(g));
const balGens = (t: Topic) => t.g.filter((g) => BAL_OK.includes(g));

/** The arcade games a topic offers, as tiles that start the game right away. */
export function modeButtons(s: Subject, t: Topic) {
  const best = me()?.best?.[`speed-${s.id}-${t.id}`];
  return Object.entries(ARC)
    .filter(([, a]) => a.gens(t).length)
    .map(
      ([k, a]) =>
        `<button class="gm ${a.cls}" data-mode="${k}">${tile(a.btn, k === 'speed' && best ? `<small>🏆 ${best}</small>` : '')}</button>`,
    )
    .join('');
}
/** Start game mode `kind` at the child's own level for it. */
export function startMode(s: Subject, t: Topic, kind: string) {
  ARC[kind]!.start(s, t, lvPick(lvGet(`${s.id}-${t.id}-${kind}`)));
}
function prizeBox(sq: Squishy, got: boolean) {
  return got
    ? `<div class="board sqb done"><div class="sqwrap" id="sqw">${squishySVG(sq, 10)}</div><div class="sqlab">זכית ב־<b>${esc(sq.name)}</b>! 🧸 לחצו כדי למעוך</div></div>`
    : `<div class="board sqb done"><div class="sqwrap">${squishySVG(sq, 4)}</div><div class="sqlab">עוד קצת וזוכים בסקווישי! 💪</div></div>`;
}

/* ---------- balloon race ---------- */
const BAL_COL = ['#ff5c6c', '#3fa7ff', '#2fc47a', '#ffc933', '#a855f7', '#ff8a3d', '#ff6fae'];
function balStart(s: Subject, t: Topic, l: number) {
  B = {
    s,
    t,
    l,
    key: `${s.id}-${t.id}-balloons`,
    gens: balGens(t),
    qn: 0,
    good: 0,
    hearts: 3,
    total: 15,
    back: location.hash.slice(1),
    fin: false,
    sq: newSquishy(),
    bals: [],
    raf: 0,
    last: 0,
  };
  go('balloons');
}
export function balView() {
  if (B!.fin) return balFinish();
  app.innerHTML = `<h1 class="sr">מרוץ בלונים</h1><div class="top"><a class="back" href="#${B!.back}" aria-label="יציאה">✕</a><span class="chip" id="hearts"></span><span class="chip">🎈 <b id="bq"></b></span><span class="chip">✅ <b id="bgd">0</b></span>${flagHTML()}</div>
  <div class="arena" id="arena"><div class="bqq" id="bqq"></div><span class="cloud" style="top:30%;animation-duration:38s">☁️</span><span class="cloud" style="top:60%;animation-duration:52s;animation-delay:-20s">☁️</span></div>`;
  B!.arena = $('#arena');
  balNext();
  cancelAnimationFrame(B!.raf);
  B!.last = performance.now();
  B!.raf = requestAnimationFrame(balLoop);
}
const balHearts = () => {
  $('#hearts').textContent = '❤️'.repeat(Math.max(0, B!.hearts)) + '🤍'.repeat(3 - Math.max(0, B!.hearts));
};
function balNext() {
  if (!$('#arena')) return;
  if (B!.qn >= B!.total || B!.hearts <= 0) {
    B!.fin = true;
    B!.fresh = true;
    return setTimeout(() => {
      if (location.hash === '#balloons') balFinish();
    }, 700);
  }
  B!.l = lvPick(lvGet(B!.key));
  const g = one(B!.gens);
  let q: Question,
    n = 0;
  do {
    q = ask(g, B!.l);
  } while (RECENT.includes(q.html ?? '') && n++ < 10);
  RECENT.push(q.html ?? '');
  B!.q = q;
  B!.qn++;
  B!.resolved = false;
  $('#bq').textContent = `${B!.qn}/${B!.total}`;
  $('#bgd').textContent = String(B!.good);
  balHearts();
  $('#bqq').innerHTML = q.html ?? '';
  const arena = B!.arena!;
  arena.querySelectorAll('.bal').forEach((e) => e.remove());
  const W = arena.clientWidth,
    H = arena.clientHeight,
    dur = (10000 - (B!.l - 1) * 550) * slowX() * Math.max(0.6, 1 - 0.025 * B!.qn),
    lanes = shuffle([0, 1, 2, 3]);
  B!.bals = q.opts!.map((o, i) => {
    const el = document.createElement('button');
    el.className = 'bal';
    const c = one(BAL_COL);
    el.innerHTML = `<svg viewBox="0 0 80 124"><path d="M40 92 Q34 106 42 122" stroke="#666" stroke-width="2" fill="none"/><ellipse cx="40" cy="46" rx="35" ry="43" fill="${c}"/><ellipse cx="27" cy="28" rx="8" ry="13" fill="#fff" opacity=".45"/><path d="M34 87 L46 87 L40 95Z" fill="${c}"/></svg><span class="eq">${o.l}</span>`;
    arena.appendChild(el);
    const b = {
      el,
      o,
      x: ((lanes[i] + 0.5) * W) / 4,
      y: H + 20 + rnd(0, 160),
      v: (H + 200) / (dur * (0.85 + Math.random() * 0.3)),
      ph: Math.random() * 6,
      popped: false,
    };
    el.onpointerdown = (e) => {
      e.preventDefault();
      balPop(b);
    };
    return b;
  });
}
function balLoop(now: number) {
  if (location.hash !== '#balloons' || !B || B.fin || !$('.arena')) return;
  const dt = Math.min(50, now - B.last);
  B.last = now;
  for (const b of B.bals) {
    if (b.popped) continue;
    b.y -= b.v * dt;
    b.ph += dt / 600;
    b.el.style.transform = `translate(${b.x - 38 + Math.sin(b.ph) * 12}px,${b.y}px)`;
    if (b.y < -130) {
      b.popped = true;
      b.el.remove();
      if (b.o.v === B.q!.ans && !B.resolved) {
        B.resolved = true;
        B.hearts--;
        lvAdj(B.key, false);
        balHearts();
        sNo();
        toast(`🎈 ברח! התשובה: ${B.q!.ans}`);
        setTimeout(balNext, 1300);
      }
    }
  }
  B.raf = requestAnimationFrame(balLoop);
}
function balPop(b: Balloon) {
  const q = B!.q!;
  if (b.popped || B!.resolved) return;
  b.popped = true;
  b.el.classList.add('pop');
  tone([
    [180, 0.06, 'square'],
    [90, 0.08, 'square'],
  ]);
  setTimeout(() => b.el.remove(), 400);
  if (b.o.v === q.ans) {
    B!.resolved = true;
    B!.good++;
    statAdd(me(), q.g, !q.bad, q.tag);
    if (!q.bad) lvAdj(B!.key, true);
    $('#bgd').textContent = String(B!.good);
    sOk();
    toast(praise() + ' 🎈');
    confetti(12);
    setTimeout(balNext, 800);
  } else {
    if (!q.bad) lvAdj(B!.key, false);
    q.bad = 1;
    B!.hearts--;
    balHearts();
    sNo();
    b.el.classList.add('wrongb');
    if (B!.hearts <= 0) {
      B!.resolved = true;
      toast('😮 נגמרו הלבבות');
      setTimeout(balNext, 900);
    }
  }
}
function balFinish() {
  cancelAnimationFrame(B!.raf);
  const p = me()!,
    sc = Math.round((B!.good / B!.total) * 10) * 10,
    got = B!.good >= 8;
  if (B!.fresh) {
    B!.fresh = false;
    setTimeout(taskDone, 900);
    celebrate('מֵרוֹץ הַבָּלוֹנִים נִגְמַר! 🎈', `פּוֹצַצְתָּ ${B!.good} בָּלוֹנִים • +${B!.good} ⭐`);
    p.stars += B!.good;
    p.hist.push({ sub: 'math', tp: 'balloons', l: B!.l, s: sc, t: Date.now() });
    if (got) p.squishies.push(B!.sq);
    save();
    saveRecent();
    sWin();
    confetti(40);
  }
  app.innerHTML = `${topbar(B!.back)}<div class="game"><div class="picwrap">${prizeBox(B!.sq, got)}</div><div class="panel center">
  <h1>${B!.good >= 13 ? gx('אלוף הבלונים! 🎈🏆', 'אלופת הבלונים! 🎈🏆') : B!.good >= 8 ? 'כל הכבוד! 👏' : 'יופי! נסו שוב 💪'}</h1><div class="q">פוצצת נכון ${B!.good} מתוך ${B!.total} בלונים</div><div class="score">ציון ${sc}</div>
  <button class="btn2" id="again">שוב 🔁</button><a class="btn2 alt" href="#board">🏆 הטבלה</a><a class="btn2 alt" href="#">🏠 ראשי</a></div></div>`;
  $('#again').onclick = () => balStart(B!.s, B!.t, B!.l);
  const w = $('#sqw');
  if (w) w.onclick = () => squish(w);
}

/* ---------- time challenge ---------- */
const SP_TARGET: Record<string, number> = { math: 15, heb: 12, eng: 15 };
function spStart(s: Subject, t: Topic, l: number) {
  const gens = spGens(t);
  SP = {
    s,
    t,
    l,
    key: `${s.id}-${t.id}-speed`,
    gens,
    good: 0,
    bad: 0,
    streak: 0,
    left: 60000 * slowX(),
    back: location.hash.slice(1),
    fin: false,
    sq: newSquishy(),
    seen: new Set(),
    raf: 0,
    last: 0,
  };
  go('speed');
}
export function spView() {
  if (SP!.fin) return spFinish();
  app.innerHTML = `<h1 class="sr">אתגר הדקה</h1><div class="top"><a class="back" href="#${SP!.back}" aria-label="יציאה">✕</a><span class="chip">✅ <b id="sg">0</b></span><span class="chip">🔥 <b id="ss">0</b></span><span class="chip timer">⏱️ <b id="st">${60 * slowX()}</b></span>${flagHTML()}</div>
  <div class="tbar"><i id="tb"></i></div><div class="panel" id="sp"><div class="count" id="cd">3</div></div>`;
  let c = 3;
  tone([[600, 0.1]]);
  const iv = setInterval(() => {
    c--;
    if (location.hash !== '#speed') return clearInterval(iv);
    if (c > 0) {
      $('#cd').textContent = String(c);
      tone([[600, 0.1]]);
    } else {
      clearInterval(iv);
      tone([[900, 0.25]]);
      SP!.last = performance.now();
      spQ();
      SP!.raf = requestAnimationFrame(spLoop);
    }
  }, 800);
}
function spLoop(now: number) {
  if (location.hash !== '#speed' || SP!.fin || !$('#st')) return;
  SP!.left -= now - SP!.last;
  SP!.last = now;
  const s = Math.max(0, Math.ceil(SP!.left / 1000));
  $('#st').textContent = String(s);
  $('#tb').style.width = Math.max(0, SP!.left / (600 * slowX())) + '%';
  $('#st').parentElement!.classList.toggle('hurry', s <= 10);
  if (SP!.left <= 0) {
    SP!.fin = true;
    SP!.fresh = true;
    tone([[300, 0.3, 'triangle']]);
    return spFinish();
  }
  SP!.raf = requestAnimationFrame(spLoop);
}
function spQ() {
  if (location.hash !== '#speed' || SP!.fin) return;
  SP!.l = lvPick(lvGet(SP!.key));
  let q: Question & { opts: QOption[] },
    k: string,
    n = 0;
  do {
    const gn = one(SP!.gens);
    q = ask(gn, SP!.l) as typeof q;
    k = q.q + '|' + q.html + '|' + q.ans;
  } while ((SP!.seen.has(k) || (n < 10 && RECENT.includes(k))) && n++ < 25);
  SP!.seen.add(k);
  RECENT.push(k);
  SP!.q = q;
  SP!.busy = false;
  const say = q.say ? `<button class="say" data-say="${esc(q.say)}" data-lang="${q.lang || 'he'}">🔊</button>` : '';
  $('#sp').innerHTML = `<div class="q">${q.q} ${say}</div>${q.html}<div class="opts">${optsHTML(q.opts)}</div>`;
  if (q.say && !q.noAuto) speak(q.say, q.lang || 'he');
  $('#sp')
    .querySelectorAll<HTMLElement>('.opt')
    .forEach(
      (b) =>
        (b.onclick = () => {
          if (SP!.busy || SP!.fin) return;
          SP!.busy = true;
          const o = q.opts[Number(b.dataset.k)]!;
          statAdd(me(), q.g, o.v === q.ans, q.tag);
          lvAdj(SP!.key, o.v === q.ans);
          if (o.v !== q.ans) mistAdd(me(), q);
          if (o.v === q.ans) {
            b.classList.add('ok');
            SP!.good++;
            SP!.streak++;
            tone([
              [880, 0.06],
              [1320, 0.1],
            ]);
            if (SP!.streak % 5 === 0) toast(`🔥 ${SP!.streak} ברצף!`, 'fire');
            setTimeout(spQ, 250);
          } else {
            b.classList.add('no');
            SP!.bad++;
            SP!.streak = 0;
            SP!.left -= 3000;
            sNo();
            toast('−3 שניות ⏱️');
            const r = [...$('#sp').querySelectorAll<HTMLElement>('.opt')].find(
              (x) => q.opts[Number(x.dataset.k)]!.v === q.ans,
            );
            if (r) r.classList.add('ok');
            setTimeout(spQ, 700);
          }
          $('#sg').textContent = String(SP!.good);
          $('#ss').textContent = String(SP!.streak);
        }),
    );
}
function spFinish() {
  cancelAnimationFrame(SP!.raf);
  const p = me()!;
  p.best ??= {};
  const key = `speed-${SP!.s.id}-${SP!.t.id}`,
    old = p.best[key] || 0;
  const T = SP_TARGET[SP!.s.id] || 15;
  const sc = Math.min(100, Math.round((SP!.good / T) * 10) * 10),
    got = sc >= 60,
    rec = SP!.good > old;
  if (SP!.fresh) {
    SP!.fresh = false;
    setTimeout(taskDone, 900);
    if (rec) p.best[key] = SP!.good;
    p.stars += SP!.good;
    p.hist.push({ sub: SP!.s.id, tp: 'speed', l: SP!.l, s: sc, t: Date.now() });
    if (got) p.squishies.push(SP!.sq);
    save();
    saveRecent();
    sWin();
    confetti(rec ? 70 : 30);
  }
  app.innerHTML = `${topbar(SP!.back)}<div class="game"><div class="picwrap">${prizeBox(SP!.sq, got)}</div><div class="panel center">
  <h1>${rec && SP!.good ? '🏆 שיא חדש!' : '⏱️ נגמר הזמן!'}</h1><div class="q">${SP!.good} תשובות נכונות בדקה ${SP!.bad ? `(ו־${SP!.bad} טעויות)` : ''}</div>
  <div class="score">ציון ${sc}</div><div class="q">השיא שלך: <b>${Math.max(old, SP!.good)}</b></div>
  <button class="btn2" id="again">שוב 🔁</button><a class="btn2 alt" href="#board">🏆 הטבלה</a><a class="btn2 alt" href="#">🏠 ראשי</a></div></div>`;
  $('#again').onclick = () => spStart(SP!.s, SP!.t, SP!.l);
  const w = $('#sqw');
  if (w) w.onclick = () => squish(w);
}
