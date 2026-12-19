/**
 * ♿ Accessibility, to IS 5568 / WCAG 2.2 AA: the settings page with the accessibility statement,
 * page titles and screen-reader announcements on every screen, and keyboard access to the few
 * tap targets that are not buttons (puzzle pieces, picture tiles, squishies).
 */
import { $ } from './util.ts';
import { S, applyZoom, save } from './core.ts';
import type { A11y } from './core.ts';
import { app, topbar } from './app.ts';
import { route } from './routes.ts';

const OPTS: [A11y, icon: string, name: string, what: string][] = [
  ['contrast', '🌓', 'ניגודיות גבוהה', 'צבעים חזקים ורקע לבן'],
  ['still', '⏸️', 'עצירת אנימציות', 'בלי תנועה, הבהובים וקונפטי'],
  ['links', '🔗', 'הדגשת קישורים וכפתורים', 'מסגרת ברורה לכל מה שאפשר ללחוץ עליו'],
  ['font', '🔤', 'גופן קריא', 'גופן פשוט עם רווחים גדולים יותר'],
  ['slow', '🐢', 'יותר זמן', 'זמן כפול במשחקי מהירות, בלונים וחפרפרות'],
];
const ZOOMS: [number, string][] = [
  [1, 'רגיל'],
  [1.15, 'גדול'],
  [1.3, 'גדול מאוד'],
];

function applyA11y() {
  for (const [k] of OPTS) document.documentElement.classList.toggle(`a-${k}`, !!S.a11y?.[k]);
}

function page() {
  const on = S.a11y ?? {};
  app.innerHTML = `${topbar('', '♿ נגישות')}
  <div class="panel center"><h2>הגדרות נגישות</h2><div class="a11y">${OPTS.map(
    ([k, ic, name, what]) =>
      `<button class="aopt" data-a="${k}" aria-pressed="${!!on[k]}"><span aria-hidden="true">${ic}</span><b>${name}</b><small>${what}</small></button>`,
  ).join('')}</div>
  <h2>🔠 גודל הטקסט</h2><div class="zooms" role="group" aria-label="גודל הטקסט">${ZOOMS.map(
    ([z, l]) =>
      `<button class="mode ${(S.zoom ?? 1) === z ? 'on' : ''}" data-z="${z}" aria-pressed="${(S.zoom ?? 1) === z}" style="font-size:${z}rem">${l}</button>`,
  ).join('')}</div>
  <button class="btn2 alt" id="areset">↺ איפוס הגדרות</button></div>
  <div class="panel statement"><h2>הצהרת נגישות</h2>
  <p>האתר נבנה כך שיתאים לתקן הישראלי 5568 ולהנחיות WCAG 2.2 ברמה AA, לפי תקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), תשע"ג־2013.</p>
  <h3>מה עשינו</h3><ul>
  <li>אפשר לעבור על כל האתר במקלדת: Tab כדי לעבור, Enter או רווח כדי ללחוץ, ומקשי 1–4 כדי לבחור תשובה. המקום הנוכחי מסומן במסגרת בולטת.</li>
  <li>האתר מתאים לקוראי מסך: לכל דף יש כותרת, לכל כפתור יש שם, והודעות (נכון, לא נכון, עלייה בשלב) מוקראות.</li>
  <li>כל טקסט אפשר גם לשמוע בלחיצה על 🔊, והשאלות מוקראות מעצמן.</li>
  <li>לכל פעולה של גרירה יש גם דרך בלחיצות, ולכל כתיבה בעיפרון יש גם תרגול בהקלדה.</li>
  <li>אפשר להגדיל טקסט, להגביר ניגודיות, לעצור אנימציות ולקבל יותר זמן במשחקים. האתר מכבד גם את הגדרת "הפחתת תנועה" של המכשיר.</li>
  <li>האתר עובד בטלפון, בטאבלט ובמחשב, לאורך ולרוחב, וגם בלי חיבור לאינטרנט.</li>
  </ul>
  <h3>מגבלות ידועות</h3><ul>
  <li>העולם התלת־ממדי הוא משחק חזותי. אפשר לשחק בו במקלדת (חצים או WASD), אבל הוא לא מתאים לקוראי מסך. כל התכנים שבו זמינים גם במסכים הרגילים.</li>
  <li>הסרטונים מצוירים, והסיפור שלהם מוקרא וכתוב מתחת לתמונה.</li>
  </ul>
  <h3>נתקלתם בבעיה?</h3><p>לחצו על 🚩 בראש כל מסך וכתבו מה לא עובד – ההודעה מגיעה להורים ולמי שמתחזק את האתר.</p>
  <p class="hint">עודכן: דצמבר 2026</p></div>`;
  app.querySelectorAll<HTMLElement>('[data-a]').forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.a as A11y;
        S.a11y = { ...S.a11y, [k]: !S.a11y?.[k] };
        save();
        applyA11y();
        b.setAttribute('aria-pressed', String(!!S.a11y[k]));
      }),
  );
  app.querySelectorAll<HTMLElement>('[data-z]').forEach(
    (b) =>
      (b.onclick = () => {
        applyZoom(Number(b.dataset.z));
        save();
        page();
      }),
  );
  $('#areset').onclick = () => {
    S.a11y = {};
    applyZoom(1);
    save();
    applyA11y();
    page();
  };
}
route('a11y', page);

/* ---------------- on every screen ---------------- */
/** Tap targets that are not buttons: reachable with Tab, pressed with Enter or space. */
const TAPS = '#sqw';
const live = () => document.getElementById('live');
/** Say a short message to screen readers. */
const announce = (text: string) => {
  const l = live();
  if (!l) return;
  l.textContent = '';
  requestAnimationFrame(() => (l.textContent = text));
};

let lastHash: string | null = null;
function afterRender() {
  for (const el of app.querySelectorAll<HTMLElement>(TAPS)) {
    if (el.tabIndex >= 0) continue;
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
  }
  if (location.hash === lastHash) return;
  lastHash = location.hash;
  const h = app.querySelector<HTMLElement>('h1, .ttl:not(:empty)');
  const title = h?.textContent?.trim();
  document.title = title ? `${title} – לומדים בכיף!` : 'לומדים בכיף!';
  if (title) announce(title);
  // A new screen replaced the old one: start reading (and tabbing) from its heading.
  if (h && (document.activeElement === document.body || !document.activeElement?.isConnected)) {
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }
}
new MutationObserver(() => queueMicrotask(afterRender)).observe(app, { childList: true, subtree: true });
app.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if ((e.key === 'Enter' || e.key === ' ') && t.matches(TAPS)) {
    e.preventDefault();
    t.click();
  }
});
$('#skip')?.addEventListener('click', () => {
  const t = app.querySelector<HTMLElement>('.game, .panel, .topics, h1') ?? app;
  t.tabIndex = -1;
  t.focus();
});
applyA11y();
