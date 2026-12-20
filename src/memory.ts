/** 🃏 Memory pairs: find two cards that match; every card says its word when it turns. Offered on topics with `pairs`. */
import { $, pick, shuffle } from './util.ts';
import { me, sNo, sOk, sWin, save, speak, tone } from './core.ts';
import { app, topbar } from './app.ts';
import { ARC } from './arcade.ts';
import { taskDone } from './shop.ts';
import { celebrate } from './celebrate.ts';
import type { Subject, Topic } from './types.ts';

function memStart(s: Subject, t: Topic, l: number) {
  const n = l <= 3 ? 3 : l <= 7 ? 4 : 6,
    cards = shuffle(pick(t.pairs!(), n).flatMap((c) => [c, c]));
  let open: number[] = [],
    found = 0,
    tries = 0;
  app.innerHTML = `${topbar(s.id, '🃏 זוגות')}<div class="panel center"><h2>מוצאים זוגות 🃏</h2>
  <div class="memg" style="--n:${n === 3 ? 3 : 4}">${cards.map((_, i) => `<button class="memc" data-i="${i}" aria-label="קלף ${i + 1}"><span class="mb" aria-hidden="true">?</span><span class="mf"></span></button>`).join('')}</div></div>`;
  const els = [...app.querySelectorAll<HTMLButtonElement>('.memc')];
  els.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (open.length === 2 || b.classList.contains('up')) return;
        const c = cards[i]!;
        b.querySelector('.mf')!.innerHTML = c.h;
        b.classList.add('up');
        b.setAttribute('aria-label', c.say);
        speak(c.say, c.lang);
        open.push(i);
        if (open.length < 2) return;
        tries++;
        const [a, z] = open as [number, number];
        if (cards[a]!.say === cards[z]!.say) {
          sOk();
          els[a]!.classList.add('got');
          els[z]!.classList.add('got');
          open = [];
          if (++found === n) setTimeout(() => finish(s, t, l, n, tries), 700);
        } else
          setTimeout(() => {
            sNo();
            for (const k of open) {
              els[k]!.classList.remove('up');
              els[k]!.setAttribute('aria-label', `קלף ${k + 1}`);
            }
            open = [];
          }, 1100);
      }),
  );
}
function finish(s: Subject, t: Topic, l: number, n: number, tries: number) {
  const p = me()!,
    sc = Math.max(40, 100 - (tries - n) * 10);
  p.stars += n;
  p.hist.push({ sub: s.id, tp: 'memory', l, s: sc, t: Date.now() });
  save();
  sWin();
  tone([[1046, 0.2]]);
  setTimeout(taskDone, 900);
  celebrate('מצאתם את כל הזוגות! 🃏', `${tries} ניסיונות • +${n} ⭐`);
  $('.memg').insertAdjacentHTML('afterend', '<button class="btn2" id="again">שוב 🔁</button>');
  $('#again').onclick = () => memStart(s, t, l);
}
ARC.memory = {
  start: memStart,
  btn: '🃏 זוגות',
  cls: 'tmem',
  gens: (t) => (t.pairs ? ['pairs'] : []),
};
