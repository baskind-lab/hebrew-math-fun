/** Shapes of the app's main data (players, questions, topics). */
import type { Squishy } from './squishy.ts';

/** A mistake in the notebook, reviewed with growing gaps (box 0 → today, 1 → a day, 2 → 3 days, 3 → a week). */
export interface Mistake {
  k: string;
  sub: string;
  box: number;
  /** when it is asked again (ms) */
  due: number;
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
/** A bought item that expires (dumplings, squishies from the shop). */
interface Owned {
  id: string;
  exp: number;
}
/** A squishy in the collection; shop ones carry their catalogue id and an expiry time. */
export interface OwnedSquishy extends Squishy {
  shopId?: string;
  exp?: number;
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
  dumplings: Owned[];
  /** boy or girl, for how the site speaks to the child */
  g?: 'm' | 'f';
  /** adaptive level per topic/game key */
  lv?: Record<string, number>;
  /** best scores (time challenge) */
  best?: Record<string, number>;
  mist?: Mistake[];
  gs?: Record<string, Stat>;
  tags?: Record<string, Stat>;
  /** days in a row with a finished task */
  streak?: { d: string; n: number; best: number };
  songs?: Record<string, string>;
  watched?: Record<string, string>;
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
  /** answer kind when there are no options */
  type?: 'pay' | 'write' | 'order' | 'draw';
  /** expected text (write / draw / order) */
  target?: string;
  /** writing must include nikud */
  nik?: boolean;
  /** pencil: trace a model or write freely */
  mode?: 'trace' | 'free';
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
  id: string;
  t: string;
  ic: string;
  d?: string;
  g: string[];
  learn?: (el: HTMLElement) => void;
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
