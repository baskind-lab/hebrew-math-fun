/**
 * "Found a mistake?": a 🚩 on every learning screen. The report (which screen, what was on it, what is wrong)
 * is kept on this device; the progress report lists the reports and can send them to the site's maintainers.
 */
import { toast } from './core.ts';

interface Report {
  /** when (ms) */
  t: number;
  /** the screen (hash) */
  at: string;
  /** the screen's title */
  where: string;
  kind: string;
  note: string;
  /** the text that was on the screen */
  seen: string;
}
const KEY = 'reports';
const ISSUES = 'https://github.com/baskind-lab/hebrew-math-fun/issues/new';
const KINDS = ['❌ התשובה לא נכונה', '✏️ שגיאת כתיב או ניקוד', '🤔 משהו אחר'];

const load = (): Report[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Report[];
  } catch {
    return [];
  }
};
const store = (r: Report[]) => localStorage.setItem(KEY, JSON.stringify(r.slice(-50)));

/** Screens whose content can be wrong: the question games (not the menus). */
export const flagHTML = () =>
  /^#(game|balloons|speed)$/.test(location.hash)
    ? '<button class="mute" data-flag aria-label="מצאתי טעות">🚩</button>'
    : '';

function ask() {
  // The question itself on a game screen, else the page under the top bar.
  const box = document.querySelector('#qp') ?? document.querySelector('#app')!;
  const parts: string[] = [];
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  while (walk.nextNode())
    if (!walk.currentNode.parentElement?.closest('.top')) parts.push(walk.currentNode.textContent!);
  const seen = parts.join(' ').replace(/\s+/g, ' ').trim().slice(0, 400);
  const where = document.querySelector('.top .ttl')?.textContent?.trim() || '🎮 תרגול';
  const d = document.createElement('dialog');
  d.className = 'flagd';
  d.innerHTML = `<form method="dialog"><h2>🚩 מְצָאתֶם טָעוּת?</h2><p class="sub">תּוֹדָה! זֶה עוֹזֵר לְתַקֵּן.</p>
  <div class="kinds">${KINDS.map((k, i) => `<label><input type="radio" name="k" value="${i}" ${i ? '' : 'checked'}><span>${k}</span></label>`).join('')}</div>
  <textarea name="note" maxlength="300" rows="2" placeholder="מה לא נכון? (לא חובה)"></textarea>
  <div class="row"><button class="btn2" value="send">📨 שליחה</button><button class="btn2 alt" value="">ביטול</button></div></form>`;
  document.body.append(d);
  // Saved on submit (right away), not on the dialog's later "close" event.
  const form = d.querySelector('form')!;
  form.addEventListener('submit', (e) => {
    if ((e.submitter as HTMLButtonElement | null)?.value !== 'send') return;
    const f = new FormData(form);
    const note = String(f.get('note') ?? '').trim();
    store([...load(), { t: Date.now(), at: location.hash, where, kind: KINDS[Number(f.get('k'))]!, note, seen }]);
    toast('תּוֹדָה! 🙏 הַהוֹרִים יִרְאוּ אֶת זֶה');
  });
  d.addEventListener('close', () => d.remove());
  d.showModal();
}
document.addEventListener('click', (e) => {
  if ((e.target as Element).closest('[data-flag]')) ask();
});

const asText = (r: Report) =>
  `${r.kind}\nמסך: ${r.where} (${r.at})\n${r.note ? `הערה: ${r.note}\n` : ''}על המסך: ${r.seen}\n(${new Date(r.t).toLocaleString('he-IL')})`;

export const loadReports = load;
export const clearReports = () => localStorage.removeItem(KEY);
/** Send the reports on: the share sheet on phones (WhatsApp, mail…), elsewhere a ready-made GitHub issue. */
export async function sendReports(rs: Report[]) {
  const text = rs.map(asText).join('\n\n---\n\n');
  if (navigator.share) {
    try {
      await navigator.share({ title: 'טעויות באתר לומדים בכיף', text });
    } catch {}
    return;
  }
  const url = `${ISSUES}?${new URLSearchParams({ title: `דיווח על ${rs.length} טעויות בתוכן`, body: text, labels: 'content' })}`;
  open(url.slice(0, 7800), '_blank', 'noopener');
}
