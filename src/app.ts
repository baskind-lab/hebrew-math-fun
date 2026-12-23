/** The router: location.hash → a screen (a Svelte component in ui/). Data modules never import a screen; only this file does. */
import { app } from './util.ts';
import { me } from './core.ts';
import { show } from './ui/screen.ts';
import Board from './ui/SubjectBoard.svelte';
import A11yPage from './ui/Accessibility.svelte';
import BooksPage from './ui/Books.svelte';
import DailyPage from './ui/Daily.svelte';
import ShopPage from './ui/Shop.svelte';
import CertPage from './ui/Certificate.svelte';
import PlayersPage from './ui/Players.svelte';
import ReportPage from './ui/Report.svelte';
import { weekWords } from './dictation.ts';
import HomePage from './ui/Home.svelte';
import LearnPage from './ui/Learn.svelte';
import MemoryPage from './ui/Memory.svelte';
import FinishPage from './ui/Finish.svelte';
import BalloonsPage from './ui/Balloons.svelte';
import SpeedPage from './ui/TimeChallenge.svelte';
import RoundPage from './ui/Round.svelte';
import { B, SP, balFinish, spFinish } from './arcade.ts';
import { booksFor } from './content/books.ts';
import './content/word-banks.ts';
import './cabin/effects.ts';
import './cabin/visitors.ts';
import { hush } from './device/voice.ts';
import { contentReady, loadContent } from './content/knowledge.ts';
import { MEM } from './memory.ts';
import { enterRoom } from './cabin/rooms.ts';
import { G, roundFinish, start } from './round.ts';
import { SUB } from './content/subjects.ts';

/** The screen asked for before sign-in: opened once the player is in. */
let PENDING = '';
export function go(h: string) {
  if (location.hash.slice(1) === h) render();
  else location.hash = h;
}
// No view transitions here: while one runs the page is a snapshot and taps (like "back") are lost.
/** The screen before this one: a round started from a link returns there (the board, a book list, the daily path). */
let FROM = '';
addEventListener('hashchange', (e) => {
  FROM = new URL(e.oldURL).hash.slice(1);
  render();
});
const players = () =>
  show(PlayersPage, {
    done: () => {
      const h = PENDING;
      PENDING = '';
      go(h);
    },
  });
const home = () => show(HomePage, {});
export function render() {
  hush();
  try {
    window.scrollTo(0, 0);
  } catch {}
  app.classList.remove('fade');
  weekWords();
  void app.offsetWidth;
  app.classList.add('fade');
  const h = location.hash.slice(1),
    subject = SUB[h.replace('books-', '').split('-')[0]!];
  // a round, a game and their end stay in the room they were opened from
  if (subject || !/^(game|balloons|speed|memory)$/.test(h)) enterRoom(subject?.id);
  if (!me() && h !== 'players') {
    if (h && !PENDING) PENDING = h;
    return players();
  }
  if (h === 'players') return players();
  if (h === 'shop') return show(ShopPage, {});
  if (h === 'cert') return show(CertPage, {});
  if (h === 'a11y') return show(A11yPage, {});
  if (h === 'daily') return show(DailyPage, {});
  const books = h.startsWith('books-') && booksFor(h.slice(6));
  if (books) return show(BooksPage, books);
  if (h.startsWith('books-')) return go(h.slice(6));
  if (h === 'memory') return MEM ? show(MemoryPage, MEM) : home();
  if (!h) return home();
  if (h === 'report') return show(ReportPage, {});
  if (h === 'game') return !G ? home() : G.done ? show(FinishPage, roundFinish()) : show(RoundPage, {});
  if (h === 'balloons') return !B ? home() : B.fin ? show(FinishPage, balFinish()) : show(BalloonsPage, {});
  if (h === 'speed') return !SP ? home() : SP.fin ? show(FinishPage, spFinish()) : show(SpeedPage, {});
  const [s = '', t, m = ''] = h.split('-'),
    sub = SUB[s];
  if (!sub) return home();
  if (!t) return show(Board, { s: sub });
  if (!contentReady()) return void loadContent().then(render); // cards and questions arrive after the home screen
  const tp = sub.topics.find((x) => x.id === t);
  if (!tp) return show(Board, { s: sub });
  if (m === 'learn') return tp.mix ? show(Board, { s: sub }) : show(LearnPage, { s: sub, t: tp });
  // "practise" goes straight into a round; its way back is the screen the link was on
  return start(sub, tp, /^(game|balloons|speed|memory)$|-play$/.test(FROM) ? s : FROM);
}
