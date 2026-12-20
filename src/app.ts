import { $, esc, one, shuffle, tile } from './util.ts';
import { TONES, topicIcon, worldArt } from './art.ts';
import { flagHTML } from './feedback.ts';
import {
  praise,
  RECENT,
  S,
  confetti,
  grade,
  lvAdj,
  lvGet,
  lvPick,
  lvBadge,
  me,
  grOf,
  sNo,
  sOk,
  sPop,
  sWin,
  save,
  saveRecent,
  speak,
  still,
  toast,
  tone,
} from './core.ts';
import { ROUTES } from './routes.ts';
import { gradeOf, review } from './fsrs.ts';
import { hydrateSolids } from './solid-slot.ts';
import './data.ts';
import { SCENES } from './scenes.ts';
import { SQ_STEPS, newSquishy, squish, squishySVG } from './squishy.ts';
import { ask, NIKUD, PART_OF, SUB, joinW, normN, optsHTML, parseW, stripN } from './games.ts';
import { moneyEl } from './money.ts';
import { pencilBody, pencilInit } from './pencil.ts';
import { B, SP, balView, modeButtons, spView, startMode } from './arcade.ts';
import { mistAdd, mistHit, mistPick, report, statAdd, wordsSection, wordsWire } from './progress.ts';
import { orderInit } from './extra.ts';
import './young.ts';
import './hear.ts';
import { canTalk, hearSay, listen } from './talk.ts';
import './memory.ts';
import './stickers.ts';
import './upper.ts';
import './quick.ts';
import './math-plus.ts';
import './israel-map.ts';
import { seriesName } from './books.ts';
import './reading.ts';
import './tidy.ts';
import { avHTML, players } from './heroes.ts';
import './fx.ts';
import { coinsOf, shop, taskDone } from './shop.ts';
import { home } from './world.ts';
import type { QOption, Question, Subject, Topic } from './types.ts';
import type { Squishy } from './squishy.ts';
import { celebrate } from './celebrate.ts';
import { contentReady, loadContent } from './knowledge.ts';
import { topicsFor } from './grades.ts';
import { questReward } from './daily.ts';
import { restDue } from './cuckoo.ts';

const allPics = () => SCENES.map((s) => ({ id: s.id, n: s.n, inner: s.svg() }));
const fullPic = (p: Pic, cls = '') => `<svg viewBox="0 0 400 300" class="${cls}">${p.inner}</svg>`;
function pickPic() {
  const all = allPics(),
    p = me(),
    have = new Set(p ? p.album : []);
  const fresh = all.filter((x) => !have.has(x.id));
  return one(fresh.length ? fresh : all);
}
export const app = $('#app');

type Pic = ReturnType<typeof allPics>[number];
/** A word tile in sentence building. */
interface Tile {
  w: string;
  i: number;
}
/** The running practice round (null between rounds). */
export interface GameRound {
  s: Subject;
  t: Topic;
  l: number;
  /** reward mini-game: hidden picture or squishy builder */
  mode: Mode;
  /** question number in the round, and how many there are */
  i: number;
  n: number;
  good: number;
  seen: Set<string>;
  pic: Pic;
  sq: Squishy;
  /** order in which picture pieces are revealed */
  order: number[];
  done: boolean;
  /** adaptive-level key (null in the mistakes notebook) */
  key: string | null;
  back: string;
  q?: Question;
  /** last question already counted for the level */
  lvq?: Question;
  wrong: number;
  streak: number;
  busy: boolean;
  /** writing games */
  typed: string;
  selC: number | null;
  /** paying games */
  paid: number[];
  /** sentence building */
  line: Tile[];
  left: Tile[];
}
export let G: GameRound | null = null;
/** Screen to open after sign-in. */
export let PENDING: string | null = null;
export function go(h: string) {
  if (location.hash.slice(1) === h) render();
  else location.hash = h;
}
/** Buttons with data-act, handled from one listener (no inline handlers under the CSP). */
const ACTS: Record<string, (b: HTMLElement) => void> = {
  mute: (b) => {
    S.mute = !S.mute;
    save();
    b.textContent = S.mute ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים';
  },
};
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-act]');
  if (b) ACTS[b.dataset.act!]?.(b);
});
// No view transitions here: while one runs the page is a snapshot and taps (like "back") are lost.
addEventListener('hashchange', () => {
  render();
});
export function render() {
  try {
    speechSynthesis.cancel();
  } catch {}
  try {
    window.scrollTo(0, 0);
  } catch {}
  app.classList.remove('fade');
  void app.offsetWidth;
  app.classList.add('fade');
  const h = location.hash.slice(1);
  if (!me() && h !== 'players') {
    if (h && !PENDING) PENDING = h;
    return players();
  }
  if (h === 'shop') return shop();
  if (ROUTES[h]) return ROUTES[h]!();
  if (!h) return home();
  if (h === 'admin') return adminView();
  if (h === 'players') return players();
  if (h === 'report') return report();
  if (h === 'game') return G ? gameView() : home();
  if (h === 'balloons') return B ? balView() : home();
  if (h === 'speed') return SP ? spView() : home();
  const [s = '', t, m = ''] = h.split('-'),
    sub = SUB[s];
  if (!sub) return home();
  if (!t) return subjectView(sub);
  if (!contentReady()) return void loadContent().then(render); // cards and questions arrive after the home screen
  const tp = sub.topics.find((x) => x.id === t);
  if (!tp) return subjectView(sub);
  if (m === 'learn' && !tp.mix) return learnView(sub, tp);
  return levelView(sub, tp);
}
export function topbar(back: string | null, title = '') {
  const p = me();
  return `<div class="top">${back != null ? `<a class="back" href="#${esc(back)}" aria-label="חזרה"><span class="ar">➜</span><span class="bt-t">חזרה</span></a>` : '<span></span>'}
 ${title ? `<h1 class="ttl">${title}</h1>` : '<span class="ttl"></span>'}<span class="tr">${p ? `<a class="chip coinchip" href="#shop" aria-label="${coinsOf(p)} מטבעות – לחנות">🪙 <b class="coins">${coinsOf(p)}</b></a><a class="chip mechip" href="#players" aria-label="${esc(p.name)} – החלפת שחקן"><span class="av">${avHTML(p.avatar, 26)}</span></a>` : '<a class="chip" href="#players">👤 מי משחק?</a>'}${flagHTML()}<button class="mute help" popovertarget="howto" aria-label="איך זה עובד">?</button><a class="mute" href="#a11y" aria-label="נגישות">♿</a></span></div>${howto()}`;
}
/** "How it works", opened by the small ? in the top bar. */
const howto = () => `<div id="howto" class="howto" popover><h2>איך זה עובד?</h2><ul>
 <li>🚪 בוחרים דלת, ואז נושא.</li><li><b>📖 לומדים</b>: הסבר ומעבדה לשחק בה.</li>
 <li><b>🎮 מתרגלים</b>: בוחרים משחק, ועונים על 10 שאלות.</li>
 <li>🎚️ הרמה (1–10) מתאימה את עצמה לתשובות בכל נושא.</li><li>🔁 טעויות חוזרות בתרגולים הבאים, עד שהן נלמדות.</li>
 <li>🪙 תשובה נכונה = מטבע. קונים בחנות. לחיצה על הדמות מחליפה שחקן.</li><li>🔒 הכל נשמר רק במכשיר הזה.</li></ul>
 <div class="center"><a class="btn2 alt" href="#report">📊 דוח התקדמות</a><button class="btn2 alt" data-act="mute">${S.mute ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'}</button></div></div>`;
// the ? opens the help on a tap, and while a mouse rests on it
let hovering = false;
document.addEventListener('pointerover', (e) => {
  const h = (e.target as Element).closest?.('.help');
  const pop = document.getElementById('howto');
  if (!h || e.pointerType !== 'mouse' || !pop || pop.matches(':popover-open')) return;
  hovering = true;
  pop.showPopover();
  h.addEventListener('pointerleave', () => hovering && pop.hidePopover(), { once: true });
});
document.addEventListener(
  'click',
  (e) => {
    // a click keeps the help that hovering opened, instead of toggling it shut
    if (hovering && (e.target as Element).closest?.('.help')) e.preventDefault();
    hovering = false;
  },
  true,
);
function subjectView(s: Subject) {
  // Each topic offers just "learn" and "practice"; games and the memory game live inside.
  const topics = topicsFor(s),
    tn = TONES[s.id]!,
    lv = me()?.lv ?? {},
    next = topics.findIndex((t) => !lv[`${s.id}-${t.id}`]),
    card = (id: string, ic: string, name: string, d: string, links: string, badge = '') =>
      `<div class="topic">${badge}${topicIcon(s.id, id, ic)}<b>${name}</b><small>${d}</small><div class="two">${links}</div></div>`;
  // progress on each sign: the level reached, and footprints on the suggested next topic (nothing is locked)
  const badge = (t: Topic, i: number) => {
    const l = Math.floor(lv[`${s.id}-${t.id}`] ?? 0);
    return l
      ? `<span class="tlv" aria-label="שלב ${l}">⭐ ${l}</span>`
      : i === next
        ? '<span class="tlv next">👣 הבא</span>'
        : '';
  };
  app.innerHTML = `${topbar(PART_OF[s.id] ?? '', s.t)}<div class="shead" style="--sky:${tn.sky}">${worldArt(s.id, 1)}<h1>${s.t}</h1></div>
  <div class="topics" style="--a:${tn.a};--b:${tn.b};--sky:${tn.sky}">${
    s.topics.some((t) => t.book && t.gr?.[0] === grOf())
      ? card(
          'books',
          '📘',
          `לפי הספר ${seriesName(s.id)}`,
          'מתרגלים את מה שלומדים עכשיו בכיתה',
          `<a class="learn" href="#books-${s.id}"><span aria-hidden="true">📘</span>בוחרים ספר</a>`,
        )
      : ''
  }${Object.entries(PART_OF)
    .filter(([id, parent]) => parent === s.id && topicsFor(SUB[id]!).length)
    .map(([id]) => {
      const p = SUB[id]!;
      return card(
        id,
        p.ic,
        p.t,
        topicsFor(p)
          .filter((t) => !t.mix)
          .map((t) => t.t)
          .slice(0, 3)
          .join(' • '),
        `<a class="learn" href="#${id}"><span aria-hidden="true">${p.ic}</span>נִכְנָסִים</a>`,
      );
    })
    .join('')}${topics
    .map((t, i) =>
      card(
        t.id,
        t.ic,
        t.t,
        t.d ?? '',
        `<a class="learn" href="#${s.id}-${t.id}-learn"><span aria-hidden="true">📖</span>לוֹמְדִים</a><a class="play" href="#${s.id}-${t.id}-play"><span aria-hidden="true">🎮</span>מְתַרְגְּלִים</a>`,
        badge(t, i),
      ),
    )
    .join('')}</div>`;
  for (const l of app.querySelectorAll<HTMLAnchorElement>('.topic .two a'))
    l.onclick = (e) => {
      if (still()) return;
      e.preventDefault();
      l.closest('.topic')!.classList.add('swing'); // the sign swings on its nails, then the page opens
      const h = location.hash;
      setTimeout(() => location.hash === h && (location.hash = l.hash), 300);
    };
}
function learnView(s: Subject, t: Topic) {
  const tn = TONES[s.id]!;
  app.innerHTML = `${topbar(s.id)}<div class="lhead" style="--a:${tn.a};--b:${tn.b};--sky:${tn.sky}">${topicIcon(s.id, t.id, t.ic)}<div><h1>${t.t}</h1>${t.d ? `<p>${t.d}</p>` : ''}</div></div>
  <div class="panel learnp" id="lp"></div>
  <a class="lgo" href="#${s.id}-${t.id}-play"><span aria-hidden="true">🎮</span> עַכְשָׁיו מְתַרְגְּלִים!</a>`;
  t.learn?.($('#lp'));
  hydrateSolids($('#lp'));
}
function levelView(s: Subject, t: Topic) {
  if (!me()) {
    PENDING = location.hash.slice(1);
    return go('players');
  }
  const x = lvGet(`${s.id}-${t.id}`);
  // one choice: which game to practise with
  app.innerHTML = `${topbar(s.id, t.ic + ' ' + t.t)}<div class="panel center"><div class="lvbox">${lvBadge(x)}</div>
  <h2>אֵיךְ מְתַרְגְּלִים?</h2><div class="games">
  ${MODES.map(([m, label]) => `<button class="gm t${m}" data-round="${m}">${tile(label)}</button>`).join('')}${modeButtons(s, t)}</div></div>`;
  for (const b of app.querySelectorAll<HTMLElement>('.games .gm'))
    b.onclick = () => {
      if (b.classList.contains('open')) return;
      const go = () => (b.dataset.mode ? startMode(s, t, b.dataset.mode) : start(s, t, b.dataset.round as Mode));
      if (still()) return go();
      b.classList.add('open'); // the chest lid opens and the game jumps out
      const h = location.hash;
      setTimeout(() => location.hash === h && go(), 600);
    };
}
const MODES = [
  ['squishy', '🧸 סְקְוִישִׁי'],
  ['reveal', '🖼️ תְּמוּנָה סוֹדִית'],
] as const;
type Mode = (typeof MODES)[number][0];
/** Start a practice round: 10 questions with the chosen game (a random one if none). */
export function start(s: Subject, t: GameRound['t'], mode: Mode = one(MODES)[0]) {
  // mixed practice draws from the topics of the child's stage only
  if (t.mix) t = { ...t, g: [...new Set(topicsFor(s).flatMap((x) => x.g))] };
  const key = `${s.id}-${t.id}`,
    l = lvPick(lvGet(key)),
    n = 10;
  // "again" from the round's end screen keeps the way back to the topic
  const back = location.hash !== '#game' ? location.hash.slice(1) : (G?.back ?? '');
  G = {
    s,
    t,
    l,
    mode,
    i: 0,
    good: 0,
    seen: new Set(),
    pic: pickPic(),
    sq: newSquishy(),
    n,
    order: shuffle([...Array(n).keys()]),
    done: false,
    key,
    back,
    wrong: 0,
    streak: 0,
    busy: false,
    typed: '',
    selC: null,
    paid: [],
    line: [],
    left: [],
  };
  go('game');
}
function boardHTML() {
  const p = G!.pic,
    got = G!.order.slice(0, G!.i);
  if (G!.mode === 'squishy')
    return `<div class="board sqb"><div class="sqwrap" id="sqw">${squishySVG(G!.sq, G!.i)}</div><div class="sqlab" id="sql">${G!.i ? 'נוסף: ' + SQ_STEPS[G!.i - 1] + ' ✨' : 'כל תשובה נכונה מוסיפה חלק לסקווישי!'}</div></div>`;
  return `<div class="board reveal">${fullPic(p)}<div class="cover">${[...Array(G!.n).keys()].map((k) => `<div class="tile ${got.includes(k) ? 'off' : ''}" data-c="${k}">?</div>`).join('')}</div></div>`;
}
function gameView() {
  if (G!.done) return finishView(false);
  app.innerHTML = `<h1 class="sr">${G!.s.t} – ${G!.t.t}</h1><div class="top"><a class="back" href="#${G!.back}" aria-label="יציאה">✕</a><div class="bar"><i id="bar"></i></div>${G!.key ? '<span class="chip lvc" id="lvc"></span>' : ''}<span class="chip" id="cnt"></span>${flagHTML()}</div>
  <div class="game"><div class="picwrap" id="board">${boardHTML()}</div><div class="panel" id="qp"></div></div>`;
  if (G!.mode === 'squishy')
    $('#board').onclick = (e) => {
      const w = (e.target as Element).closest('#sqw');
      if (w) squish(w);
    };
  nextQ();
}
function nextQ() {
  if (location.hash !== '#game' || !$('#bar')) return;
  if (G!.i >= G!.n) {
    G!.done = true;
    return finishView(true);
  }
  if (G!.key) {
    G!.l = lvPick(lvGet(G!.key));
    const lc = $('#lvc');
    if (lc) lc.innerHTML = lvBadge(lvGet(G!.key), true);
  }
  const gens = G!.t.g;
  let qq: Question | undefined,
    k = '',
    n = 0;
  // a mistake that is due quietly comes back inside the next practice
  const mq = Math.random() < 0.3 ? mistPick(me(), G!.s.id, G!.t.mix ? undefined : gens) : null;
  if (mq && !G!.seen.has(mq.mistKey!)) {
    qq = mq;
    k = mq.mistKey!;
  }
  if (!qq) {
    do {
      const gn = one(gens);
      qq = ask(gn, G!.l);
      k = qq.q + '|' + qq.html + '|' + qq.ans;
    } while ((G!.seen.has(k) || (n < 20 && RECENT.includes(k))) && n++ < 30);
  }
  G!.seen.add(k);
  RECENT.push(k);
  const q: Question = qq!;
  G!.q = q;
  G!.wrong = 0;
  G!.busy = false;
  G!.typed = '';
  $('#bar').style.width = (G!.i / G!.n) * 100 + '%';
  $('#cnt').textContent = `${G!.i + 1}/${G!.n}`;
  // every question can be heard; up to grade 1 it is read out by itself
  if (!q.say) {
    q.say = q.q.replace(/<[^>]*>/g, '').trim();
    if (grOf() > 2) q.noAuto = 1;
  }
  const say = q.say
    ? `<button class="say" data-say="${esc(q.say)}" data-lang="${q.lang || 'he'}">🔊 שמעו</button>`
    : '';
  if (q.type === 'draw') {
    $('#qp').innerHTML = `<div class="q">${q.q} ${say}</div>` + pencilBody(q);
    if (q.say && !q.noAuto) setTimeout(() => speak(q.say!), 300);
    const go2 = () => {
      if (G!.q === q) pencilInit(q);
    };
    (document.fonts ? document.fonts.load('700 100px "Noto Sans Hebrew"') : Promise.resolve()).then(go2, go2);
    return;
  }
  let body: string;
  if (q.type === 'order')
    body = `<div class="sline nk" id="line"></div><div id="fb" class="fb" aria-live="polite"></div><div class="tiles nk" id="tiles"></div><div class="kbc"><button class="bs" data-clr>🔄 מֵהַהַתְחָלָה</button></div>`;
  else if (q.type === 'pay')
    body = `<div class="counter" id="ctr"></div><div class="q">שמתם: <b class="eq" id="ptot">0 ₪</b></div><div id="fb" class="fb" aria-live="polite"></div>
   <div class="purse">${q.denoms!.map((v) => moneyEl(v, 'button', `data-add="${v}"`)).join('')}</div>
   <div class="kbc"><button class="bs" data-clr>🔄 מהתחלה</button><button class="okb" data-pay>✔ משלמים</button></div>`;
  else if (q.type === 'write')
    body = `<div class="typed nk" id="typed"></div><div id="fb" class="fb" aria-live="polite"></div>
   ${q.nik ? `<div class="niktip">👆 גררו ניקוד אל האות – או לחצו על אות ואז על הניקוד</div><div class="kb nik">${NIKUD.map((n) => `<button class="nkk" data-k="${n[0]}" title="${n[1]}"><span>◌${n[0]}</span><small>${n[1]}</small></button>`).join('')}</div>` : ''}
   <div class="kb">${q.keys!.map((x) => `<button data-k="${x}">${x}</button>`).join('')}</div>
   <div class="kbc"><button class="bs" data-bs>⌫ מחיקה</button>${q.nik ? '<button class="hintb" data-er>🧽 מחק ניקוד</button>' : ''}<button class="hintb" data-hint>💡 רמז</button><button class="okb" data-ok>✔ בדיקה</button></div>`;
  else if (q.type === 'say')
    body = `<div class="kbc"><button class="talkb" id="sayb">🎙️ אוֹמְרִים</button><button class="hintb" id="saynext" hidden>⏭️ הַלְאָה</button></div><div id="fb" class="fb" aria-live="polite"></div>`;
  else
    body = `<div class="opts">${optsHTML(q.opts!)}</div>${q.talk && canTalk ? '<button class="talkb" id="talk">🎙️ אומרים בקול</button>' : ''}<div id="fb" class="fb" aria-live="polite"></div>`;
  $('#qp').innerHTML = `<div class="q">${q.q} ${say}</div>${q.html}${body}`;
  hydrateSolids($('#qp'));
  if (q.say && !q.noAuto) setTimeout(() => speak(q.say!, q.lang || 'he'), 300);
  if (q.type === 'order') orderInit(q as Parameters<typeof orderInit>[0]);
  else if (q.type === 'say') sayInit(q);
  else if (q.type === 'pay') {
    G!.paid = [];
    const drawPaid = () => {
      const t = G!.paid.reduce((a, b) => a + b, 0);
      $('#ptot').textContent = t + ' ₪';
      $('#ctr').innerHTML = G!.paid.length
        ? G!.paid.map((v, i) => moneyEl(v, 'button', `data-rm="${i}"`)).join('')
        : '<span class="ph">לחצו על כסף כדי לשלם 👇</span>';
      $('#ctr')
        .querySelectorAll<HTMLElement>('[data-rm]')
        .forEach(
          (b) =>
            (b.onclick = () => {
              G!.paid.splice(Number(b.dataset.rm), 1);
              drawPaid();
            }),
        );
    };
    $('#qp')
      .querySelectorAll<HTMLElement>('[data-add]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (G!.busy) return;
            G!.paid.push(Number(b.dataset.add));
            G!.paid.sort((a, b) => b - a);
            tone([[900, 0.05]]);
            drawPaid();
          }),
      );
    $('#qp').querySelector<HTMLElement>('[data-clr]')!.onclick = () => {
      G!.paid = [];
      drawPaid();
    };
    $('#qp').querySelector<HTMLElement>('[data-pay]')!.onclick = () => {
      if (G!.busy) return;
      const t = G!.paid.reduce((a, b) => a + b, 0),
        price = q.price!;
      if (t === price) {
        $('#ctr').classList.add('okt');
        correct();
      } else {
        G!.wrong++;
        sNo();
        $('#fb').textContent = t > price ? `שמתם ${t - price} ₪ יותר מדי 😮` : `חסר עוד ${price - t} ₪ 🤏`;
      }
    };
    drawPaid();
  } else if (q.type === 'write') {
    $('#qp')
      .querySelectorAll<HTMLElement>('[data-k]')
      .forEach((b) => (b.onclick = () => typeKey(b.dataset.k!)));
    $('#qp').querySelector<HTMLElement>('[data-bs]')!.onclick = () => {
      G!.typed = [...G!.typed].slice(0, -1).join('');
      G!.selC = null;
      showTyped();
    };
    const er = $('#qp').querySelector<HTMLElement>('[data-er]');
    if (er)
      er.onclick = () => {
        const C = parseW(G!.typed);
        const i = G!.selC != null ? G!.selC : C.length - 1;
        if (C[i]) {
          C[i].m = [];
          G!.typed = joinW(C);
          showTyped();
        }
      };
    $('#qp').querySelector<HTMLElement>('[data-ok]')!.onclick = checkWrite;
    $('#qp').querySelector<HTMLElement>('[data-hint]')!.onclick = () => {
      G!.wrong++;
      const f = $('#fb');
      f.innerHTML = `<span class="nk">${esc(q.target)}</span>`;
      f.className = 'fb hint';
      setTimeout(() => {
        if (G!.q === q) {
          f.textContent = '';
          f.className = 'fb';
        }
      }, 2000);
    };
    showTyped();
  } else {
    $('#qp')
      .querySelectorAll<HTMLElement>('.opt')
      .forEach((b) => (b.onclick = () => answer(b, q.opts![Number(b.dataset.k)]!)));
    const tb = document.querySelector<HTMLButtonElement>('#talk');
    if (tb)
      tb.onclick = async () => {
        tb.disabled = true;
        tb.textContent = '👂 מקשיבים...';
        const i = await listen(q.talk!, q.opts!);
        if (G?.q !== q) return;
        tb.disabled = false;
        tb.textContent = '🎙️ אומרים בקול';
        const b = document.querySelector<HTMLElement>(`.opt[data-k="${i}"]`);
        if (b) answer(b, q.opts![i]!);
        else $('#fb').textContent = 'לא שמעתי טוב – נסו שוב 🙂';
      };
  }
}
/** Say the English word: right → next; almost → hear it again and retry; after two tries the child may move on. */
function sayInit(q: Question) {
  const b = $('#sayb'),
    next = $('#saynext'),
    f = $('#fb');
  next.onclick = () => G!.q === q && !G!.busy && correct();
  b.onclick = async () => {
    if (G!.busy) return;
    b.setAttribute('disabled', '');
    b.textContent = '👂 מַקְשִׁיבִים...';
    const { score, heard } = await hearSay('en', q.ans as string);
    if (G?.q !== q) return;
    b.removeAttribute('disabled');
    b.textContent = '🎙️ שׁוּב';
    if (score >= 0.99) return correct();
    G!.wrong++;
    sNo();
    f.className = 'fb';
    f.innerHTML = !heard
      ? 'לֹא שָׁמַעְתִּי – מְדַבְּרִים קָרוֹב וּבְקוֹל 🙂'
      : `${score >= 0.6 ? 'כִּמְעַט! 👏' : 'נַסּוּ שׁוּב 🙂'} שָׁמַעְתִּי: <b dir="ltr">${esc(heard)}</b>`;
    if (heard) setTimeout(() => G?.q === q && speak(q.ans as string, 'en'), 600);
    if (G!.wrong >= 2) next.hidden = false;
  };
}
/** Nikud mark group: dagesh (d), shin/sin dot (s) or vowel (v); one of each per letter. */
const markCat = (m: string) => (m === '\u05BC' ? 'd' : /[\u05C1\u05C2]/.test(m) ? 's' : 'v');
function addMark(i: number, k: string) {
  const C = parseW(G!.typed);
  if (!C[i]) return;
  C[i].m = C[i].m.filter((m) => markCat(m) !== markCat(k));
  C[i].m.push(k);
  G!.typed = joinW(C);
  sPop();
  showTyped();
  const el = $(`#typed [data-ci="${i}"]`);
  if (el) el.classList.add('popin');
}
function typeKey(k: string) {
  if (G!.busy) return;
  const isMark = /[\u0591-\u05C7]/.test(k);
  if (isMark) {
    if (!G!.typed) return;
    const n = parseW(G!.typed).length;
    return addMark(G!.selC != null && G!.selC < n ? G!.selC : n - 1, k);
  }
  if ([...stripN(G!.typed)].length >= 14) return;
  G!.typed += k;
  G!.selC = null;
  sPop();
  showTyped();
}
function showTyped() {
  const C = parseW(G!.typed);
  $('#typed').innerHTML = C.length
    ? C.map(
        (c, i) => `<span class="tc ${G!.selC === i ? 'sel' : ''}" data-ci="${i}">${esc(c.b + c.m.join(''))}</span>`,
      ).join('')
    : '<span class="ph">…</span>';
  $('#typed')
    .querySelectorAll<HTMLElement>('.tc')
    .forEach(
      (t) =>
        (t.onclick = () => {
          const i = Number(t.dataset.ci);
          G!.selC = G!.selC === i ? null : i;
          showTyped();
        }),
    );
}
document.addEventListener('pointerdown', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('.nkk');
  if (!b || !G || !G.q || G.q.type !== 'write') return;
  e.preventDefault();
  const k = b.dataset.k!;
  const gh = document.createElement('div');
  gh.className = 'nkdrag';
  gh.textContent = '◌' + k;
  document.body.appendChild(gh);
  const sx = e.clientX,
    sy = e.clientY;
  let moved = false,
    over: HTMLElement | null = null;
  const mv = (ev: PointerEvent) => {
    if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) moved = true;
    gh.style.left = ev.clientX + 'px';
    gh.style.top = ev.clientY + 'px';
    const el = document.elementFromPoint(ev.clientX, ev.clientY);
    const t = el?.closest<HTMLElement>('.tc') ?? null;
    if (over && over !== t) over.classList.remove('hov');
    over = t;
    if (t) t.classList.add('hov');
  };
  mv(e);
  const up = () => {
    removeEventListener('pointermove', mv);
    removeEventListener('pointerup', up);
    gh.remove();
    if (over) over.classList.remove('hov');
    if (!moved) return typeKey(k);
    if (over) addMark(Number(over.dataset.ci), k);
  };
  addEventListener('pointermove', mv);
  addEventListener('pointerup', up);
});
function checkWrite() {
  if (G!.busy || !G!.typed) return;
  const q = G!.q!,
    target = q.target!;
  const ok = q.nik ? normN(G!.typed) === normN(target) : stripN(G!.typed) === stripN(target);
  if (ok) {
    $('#typed').classList.add('okt');
    correct();
  } else {
    G!.wrong++;
    sNo();
    const t = $('#typed');
    t.classList.remove('shk');
    void t.offsetWidth;
    t.classList.add('shk');
    const plainOk = q.nik && stripN(G!.typed) === stripN(target);
    $('#fb').textContent = plainOk
      ? 'האותיות נכונות! 👍 בדקו את הניקוד'
      : G!.wrong >= 2
        ? 'נסו שוב – אפשר ללחוץ על 💡 רמז'
        : 'נסו שוב 🙂';
    $('#fb').className = 'fb';
  }
}
function answer(btn: HTMLElement, o: QOption) {
  if (G!.busy) return;
  if (o.v === G!.q!.ans) {
    btn.classList.add('ok');
    correct();
  } else {
    G!.wrong++;
    btn.classList.add('no');
    sNo();
    if (o.why) {
      const f = $('#fb');
      f.className = 'fb nk';
      f.textContent = o.why;
    }
  }
}
export function correct() {
  G!.busy = true;
  sOk();
  const p0 = me(),
    q0 = G!.q!;
  statAdd(p0, q0.g, !G!.wrong, q0.tag);
  if (!G!.wrong && G!.key) lvAdj(G!.key, true);
  if (G!.wrong) mistAdd(p0, q0);
  else if (p0 && q0.mistKey) mistHit(p0, q0.mistKey);
  if (!G!.wrong) {
    G!.good++;
    G!.streak = (G!.streak || 0) + 1;
  } else G!.streak = 0;
  if (G!.streak >= 3) {
    toast(`🔥 ${G!.streak} ברצף!`, 'fire');
    tone([
      [784, 0.08],
      [988, 0.08],
      [1319, 0.2],
    ]);
  } else toast(praise() + ' ' + one(['⭐', '🎉', '💖', '🌟', '🚀']));
  const k = G!.order[G!.i];
  G!.i++;
  const b = $('#board');
  if (G!.mode === 'squishy') {
    const w = $('#sqw');
    w.innerHTML = squishySVG(G!.sq, G!.i);
    squish(w);
    $('#sql').textContent = 'נוסף: ' + SQ_STEPS[G!.i - 1] + ' ✨';
  } else b.querySelector<HTMLElement>(`[data-c="${k}"]`)!.classList.add('off');
  confetti(G!.wrong ? 6 : 16);
  setTimeout(nextQ, 1100);
}
function finishView(fresh: boolean) {
  const g = G!.good,
    all = g === G!.n,
    sc = Math.round((g / G!.n) * 100),
    p = me()!;
  if (fresh) {
    setTimeout(taskDone, 900);
    celebrate(all ? 'מֻשְׁלָם! 🌟' : sc >= 70 ? 'כׇּל הַכָּבוֹד! 👏' : 'יֹפִי שֶׁל עֲבוֹדָה! 💪', `${g} מִתּוֹךְ ${G!.n} נְכוֹנוֹת • +${g} ⭐`);
    p.stars += g;
    p.hist.push({ sub: G!.s.id, tp: G!.t.id, l: G!.l, s: sc, t: Date.now() });
    const mk = `${G!.s.id}-${G!.t.id}`;
    (p.mem ??= {})[mk] = review(p.mem[mk], gradeOf(sc));
    p.hist = p.hist.slice(-150);
    questReward(p);
    if (G!.mode === 'squishy') p.squishies.push(G!.sq);
    else if (!p.album.includes(G!.pic.id)) p.album.push(G!.pic.id);
    save();
    saveRecent();
    sWin();
    confetti(g >= 6 ? 60 : 25);
  }
  const msg = all
    ? 'מושלם! 🌟'
    : sc >= 70
      ? 'כל הכבוד! 👏'
      : sc >= 40
        ? 'יפה מאוד, ממשיכים לתרגל! 💪'
        : 'לא נורא, בפעם הבאה יהיה עוד יותר טוב! 🌱';
  const prize =
    G!.mode === 'squishy'
      ? `<div class="board sqb done"><div class="sqwrap" id="sqw">${squishySVG(G!.sq, 10)}</div><div class="sqlab">זה <b>${esc(G!.sq.name)}</b>! 🧸 נכנס למדף הסקווישים – לחצו כדי למעוך</div></div>`
      : `<div class="board done">${fullPic(G!.pic)}</div><div class="center"><b>${esc(G!.pic.n)}</b> – נוספה לאלבום! 🖼️</div>`;
  const rest =
    fresh && restDue()
      ? `<div class="tip restnote">🐦 קוקו! שיחקת עשרים דקות – זה זמן טוב להפסקה: לשתות מים, לקפוץ קצת ולחזור 😊</div>`
      : '';
  app.innerHTML = `${topbar(G!.back)}<div class="game">${rest}<div class="picwrap">${prize}</div>
  <div class="panel center"><h1>${msg}</h1><div class="q">ענית נכון ב־${g} מתוך ${G!.n} בניסיון הראשון</div><div class="score">ציון ${sc}</div>
  <div class="q">הציון הכללי שלך ב${G!.s.t}: <b>${grade(p, G!.s.id)}</b></div>
  <button class="btn2" id="again">שוב 🔁</button><a class="btn2 alt" href="#">🏠 ראשי</a></div></div>`;
  $('#again').onclick = () => start(G!.s, G!.t, G!.mode);
  const w = $('#sqw');
  if (w) w.onclick = () => squish(w);
}
document.addEventListener('keydown', (e) => {
  if (!G || G.done || location.hash !== '#game' || /INPUT/.test(document.activeElement?.tagName ?? '')) return;
  if (G.q && G.q.type === 'write') {
    if (e.key === 'Backspace') {
      G.typed = [...G.typed].slice(0, -1).join('');
      showTyped();
      e.preventDefault();
    } else if (e.key === 'Enter') checkWrite();
    else if (/^\p{Script=Hebrew}$/u.test(e.key)) typeKey(e.key);
    return;
  }
  if (/^[1-6]$/.test(e.key)) {
    const b = document.querySelectorAll<HTMLElement>('.opt')[+e.key - 1];
    b?.click();
  }
});
setInterval(() => {
  if (G?.q && G.key && G.wrong && G.lvq !== G.q) {
    G.lvq = G.q;
    lvAdj(G.key, false);
    const lc = $('#lvc');
    if (lc) lc.innerHTML = lvBadge(lvGet(G.key), true);
    save();
  }
}, 200);
function adminView() {
  app.innerHTML = `${topbar('', '🔧 מילות השבוע – למנהל')}${wordsSection()}<div class="panel"><p class="hint">הדף הזה לא מקושר מהאתר. כדי לעדכן בפועל: מדביקים את הטקסט שהועתק בקובץ <b>words.json</b> ב־GitHub. רק מי שקיבלה הרשאת כתיבה למאגר יכולה לשמור.</p></div>`;
  wordsWire();
}

export const setPENDING = (v: string | null) => {
  PENDING = v;
};
