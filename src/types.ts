/** Shapes of the app's main data (players, questions, topics). */
import type { Squishy } from './squishy.ts';
import type { Mem } from './fsrs.ts';

/** A mistake in the notebook; the memory model decides when it comes back. */
export interface Mistake {
  k: string;
  sub: string;
  m?: Mem;
  q: Question;
}
/** Right/total counters (per generator or per skill tag). */
export interface Stat {
  n: number;
  ok: number;
  /** the last 10 answers, oldest first: "1" right, "0" wrong */
  r?: string;
  /** last answered (ms) */
  t?: number;
  sub?: string;
}
/** A squishy in the collection; shop ones carry their catalogue id. */
export interface OwnedSquishy extends Squishy {
  shopId?: string;
}
export interface Player {
  name: string;
  /** "h:<heroId>" or an emoji */
  avatar: string;
  /** hash of the 4-digit code */
  code: string;
  stars: number;
  coins: number;
  hist: { sub: string; tp: string; l: number; s: number; t: number }[];
  /** ids of pictures already earned */
  album: string[];
  squishies: OwnedSquishy[];
  /** boy or girl, for how the site speaks to the child */
  g?: 'm' | 'f';
  /** the day today's quest was last done (YYYY-MM-DD) */
  quest?: string;
  /** today's daily path: three stops, each [why it was chosen, "subject-topic"] */
  path?: { d: string; stops: [kind: 'focus' | 'new' | 'weak' | 'review', key: string][] };
  /** the topic of the week a parent chose: "subject-topic" */
  focus?: string;
  /** school stage: 0 pre-K, 1 kindergarten, 2–5 grades 1–4 (missing = grade 2) */
  gr?: number;
  /** adaptive level per topic/game key */
  lv?: Record<string, number>;
  /** best scores (time challenge) */
  best?: Record<string, number>;
  mist?: Mistake[];
  /** memory of each topic practised ("subject-topic"), for the daily review */
  mem?: Record<string, Mem>;
  gs?: Record<string, Stat>;
  tags?: Record<string, Stat>;
  /** days in a row with a finished task */
  streak?: { d: string; n: number; best: number };
}
export interface QOption {
  l?: string | number;
  v: unknown;
  h?: string;
  w?: boolean | number;
  emo?: boolean | number;
  /** clock picture option */
  clk?: number;
  /** English text (left-to-right) */
  en?: number;
  /** why this wrong answer is wrong */
  why?: string;
}
export interface Question {
  /** the question text (may hold HTML) */
  q: string;
  opts?: QOption[];
  ans: unknown;
  /** text read aloud */
  say?: string;
  html?: string;
  lang?: string;
  noAuto?: boolean | number;
  /** skill tag for the parent report */
  tag?: string;
  /** generator id (set when asked) */
  g?: string;
  /** the options can also be said aloud, in this language */
  talk?: string;
  /** answer kind when there are no options */
  type?: 'pay' | 'write' | 'order' | 'draw' | 'say';
  /** expected text (write / draw / order) */
  target?: string;
  /** writing must include nikud */
  nik?: boolean;
  /** pencil: trace a model or write freely */
  mode?: 'trace' | 'free' | 'copy';
  /** Write in handwriting (script) letters. */
  script?: boolean;
  price?: number;
  denoms?: number[];
  /** sentence building: shuffled words, accepted sentences */
  tiles?: string[];
  alts?: string[];
  /** answered wrong once (balloons) */
  bad?: number;
  keys?: string[];
  mistKey?: string;
}
export type QGen = (level: number) => Question;
export interface Topic {
  mix?: boolean;
  /** practice for one schoolbook: reached from the book list, not shown on the board */
  book?: boolean;
  id: string;
  t: string;
  ic: string;
  d?: string;
  g: string[];
  learn?: (el: HTMLElement) => void;
  /** school stages the topic is for, [from, to] (see grades.ts) */
  gr?: [number, number];
  /** cards for the memory game: a picture and the word it says */
  pairs?: () => { h: string; say: string; lang: string }[];
  [key: string]: unknown;
}
export interface Subject {
  id: string;
  t: string;
  ic: string;
  c: string;
  topics: Topic[];
}
/** A game mode offered on a topic's practice screen (balloons, time challenge). */
export interface ArcadeGame {
  /** button label */
  btn: string;
  /** button colour class */
  cls: string;
  /** the topic's generators that fit this game (none = not offered) */
  gens: (t: Topic) => string[];
  start: (s: Subject, t: Topic, level: number) => void;
}
/** A dictation word: [plain spelling, with nikud, emoji]. */
export type Word = [plain: string, nikud: string, emoji: string];
/** The weekly word list (public/words.json). */
export interface WordList {
  title: string;
  words: Word[];
  sents: string[];
}
