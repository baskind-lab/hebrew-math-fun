/**
 * 🎵 Sing-along songs.
 * Melodies are traditional public-domain tunes; all Hebrew lyrics are original.
 * Notes are synthesised with Web Audio and scheduled ahead on the audio clock,
 * so the karaoke highlight stays in time even on slow phones.
 */
import { $, esc, today } from './util.ts';
import { me, save, sWin } from './core.ts';
import { app, topbar } from './app.ts';
import { route } from './routes.ts';
import { heroSVG } from './heroes.ts';
import { addCoins } from './shop.ts';

type Note = keyof typeof MIDI;
const MIDI = { G3: 55, A3: 57, B3: 59, C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71, C5: 72 };

/** "C D:2 E:.5" → [{n,b}] */
const mel = (s: string): { n: number; b: number }[] =>
  s
    .trim()
    .split(/\s+/)
    .map((tok) => {
      const [n, b = '1'] = tok.split(':');
      return { n: MIDI[n as Note], b: Number(b) };
    });

const TWINKLE = [
  'C C G G A A G:2',
  'F F E E D D C:2',
  'G G F F E E D:2',
  'G G F F E E D:2',
  'C C G G A A G:2',
  'F F E E D D C:2',
];
const MARY = ['E D C D E E E:2', 'D D D:2 E G G:2', 'E D C D E E E E', 'D D E D C:4'];
const JACQUES = [
  'C D E C',
  'C D E C',
  'E F G:2',
  'E F G:2',
  'G:.5 A:.5 G:.5 F:.5 E C',
  'G:.5 A:.5 G:.5 F:.5 E C',
  'C G3 C:2',
  'C G3 C:2',
];

interface Song {
  id: string;
  /** The topic whose "learn" page offers this song (subject-topic). */
  topic: string;
  title: string;
  icon: string;
  lang: 'he' | 'en';
  bpm: number;
  color: string;
  lines: { m: string; w: string }[];
}
const zip = (melody: string[], words: string[]) => words.map((w, i) => ({ m: melody[i % melody.length]!, w }));

const SONGS: Song[] = [
  {
    id: 'alefbet',
    topic: 'heb-letters',
    title: 'שִׁיר הָאָלֶף־בֵּית',
    icon: '🔤',
    lang: 'he',
    bpm: 108,
    color: '#ec4899',
    lines: zip(TWINKLE, [
      'אָלֶף בֵּית גִּימֶל דָּלֶת הֵא וָו זַיִן',
      'חֵית טֵית יוֹד כַּף לָמֶד מֵם נוּן',
      'סָמֶךְ עַיִן פֵּא צָדִי קוֹף רֵישׁ',
      'שִׁין וְתָו – כָּל הָאוֹתִיּוֹת!',
      'עַכְשָׁו כֻּלָּנוּ יוֹדְעִים אָלֶף־בֵּית',
      'בּוֹאוּ נָשִׁיר שׁוּב יַחַד אִתִּי',
    ]),
  },
  {
    id: 'abc',
    topic: 'eng-abc',
    title: 'The ABC Song',
    icon: '🅰️',
    lang: 'en',
    bpm: 108,
    color: '#22c55e',
    lines: [
      { m: TWINKLE[0], w: 'A B C D E F G' },
      { m: 'F F E E D:.5 D:.5 D:.5 D:.5 C:2', w: 'H I J K L M N O P' },
      { m: 'G G F:2 E E D:2', w: 'Q R S T U V' },
      { m: TWINKLE[3], w: 'W X Y and Z' },
      { m: TWINKLE[4], w: 'Now I know my A B C' },
      { m: TWINKLE[5], w: 'Next time sing along with me' },
    ],
  },
  {
    id: 'times2',
    topic: 'math-mul',
    title: 'לוּחַ הַכֶּפֶל שֶׁל 2',
    icon: '✖️',
    lang: 'he',
    bpm: 112,
    color: '#3b82f6',
    lines: zip(JACQUES, [
      'שְׁתַּיִם אַרְבַּע שֵׁשׁ שְׁמוֹנֶה',
      'שְׁתַּיִם אַרְבַּע שֵׁשׁ שְׁמוֹנֶה',
      'עֶשֶׂר שְׁתֵּים־עֶשְׂרֵה',
      'אַרְבַּע־עֶשְׂרֵה וְעוֹד',
      'שֵׁשׁ עֶשְׂ רֵה שְׁמוֹ נֶה עֶשְׂרֵה',
      'וְעַכְשָׁו הַ מִּסְ פָּר עֶשְׂרִים',
      'כֶּפֶל שֶׁל שְׁתַּיִם!',
      'כָּל הַ כָּבוֹד!',
    ]),
  },
  {
    id: 'creation',
    topic: 'tanakh-creation',
    title: 'שֵׁשֶׁת יְמֵי הַבְּרִיאָה',
    icon: '🌍',
    lang: 'he',
    bpm: 116,
    color: '#f59e0b',
    lines: zip(MARY, [
      'בַּיּוֹם הָרִאשׁוֹן – אוֹר!',
      'אוֹר וְחֹשֶׁךְ',
      'בַּיּוֹם הַשֵּׁנִי – רָקִיעַ וּמַיִם',
      'שָׁמַיִם גְּדוֹלִים',
      'בַּיּוֹם הַשְּׁלִישִׁי – עֵצִים',
      'פְּרָחִים וְדֶשֶׁא',
      'בַּיּוֹם הָרְבִיעִי – שֶׁמֶשׁ וְיָרֵחַ',
      'וְכוֹכָבִים',
      'בַּיּוֹם הַחֲמִישִׁי – דָּגִים',
      'דָּגִים וְצִפּוֹרִים',
      'בַּיּוֹם הַשִּׁשִּׁי – חַיּוֹת וְאָדָם',
      'וּבְשַׁבָּת – נָחִים!',
    ]),
  },
];

/* ---------------- audio ---------------- */
let ctx: AudioContext | null = null;
const audio = () => (ctx ??= new AudioContext());
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Schedule one soft "music box + pad" note on the audio clock. */
function note(midi: number, at: number, dur: number) {
  const ac = audio();
  const out = ac.createGain();
  out.gain.setValueAtTime(0.0001, at);
  out.gain.exponentialRampToValueAtTime(0.28, at + 0.02);
  out.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.25, dur * 0.95));
  out.connect(ac.destination);
  for (const [type, mult, vol] of [
    ['triangle', 1, 1],
    ['sine', 2, 0.25],
  ] as const) {
    const o = ac.createOscillator();
    const gv = ac.createGain();
    o.type = type;
    o.frequency.value = hz(midi) * mult;
    gv.gain.value = vol;
    o.connect(gv).connect(out);
    o.start(at);
    o.stop(at + dur + 0.05);
  }
}

/** Soft bass + click on the first beat of each line keeps the rhythm. */
function beat(midi: number, at: number) {
  const ac = audio();
  const o = ac.createOscillator();
  const gv = ac.createGain();
  o.type = 'sine';
  o.frequency.value = hz(midi - 24);
  gv.gain.setValueAtTime(0.25, at);
  gv.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
  o.connect(gv).connect(ac.destination);
  o.start(at);
  o.stop(at + 0.55);
}

/* ---------------- karaoke player ---------------- */
interface Beat {
  t: number;
  d: number;
  line: number;
  word: number;
}

class SongPlayer {
  #raf = 0;
  #events: Beat[] = [];
  #stopped = false;
  #end = 0;
  constructor(
    readonly song: Song,
    readonly speed: number,
  ) {}

  async play(onTick: (ev: Beat) => void, onEnd: () => void) {
    const ac = audio();
    if (ac.state === 'suspended') await ac.resume();
    const spb = 60 / (this.song.bpm * this.speed);
    let t = ac.currentTime + 0.35;
    this.#events = [];
    this.song.lines.forEach((line, li) => {
      const notes = mel(line.m);
      const words = line.w.split(/\s+/).length;
      beat(notes[0]!.n, t);
      notes.forEach((nt, j) => {
        const d = nt.b * spb;
        note(nt.n, t, d);
        this.#events.push({ t, d, line: li, word: Math.min(words - 1, Math.floor((j * words) / notes.length)) });
        t += d;
      });
    });
    this.#end = t;
    const loop = () => {
      if (this.#stopped) return;
      const now = ac.currentTime;
      const ev = this.#events.findLast((e) => e.t <= now);
      if (ev) onTick(ev);
      if (now >= this.#end + 0.2) return onEnd();
      this.#raf = requestAnimationFrame(loop);
    };
    this.#raf = requestAnimationFrame(loop);
  }

  stop() {
    this.#stopped = true;
    cancelAnimationFrame(this.#raf);
    ctx?.close();
    ctx = null;
  }
}

let current: SongPlayer | null = null;
const stopSong = () => {
  current?.stop();
  current = null;
};
addEventListener('hashchange', stopSong);

/** Buttons for the songs of a topic, shown on its "learn" page. */
export const songLinks = (topic: string): string =>
  SONGS.filter((s) => s.topic === topic)
    .map((s) => `<a class="btn2 tsong" href="#song-${s.id}">🎵 ${esc(s.title)}</a>`)
    .join('');

function playerView(song: Song, speed = 1) {
  stopSong();
  const p = me();
  const hero = p?.avatar?.startsWith('h:') ? p.avatar.slice(2) : 'alien';
  const lineHTML = (l: Song['lines'][number], i: number) =>
    `<div class="kl" data-l="${i}">${l.w
      .split(/\s+/)
      .map((w, j) => `<span data-w="${j}">${esc(w)}</span>`)
      .join(' ')}</div>`;
  app.innerHTML = `${topbar(`${song.topic}-learn`, `${song.icon} ${esc(song.title)}`)}
    <div class="stage-song" style="--c:${song.color}">
      <div class="dancer" id="dancer">${heroSVG(hero)}</div>
      <div class="notesfx" aria-hidden="true"><i>🎵</i><i>🎶</i><i>🎵</i><i>🎶</i></div>
      <div class="karaoke ${song.lang === 'en' ? 'en' : 'nk'}" id="kar">${song.lines.map(lineHTML).join('')}</div>
    </div>
    <div class="songctl">
      <button class="btn2" id="play">▶️ מתחילים לשיר!</button>
      <button class="btn2 alt" id="slow">${speed < 1 ? '🐇 מהירות רגילה' : '🐢 לאט יותר'}</button>
    </div>`;
  const kar = $('#kar');
  let lastLine = -1;
  const tick = (ev: Beat) => {
    if (ev.line !== lastLine) {
      kar.querySelectorAll('.kl').forEach((el, i) => el.classList.toggle('on', i === ev.line));
      kar.querySelector(`.kl[data-l="${ev.line}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      lastLine = ev.line;
    }
    kar.querySelectorAll(`.kl[data-l="${ev.line}"] span`).forEach((s, j) => {
      s.classList.toggle('done', j < ev.word);
      s.classList.toggle('now', j === ev.word);
    });
  };
  const end = () => {
    document.getElementById('dancer')?.classList.remove('dancing');
    const btn = document.getElementById('play');
    if (btn) btn.textContent = '🔁 עוד פעם!';
    const pl = me();
    if (pl) {
      pl.songs ??= {};
      if (pl.songs[song.id] !== today()) {
        pl.songs[song.id] = today();
        save();
        addCoins(2, '🎵 שיר שלם! +2 🪙');
      }
    }
    sWin();
    current = null;
  };
  document.getElementById('play')?.addEventListener('click', (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    if (current) {
      stopSong();
      btn.textContent = '▶️ ממשיכים לשיר!';
      document.getElementById('dancer')?.classList.remove('dancing');
      return;
    }
    lastLine = -1;
    kar.querySelectorAll('span').forEach((s) => s.classList.remove('done', 'now'));
    btn.textContent = '⏹️ עצירה';
    document.getElementById('dancer')?.classList.add('dancing');
    current = new SongPlayer(song, speed);
    current.play(tick, end);
  });
  document.getElementById('slow')?.addEventListener('click', () => playerView(song, speed < 1 ? 1 : 0.75));
}

for (const song of SONGS) route(`song-${song.id}`, () => playerView(song));
