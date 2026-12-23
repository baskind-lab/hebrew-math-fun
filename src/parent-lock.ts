/** Parents' lock: a sum a young child cannot do yet, asked before adding or deleting a player or changing the grade. */
import { rnd } from './util.ts';

export function adultGate(): Promise<boolean> {
  const a = rnd(12, 39),
    b = rnd(6, 9),
    d = document.createElement('dialog');
  d.className = 'flagd gate';
  d.innerHTML = `<form method="dialog"><h2>🔒 רק להורים</h2><p class="sub">כמה זה <b dir="ltr">${a} × ${b}</b>?</p>
  <input name="n" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="התשובה" required>
  <div class="row"><button class="btn2" value="ok">אישור</button><button class="btn2 alt" value="" formnovalidate>ביטול</button></div></form>`;
  document.body.append(d);
  return new Promise((done) => {
    let ok = false;
    const form = d.querySelector('form')!;
    form.addEventListener('submit', (e) => {
      if ((e.submitter as HTMLButtonElement | null)?.value !== 'ok') return;
      ok = Number(new FormData(form).get('n')) === a * b;
    });
    d.addEventListener('close', () => {
      d.remove();
      done(ok);
    });
    d.showModal();
  });
}
