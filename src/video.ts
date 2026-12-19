/**
 * 🎬 Story player: shows a story's scenes with narration (browser voice) and subtitles.
 * Without a voice (or with sound off) scenes advance on a timer that fits the text.
 */
import { $, esc } from './util.ts';
import { isMuted, sWin } from './core.ts';
import { app, topbar } from './app.ts';
import { route } from './routes.ts';
import { rewardOnce } from './shop.ts';
import { STORIES, DEFS, type Story } from './stories.ts';
import { PARASHOT, PARASHA_COUNT, bookOf, parashaName } from './parashot.ts';
import { NOTES } from './parasha-notes.ts';
import { spk } from './games.ts';

const ALL: Record<string, Story> = { ...STORIES, ...PARASHOT };
const isParasha = (id: string) => id.startsWith('parasha-');

/* ---------------- narration ---------------- */
const hasVoice = () => !isMuted() && 'speechSynthesis' in globalThis;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Speak the text; resolves when done, on abort, or after a reading-length timeout. */
async function narrate(text: string, signal: AbortSignal): Promise<void> {
  const readMs = Math.max(4500, text.length * 85);
  if (!hasVoice()) {
    await Promise.race([wait(readMs), aborted(signal)]);
    return;
  }
  const { promise, resolve } = Promise.withResolvers<void>();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'he-IL';
  u.rate = 0.85;
  const he = speechSynthesis.getVoices().find((v) => v.lang.startsWith('he'));
  if (he) u.voice = he;
  u.onend = () => void wait(700).then(resolve);
  u.onerror = () => void wait(readMs).then(resolve);
  speechSynthesis.speak(u);
  // Some Android voices never fire "end": never wait longer than the text needs.
  await Promise.race([promise, wait(readMs + 4000), aborted(signal)]);
  if (signal.aborted) speechSynthesis.cancel();
}

const aborted = (signal: AbortSignal) =>
  new Promise<void>((r) => (signal.aborted ? r() : signal.addEventListener('abort', () => r(), { once: true })));

/* ---------------- player ---------------- */
let run: AbortController | null = null;
const stop = () => {
  run?.abort();
  run = null;
};
addEventListener('hashchange', stop);

function playerView(id: string) {
  stop();
  const story = ALL[id]!;
  const back = isParasha(id) ? id : `tanakh-${id}-learn`;
  const last = story.scenes.length - 1;
  let i = 0;
  app.innerHTML = `${topbar(back, `🎬 ${esc(story.title)}`)}
    <div class="vbox"><svg viewBox="0 0 400 260" class="vscreen" id="vs" role="img" aria-label="${esc(story.title)}">${DEFS}</svg>
      <div class="vsub nk" id="vsub" aria-live="polite"></div>
      <div class="vdots">${story.scenes.map((_, k) => `<i data-d="${k}"></i>`).join('')}</div></div>
    <div class="songctl"><button class="btn2 alt" id="vprev" aria-label="הקודם">⏮️</button><button class="btn2" id="vplay">▶️ צפייה</button><button class="btn2 alt" id="vnext" aria-label="הבא">⏭️</button></div>
    <div class="center" id="vend" hidden>${story.practice ? `<a class="btn2 lotto" href="#${story.practice}">🎮 מתרגלים על הסיפור!</a>` : `<a class="btn2 lotto" href="#${id}">💡 מָה לוֹמְדִים מִזֶּה?</a>`}</div>`;
  const screen = $<SVGSVGElement>('#vs');
  const btn = $<HTMLButtonElement>('#vplay');

  const show = (k: number) => {
    i = Math.max(0, Math.min(last, k));
    const scene = story.scenes[i]!;
    screen.innerHTML = `${DEFS}<g class="vscene">${scene.svg()}</g><rect width="400" height="260" fill="url(#vWarm)"/><rect width="400" height="260" fill="url(#vVig)"/>`;
    $('#vsub').textContent = scene.say;
    document.querySelectorAll('.vdots i').forEach((d, k2) => d.classList.toggle('on', k2 <= i));
  };

  const play = async () => {
    stop();
    const ctl = (run = new AbortController());
    btn.textContent = '⏸️ עצירה';
    $('#vend').hidden = true;
    while (!ctl.signal.aborted) {
      show(i);
      await narrate(story.scenes[i]!.say, ctl.signal);
      if (ctl.signal.aborted) return;
      if (i === last) break;
      i++;
    }
    run = null;
    $('#vend').hidden = false;
    sWin();
    rewardOnce(id, 'סרטון');
    btn.textContent = '🔁 שוב מההתחלה';
    i = 0;
  };

  const pause = () => {
    stop();
    btn.textContent = '▶️ המשך';
  };
  btn.addEventListener('click', () => (run ? pause() : void play()));
  const jump = (d: number) => {
    const wasPlaying = !!run;
    pause();
    show(i + d);
    if (wasPlaying) void play();
  };
  $('#vprev').addEventListener('click', () => jump(-1));
  $('#vnext').addEventListener('click', () => jump(1));
  show(0);
}

/** A portion's own page: the video, what happens, an idea and a small story. */
function parashaView(i: number) {
  stop();
  const id = `parasha-${i}`;
  const p = PARASHOT[id]!;
  const [idea, story] = NOTES[i]!;
  app.innerHTML = `${topbar('tanakh', `📜 ${esc(p.title)}`)}<div class="phero"><span class="pic">${p.icon}</span><h1 class="nk">${esc(parashaName(i))}</h1><small>סֵפֶר ${bookOf(i)}</small></div>
    <a class="btn2 pplay" href="#video-${id}">▶️ צוֹפִים בַּפָּרָשָׁה</a>
    <section class="pcard"><h2>📜 מָה קוֹרֶה בַּפָּרָשָׁה?</h2><ol class="nk">${p.scenes.map((sc) => `<li>${esc(sc.say)}</li>`).join('')}</ol></section>
    <section class="pcard idea"><h2>💡 מָה לוֹמְדִים?</h2><p class="nk">${esc(idea)}</p></section>
    <section class="pcard tale"><h2>📖 סִפּוּר קָטָן ${spk(story)}</h2><p class="nk">${esc(story)}</p></section>
    <div class="center"><a class="mini" href="#parashot">📚 כָּל הַפָּרָשׁוֹת</a></div>`;
}

function parashotView() {
  stop();
  const books = Map.groupBy(
    Object.keys(PARASHOT).map((id) => Number(id.slice(8))),
    (i) => bookOf(i),
  );
  app.innerHTML = `${topbar('tanakh', '📚 כָּל הַפָּרָשׁוֹת')}${[...books]
    .map(
      ([book, list]) =>
        `<details class="book"><summary class="sech nk">📖 ${book}</summary><div class="plist">${list
          .map(
            (i) => `<a class="pchip nk" href="#parasha-${i}">${PARASHOT[`parasha-${i}`]!.icon} ${parashaName(i)}</a>`,
          )
          .join('')}</div></details>`,
    )
    .join('')}`;
}

route('parashot', parashotView);
for (const id of Object.keys(ALL)) route(`video-${id}`, () => playerView(id));
for (let i = 0; i < PARASHA_COUNT; i++) route(`parasha-${i}`, () => parashaView(i));
