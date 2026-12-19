/**
 * 🎙️ "In my voice": the child records herself reading a word and plays it back.
 * Recordings stay on this device only (IndexedDB), per player.
 */
import { esc } from './util.ts';
import { me, sPop } from './core.ts';

const can = () => !!navigator.mediaDevices?.getUserMedia && 'MediaRecorder' in window;
const MAX_MS = 4000;

let dbP: Promise<IDBDatabase> | null = null;
function db() {
  dbP ??= new Promise((ok, fail) => {
    const r = indexedDB.open('hmf-voice', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('rec');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
  return dbP;
}
async function store<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) {
  const s = (await db()).transaction('rec', mode).objectStore('rec');
  return new Promise<T>((ok, fail) => {
    const r = run(s);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}
const keyOf = (word: string) => `${me()?.name ?? ''}|${word}`;

/** The record / play-mine buttons for one word ('' where the browser cannot record). */
export const micButtons = (word: string) =>
  can()
    ? `<button class="mic" data-rec="${esc(word)}" aria-label="הַקְלָטָה">🎙️</button><button class="mic mine" data-mine="${esc(word)}" aria-label="הַקּוֹל שֶׁלִּי" hidden>👧</button>`
    : '';

/** Wire the buttons inside `root`; shows 👧 for words already recorded. */
export function wireMics(root: HTMLElement) {
  if (!can()) return;
  root.querySelectorAll<HTMLButtonElement>('[data-mine]').forEach(async (b) => {
    const blob = await store<Blob | undefined>('readonly', (s) => s.get(keyOf(b.dataset.mine!))).catch(() => undefined);
    b.hidden = !blob;
    b.onclick = async () => {
      const bl = await store<Blob | undefined>('readonly', (s) => s.get(keyOf(b.dataset.mine!)));
      if (!bl) return;
      const url = URL.createObjectURL(bl),
        a = new Audio(url);
      a.onended = () => URL.revokeObjectURL(url);
      void a.play();
    };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-rec]').forEach((b) => (b.onclick = () => record(b, root)));
}

let active: MediaRecorder | null = null;
async function record(b: HTMLButtonElement, root: HTMLElement) {
  if (active) return active.stop();
  const word = b.dataset.rec!;
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    b.textContent = '🚫';
    return;
  }
  const rec = new MediaRecorder(stream),
    parts: Blob[] = [];
  active = rec;
  b.classList.add('on');
  b.textContent = '⏹️';
  rec.ondataavailable = (e) => parts.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop());
    active = null;
    b.classList.remove('on');
    b.textContent = '🎙️';
    await store('readwrite', (s) => s.put(new Blob(parts, { type: rec.mimeType }), keyOf(word)));
    sPop();
    const mine = [...root.querySelectorAll<HTMLButtonElement>('[data-mine]')].find((x) => x.dataset.mine === word);
    if (mine) {
      mine.hidden = false;
      mine.click();
    }
  };
  rec.start();
  setTimeout(() => rec.state === 'recording' && rec.stop(), MAX_MS);
}
