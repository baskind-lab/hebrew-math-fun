import { $, esc, one } from './util.ts';
import { S, confetti, gx, me, save, toast, tone } from './core.ts';
import { PENDING, app, go, setPENDING, topbar } from './app.ts';
import { gradeButtons } from './grades.ts';
import { adultGate } from './gate.ts';
import type { Player } from './types.ts';

/* ===================== original hero avatars + cool sign-up page ===================== */
const HEROES = [
  {
    id: 'cat',
    n: 'קפטן ירח',
    c: '#8ec5ff',
    s: '#3b5bdb',
    cape: '#ef4444',
    f: 'cat',
    mask: '#1e3a8a',
  },
  {
    id: 'dragon',
    n: 'ברק הדרקון',
    c: '#86efac',
    s: '#16a34a',
    cape: '#f97316',
    f: 'dragon',
    mask: null,
  },
  {
    id: 'robot',
    n: 'רובי',
    c: '#cbd5e1',
    s: '#64748b',
    cape: '#06b6d4',
    f: 'robot',
    mask: null,
  },
  {
    id: 'unicorn',
    n: 'קשת',
    c: '#fbcfe8',
    s: '#db2777',
    cape: '#a855f7',
    f: 'unicorn',
    mask: null,
  },
  {
    id: 'fox',
    n: 'נינג׳ה שועל',
    c: '#fdba74',
    s: '#c2410c',
    cape: '#1f2937',
    f: 'fox',
    mask: null,
    band: '#ef4444',
  },
  {
    id: 'alien',
    n: 'בלו',
    c: '#7dd3fc',
    s: '#0369a1',
    cape: '#7c3aed',
    f: 'alien',
    mask: null,
  },
  {
    id: 'wizard',
    n: 'מאגי',
    c: '#fde68a',
    s: '#7c3aed',
    cape: '#4c1d95',
    f: 'wizard',
    mask: null,
  },
  {
    id: 'dino',
    n: 'דינו דני',
    c: '#bef264',
    s: '#4d7c0f',
    cape: '#0ea5e9',
    f: 'dino',
    mask: null,
  },
  {
    id: 'panda',
    n: 'פנדה כוח',
    c: '#f8fafc',
    s: '#111827',
    cape: '#22c55e',
    f: 'panda',
    mask: null,
  },
  {
    id: 'mermaid',
    n: 'גל',
    c: '#a5f3fc',
    s: '#0891b2',
    cape: '#14b8a6',
    f: 'mermaid',
    mask: null,
  },
  {
    id: 'bunny',
    n: 'סופר ארנבת',
    c: '#f5d0fe',
    s: '#c026d3',
    cape: '#facc15',
    f: 'bunny',
    mask: '#7e22ce',
  },
  {
    id: 'bat',
    n: 'ליל',
    c: '#c4b5fd',
    s: '#5b21b6',
    cape: '#111827',
    f: 'bat',
    mask: '#312e81',
  },
];
const HERO = Object.fromEntries(HEROES.map((h) => [h.id, h]));
let HUID = 0;
/** Lighten (a > 0) or darken (a < 0) a #rrggbb colour. */
const shade = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16),
    r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255;
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a)));
  return '#' + [f(r), f(g), f(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
};
export function heroSVG(id: string, anim = true) {
  const h = HERO[id];
  if (!h) return '';
  const u = 'h' + ++HUID,
    D = '#1f2340',
    f = h.f;
  const HD = `url(#${u}hd)`,
    CP = `url(#${u}cp)`,
    BD = `url(#${u}bd)`,
    AC = `url(#${u}ac)`,
    ol = `stroke="${shade(h.c, -0.45)}" stroke-width="2"`;
  const defs = `<defs><radialGradient id="${u}hd" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="${shade(h.c, 0.55)}"/><stop offset=".55" stop-color="${h.c}"/><stop offset="1" stop-color="${shade(h.c, -0.28)}"/></radialGradient>
 <linearGradient id="${u}cp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(h.cape, 0.25)}"/><stop offset="1" stop-color="${shade(h.cape, -0.35)}"/></linearGradient>
 <linearGradient id="${u}bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(h.s, 0.3)}"/><stop offset="1" stop-color="${shade(h.s, -0.3)}"/></linearGradient>
 <linearGradient id="${u}ac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff59d"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#d97706"/></linearGradient>
 <radialGradient id="${u}ir"><stop offset=".36" stop-color="#07070d"/><stop offset=".44" stop-color="${shade(h.s, 0.25)}"/><stop offset=".86" stop-color="${shade(h.s, -0.25)}"/><stop offset="1" stop-color="${D}"/></radialGradient>
 <radialGradient id="${u}ew" cx="50%" cy="62%"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#d9dce8"/></radialGradient></defs>`;
  let back = '',
    top = '',
    head = `<circle cx="50" cy="56" r="31" fill="${HD}" ${ol}/>`,
    eyes = '',
    face = '';
  back += `<path class="h-cape" d="M22 78 Q2 98 8 106 L92 106 Q98 98 78 78Z" fill="${CP}" ${ol.replace(h.c, h.cape)}/>`;
  const body = `<ellipse cx="50" cy="101" rx="31" ry="17" fill="${BD}"/><path d="M50 86l3.4 6.8 7.6 1.1-5.5 5.4 1.3 7.5-6.8-3.6-6.8 3.6 1.3-7.5-5.5-5.4 7.6-1.1z" fill="${AC}" stroke="#b45309" stroke-width="1"/>`;
  const ear = (pt: string, ip: string) =>
    `<polygon points="${pt}" fill="${HD}" ${ol} stroke-linejoin="round"/><polygon points="${ip}" fill="#f9a8d4" opacity=".85"/>`;
  if (f === 'cat')
    back += ear('22,44 25,12 46,28', '27,38 28,20 40,30') + ear('78,44 75,12 54,28', '73,38 72,20 60,30');
  if (f === 'bat')
    back += `<polygon points="22,46 18,0 46,28" fill="${BD}" stroke-linejoin="round"/><polygon points="78,46 82,0 54,28" fill="${BD}" stroke-linejoin="round"/>`;
  if (f === 'fox') {
    back += ear('19,46 23,8 46,28', '26,40 27,20 40,30') + ear('81,46 77,8 54,28', '74,40 73,20 60,30');
    face += `<path d="M21 62 Q50 94 79 62 Q64 81 50 81 Q36 81 21 62Z" fill="#fff" opacity=".95"/>`;
  }
  if (f === 'bunny')
    back += `<g class="h-ears"><ellipse cx="36" cy="16" rx="8.5" ry="22" fill="${HD}" ${ol}/><ellipse cx="64" cy="16" rx="8.5" ry="22" fill="${HD}" ${ol}/><ellipse cx="36" cy="18" rx="3.5" ry="15" fill="#f9a8d4"/><ellipse cx="64" cy="18" rx="3.5" ry="15" fill="#f9a8d4"/></g>`;
  if (f === 'panda') back += `<circle cx="24" cy="30" r="11" fill="${D}"/><circle cx="76" cy="30" r="11" fill="${D}"/>`;
  if (f === 'dragon') {
    back += `<polygon points="30,34 22,4 44,26" fill="${AC}" stroke="#b45309" stroke-width="1"/><polygon points="70,34 78,4 56,26" fill="${AC}" stroke="#b45309" stroke-width="1"/>`;
    top += `<polygon points="42,27 46,14 50,27 54,14 58,27" fill="${AC}"/>`;
    face += `<circle cx="44" cy="71" r="1.8" fill="#14532d"/><circle cx="56" cy="71" r="1.8" fill="#14532d"/>`;
  }
  if (f === 'dino')
    top += `<polygon points="26,36 32,17 40,30 46,10 52,28 58,10 62,30 70,17 74,36" fill="url(#${u}bd)" stroke-linejoin="round"/>`;
  if (f === 'robot') {
    head = `<rect x="19" y="26" width="62" height="58" rx="16" fill="${HD}" ${ol}/><circle cx="19" cy="56" r="5" fill="#94a3b8"/><circle cx="81" cy="56" r="5" fill="#94a3b8"/>`;
    back += `<line x1="50" y1="26" x2="50" y2="10" stroke="#64748b" stroke-width="3"/><circle class="h-blink" cx="50" cy="9" r="5" fill="#ef4444"/>`;
    face += `<rect x="26" y="44" width="48" height="22" rx="10" fill="#0f172a"/><rect x="30" y="47" width="14" height="3" rx="1.5" fill="#fff" opacity=".35"/>`;
  }
  if (f === 'alien') {
    head = `<ellipse cx="50" cy="55" rx="33" ry="34" fill="${HD}" ${ol}/>`;
    back += `<g class="h-ears"><line x1="34" y1="26" x2="26" y2="6" stroke="${h.s}" stroke-width="3"/><circle cx="25" cy="5" r="5" fill="${AC}"/><line x1="66" y1="26" x2="74" y2="6" stroke="${h.s}" stroke-width="3"/><circle cx="75" cy="5" r="5" fill="${AC}"/></g>`;
  }
  if (f === 'unicorn') {
    back += `<ellipse cx="22" cy="58" rx="12" ry="26" fill="#a855f7"/><ellipse cx="78" cy="58" rx="12" ry="26" fill="#38bdf8"/><ellipse cx="20" cy="70" rx="8" ry="16" fill="#f472b6"/><ellipse cx="80" cy="70" rx="8" ry="16" fill="#facc15"/>`;
    top += `<polygon points="50,0 43,28 57,28" fill="${AC}" stroke="#b45309" stroke-width="1"/><path d="M45 20 L55 16 M44 25 L56 21" stroke="#b45309" stroke-width="1"/><path d="M30 40 Q50 22 70 40" fill="none" stroke="#f472b6" stroke-width="6" stroke-linecap="round"/>`;
  }
  if (f === 'wizard') {
    back += `<ellipse cx="22" cy="66" rx="9" ry="22" fill="#fb923c"/><ellipse cx="78" cy="66" rx="9" ry="22" fill="#fb923c"/>`;
    top += `<polygon points="26,38 50,-6 74,38" fill="${CP}"/><ellipse cx="50" cy="38" rx="31" ry="7" fill="${BD}"/><circle class="h-blink" cx="50" cy="14" r="3.5" fill="#fde047"/><circle cx="42" cy="28" r="2" fill="#fde047"/><circle cx="58" cy="24" r="1.6" fill="#fde047"/>`;
  }
  if (f === 'mermaid') {
    back += `<ellipse cx="21" cy="64" rx="11" ry="30" fill="#f472b6"/><ellipse cx="79" cy="64" rx="11" ry="30" fill="#f472b6"/>`;
    top += `<path d="M32 36 Q50 20 68 36" fill="none" stroke="${AC}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="26" r="6" fill="#fda4af" stroke="#fb7185" stroke-width="1.5"/>`;
  }
  if (f === 'panda')
    eyes += `<ellipse cx="38" cy="56" rx="9" ry="11" fill="${D}" transform="rotate(20 38 56)"/><ellipse cx="62" cy="56" rx="9" ry="11" fill="${D}" transform="rotate(-20 62 56)"/>`;
  if (h.mask)
    eyes += `<path d="M19 52 Q50 39 81 52 Q81 67 66 64 Q58 60 50 62 Q42 60 34 64 Q19 67 19 52Z" fill="${h.mask}"/>`;
  let lids = '';
  if (f !== 'robot') {
    lids = `<g class="h-eyes"><ellipse cx="38" cy="56" rx="7" ry="8" fill="url(#${u}ew)"/><ellipse cx="62" cy="56" rx="7" ry="8" fill="url(#${u}ew)"/><circle class="h-pupil" cx="39.5" cy="57.5" r="5" fill="url(#${u}ir)"/><circle class="h-pupil" cx="60.5" cy="57.5" r="5" fill="url(#${u}ir)"/><circle cx="41.5" cy="55" r="1.8" fill="#fff"/><circle cx="62.5" cy="55" r="1.8" fill="#fff"/><circle cx="38" cy="59.5" r=".9" fill="#fff" opacity=".8"/><circle cx="59" cy="59.5" r=".9" fill="#fff" opacity=".8"/></g>`;
    face += `<ellipse cx="27" cy="68" rx="5.5" ry="3.6" fill="#fb7185" opacity=".5"/><ellipse cx="73" cy="68" rx="5.5" ry="3.6" fill="#fb7185" opacity=".5"/><path class="h-mouth" d="M41 70 Q50 80 59 70" fill="#9f1239" stroke="${D}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M45 74 Q50 77 55 74" fill="#fb7185"/>`;
  } else
    lids = `<g class="h-eyes"><circle cx="39" cy="55" r="5.5" fill="#22d3ee"/><circle cx="61" cy="55" r="5.5" fill="#22d3ee"/><circle cx="37.5" cy="53.5" r="1.6" fill="#fff"/><circle cx="59.5" cy="53.5" r="1.6" fill="#fff"/></g><path class="h-mouth" d="M40 75 Q50 80 60 75" fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round"/>`;
  if (h.band)
    top += `<rect x="19" y="36" width="62" height="8" rx="4" fill="${h.band}"/><path d="M80 40 l14 -6 -4 12z" fill="${h.band}"/>`;
  const gloss = `<ellipse cx="38" cy="36" rx="12" ry="6" fill="#fff" opacity=".35" transform="rotate(-25 38 36)"/>`;
  return `<svg viewBox="-4 -8 108 122" class="hsvg ${anim ? 'live' : ''}" role="img" aria-label="${h.n}">${defs}<ellipse cx="50" cy="113" rx="30" ry="4" fill="#000" opacity=".12"/><g class="h-all">${back}${body}<g class="h-head">${head}${face}${eyes}${lids}${gloss}${top}</g></g></svg>`;
}
/** Avatar: a hero ("h:<id>") or an emoji, s pixels wide. */
export const avHTML = (a: string | undefined, s = 30) =>
  a && a.startsWith('h:')
    ? `<span class="hav" style="width:${s}px;height:${s}px">${heroSVG(a.slice(2), s > 60)}</span>`
    : esc(a || '🙂');
/** Hash of the 4-digit code, so it is not stored as plain text. */
const codeHash = (c: string) => {
  let h = 5381;
  for (const ch of 'hmf:' + c) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
  return h.toString(36);
};

/* ---------- sign-up / sign-in ---------- */
export function players() {
  let mode = S.players.length ? 'who' : 'new',
    hid = one(HEROES).id,
    code = '',
    nm = '',
    sel = -1,
    err = '',
    del = -1,
    gen: Player['g'],
    gr: number | undefined;
  const after = () => {
    if (!me()!.g) {
      mode = 'g';
      return draw();
    }
    if (PENDING) {
      const h = PENDING;
      setPENDING(null);
      go(h);
    } else go('');
  };
  const sexPick = () =>
    `<div class="sex">${(
      [
        ['m', '👦', 'בֵּן'],
        ['f', '👧', 'בַּת'],
      ] as const
    )
      .map(([v, e, t]) => `<button class="${gen === v ? 'on' : ''}" data-g="${v}"><span>${e}</span>${t}</button>`)
      .join('')}</div>`;
  const keypad =
    () => `<div class="dots">${[0, 1, 2, 3].map((i) => `<i class="${i < code.length ? 'on' : ''}"></i>`).join('')}</div>
  <div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>`;
  const wireKeys = (cb: () => void) =>
    app.querySelectorAll<HTMLElement>('[data-k]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.k;
          tone([[500 + Math.random() * 200, 0.05]]);
          if (k === '⌫') code = code.slice(0, -1);
          else if (code.length < 4) code += k;
          err = '';
          draw(true);
          if (code.length === 4) setTimeout(cb, 150);
        }),
    );
  const draw = (keep = false) => {
    if (mode === 'g') {
      app.innerHTML = `${topbar('')}<div class="reg"><h1>${esc(me()!.name)}, בֵּן אוֹ בַּת?</h1><div class="panel center">${sexPick()}</div></div>`;
      app.querySelectorAll<HTMLElement>('[data-g]').forEach(
        (b) =>
          (b.onclick = () => {
            me()!.g = b.dataset.g as Player['g'];
            save();
            after();
          }),
      );
      return;
    }
    if (mode === 'who') {
      app.innerHTML = `${topbar('')}<h1>מי משחק? 🦸</h1><div class="panel"><div class="heroes who">${S.players.map((p, i) => `<div class="pcard ${i === sel ? 'sel' : ''}"><button class="hc" data-i="${i}">${avHTML(p.avatar, 76)}<b>${esc(p.name)}</b><small>⭐ ${p.stars || 0}</small></button>${i === sel && p.code ? `<button class="x" data-d="${i}">${del === i ? 'למחוק? כן' : '✕'}</button>` : ''}</div>`).join('')}</div>
   ${sel >= 0 && S.players[sel].code ? `<div class="center"><div class="q">הקוד הסודי של ${esc(S.players[sel].name)}</div>${keypad()}<div class="fb">${err}</div></div>` : ''}</div>
   <div class="center"><button class="btn2 lotto" id="new">✨ שחקן חדש – נרשמים!</button></div>`;
      app.querySelectorAll<HTMLElement>('.hc').forEach(
        (b) =>
          (b.onclick = () => {
            const i = Number(b.dataset.i),
              p = S.players[i];
            if (!p.code) {
              S.cur = i;
              save();
              return after();
            }
            sel = i;
            code = '';
            err = '';
            del = -1;
            draw();
          }),
      );
      app.querySelectorAll<HTMLElement>('[data-d]').forEach(
        (b) =>
          (b.onclick = async () => {
            const i = Number(b.dataset.d);
            if (del === i) {
              if (!(await adultGate())) return toast('רק הורים יכולים למחוק 🔒');
              S.players.splice(i, 1);
              S.cur = S.players.length ? 0 : -1;
              sel = -1;
              save();
              if (!S.players.length) mode = 'new';
            } else del = i;
            draw();
          }),
      );
      $('#new').onclick = async () => {
        if (!(await adultGate())) return toast('הורים מוסיפים שחקן חדש 🔒');
        mode = 'new';
        code = '';
        nm = '';
        draw();
      };
      if (sel >= 0 && S.players[sel].code)
        wireKeys(() => {
          if (codeHash(code) === S.players[sel].code) {
            S.cur = sel;
            save();
            toast(`${gx('ברוך שובך', 'ברוכה השבה', S.players[sel])} ${S.players[sel].name}! 🦸`);
            after();
          } else {
            err = 'הקוד לא נכון, נסו שוב 🙂';
            code = '';
            draw(true);
          }
        });
      return;
    }
    const h = HERO[hid];
    app.innerHTML = `${topbar('')}<div class="reg"><h1>${S.players.length ? 'שחקן חדש' : 'ברוכים הבאים'}! בּוֹחֲרִים דְּמוּת 🦸</h1>
   <div class="stage"><div class="big-hero" id="bh">${heroSVG(hid)}</div><div class="hname">${h.n}</div></div>
   <div class="heroes">${HEROES.map((x) => `<button class="hc ${x.id === hid ? 'on' : ''}" data-h="${x.id}" aria-label="${x.n}">${heroSVG(x.id)}</button>`).join('')}</div>
   <div class="panel center"><div class="q">בֵּן אוֹ בַּת?</div>${sexPick()}<div class="q">בְּאֵיזוֹ כִּתָּה?</div><div class="grades">${gradeButtons(gr)}</div><div class="q">איך קוראים לך?</div><input type="text" id="pname" maxlength="14" placeholder="השם שלך" autocomplete="off" value="${esc(nm)}">
   <div class="q" style="margin-top:14px">קוד סודי של 4 ספרות 🔒</div>${keypad()}<div class="fb">${err}</div>
   <button class="btn2" id="go">יוצאים להרפתקה! 🚀</button>${S.players.length ? '<button class="x" id="bk">← חזרה</button>' : ''}</div></div>`;
    app.querySelectorAll<HTMLElement>('[data-h]').forEach(
      (b) =>
        (b.onclick = () => {
          nm = $<HTMLInputElement>('#pname').value;
          hid = b.dataset.h!;

          tone([
            [600, 0.06],
            [800, 0.08],
          ]);
          draw(true);
          const e = $('#bh');
          if (e) e.classList.add('pop');
        }),
    );
    const bk = $('#bk');
    if (bk)
      bk.onclick = () => {
        mode = 'who';
        sel = -1;
        draw();
      };
    app.querySelectorAll<HTMLElement>('[data-g]').forEach(
      (b) =>
        (b.onclick = () => {
          nm = $<HTMLInputElement>('#pname').value;
          gen = b.dataset.g as Player['g'];
          draw(true);
        }),
    );
    app.querySelectorAll<HTMLElement>('[data-gr]').forEach(
      (b) =>
        (b.onclick = () => {
          nm = $<HTMLInputElement>('#pname').value;
          gr = Number(b.dataset.gr);
          draw(true);
        }),
    );
    $('#pname').oninput = (e) => (nm = (e.target as HTMLInputElement).value);
    wireKeys(() => {});
    $('#go').onclick = () => {
      nm = $<HTMLInputElement>('#pname').value.trim();
      if (!nm) {
        err = 'כתבו את השם שלכם';
        draw(true);
        return;
      }
      if (S.players.some((p) => p.name === nm)) {
        err = 'השם הזה כבר קיים, הוסיפו אות או סימן 🙂';
        draw(true);
        return;
      }
      if (!gen) {
        err = 'בּוֹחֲרִים בֵּן אוֹ בַּת 🙂';
        draw(true);
        return;
      }
      if (gr === undefined) {
        err = 'בּוֹחֲרִים כִּתָּה 🙂';
        draw(true);
        return;
      }
      if (code.length < 4) {
        err = 'צריך קוד של 4 ספרות';
        draw(true);
        return;
      }
      S.players.push({
        name: nm,
        avatar: 'h:' + hid,
        g: gen,
        gr,
        code: codeHash(code),
        stars: 0,
        coins: 0,
        hist: [],
        album: [],
        squishies: [],
      });
      S.cur = S.players.length - 1;
      save();
      confetti(30);
      toast(`${gx('בָּרוּךְ הַבָּא', 'בְּרוּכָה הַבָּאָה')} ${nm}! 🎉`);
      after();
    };
    if (keep && err) return;
  };
  draw();
}
