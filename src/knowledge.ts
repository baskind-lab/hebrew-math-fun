/**
 * Knowledge subjects (science, homeland): each topic is a set of learn cards and a bank of questions.
 * A topic becomes a "learn" page (cards read aloud) and a question generator (more options at higher levels).
 */
import { one, pick, shuffle } from './util.ts';
import { spk } from './games.ts';
import type { QGen, Subject, Topic } from './types.ts';

/** A learn card: picture, title, text. */
type Card = [emoji: string, title: string, text: string];
/** A question: text, picture, right answer, wrong answers. */
export type Ask = [q: string, emoji: string, ans: string, wrong: string[]];
/** What every screen needs to know about a topic (menus, doors, the parent report). */
export interface KMeta {
  id: string;
  t: string;
  ic: string;
  d: string;
  /** label for the parent report */
  skill: string;
  /** school stages, as on Topic */
  gr?: [number, number];
}
/** A topic's learn cards and question bank: loaded with the content chunk, after the first screen. */
export interface KBody {
  intro: string;
  cards: Card[];
  asks: Ask[];
}

/** Questions from a bank: the answer and three wrong ones. */
const fromBank = (asks: Ask[]): ReturnType<QGen> => {
  const [q, e, ans, wrong] = one(asks);
  return {
    q,
    html: `<div class="big">${e}</div>`,
    say: q,
    opts: shuffle([ans, ...pick(wrong, 3)]).map((v) => ({ v, l: v, w: 1 })),
    ans,
  };
};

export const learn = (k: Pick<KBody, 'intro' | 'cards'>) => (el: HTMLElement) => {
  el.innerHTML = `<div class="tip">${k.intro}</div>${k.cards
    .map(
      ([e, t, x]) => `<div class="story"><span>${e}</span><div><b>${t}</b><p>${x}</p></div>${spk(`${t}. ${x}`)}</div>`,
    )
    .join('')}`;
};

/* ---------- content that loads later: banks and learn cards, by generator id ---------- */
const BODY: Record<string, KBody> = {},
  BANK: Record<string, Ask[]> = {};
export const addBody = (g: string, b: KBody) => void ((BODY[g] = b), (BANK[g] = b.asks));
export const addBank = (g: string, asks: Ask[]) => void (BANK[g] = asks);
let loading: Promise<void> | null = null,
  loaded = false;
/** Load the cards and question banks once (content.ts). Subject screens wait for it; home starts it when idle. */
export const loadContent = () =>
  (loading ??= import('./content.ts').then(() => {
    loaded = true;
  }));
export const contentReady = () => loaded;
/** A generator that asks from bank `g` (the content has loaded by the time a round starts). */
export const bankOf =
  (g: string): QGen =>
  () =>
    fromBank(BANK[g]!);

/** Skill names of the knowledge generators, for the parent report. */
export const KSKILL: Record<string, string> = {};

/** A topic whose cards and bank arrive with the content; its generator goes into `gens` as `<prefix>_<id>`. */
export function kTopic(prefix: string, k: KMeta, gens: Record<string, QGen>): Topic {
  const g = `${prefix}_${k.id}`;
  gens[g] = bankOf(g);
  KSKILL[g] = k.skill;
  return { id: k.id, t: k.t, ic: k.ic, d: k.d, gr: k.gr, learn: (el) => learn(BODY[g]!)(el), g: [g] };
}

/** Build a subject from its topics; its generators go into `gens` (id = subject_topic). */
export const knowledgeSubject = (
  base: Omit<Subject, 'topics'>,
  topics: KMeta[],
  gens: Record<string, QGen>,
): Subject => ({
  ...base,
  topics: topics.map((k) => kTopic(base.id, k, gens)),
});
