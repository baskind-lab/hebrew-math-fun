/**
 * 🎙️ Speaking: the browser's own speech recognition hears the child – to tap the option they named,
 * or to check how they said an English word. Offered only where the browser has it. Recognition runs
 * on the device itself where the browser can (newer Chrome); otherwise Chrome may send the sound to its maker.
 */
import type { QOption } from '../types.ts';

interface Rec {
  lang: string;
  maxAlternatives: number;
  processLocally?: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  start(): void;
}
type Local = { langs: string[]; processLocally: true };
type RecCtor = (new () => Rec) & {
  available?: (o: Local) => Promise<string>;
  install?: (o: Local) => Promise<boolean>;
};
const G = globalThis as unknown as Record<string, RecCtor | undefined>;
const Ctor = G.SpeechRecognition ?? G.webkitSpeechRecognition;
export const canTalk = !!Ctor;

/** Without nikud, punctuation and case. */
const norm = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0591-\u05C7]/g, '')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .toLowerCase()
    .trim();

/** On the device when its language pack is there (and fetch the pack for next time when it can be). */
async function onDevice(lang: string) {
  const o: Local = { langs: [lang], processLocally: true };
  const state = await Ctor!.available?.(o).catch(() => 'unavailable');
  if (state === 'downloadable') void Ctor!.install?.(o).catch(() => false);
  return state === 'available';
}

/** Listen once: what may have been said, best guess first ([] if nothing was heard). */
async function hear(lang: string): Promise<string[]> {
  const r = new Ctor!();
  r.lang = lang === 'en' ? 'en-US' : 'he-IL';
  r.maxAlternatives = 5;
  if (await onDevice(r.lang)) r.processLocally = true;
  return new Promise((done) => {
    let heard: string[] = [];
    r.onresult = (e) => (heard = Array.from(e.results[0] ?? [], (a) => norm(a.transcript)));
    r.onend = () => done(heard);
    r.start();
  });
}

/** Resolves with the index of the option that was said, -1 if none was heard. */
export async function listen(lang: string, opts: QOption[]): Promise<number> {
  const heard = (await hear(lang)).map((h) => ` ${h} `);
  return opts.findIndex((o) => heard.some((h) => h.includes(` ${norm(String(o.l ?? o.v))} `)));
}

/** How alike two words are, 0–1 (edit distance over the longer length). */
export function alike(a: string, b: string) {
  if (!a || !b) return 0;
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return 1 - row[b.length]! / Math.max(a.length, b.length);
}
/** Scores what was heard against the target: 1 said right, near 1 almost, 0 nothing heard. */
export function sayScore(heard: string[], target: string) {
  const t = norm(target);
  let best = 0,
    closest = heard[0] ?? '';
  for (const h of heard.map(norm))
    for (const part of [h, ...h.split(' '), h.split(' ').slice(-t.split(' ').length).join(' ')]) {
      const s = alike(part, t);
      if (s > best) [best, closest] = [s, part];
    }
  return { score: best, heard: closest };
}
/** Listens to the child saying `target`. */
export const hearSay = async (lang: string, target: string) => sayScore(await hear(lang), target);
