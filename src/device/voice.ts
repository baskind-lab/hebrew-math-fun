/**
 * 🔊 Reading aloud: a recorded Hebrew voice (public/voice, made by tools/voice.py) for the sentences that come back
 * again and again; English, and sums whose numbers change every time, are read by the device's own voice.
 */
import { audio } from '../core.ts';

/** A text is recorded sentence by sentence. */
export const sentences = (text: string) => text.trim().split(/(?<=[.?!…])\s+/);
/** The name of a sentence's recording: a 53-bit hash of its text (cyrb53). */
export function voiceKey(text: string) {
  let a = 0xdeadbeef,
    b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** Goes up with every text, so a recording that arrives late, after another was asked for, stays silent. */
let turn = 0,
  playing: AudioBufferSourceNode[] = [];
/** Stops what is being read. */
export function hush() {
  turn++;
  for (const s of playing) s.stop();
  playing = [];
  globalThis.speechSynthesis?.cancel();
}
/** The recordings of a text; none if one of its sentences has no recording, or cannot be fetched. */
async function recordings(text: string, ac: AudioContext): Promise<AudioBuffer[]> {
  const names: string[] = (await import('./recorded.json')).default,
    keys = sentences(text).map(voiceKey);
  if (!keys.every((k) => names.includes(k))) return [];
  return Promise.all(
    keys.map(async (k) => {
      const file = await fetch(`voice/${k}.ogg`);
      if (!file.ok) throw new Error(file.statusText);
      return ac.decodeAudioData(await file.arrayBuffer());
    }),
  );
}
function device(text: string, lang: string) {
  if (!('speechSynthesis' in globalThis)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'en' ? 'en-US' : 'he-IL';
  u.rate = 0.8;
  speechSynthesis.speak(u);
}
/** Reads a text aloud, in Hebrew or in English (lang 'en'). */
export async function speak(text: string, lang = 'he') {
  if (!text) return;
  hush();
  const mine = turn,
    ac = lang === 'he' ? audio() : undefined,
    found = ac ? await recordings(text, ac).catch(() => []) : [];
  if (mine !== turn) return;
  if (!ac || !found.length) return device(text, lang);
  let at = ac.currentTime;
  playing = found.map((buffer) => {
    const s = new AudioBufferSourceNode(ac, { buffer });
    s.connect(ac.destination);
    s.start(at);
    at += buffer.duration + 0.25;
    return s;
  });
}
// Any element with data-say="..." reads its text when tapped.
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-say]');
  if (b?.dataset.say) void speak(b.dataset.say, b.dataset.lang);
});
