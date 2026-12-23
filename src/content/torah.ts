/** 📜 The Torah stories by grade, from the Creation to the Exodus. */
import type { Quiz } from './word-banks.ts';
import { G_ } from './games.ts';
import { note } from './learn-pages.ts';
import { speak } from '../device/voice.ts';
import type { QGen, Topic, TopicsBy } from '../types.ts';
import { one, quizOpts } from '../util.ts';

/** A story told in parts, with its questions. */
export interface Story {
  parts: [emoji: string, text: string][];
  q: Quiz[];
}
/** The stories by topic id: they arrive with the content (torah-cards.ts). */
export const STORIES: Record<string, Story> = {};

const play =
  (id: string, ic: string): QGen =>
  () => {
    const { q } = STORIES[id]!,
      Q = one(q);
    return { q: Q[0], html: `<div class="big">${ic}</div>`, opts: quizOpts(Q, q), ans: Q[1] };
  };
const learn = (id: string) => (el: HTMLElement) => {
  const { parts } = STORIES[id]!;
  el.innerHTML =
    parts.map(([e, text]) => note(e, text)).join('') +
    `<div><button class="btn2 alt" data-all>🔊 הַקְרִיאוּ לִי אֶת כָּל הַסִּפּוּר</button></div>`;
  el.querySelector<HTMLElement>('[data-all]')!.onclick = () => speak(parts.map((p) => p[1]).join(' '));
};

const TOPIC: Pick<Topic, 'id' | 'gr' | 't' | 'ic' | 'd'>[] = [
  { id: 'eden', gr: [2, 3], t: 'גן עדן', ic: '🌳', d: 'אדם וחוה' },
  { id: 'noah', gr: [0, 3], t: 'נח והתיבה', ic: '🚢', d: 'המבול והקשת' },
  { id: 'babel', gr: [2, 3], t: 'מגדל בבל', ic: '🏗️', d: 'שפה אחת' },
  { id: 'abraham', gr: [3, 4], t: 'אברהם ושרה', ic: '⛺', d: 'לך לך והכנסת אורחים' },
  { id: 'rivka', gr: [3, 4], t: 'יצחק ורבקה', ic: '🐪', d: 'העבד ליד הבאר' },
  { id: 'jacob', gr: [4, 5], t: 'יעקב ועשו', ic: '🍲', d: 'הבכורה, הברכה והסולם' },
  { id: 'joseph', gr: [4, 5], t: 'יוסף ואחיו', ic: '🧥', d: 'הכותונת, החלומות והבור' },
  { id: 'egypt', gr: [4, 5], t: 'יוסף במצרים', ic: '🌾', d: 'החלומות של פרעה והאחים' },
  { id: 'moses', gr: [5, 5], t: 'משה', ic: '🧺', d: 'התיבה ביאור והסנה הבוער' },
  { id: 'exodus', gr: [5, 5], t: 'יציאת מצרים', ic: '🌊', d: 'עשר המכות וקריעת ים סוף' },
];
export const TOPICS: TopicsBy = {
  tanakh: TOPIC.map((k) => {
    G_[k.id] = play(k.id, k.ic);
    return { ...k, learn: learn(k.id), g: [k.id] };
  }),
};
