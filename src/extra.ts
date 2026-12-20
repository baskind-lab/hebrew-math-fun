import type { Question } from './types.ts';
import { $, esc, numOpts, one, rnd, shuffle } from './util.ts';
import { sNo, speak, tone } from './core.ts';
import { SENT } from './data.ts';
import { G_, L_, SUB, spk } from './games.ts';
import { GL, SUBOF } from './progress.ts';
import { G, correct } from './app.ts';

/* ===================== word problems (math) & sentence building (Hebrew) ===================== */
const PNAMES = [
  ['דָּנִי', 'm'],
  ['יוֹסִי', 'm'],
  ['אוֹרִי', 'm'],
  ['נוֹעָה', 'f'],
  ['מִיכַל', 'f'],
  ['תָּמָר', 'f'],
];
const PITEMS = [
  ['סֻכָּרִיּוֹת', '🍬'],
  ['תַּפּוּחִים', '🍎'],
  ['בָּלוֹנִים', '🎈'],
  ['מַדְבֵּקוֹת', '⭐'],
  ['גֻּלּוֹת', '🔮'],
];
const VB = { got: ['קִבֵּל', 'קִבְּלָה'], gave: ['נָתַן', 'נָתְנָה'], bought: ['קָנָה', 'קָנְתָה'], found: ['מָצָא', 'מָצְאָה'] };
/** Verb in the right gender: g = 'm' or 'f'. */
const vb = (k: keyof typeof VB, g: string) => VB[k][g === 'm' ? 0 : 1];
G_.story = (l) => {
  const [N, g] = one(PNAMES),
    [M] = one(PNAMES.filter((x) => x[0] !== N)),
    [I, e] = one(PITEMS);
  const max = [10, 40, 90][l - 1];
  let t = '',
    ans = 0,
    a: number,
    b: number,
    c: number;
  const kind = one(
    l === 1
      ? ['add', 'sub', 'mul']
      : l === 2
        ? ['add', 'sub', 'mul', 'cmp']
        : ['add', 'sub', 'mul', 'cmp', 'two', 'two'],
  );
  if (kind === 'add') {
    a = rnd(2, max - 2);
    b = rnd(1, Math.min(max - a, l === 1 ? 9 : 40));
    ans = a + b;
    t = `לְ${N} יֵשׁ ${a} ${I}. ${N} ${vb('got', g)} עוֹד ${b} ${I}. כַּמָּה ${I} יֵשׁ לְ${N} עַכְשָׁו?`;
  }
  if (kind === 'sub') {
    a = rnd(4, Math.max(5, max));
    b = rnd(1, a - 1);
    ans = a - b;
    t = `לְ${N} הָיוּ ${a} ${I}. ${N} ${vb('gave', g)} ${b} ${I} לְחָבֵר. כַּמָּה ${I} נִשְׁאֲרוּ לְ${N}?`;
  }
  if (kind === 'mul') {
    a = rnd(2, l === 1 ? 3 : 5);
    b = one(l === 1 ? [2, 5, 10] : [2, 3, 4, 5, 6, 8, 10]);
    ans = a * b;
    t = `בְּכָל שַׂקִּית יֵשׁ ${b} ${I}. ${N} ${vb('bought', g)} ${a} שַׂקִּיּוֹת. כַּמָּה ${I} יֵשׁ בְּסַךְ הַכֹּל?`;
  }
  if (kind === 'cmp') {
    a = rnd(10, max);
    b = rnd(2, a - 1);
    ans = a - b;
    t = `לְ${N} יֵשׁ ${a} ${I}, וּלְ${M} יֵשׁ ${b} ${I}. כַּמָּה ${I} יֵשׁ לְ${N} יוֹתֵר מֵאֲשֶׁר לְ${M}?`;
  }
  if (kind === 'two') {
    a = rnd(10, 50);
    b = rnd(5, 30);
    c = rnd(3, a + b - 1);
    ans = a + b - c;
    t = `לְ${N} הָיוּ ${a} ${I}. ${N} ${vb('found', g)} עוֹד ${b}, וְאַחַר כָּךְ ${vb('gave', g)} ${c} לְחָבֵר. כַּמָּה ${I} יֵשׁ לְ${N} עַכְשָׁו?`;
  }
  return {
    q: 'קִרְאוּ וּפִתְרוּ',
    say: t,
    noAuto: 1,
    html: `<div class="passage">${t} <span class="pe">${e}</span></div>`,
    opts: numOpts(ans, 4, 0),
    ans,
  };
};
L_.story = (el) => {
  el.innerHTML = `<div class="tip">📖 <b>אֵיךְ פּוֹתְרִים בְּעָיָה מִלּוּלִית?</b><br>1. קוֹרְאִים אֶת הַסִּפּוּר לְאַט (אֶפְשָׁר לִלְחֹץ 🔊).<br>2. מוֹצְאִים אֶת הַמִּסְפָּרִים.<br>3. מַחְלִיטִים: <b>מוֹסִיפִים?</b> (קִבֵּל, עוֹד, בְּסַךְ הַכֹּל) <b>מוֹרִידִים?</b> (נָתַן, נִשְׁאֲרוּ, יוֹתֵר מֵ...) <b>קְבוּצוֹת?</b> (בְּכָל שַׂקִּית)<br>4. פּוֹתְרִים וּבוֹדְקִים שֶׁהַתְּשׁוּבָה הֶגְיוֹנִית.</div>
 <h3>דֻּגְמָה</h3><div class="passage">לְנוֹעָה יֵשׁ 5 בָּלוֹנִים. נוֹעָה קִבְּלָה עוֹד 3 בָּלוֹנִים. כַּמָּה בָּלוֹנִים יֵשׁ לְנוֹעָה עַכְשָׁו? ${spk('לְנוֹעָה יֵשׁ 5 בָּלוֹנִים. נוֹעָה קִבְּלָה עוֹד 3 בָּלוֹנִים. כַּמָּה בָּלוֹנִים יֵשׁ לְנוֹעָה עַכְשָׁו?')}</div>
 <div class="emojis">🎈🎈🎈🎈🎈 ➕ 🎈🎈🎈</div><div class="tip big2">"קִבְּלָה עוֹד" ← מוֹסִיפִים: <span class="eq">5 + 3 = 8</span> בָּלוֹנִים 🎉</div>`;
};
SUB.math.topics.push({
  id: 'story',
  t: 'בעיות מילוליות',
  ic: '📖',
  d: 'קוראים סיפור ופותרים',
  learn: L_.story,
  g: ['story'],
});
SUB.math!.topics.find((t) => t.mix)!.g.push('story');

const SENTS = [
  ['הַכֶּלֶב רָץ בַּגַּן.'],
  ['הַיֶּלֶד קוֹרֵא סֵפֶר.'],
  ['הַחָתוּל שׁוֹתֶה חָלָב.'],
  ['בַּחֹרֶף יוֹרֵד גֶּשֶׁם.', 'גֶּשֶׁם יוֹרֵד בַּחֹרֶף.'],
  ['הַפַּרְפַּר עָף לַפֶּרַח.'],
  ['אִמָּא אוֹפָה עוּגָה טְעִימָה.'],
  ['הַצִּפּוֹר שָׁרָה עַל הָעֵץ.', 'עַל הָעֵץ הַצִּפּוֹר שָׁרָה.'],
  ['הַשֶּׁמֶשׁ זוֹרַחַת בַּבֹּקֶר.', 'בַּבֹּקֶר הַשֶּׁמֶשׁ זוֹרַחַת.'],
  ['אַבָּא נוֹסֵעַ בַּמְּכוֹנִית הַכְּחֻלָּה.'],
  ['בַּקַּיִץ הוֹלְכִים לַיָּם.', 'הוֹלְכִים לַיָּם בַּקַּיִץ.'],
  ['דָּנָה אוֹכֶלֶת תַּפּוּחַ אָדֹם וּמָתוֹק.'],
  ['הַיְּלָדִים מְשַׂחֲקִים בְּכַדּוּר בֶּחָצֵר.'],
  ['הַמּוֹרָה כּוֹתֶבֶת עַל הַלּוּחַ.'],
  ['הַקּוֹף הַקָּטָן אוֹהֵב בָּנָנוֹת.'],
];
G_.sentence = (l) => {
  const pool = [...SENTS, ...SENT.map((s) => [s])].filter((s) => {
    const n = s[0].split(/\s+/).length;
    return l === 1 ? n <= 3 : l === 2 ? n === 4 : n >= 5;
  });
  const S = one(pool.length ? pool : SENTS);
  const words = S[0].replace(/[.!?]$/, '').split(/\s+/);
  let sh;
  do {
    sh = shuffle(words);
  } while (words.length > 1 && sh.join(' ') === words.join(' '));
  return {
    type: 'order',
    q: 'סַדְּרוּ אֶת הַמִּלִּים לְמִשְׁפָּט',
    say: S[0],
    noAuto: 1,
    tiles: sh,
    alts: S.map((x) => x.replace(/[.!?]$/, '')),
    target: S[0],
    ans: S[0],
    html: '',
  };
};
L_.sentence = (el) => {
  el.innerHTML = `<div class="tip">🧩 <b>בּוֹנִים מִשְׁפָּט:</b> הַמִּלִּים הִתְבַּלְבְּלוּ! לוֹחֲצִים עַל הַמִּלִּים לְפִי הַסֵּדֶר הַנָּכוֹן, וְהֵן עוֹלוֹת לַשּׁוּרָה.<br>💡 מִשְׁפָּט טוֹב מַתְחִיל בְּ<b>מִי</b> (שֵׁם עֶצֶם), אַחַר כָּךְ <b>מָה עוֹשֶׂה</b> (פּוֹעַל), וְאַחַר כָּךְ <b>אֵיפֹה, מָה אוֹ אֵיךְ</b>.<br>לְחִיצָה עַל מִלָּה בַּשּׁוּרָה מַחְזִירָה אוֹתָהּ לְמַטָּה.</div>
 <h3>דֻּגְמָה</h3><div class="tip big2"><b style="color:#1f4f9a">הַכֶּלֶב</b> <b style="color:#b0262a">רָץ</b> <b style="color:#2f6b1f">בַּגַּן</b>. ${spk('הַכֶּלֶב רָץ בַּגַּן.')}<br><small>מִי? הַכֶּלֶב • מָה עוֹשֶׂה? רָץ • אֵיפֹה? בַּגַּן</small></div>`;
};
SUB.heb.topics.splice(SUB.heb.topics.findIndex((t) => t.id === 'pos') + 1, 0, {
  id: 'sentence',
  t: 'בונים משפט',
  ic: '🧩',
  d: 'מסדרים מילים למשפט',
  learn: L_.sentence,
  g: ['sentence'],
});
SUB.heb!.topics.find((t) => t.mix)!.g.push('sentence');
Object.assign(GL, { story: 'בעיות מילוליות', sentence: 'בניית משפטים' });
SUBOF.story = 'math';
SUBOF.sentence = 'heb';
/** Sentence building: tap word tiles into the right order. */
export function orderInit(q: Question & Required<Pick<Question, 'tiles' | 'alts' | 'target'>>) {
  G!.line = [];
  G!.left = q.tiles.map((w, i) => ({ w, i }));
  const draw = () => {
    $('#line').innerHTML = G!.line.length
      ? G!.line.map((t, k) => `<button class="wtile in" data-o="${k}">${esc(t.w)}</button>`).join('') +
        (G!.left.length ? '' : '<span class="dotend">.</span>')
      : '<span class="ph">לַחֲצוּ עַל הַמִּלִּים לְפִי הַסֵּדֶר 👇</span>';
    $('#tiles').innerHTML = G!.left.map((t, k) => `<button class="wtile" data-t="${k}">${esc(t.w)}</button>`).join('');
    $('#line')
      .querySelectorAll<HTMLElement>('[data-o]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (G!.busy) return;
            G!.left.push(G!.line.splice(Number(b.dataset.o), 1)[0]);
            draw();
          }),
      );
    $('#tiles')
      .querySelectorAll<HTMLElement>('[data-t]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (G!.busy) return;
            G!.line.push(G!.left.splice(Number(b.dataset.t), 1)[0]);
            tone([[700, 0.05]]);
            draw();
            if (!G!.left.length) check();
          }),
      );
  };
  const check = () => {
    const s = G!.line.map((t) => t.w).join(' ');
    if (q.alts.includes(s)) {
      $('#line').classList.add('okt');
      speak(q.target);
      correct();
    } else {
      G!.wrong++;
      sNo();
      const L = $('#line');
      L.classList.remove('shk');
      void L.offsetWidth;
      L.classList.add('shk');
      $('#fb').textContent = G!.wrong >= 2 ? `רֶמֶז: הַמִּשְׁפָּט מַתְחִיל בַּמִּלָּה "${q.target.split(/\s+/)[0]}"` : 'נַסּוּ סֵדֶר אַחֵר 🙂';
    }
  };
  $('#qp').querySelector<HTMLElement>('[data-clr]')!.onclick = () => {
    G!.left = q.tiles.map((w: string, i: number) => ({ w, i }));

    G!.line = [];
    $('#line').classList.remove('okt');
    draw();
  };
  draw();
}
