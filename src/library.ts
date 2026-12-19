/**
 * 📚 The library: short stories with nikud, read aloud with each word lit up as it is spoken.
 * Shelf = the "learn" page of the Hebrew topic; practice = questions about the stories.
 */
import { esc, one, quizOpts } from './util.ts';
import { me, speak } from './core.ts';
import { G_, SUB } from './games.ts';
import { GL, SUBOF } from './progress.ts';
import { app, topbar } from './app.ts';
import { rewardOnce } from './shop.ts';
import { celebrate } from './celebrate.ts';
import { route } from './routes.ts';
import type { Quiz } from './data.ts';

interface Book {
  t: string;
  ic: string;
  /** cover colors */
  c: [string, string];
  pages: [emoji: string, text: string][];
  q: Quiz[];
}
const BOOKS: Record<string, Book> = {
  rocket: {
    t: 'הַטִּיל שֶׁל אוֹרִי',
    ic: '🚀',
    c: ['#38bdf8', '#4f46e5'],
    pages: [
      ['📦', 'אוֹרִי בָּנָה טִיל מִקֻּפְסַת קַרְטוֹן גְּדוֹלָה.'],
      ['🎨', 'הוּא צָבַע אוֹתוֹ בְּכָחֹל, וְצִיֵּר עָלָיו כּוֹכָבִים צְהֻבִּים.'],
      ['👧', 'תָּמָר שָׁאֲלָה: "לְאָן אַתָּה טָס?" "לַיָּרֵחַ!" צָחַק אוֹרִי.'],
      ['🚀', 'בָּעֶרֶב יָשְׁבוּ שְׁנֵיהֶם בְּתוֹךְ הַטִּיל וְסָפְרוּ לְאָחוֹר: "שָׁלֹשׁ, שְׁתַּיִם, אַחַת – הַמְרָאָה!"'],
      ['🌙', 'הֵם לֹא טָסוּ בֶּאֱמֶת, אֲבָל בַּלַּיְלָה, בַּחֲלוֹם שֶׁל אוֹרִי, הַטִּיל נָחַת עַל הַיָּרֵחַ.'],
    ],
    q: [
      ['מִמָּה בָּנָה אוֹרִי אֶת הַטִּיל?', 'מִקֻּפְסַת קַרְטוֹן', ['מֵעֵץ', 'מִפְּלַסְטִיק']],
      ['בְּאֵיזֶה צֶבַע צָבַע אוֹרִי אֶת הַטִּיל?', 'כָּחֹל', ['אָדֹם', 'יָרֹק']],
      ['לְאָן רָצָה אוֹרִי לָטוּס?', 'לַיָּרֵחַ', ['לַשֶּׁמֶשׁ', 'לַיָּם']],
    ],
  },
  turtle: {
    t: 'הַצָּב שֶׁלֹּא מִהֵר',
    ic: '🐢',
    c: ['#4ade80', '#0f766e'],
    pages: [
      ['🐢', 'בַּגִּנָּה שֶׁל סַבְתָּא גָּר צָב קָטָן בְּשֵׁם שְׁלוֹמִי.'],
      ['🐇', 'כָּל בֹּקֶר עָבְרָה לְיָדוֹ אַרְנֶבֶת וְצָחֲקָה: "אַתָּה כָּל כָּךְ אִטִּי!"'],
      ['🍓', 'יוֹם אֶחָד צָמַח בַּגִּנָּה תּוּת אָדֹם וְגָדוֹל. הָאַרְנֶבֶת רָצָה כָּל כָּךְ מַהֵר, שֶׁלֹּא רָאֲתָה אוֹתוֹ.'],
      ['👀', 'שְׁלוֹמִי הָלַךְ לְאַט, הִסְתַּכֵּל סָבִיב – וּמָצָא אֶת הַתּוּת.'],
      ['🤝', 'הוּא חָלַק אוֹתוֹ עִם הָאַרְנֶבֶת. "לִפְעָמִים לְאַט זֶה דַּוְקָא טוֹב," אָמְרָה הָאַרְנֶבֶת וְחִיְּכָה.'],
    ],
    q: [
      ['אֵיפֹה גָּר הַצָּב?', 'בַּגִּנָּה שֶׁל סַבְתָּא', ['בַּיָּם', 'בְּבֵית הַסֵּפֶר']],
      ['מָה מָצָא שְׁלוֹמִי?', 'תּוּת', ['גֶּזֶר', 'כַּדּוּר']],
      ['מָה עָשָׂה שְׁלוֹמִי עִם הַתּוּת?', 'חָלַק אוֹתוֹ עִם הָאַרְנֶבֶת', ['אָכַל אוֹתוֹ לְבַד', 'זָרַק אוֹתוֹ']],
    ],
  },
  rain: {
    t: 'יוֹם גָּשׁוּם',
    ic: '🌧️',
    c: ['#a78bfa', '#2563eb'],
    pages: [
      ['🌧️', 'בַּבֹּקֶר יָרַד גֶּשֶׁם חָזָק, וְתָמָר הָיְתָה עֲצוּבָה. הִיא רָצְתָה לְשַׂחֵק בַּחוּץ.'],
      ['👢', 'אִמָּא הֵבִיאָה מַגָּפַיִם וּמְעִיל גֶּשֶׁם. "בּוֹאִי נֵצֵא לִקְפֹּץ בִּשְׁלוּלִיּוֹת!"'],
      ['💦', 'תָּמָר קָפְצָה, וְהַמַּיִם הִתִּיזוּ לְכָל עֵבֶר. הִיא צָחֲקָה וְצָחֲקָה.'],
      ['🌈', 'פִּתְאוֹם יָצְאָה הַשֶּׁמֶשׁ, וּבַשָּׁמַיִם הוֹפִיעָה קֶשֶׁת בְּשִׁבְעָה צְבָעִים.'],
      ['☕', 'בַּבַּיִת הֵן שָׁתוּ שׁוֹקוֹ חַם, וְתָמָר אָמְרָה: "זֶה הָיָה הַיּוֹם הֲכִי כֵּיפִי!"'],
    ],
    q: [
      ['לָמָּה הָיְתָה תָּמָר עֲצוּבָה?', 'כִּי יָרַד גֶּשֶׁם', ['כִּי הָיְתָה חוֹלָה', 'כִּי לֹא הָיָה שׁוֹקוֹ']],
      ['מָה עָשְׂתָה תָּמָר בַּחוּץ?', 'קָפְצָה בִּשְׁלוּלִיּוֹת', ['רָכְבָה עַל אוֹפַנַּיִם', 'בָּנְתָה אַרְמוֹן']],
      ['מָה הוֹפִיעַ בַּשָּׁמַיִם?', 'קֶשֶׁת', ['מָטוֹס', 'יָרֵחַ']],
    ],
  },
  dog: {
    t: 'הַכֶּלֶב שֶׁמָּצָא בַּיִת',
    ic: '🐶',
    c: ['#fbbf24', '#ea580c'],
    pages: [
      ['🐶', 'בָּרְחוֹב הִסְתּוֹבֵב כֶּלֶב קָטָן וְרָעֵב. לֹא הָיָה לוֹ בַּיִת.'],
      ['🥣', 'אַבָּא וּמִיכַל רָאוּ אוֹתוֹ, וְנָתְנוּ לוֹ מַיִם וּפְרוּסַת לֶחֶם.'],
      ['🏠', 'הַכֶּלֶב הָלַךְ אַחֲרֵיהֶם עַד הַבַּיִת וְכִשְׁכֵּשׁ בַּזָּנָב.'],
      ['🩺', 'לְמָחֳרָת הֵם לָקְחוּ אוֹתוֹ לַוֶּטֶרִינָר, וְהוּא אָמַר שֶׁהַכֶּלֶב בָּרִיא.'],
      ['❤️', 'מִיכַל קָרְאָה לוֹ "מַזָּל", כִּי הוּא מָצָא בַּיִת חַם וּמִשְׁפָּחָה אוֹהֶבֶת.'],
    ],
    q: [
      ['מָה נָתְנוּ לַכֶּלֶב?', 'מַיִם וְלֶחֶם', ['חָלָב וְעוּגָה', 'כַּדּוּר וְעֶצֶם']],
      ['לְאָן לָקְחוּ אֶת הַכֶּלֶב לְמָחֳרָת?', 'לַוֶּטֶרִינָר', ['לַגַּן', 'לַיָּם']],
      ['אֵיךְ קָרְאָה מִיכַל לַכֶּלֶב?', 'מַזָּל', ['רֶקְס', 'שׁוֹקוֹ']],
    ],
  },
  puzzle: {
    t: 'הַפָּאזֶל הַגָּדוֹל',
    ic: '🧩',
    c: ['#f472b6', '#9333ea'],
    pages: [
      ['🧩', 'בַּכִּתָּה הָיָה פָּאזֶל עֲנָק שֶׁל מֵאָה חֲלָקִים.'],
      ['😤', 'דָּנִי רָצָה לְהַרְכִּיב אוֹתוֹ לְבַד, אֲבָל זֶה הָיָה קָשֶׁה מְאוֹד.'],
      ['🙋', 'נוֹעָה שָׁאֲלָה: "אֶפְשָׁר לַעֲזֹר?" וְדָנִי עָנָה: "בְּשִׂמְחָה!"'],
      ['👫', 'נוֹעָה חִפְּשָׂה אֶת הַחֲלָקִים שֶׁל הַשָּׁמַיִם, וְדָנִי אֶת הַחֲלָקִים שֶׁל הַיָּם.'],
      ['🎉', 'בְּיַחַד הֵם סִיְּמוּ אֶת הַפָּאזֶל, וְכָל הַכִּתָּה מָחֲאָה לָהֶם כַּפַּיִם.'],
    ],
    q: [
      ['כַּמָּה חֲלָקִים הָיוּ בַּפָּאזֶל?', 'מֵאָה', ['עֶשֶׂר', 'חֲמִשִּׁים']],
      ['מִי עָזְרָה לְדָנִי?', 'נוֹעָה', ['הַמּוֹרָה', 'אִמָּא']],
      ['מָה לָמַד דָּנִי?', 'שֶׁבְּיַחַד קַל יוֹתֵר', ['שֶׁפָּאזֶל זֶה מְשַׁעֲמֵם', 'שֶׁעָדִיף לְבַד']],
    ],
  },
  seed: {
    t: 'הַזֶּרַע הַקָּטָן',
    ic: '🌻',
    c: ['#facc15', '#16a34a'],
    pages: [
      ['🌰', 'תָּמָר שָׁתְלָה זֶרַע קָטָן בְּעָצִיץ.'],
      ['💧', 'כָּל יוֹם הִיא הִשְׁקְתָה אוֹתוֹ, וְשָׂמָה אֶת הֶעָצִיץ לְיַד הַחַלּוֹן, בַּשֶּׁמֶשׁ.'],
      ['🌱', 'אַחֲרֵי שָׁבוּעַ יָצָא נֶבֶט יָרֹק. "הוּא גָּדֵל!" קָרְאָה תָּמָר בְּשִׂמְחָה.'],
      ['🌻', 'אַחֲרֵי חֹדֶשׁ הַנֶּבֶט הָפַךְ לְחַמָּנִית גְּבוֹהָה עִם פֶּרַח צָהֹב.'],
      ['🐝', 'דְּבוֹרִים בָּאוּ לְבַקֵּר, וְתָמָר הֵבִינָה: כָּל דָּבָר גָּדוֹל מַתְחִיל בְּמַשֶּׁהוּ קָטָן.'],
    ],
    q: [
      ['מָה שָׁתְלָה תָּמָר?', 'זֶרַע', ['עֵץ גָּדוֹל', 'פֶּרַח']],
      ['אֵיפֹה עָמַד הֶעָצִיץ?', 'לְיַד הַחַלּוֹן', ['בַּמְּקָרֵר', 'מִתַּחַת לַמִּטָּה']],
      ['אֵיזֶה פֶּרַח גָּדַל?', 'חַמָּנִית', ['וֶרֶד', 'רַקֶּפֶת']],
    ],
  },
};
const read = (id: string) => !!me()?.watched?.[`book-${id}`];

/* ---------- the shelf (learn page of the library topic) ---------- */
function shelf(el: HTMLElement) {
  el.innerHTML = `<div class="tip">📚 בּוֹחֲרִים סֵפֶר, לוֹחֲצִים ▶️ וְהַסִּפּוּר מֻקְרָא – כָּל מִלָּה נִדְלֶקֶת כְּשֶׁאוֹמְרִים אוֹתָהּ. לְחִיצָה עַל מִלָּה מַשְׁמִיעָה רַק אוֹתָהּ.</div>
  <div class="books">${Object.entries(BOOKS)
    .map(
      ([id, b]) =>
        `<a class="bk" href="#book-${id}" style="--a:${b.c[0]};--b:${b.c[1]}"><span class="bk-ic">${b.ic}</span><b>${b.t}</b>${read(id) ? '<i>✓</i>' : ''}</a>`,
    )
    .join('')}</div>`;
}

/* ---------- the rd ---------- */
let token = 0; // bumps when reading stops, so late speech events are ignored
const stopReading = () => {
  token++;
  if ('speechSynthesis' in globalThis) speechSynthesis.cancel();
};
addEventListener('hashchange', stopReading);
/** Rough length of a spoken word when the voice does not report word boundaries. */
const wordMs = (w: string) => 260 + 75 * w.replace(/[^\u05D0-\u05EA]/g, '').length;

function reader(id: string) {
  const b = BOOKS[id]!;
  let page = 0,
    playing = false;
  const draw = () => {
    const [e, text] = b.pages[page]!;
    const words = text.split(' ');
    app.innerHTML = `${topbar('heb-lib-learn', b.t)}<div class="rd" style="--a:${b.c[0]};--b:${b.c[1]}">
  <div class="rd-pic">${e}</div>
  <p class="rd-text">${words.map((w, i) => `<span data-w="${i}">${esc(w)}</span>`).join(' ')}</p>
  <div class="rd-dots">${b.pages.map((_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('')}</div>
  <div class="rd-bar"><button class="rd-nav" data-go="-1" ${page ? '' : 'disabled'} aria-label="הַקּוֹדֵם">→</button>
  <button class="rd-play" aria-label="הַקְרָאָה">${playing ? '⏸' : '▶️'}</button>
  <button class="rd-nav" data-go="1" ${page < b.pages.length - 1 ? '' : 'disabled'} aria-label="הַבָּא">←</button></div></div>`;
    app.querySelectorAll<HTMLElement>('[data-go]').forEach((x) =>
      x.addEventListener('click', () => {
        stopReading();
        playing = false;
        page += Number(x.dataset.go);
        draw();
      }),
    );
    app.querySelector('.rd-play')!.addEventListener('click', () => {
      playing = !playing;
      if (!playing) stopReading();
      draw();
      if (playing) readPage();
    });
    app.querySelectorAll<HTMLElement>('[data-w]').forEach((s) =>
      s.addEventListener('click', () => {
        stopReading();
        playing = false;
        app.querySelector('.rd-play')!.textContent = '▶️';
        speak(s.textContent!);
      }),
    );
  };
  /** Read this page aloud, lighting each word; then turn the page, or finish the book. */
  const readPage = () => {
    stopReading();
    const t = ++token,
      text = b.pages[page]![1],
      words = text.split(' '),
      starts = words.map((_, i) => words.slice(0, i).join(' ').length + (i ? 1 : 0));
    const mark = (i: number) => app.querySelectorAll('[data-w]').forEach((s, k) => s.classList.toggle('lit', k === i));
    const done = () => {
      if (t !== token) return;
      mark(-1);
      if (page < b.pages.length - 1) {
        page++;
        draw();
        readPage();
      } else {
        playing = false;
        draw();
        finished(id);
      }
    };
    // Voices that report word boundaries drive the light; others get a timer by word length.
    // With no voice at all (speech never starts), the timer alone lights the words and turns the page.
    let heard = false,
      started = false,
      timer: ReturnType<typeof setTimeout> | undefined;
    const tick = (i: number) => {
      if (t !== token || heard) return;
      if (i >= words.length) {
        mark(-1);
        if (!started) done();
        return;
      }
      mark(i);
      timer = setTimeout(() => tick(i + 1), wordMs(words[i]!));
    };
    if (!('speechSynthesis' in globalThis)) return tick(0);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'he-IL';
    u.rate = 0.8;
    u.onstart = () => {
      started = true;
      clearTimeout(timer);
      tick(0);
    };
    setTimeout(() => !started && t === token && tick(0), 1000);
    u.onboundary = (e) => {
      if (t !== token || (e.name && e.name !== 'word')) return;
      heard = true;
      clearTimeout(timer);
      mark(starts.findLastIndex((s) => s <= e.charIndex));
    };
    u.onend = () => setTimeout(done, 500);
    speechSynthesis.speak(u);
  };
  draw();
}

function finished(id: string) {
  const fresh = !read(id);
  rewardOnce(`book-${id}`, 'סִפּוּר');
  celebrate(fresh ? 'סֵפֶר שָׁלֵם נִקְרָא! 📚' : 'עוֹד פַּעַם – כׇּל הַכָּבוֹד! 📚', BOOKS[id]!.t);
}

/* ---------- practice: questions about the stories ---------- */
G_.book = () => {
  const b = one(Object.values(BOOKS));
  const Q = one(b.q);
  return { q: `${b.ic} ${b.t}: ${Q[0]}`, say: Q[0], opts: quizOpts(Q, b.q), ans: Q[1] };
};
GL.book = 'סיפורים מהספרייה';
SUBOF.book = 'heb';
SUB.heb!.topics.push({ id: 'lib', t: 'הספרייה', ic: '📚', d: 'סיפורים שמקריאים לך', learn: shelf, g: ['book'] });
for (const id of Object.keys(BOOKS)) route(`book-${id}`, () => reader(id));
