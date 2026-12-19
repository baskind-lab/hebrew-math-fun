/**
 * "Found a mistake?": a 🚩 on every learning screen. The report (which screen, what was on it, what is wrong)
 * is kept on this device; the progress report lists the reports and can send them to the site's maintainers.
 */
import { toast } from './core.ts';
import { esc } from './util.ts';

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

/** Screens whose content can be wrong: the question games, portions and videos (not the menus). */
export const flagHTML = () =>
  /^#(game|balloons|speed|parashot|parasha-\d+|video-[\w-]+)$/.test(location.hash)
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

/** The report-page panel: the reports, and sending them on. */
export function reportsPanel(): string {
  const rs = load();
  if (!rs.length) return '';
  return `<div class="panel"><h2>🚩 דיווחים על טעויות (${rs.length})</h2><p class="hint">הילדים סימנו כאן מסכים שנראו להם שגויים.</p>
  <ul class="flags">${rs
    .toReversed()
    .map(
      (r) =>
        `<li><b>${esc(r.kind)}</b> <small>${new Date(r.t).toLocaleDateString('he-IL')} · ${/^#[\w-]+-[\w-]+$/.test(r.at) ? `<a href="${r.at}">${esc(r.where)}</a>` : esc(r.where)}</small>${r.note ? `<div>${esc(r.note)}</div>` : ''}<div class="seen">${esc(r.seen.slice(0, 140))}…</div></li>`,
    )
    .join('')}</ul>
  <div class="center"><button class="btn2" data-flags="send">📤 שליחה לצוות האתר</button><button class="btn2 alt" data-flags="clear">🗑️ ניקוי</button></div></div>`;
}
/** Wire the panel's buttons; `redraw` shows the page again. */
export function wireReports(root: HTMLElement, redraw: () => void) {
  root.querySelectorAll<HTMLElement>('[data-flags]').forEach((b) =>
    b.addEventListener('click', async () => {
      const rs = load();
      if (b.dataset.flags === 'clear') {
        if (confirm('למחוק את כל הדיווחים?')) localStorage.removeItem(KEY);
        return redraw();
      }
      const text = rs.map(asText).join('\n\n---\n\n');
      // On phones: the share sheet (WhatsApp, mail…). Elsewhere: a ready-made GitHub issue.
      if (navigator.share) {
        try {
          return await navigator.share({ title: 'טעויות באתר לומדים בכיף', text });
        } catch {
          return;
        }
      }
      const url = `${ISSUES}?${new URLSearchParams({ title: `דיווח על ${rs.length} טעויות בתוכן`, body: text, labels: 'content' })}`;
      open(url.slice(0, 7800), '_blank', 'noopener');
    }),
  );
}
