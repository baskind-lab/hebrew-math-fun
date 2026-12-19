import { $, esc, one } from './util.ts';
import { sNo } from './core.ts';
import { LETTERS, LNAME, WINTER } from './data.ts';
import { G_, L_, SUB, spk } from './games.ts';
import { G, correct } from './app.ts';
import type { QGen, Question } from './types.ts';

/* ===================== pencil & drawing board: trace (checked on device) or free writing (the child checks against the answer) ===================== */
type Point = [x: number, y: number];
type Stroke = Point[];
/** Text drawing style for the template letter. */
type InkStyle = Partial<Pick<CanvasRenderingContext2D, 'fillStyle' | 'strokeStyle' | 'lineWidth'>>;
/** A drawing pad: a lined background canvas and an ink canvas with the child's strokes. */
interface Pad {
  W: number;
  H: number;
  ink: HTMLCanvasElement;
  strokes: Stroke[];
  lw: number;
  drawTemplate(ctx: CanvasRenderingContext2D, t: string, style: InkStyle): void;
  redraw(): void;
}
/** What the pad needs to know about the task. */
type PadTask = Pick<Question, 'mode' | 'target'>;
const ctx2d = (c: HTMLCanvasElement) => c.getContext('2d')!;
/** Draws strokes as round lines. */
function strokePath(x: CanvasRenderingContext2D, strokes: Stroke[], dot = false) {
  for (const s of strokes) {
    x.beginPath();
    s.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
    if (dot && s.length === 1) x.lineTo(s[0]![0] + 0.1, s[0]![1]);
    x.stroke();
  }
}
const TRACE_WORDS = ['אבא', 'אמא', 'דג', 'יד', 'לב', 'גשם', 'רוח', 'שמש', 'סוס', 'פיל'];
G_.pencil = ((l) => {
  if (l === 1) {
    const t = Math.random() < 0.6 ? one(LETTERS) : one(TRACE_WORDS);
    return {
      type: 'draw',
      mode: 'trace',
      q: `עִבְרוּ עִם הָעִפָּרוֹן עַל ${t.length === 1 ? 'הָאוֹת' : 'הַמִּלָּה'}`,
      target: t,
      say: t.length === 1 ? LNAME[t] : t,
      noAuto: 1,
      ans: t,
    };
  }
  if (l === 2) {
    const L = one(LETTERS);
    return { type: 'draw', mode: 'free', q: `כִּתְבוּ אֶת הָאוֹת ${LNAME[L]}`, say: LNAME[L], target: L, ans: L };
  }
  const w = one(WINTER);
  return {
    type: 'draw',
    mode: 'free',
    nik: true,
    q: 'כִּתְבוּ אֶת הַמִּלָּה שֶׁשְּׁמַעְתֶּם – עִם נִקּוּד',
    say: w[1],
    target: w[1],
    ans: w[1],
    html: `<div class="big" style="font-size:3rem">${w[2]}</div>`,
  };
}) satisfies QGen;
export function pencilBody(q: Question) {
  return `${q.html || ''}<div class="pad" id="pad"><canvas id="padbg"></canvas><canvas id="padink"></canvas></div><div id="fb" class="fb"></div>
  <div class="kbc"><button class="bs" data-clr>🧽 נַקֵּה</button><button class="hintb" data-undo>↩️ בַּטֵּל</button><button class="okb" data-chk>✔ בְּדִיקָה</button></div>`;
}
function padSetup(pad: HTMLElement, q: PadTask): Pad {
  const bg = pad.querySelector<HTMLCanvasElement>('#padbg')!,
    ink = pad.querySelector<HTMLCanvasElement>('#padink')!,
    dpr = window.devicePixelRatio || 1;
  const W = pad.clientWidth,
    H = pad.clientHeight;
  for (const c of [bg, ink]) {
    c.width = W * dpr;
    c.height = H * dpr;
    ctx2d(c).scale(dpr, dpr);
  }
  const fit = (ctx: CanvasRenderingContext2D, t: string) => {
    let fs = Math.min(H * 0.78, t.length === 1 ? H * 0.78 : W / (t.length * 0.62));
    ctx.font = `700 ${fs}px "Noto Sans Hebrew",sans-serif`;
    const w = ctx.measureText(t).width;
    if (w > W * 0.9) {
      fs *= (W * 0.9) / w;
      ctx.font = `700 ${fs}px "Noto Sans Hebrew",sans-serif`;
    }
    return fs;
  };
  const drawTemplate = (ctx: CanvasRenderingContext2D, t: string, style: InkStyle) => {
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    fit(ctx, t);
    Object.assign(ctx, style);
    if (style.lineWidth) ctx.strokeText(t, W / 2, H * 0.55);
    ctx.fillText(t, W / 2, H * 0.55);
    ctx.restore();
  };
  const b = ctx2d(bg);
  b.fillStyle = '#fffdf5';
  b.fillRect(0, 0, W, H);
  b.strokeStyle = '#bfdbfe';
  b.lineWidth = 2;
  [0.22, 0.82].forEach((y) => {
    b.beginPath();
    b.moveTo(10, H * y);
    b.lineTo(W - 10, H * y);
    b.stroke();
  });
  b.setLineDash([8, 8]);
  b.strokeStyle = '#fecaca';
  b.beginPath();
  b.moveTo(10, H * 0.52);
  b.lineTo(W - 10, H * 0.52);
  b.stroke();
  b.setLineDash([]);
  if (q.mode === 'trace')
    drawTemplate(b, q.target!, {
      fillStyle: 'rgba(142,108,245,.22)',
      strokeStyle: 'rgba(142,108,245,.12)',
      lineWidth: 10,
    });
  const ctx = ctx2d(ink);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const P: Pad = {
    W,
    H,
    ink,
    strokes: [],
    lw: q.mode === 'trace' ? 14 : 9,
    drawTemplate,
    redraw() {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = '#2b2d42';
      ctx.lineWidth = P.lw;
      strokePath(ctx, P.strokes, true);
    },
  };
  let cur: Stroke | null = null;
  const pt = (e: PointerEvent): Point => {
    const r = ink.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  ink.onpointerdown = (e) => {
    e.preventDefault();
    ink.setPointerCapture(e.pointerId);
    cur = [pt(e)];
    P.strokes.push(cur);
    P.redraw();
  };
  ink.onpointermove = (e) => {
    if (!cur) return;
    cur.push(pt(e));
    P.redraw();
  };
  ink.onpointerup = ink.onpointercancel = () => {
    cur = null;
  };
  return P;
}
export function pencilInit(q: Question) {
  const P = padSetup($('#pad'), q);
  const fb = $('#fb');
  $('#qp').querySelector<HTMLElement>('[data-clr]')!.onclick = () => {
    P.strokes = [];
    P.redraw();
    fb.textContent = '';
    fb.className = 'fb';
  };
  $('#qp').querySelector<HTMLElement>('[data-undo]')!.onclick = () => {
    P.strokes.pop();
    P.redraw();
  };
  $('#qp').querySelector<HTMLElement>('[data-chk]')!.onclick = () => {
    if (G!.busy) return;
    if (!P.strokes.length) {
      fb.textContent = 'עוד לא כתבתם 🙂';
      return;
    }
    if (q.mode === 'trace') checkTrace(q.target!, P);
    else selfCheck(q.target!, P);
  };
}
/** Renders with `draw` at 1/4 size and returns a 0/1 mask of the inked pixels. */
function gridOf(P: Pad, draw: (x: CanvasRenderingContext2D) => void) {
  const s = 4,
    w = Math.ceil(P.W / s),
    h = Math.ceil(P.H / s),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = ctx2d(c);
  x.scale(1 / s, 1 / s);
  draw(x);
  const d = x.getImageData(0, 0, w, h).data,
    m = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) m[i] = d[i * 4 + 3]! > 60 ? 1 : 0;
  return m;
}
/** Trace check: enough of the letter covered (cov) and not too much outside it (prec). */
function checkTrace(target: string, P: Pad) {
  const T = gridOf(P, (x) => P.drawTemplate(x, target, { fillStyle: '#000' }));
  const TD = gridOf(P, (x) => P.drawTemplate(x, target, { fillStyle: '#000', strokeStyle: '#000', lineWidth: 26 }));
  const I = gridOf(P, (x) => {
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.strokeStyle = '#000';
    x.lineWidth = P.lw + 10;
    strokePath(x, P.strokes, true);
  });
  const I0 = gridOf(P, (x) => {
    x.lineCap = 'round';
    x.strokeStyle = '#000';
    x.lineWidth = P.lw;
    strokePath(x, P.strokes);
  });
  let t = 0,
    tc = 0,
    n = 0,
    nin = 0;
  for (let i = 0; i < T.length; i++) {
    if (T[i]) {
      t++;
      if (I[i]) tc++;
    }
    if (I0[i]) {
      n++;
      if (TD[i]) nin++;
    }
  }
  const cov = t ? tc / t : 0,
    prec = n ? nin / n : 0;
  const fb = $('#fb');
  if (cov >= 0.6 && prec >= 0.75) {
    fb.className = 'fb';
    fb.textContent = `✨ ${Math.round(cov * 100)}% מֵהָאוֹת – יָפֶה מְאוֹד!`;
    correct();
  } else {
    G!.wrong++;
    sNo();
    fb.className = 'fb';
    fb.textContent = prec < 0.75 ? 'יָצָאתָ קְצָת מֵהַקַּו – נַסּוּ לִכְתֹּב עַל הָאוֹת הַסְּגֻלָּה 🙂' : 'עוֹד לֹא עָבַרְתָּ עַל כָּל הָאוֹת – הַמְשִׁיכוּ! ✏️';
  }
}
/** Free writing: show the answer and let the child say if it matches. */
function selfCheck(target: string, P: Pad) {
  const fb = $('#fb');
  fb.className = 'fb self';
  fb.innerHTML = `הַתְּשׁוּבָה: <b class="nk">${esc(target)}</b><br>הַאִם כָּתַבְתָּ נָכוֹן? <button class="say" data-yes>✅ כֵּן</button><button class="say" data-no>❌ לֹא – נְנַסֶּה שׁוּב</button>`;
  fb.querySelector<HTMLElement>('[data-yes]')!.onclick = () => {
    fb.textContent = '';
    correct();
  };
  fb.querySelector<HTMLElement>('[data-no]')!.onclick = () => {
    G!.wrong++;
    P.strokes = [];
    P.redraw();
    fb.textContent = '';
    fb.className = 'fb';
  };
}
L_.pencil = (el) => {
  let t = one(LETTERS);
  const draw = () => {
    el.innerHTML = `<div class="tip">✏️ כּוֹתְבִים עִם הָאֶצְבַּע (אוֹ עִם עֵט לְטַאבְּלֶט) עַל הַלּוּחַ.<br>⭐ בָּרָמָה הַקַּלָּה עוֹבְרִים עַל אוֹת סְגֻלָּה – וְהַמַּחְשֵׁב בּוֹדֵק אִם עָבַרְתֶּם עַל כֻּלָּהּ.<br>⭐⭐ ⭐⭐⭐ כּוֹתְבִים לְבַד, וּבוֹדְקִים מוּל הַתְּשׁוּבָה.</div>
  <h3>לוּחַ אִמּוּן – עִבְרוּ עַל הָאוֹת ${LNAME[t]} ${spk(LNAME[t])}</h3><div class="pad" id="pad"><canvas id="padbg"></canvas><canvas id="padink"></canvas></div>
  <div class="center"><button class="btn2 alt" data-c>🧽 נַקֵּה</button><button class="btn2" data-n>🔄 אוֹת אַחֶרֶת</button></div>`;
    const P = padSetup(el.querySelector<HTMLElement>('#pad')!, { mode: 'trace', target: t });
    el.querySelector<HTMLElement>('[data-c]')!.onclick = () => {
      P.strokes = [];
      P.redraw();
    };
    el.querySelector<HTMLElement>('[data-n]')!.onclick = () => {
      t = one(LETTERS);
      draw();
    };
  };
  (document.fonts ? document.fonts.load('700 100px "Noto Sans Hebrew"') : Promise.resolve()).then(draw, draw);
};
SUB.heb!.topics.splice(
  SUB.heb!.topics.findIndex((t) => t.id === 'write'),
  0,
  { id: 'pencil', t: 'כותבים בעיפרון', ic: '✏️', d: 'כותבים על הלוח – והמחשב בודק', learn: L_.pencil, g: ['pencil'] },
);
