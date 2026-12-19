/**
 * 📜 Torah stories as animated scenes. Each scene = SVG drawing + narration (Hebrew with nikud).
 * Pure data + drawing helpers; the player lives in video.ts.
 */
import { LOOKS, castEmoji, figure } from './cast.ts';
const NOAH_FIG = (x: number, y: number, s = 1) => figure(x, y, s, LOOKS.noah, 'v-noah');

const ARK = (x: number, y: number, s = 1, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})" class="${cls}">
  <path d="M-110 0 H110 L88 46 Q0 60 -88 46Z" fill="url(#vWood)" stroke="#451a03" stroke-width="3"/>
  <path d="M-100 14 H100 M-94 28 H94" stroke="#451a03" stroke-width="2" opacity=".5"/>
  <rect x="-60" y="-40" width="120" height="40" fill="#d6a15a" stroke="#451a03" stroke-width="3"/>
  <polygon points="-72,-38 0,-70 72,-38" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3"/>
  ${[-40, -10, 20].map((wx) => `<rect x="${wx}" y="-30" width="20" height="18" rx="3" fill="#fef3c7" stroke="#451a03" stroke-width="2"/>`).join('')}</g>`;

export const DEFS = `<defs>
  <linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8ff"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient>
  <linearGradient id="vStorm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#334155"/><stop offset="1" stop-color="#64748b"/></linearGradient>
  <linearGradient id="vSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>
  <linearGradient id="vWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b45309"/><stop offset="1" stop-color="#78350f"/></linearGradient>
  <linearGradient id="vRainbow" x1="0" y1="0" x2="0" y2="1">${['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient>
  <radialGradient id="vVig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>
  <radialGradient id="vWarm" cx=".85" cy=".1" r=".7"><stop offset="0" stop-color="#fff7c2" stop-opacity=".45"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></radialGradient>
  <linearGradient id="vHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86efac"/><stop offset="1" stop-color="#16a34a"/></linearGradient></defs>`;
export const SKY = (id = 'vSky') => `<rect width="400" height="260" fill="url(#${id})"/>`;
export const SUN = `<g class="v-sun"><circle cx="340" cy="52" r="26" fill="#fde047"/><circle cx="340" cy="52" r="36" fill="#fde047" opacity=".25"/></g>`;
export const CLOUD = (x: number, y: number, s = 1) =>
  `<g class="v-cloud" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="30" ry="13" fill="#fff"/><ellipse cx="18" cy="-8" rx="18" ry="13" fill="#fff"/><ellipse cx="-14" cy="-6" rx="14" ry="10" fill="#fff"/></g>`;
export const HILLS = `<path d="M0 178 Q90 140 190 170 T400 160 V260 H0Z" fill="#a7f3d0" opacity=".7"/><path d="M0 200 Q100 160 200 195 T400 185 V260 H0Z" fill="url(#vHill)"/>${[30, 120, 260, 350].map((x) => `<path d="M${x} 236 q-1 -6 -4 -9 M${x + 2} 236 q0 -8 1 -12 M${x + 4} 236 q1 -5 5 -8" fill="none" stroke="#16a34a" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`).join('')}`;
export const SEA = (cls = '') => `<g class="${cls}"><rect x="0" y="190" width="400" height="80" fill="url(#vSea)"/>
  <path class="v-wave" d="M-40 192 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#e0f2fe" stroke-width="4" stroke-linecap="round"/></g>`;
export const EMO = (x: number, y: number, e: string, size = 30, cls = '') =>
  castEmoji(x, y, e, size, cls) ??
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" class="${cls}">${e}</text>`;

/** A person: body colour, hair colour, long hair (woman); grown men get a beard. */
export const PERSON = (x: number, y: number, s = 1, body = '#2563eb', hair = '#3b2412', long = false, cls = 'v-noah') =>
  figure(
    x,
    y,
    s,
    long ? { robe: body, hair, woman: true } : { robe: body, hair, ...(s >= 0.9 && { beard: hair }) },
    cls,
  );
/** "Day N" badge for the creation story. */
const DAY = (
  n: number,
) => `<g transform="translate(46 40)"><circle r="30" fill="#fff" opacity=".9"/><circle r="30" fill="none" stroke="#f59e0b" stroke-width="4"/>
  <text y="-4" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">יוֹם</text><text y="20" text-anchor="middle" font-size="24" font-weight="900" fill="#b45309">${n}</text></g>`;
export const NIGHT = `<rect width="400" height="260" fill="#0b1026"/>`;
export const STARS = (n = 30) =>
  `<g class="v-twinkle">${Array.from({ length: n }, (_, i) => `<circle cx="${(i * 71) % 400}" cy="${(i * 37) % 170}" r="${1 + (i % 3) * 0.7}" fill="#fff"/>`).join('')}</g>`;
const BUBBLE = (x: number, y: number, t: string, cls = 'v-pop') =>
  `<g class="${cls}" transform="translate(${x} ${y})"><rect x="-34" y="-18" width="68" height="28" rx="12" fill="#fff" stroke="#334155" stroke-width="2"/><text y="2" text-anchor="middle" font-size="13" font-weight="800" fill="#1e293b" direction="${/[a-z]/i.test(t) ? 'ltr' : 'rtl'}">${t}</text></g>`;
export const TREE = (x: number, y: number, s = 1, fruit = '🍎') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="0" width="12" height="40" rx="4" fill="#92400e"/><circle cy="-10" r="30" fill="#16a34a"/><circle cx="-16" cy="2" r="18" fill="#22c55e"/><circle cx="16" cy="0" r="18" fill="#15803d"/>${fruit ? EMO(-10, -8, fruit, 14) + EMO(12, 6, fruit, 14) + EMO(2, -24, fruit, 14) : ''}</g>`;
const TOWER = (x: number, base: number, rows: number, cls = 'v-tower') =>
  `<g class="${cls}">${Array.from({ length: rows }, (_, r) => `<rect class="v-brick" style="animation-delay:${r * 0.45}s" x="${x - 60 + r * 6}" y="${base - (r + 1) * 22}" width="${120 - r * 12}" height="22" fill="${r % 2 ? '#d97706' : '#b45309'}" stroke="#78350f" stroke-width="2"/>`).join('')}</g>`;

interface Scene {
  /** Narration, Hebrew with nikud (also shown as the subtitle). */
  say: string;
  /** SVG markup inside a 400×260 viewBox. */
  svg: () => string;
}
export interface Story {
  title: string;
  icon: string;
  /** Hash of the practice screen that follows the story (portions have none). */
  practice?: string;
  scenes: Scene[];
}

export const STORIES = {
  noah: {
    title: 'נֹחַ וְהַתֵּבָה',
    icon: '🚢',
    practice: 'tanakh-noah-play',
    scenes: [
      {
        say: 'לִפְנֵי הַרְבֵּה מְאוֹד שָׁנִים חַי אִישׁ טוֹב וְיָשָׁר בְּשֵׁם נֹחַ. ה׳ אָמַר לְנֹחַ: יָבוֹא מַבּוּל גָּדוֹל – בְּנֵה תֵּבָה!',
        svg: () =>
          `${SKY()}${SUN}${CLOUD(80, 50)}${CLOUD(230, 80, 0.8)}<g class="v-rays">${[0, 1, 2, 3, 4].map((i) => `<polygon points="${170 + i * 12},0 ${150 + i * 20},200 ${165 + i * 20},200" fill="#fff7c2" opacity=".35"/>`).join('')}</g>${HILLS}${EMO(60, 196, '🌳', 40)}${EMO(330, 192, '🌳', 34)}${NOAH_FIG(200, 140, 1.3)}`,
      },
      {
        say: 'נֹחַ וּבָנָיו בָּנוּ תֵּבָה עֲנָקִית מֵעֵץ. טוֹק, טוֹק, טוֹק – הֵם עָבְדוּ קָשֶׁה הַרְבֵּה זְמַן.',
        svg: () => `${SKY()}${SUN}${HILLS}${ARK(220, 160, 1, 'v-build')}${NOAH_FIG(70, 140, 1.1)}
          <g class="v-hammer" transform="translate(100 150)"><rect x="-3" y="-30" width="6" height="34" fill="#92400e"/><rect x="-12" y="-38" width="24" height="12" rx="2" fill="#64748b"/></g>
          ${EMO(150, 110, 'טוֹק!', 18, 'v-pop')}${EMO(300, 100, 'טוֹק!', 16, 'v-pop v-d1')}`,
      },
      {
        say: 'וְאָז הִגִּיעוּ הַחַיּוֹת – שְׁתַּיִם שְׁתַּיִם: גִּ׳ירָפוֹת, פִּילִים, אֲרָיוֹת וְאַרְנָבִים. כֻּלָּם נִכְנְסוּ לַתֵּבָה.',
        svg: () => `${SKY()}${SUN}${CLOUD(120, 40)}${HILLS}${ARK(120, 150, 0.95)}<path d="M200 190 L250 150" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>
          <g class="v-walk">${['🦒', '🦒', '🐘', '🐘', '🦁', '🦁', '🐰', '🐰'].map((a, i) => EMO(270 + i * 34, 205, a, 28)).join('')}</g>`,
      },
      {
        say: 'יָרַד גֶּשֶׁם חָזָק אַרְבָּעִים יוֹם וְאַרְבָּעִים לַיְלָה. הַמַּיִם עָלוּ וְעָלוּ, וְהַתֵּבָה צָפָה עַל הַמַּיִם.',
        svg: () => `${SKY('vStorm')}<rect class="v-flash" width="400" height="260" fill="#fff"/>${CLOUD(80, 40, 1.4)}${CLOUD(250, 30, 1.6)}${CLOUD(360, 60, 1.1)}
          <g class="v-rain">${Array.from({ length: 40 }, (_, i) => `<line x1="${(i * 37) % 410}" y1="${(i * 53) % 200}" x2="${((i * 37) % 410) - 6}" y2="${((i * 53) % 200) + 16}" stroke="#bfdbfe" stroke-width="2"/>`).join('')}</g>
          ${SEA('v-rise')}${ARK(200, 160, 0.9, 'v-bob')}`,
      },
      {
        say: 'כְּשֶׁהַגֶּשֶׁם נִפְסַק, נֹחַ שָׁלַח יוֹנָה. הַיּוֹנָה חָזְרָה עִם עֲלֵה זַיִת בַּפֶּה – סִימָן שֶׁיֵּשׁ שׁוּב עֵצִים!',
        svg: () =>
          `${SKY()}${SUN}${CLOUD(90, 60)}${SEA()}${ARK(140, 165, 0.85, 'v-bob')}<g class="v-dove">${EMO(0, 0, '🕊️', 34)}${EMO(-14, 14, '🌿', 18)}</g>`,
      },
      {
        say: 'הַמַּיִם יָרְדוּ, וְהַתֵּבָה נָחָה עַל הַר אֲרָרָט. נֹחַ, הַמִּשְׁפָּחָה וְכָל הַחַיּוֹת יָצְאוּ בְּשִׂמְחָה.',
        svg: () => `${SKY()}${SUN}${CLOUD(70, 50)}<path d="M40 230 L200 90 L360 230Z" fill="#a8a29e"/><path d="M170 116 L200 90 L230 116 L215 112 L200 120 L185 112Z" fill="#fff"/>
          <path d="M0 220 Q200 200 400 222 V260 H0Z" fill="url(#vHill)"/>${ARK(200, 120, 0.6)}${NOAH_FIG(110, 176, 0.8)}
          <g class="v-out">${['🐘', '🦒', '🦁', '🐰', '🐧'].map((a, i) => EMO(250 + i * 30, 225, a, 26)).join('')}</g>`,
      },
      {
        say: 'ה׳ שָׂם קֶשֶׁת בֶּעָנָן וְהִבְטִיחַ: לֹא יִהְיֶה עוֹד מַבּוּל עַל הָאָרֶץ. וּמֵאָז, כְּשֶׁרוֹאִים קֶשֶׁת – נִזְכָּרִים בַּהַבְטָחָה.',
        svg: () => `${SKY()}${SUN}${['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => `<path class="v-arc" style="animation-delay:${i * 0.25}s" d="M${40 + i * 12} 220 A${160 - i * 12} ${160 - i * 12} 0 0 1 ${360 - i * 12} 220" fill="none" stroke="${c}" stroke-width="12" pathLength="1"/>`).join('')}
          ${HILLS}${NOAH_FIG(200, 150, 1.1)}${EMO(130, 205, '🐑', 26)}${EMO(270, 205, '🐰', 26)}${EMO(320, 120, '✨', 22, 'v-pop')}`,
      },
    ],
  },
  creation: {
    title: 'בְּרִיאַת הָעוֹלָם',
    icon: '🌍',
    practice: 'tanakh-creation-play',
    scenes: [
      {
        say: 'בַּהַתְחָלָה הָיָה רַק חֹשֶׁךְ. בַּיּוֹם הָרִאשׁוֹן אָמַר ה׳: יְהִי אוֹר – וְהָיָה אוֹר!',
        svg: () =>
          `${NIGHT}<circle class="v-light" cx="200" cy="120" r="40" fill="#fde68a"/><rect class="v-dawn" width="400" height="260" fill="#fef9c3"/>${EMO(200, 140, '✨', 46, 'v-pop')}${DAY(1)}`,
      },
      {
        say: 'בַּיּוֹם הַשֵּׁנִי ה׳ עָשָׂה אֶת הָרָקִיעַ – הַשָּׁמַיִם הַכְּחֻלִּים – וְהִפְרִיד אוֹתָם מֵהַמַּיִם שֶׁלְּמַטָּה.',
        svg: () => `${SKY()}<g class="v-split">${CLOUD(110, 70)}${CLOUD(280, 50, 1.2)}</g>${SEA()}${DAY(2)}`,
      },
      {
        say: 'בַּיּוֹם הַשְּׁלִישִׁי הוֹפִיעָה הַיַּבָּשָׁה, וְצָמְחוּ עֵשֶׂב, פְּרָחִים וְעֵצִים עִם פֵּרוֹת.',
        svg: () => `${SKY()}${SEA()}<g class="v-rise2"><path d="M60 260 Q140 150 250 180 T400 200 V260Z" fill="url(#vHill)"/></g>
          <g class="v-grow">${TREE(170, 150, 0.9)}${TREE(300, 152, 0.7, '🍊')}${EMO(110, 222, '🌷', 24)}${EMO(230, 214, '🌻', 26)}${EMO(360, 222, '🌼', 22)}</g>${DAY(3)}`,
      },
      {
        say: 'בַּיּוֹם הָרְבִיעִי ה׳ שָׂם בַּשָּׁמַיִם אֶת הַשֶּׁמֶשׁ לַיּוֹם, וְאֶת הַיָּרֵחַ וְהַכּוֹכָבִים לַלַּיְלָה.',
        svg: () => `<rect width="200" height="260" fill="url(#vSky)"/><rect x="200" width="200" height="260" fill="#0b1026"/>
          <g class="v-sun"><circle cx="100" cy="90" r="34" fill="#fde047"/><circle cx="100" cy="90" r="46" fill="#fde047" opacity=".25"/></g>
          <g class="v-twinkle">${Array.from({ length: 16 }, (_, i) => `<circle cx="${210 + ((i * 47) % 185)}" cy="${20 + ((i * 29) % 190)}" r="${1 + (i % 3) * 0.7}" fill="#fff"/>`).join('')}</g>
          ${EMO(300, 110, '🌙', 54, 'v-float')}${DAY(4)}`,
      },
      {
        say: 'בַּיּוֹם הַחֲמִישִׁי נִבְרְאוּ הַדָּגִים וְהַלִּוְיָתָנִים בַּיָּם, וְהַצִּפּוֹרִים בַּשָּׁמַיִם.',
        svg: () => `${SKY()}${CLOUD(300, 40)}<rect y="140" width="400" height="120" fill="url(#vSea)"/>
          <g class="v-fly">${EMO(60, 60, '🐦', 26)}${EMO(110, 40, '🕊️', 26)}${EMO(170, 75, '🦜', 26)}</g>
          <g class="v-swim">${EMO(80, 200, '🐟', 30)}${EMO(170, 240, '🐠', 30)}${EMO(260, 190, '🐬', 34)}${EMO(340, 236, '🐳', 40)}</g>${DAY(5)}`,
      },
      {
        say: 'בַּיּוֹם הַשִּׁשִּׁי נִבְרְאוּ כָּל הַחַיּוֹת שֶׁעַל הָאָרֶץ – וּבַסּוֹף ה׳ בָּרָא אֶת הָאָדָם.',
        svg: () =>
          `${SKY()}${SUN}${HILLS}${TREE(340, 150, 0.7)}<g class="v-walk2">${['🦁', '🐘', '🦒', '🐄', '🐇'].map((a, i) => EMO(40 + i * 52, 222, a, 30)).join('')}</g>${PERSON(200, 140, 1.1, '#f59e0b')}${DAY(6)}`,
      },
      {
        say: 'וּבַיּוֹם הַשְּׁבִיעִי ה׳ נָח מִכָּל הָעֲבוֹדָה וּבֵרֵךְ אֶת הַיּוֹם – זֶה יוֹם הַשַּׁבָּת. שַׁבָּת שָׁלוֹם!',
        svg: () => `<rect width="400" height="260" fill="#312e81"/>${STARS(24)}<rect x="40" y="170" width="320" height="90" rx="10" fill="#f8fafc"/>
          <g transform="translate(150 120)"><rect x="-8" y="0" width="16" height="56" fill="#fef3c7" stroke="#d6d3d1"/><path class="v-flame" d="M0 -22 Q10 -6 0 0 Q-10 -6 0 -22Z" fill="#f59e0b"/></g>
          <g transform="translate(250 120)"><rect x="-8" y="0" width="16" height="56" fill="#fef3c7" stroke="#d6d3d1"/><path class="v-flame" d="M0 -22 Q10 -6 0 0 Q-10 -6 0 -22Z" fill="#f59e0b"/></g>
          ${EMO(200, 220, '🍞', 44)}${EMO(320, 220, '🍷', 30)}<text x="200" y="60" text-anchor="middle" font-size="30" font-weight="900" fill="#fde047" class="v-pop">שַׁבָּת שָׁלוֹם</text>${DAY(7)}`,
      },
    ],
  },
  eden: {
    title: 'גַּן עֵדֶן',
    icon: '🌳',
    practice: 'tanakh-eden-play',
    scenes: [
      {
        say: 'ה׳ נָטַע גַּן יָפֶה מְאוֹד בְּעֵדֶן, מָלֵא עֲצֵי פְּרִי וּנְהָרוֹת, וְשָׂם שָׁם אֶת אָדָם וְחַוָּה.',
        svg: () => `${SKY()}${SUN}${HILLS}<path class="v-wave" d="M-40 240 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#38bdf8" stroke-width="10" stroke-linecap="round"/>
          ${TREE(60, 140, 0.8)}${TREE(340, 136, 0.8, '🍐')}${EMO(120, 200, '🌸', 22)}${EMO(290, 196, '🦋', 22, 'v-float')}${PERSON(170, 140, 1, '#0ea5e9')}${PERSON(230, 140, 1, '#ec4899', '#7c2d12', true)}`,
      },
      {
        say: 'אָדָם נָתַן שֵׁמוֹת לְכָל הַחַיּוֹת: אַרְיֵה, פִּיל, סוּס, צִפּוֹר... לְכָל אַחַת שֵׁם מִשֶּׁלָּהּ.',
        svg: () => `${SKY()}${HILLS}${PERSON(70, 140, 1, '#0ea5e9')}
          ${[
            ['🦁', 'אַרְיֵה'],
            ['🐘', 'פִּיל'],
            ['🐎', 'סוּס'],
            ['🐦', 'צִפּוֹר'],
          ]
            .map(
              ([a, n], i) =>
                `${EMO(140 + i * 66, 200, a, 36)}${BUBBLE(140 + i * 66, 140 - (i % 2) * 20, n, `v-pop2 v-d${i}`)}`,
            )
            .join('')}`,
      },
      {
        say: 'ה׳ אָמַר לָהֶם: מִכָּל הָעֵצִים מֻתָּר לֶאֱכֹל – חוּץ מֵעֵץ אֶחָד, עֵץ הַדַּעַת טוֹב וָרָע.',
        svg: () => `${SKY()}${HILLS}<circle class="v-glow" cx="200" cy="120" r="80" fill="#fde047" opacity=".35"/>${TREE(200, 140, 1.3, '🍎')}${TREE(60, 150, 0.6, '🍐')}${TREE(345, 150, 0.6, '🍊')}
          <g transform="translate(300 80)" class="v-pop"><circle r="22" fill="#ef4444"/><path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`,
      },
      {
        say: 'אֲבָל הַנָּחָשׁ הָעַרְמוּמִי שִׁכְנֵעַ אֶת חַוָּה, וְהִיא וְאָדָם אָכְלוּ מֵהַפְּרִי הָאָסוּר.',
        svg: () =>
          `${SKY()}${HILLS}${TREE(200, 130, 1.2, '🍎')}${EMO(250, 120, '🐍', 40, 'v-snake')}${PERSON(120, 150, 0.95, '#ec4899', '#7c2d12', true)}${PERSON(300, 150, 0.95, '#0ea5e9')}${EMO(140, 150, '🍎', 22, 'v-pop')}`,
      },
      {
        say: 'אָדָם וְחַוָּה יָצְאוּ מִגַּן עֵדֶן. לָמַדְנוּ שֶׁחָשׁוּב לְהַקְשִׁיב – וְגַם כְּשֶׁטּוֹעִים, אֶפְשָׁר לְתַקֵּן וּלְהַמְשִׁיךְ הָלְאָה.',
        svg: () => `${SKY()}${SUN}${HILLS}<g transform="translate(290 70)"><rect x="-50" y="0" width="16" height="140" fill="#a16207"/><rect x="34" y="0" width="16" height="140" fill="#a16207"/><path d="M-50 4 Q0 -40 50 4" fill="none" stroke="#a16207" stroke-width="14"/>${TREE(0, 70, 0.6)}</g>
          <g class="v-leave">${PERSON(170, 150, 0.9, '#0ea5e9', '#3b2412', false, '')}${PERSON(210, 150, 0.9, '#ec4899', '#7c2d12', true, '')}</g>${EMO(80, 90, '❤️', 26, 'v-float')}`,
      },
    ],
  },
  babel: {
    title: 'מִגְדַּל בָּבֶל',
    icon: '🏗️',
    practice: 'tanakh-babel-play',
    scenes: [
      {
        say: 'אַחֲרֵי הַמַּבּוּל, כָּל הָאֲנָשִׁים בָּעוֹלָם דִּבְּרוּ בְּשָׂפָה אַחַת, וְהֵבִינוּ זֶה אֶת זֶה.',
        svg: () =>
          `${SKY()}${SUN}<rect y="200" width="400" height="60" fill="#e7c98f"/>${[80, 160, 240, 320].map((x, i) => `${PERSON(x, 146, 0.85, ['#0ea5e9', '#f59e0b', '#22c55e', '#a855f7'][i], '#3b2412', i % 2 === 1)}${BUBBLE(x, 104, 'שָׁלוֹם!', `v-pop2 v-d${i}`)}`).join('')}`,
      },
      {
        say: 'הֵם אָמְרוּ: בּוֹאוּ נִבְנֶה עִיר וּמִגְדָּל גָּבוֹהַּ, שֶׁיַּגִּיעַ עַד הַשָּׁמַיִם!',
        svg: () => `${SKY()}${CLOUD(300, 50)}<rect y="200" width="400" height="60" fill="#e7c98f"/>${PERSON(120, 146, 0.95, '#f59e0b')}${BUBBLE(120, 96, 'נִבְנֶה מִגְדָּל!')}
          <g class="v-float">${EMO(260, 100, '☁️', 40)}${EMO(300, 60, '⬆️', 34)}</g>${EMO(250, 196, '🧱', 30)}${EMO(290, 196, '🧱', 30)}`,
      },
      {
        say: 'הֵם עָשׂוּ לְבֵנִים מִטִּיט, וּבָנוּ גָּבוֹהַּ, וְעוֹד יוֹתֵר גָּבוֹהַּ...',
        svg: () =>
          `${SKY()}${CLOUD(90, 40)}${CLOUD(330, 30)}<rect y="220" width="400" height="40" fill="#e7c98f"/>${TOWER(200, 222, 9)}${PERSON(80, 166, 0.8, '#22c55e')}${PERSON(330, 166, 0.8, '#a855f7', '#3b2412', true)}`,
      },
      {
        say: 'אָז ה׳ בִּלְבֵּל אֶת הַשָּׂפוֹת. פִּתְאוֹם כָּל אֶחָד דִּבֵּר בְּשָׂפָה אַחֶרֶת – וְאַף אֶחָד לֹא הֵבִין!',
        svg: () => `${SKY()}<rect y="220" width="400" height="40" fill="#e7c98f"/>${TOWER(200, 222, 7, '')}
          ${(
            [
              [60, 'Hello!'],
              [150, 'Hola!'],
              [250, 'Bonjour!'],
              [340, 'שָׁלוֹם!'],
            ] as const
          )
            .map(
              ([x, w], i) =>
                `${PERSON(x, 166, 0.8, ['#0ea5e9', '#f59e0b', '#22c55e', '#a855f7'][i])}${BUBBLE(x, 124 - (i % 2) * 18, w, `v-pop2 v-d${i}`)}`,
            )
            .join('')}${EMO(200, 40, '❓', 30, 'v-float')}`,
      },
      {
        say: 'הֵם הִפְסִיקוּ לִבְנוֹת וְהִתְפַּזְּרוּ לְכָל הָעוֹלָם. אֶת הַמָּקוֹם קָרְאוּ בָּבֶל – כִּי שָׁם ה׳ בִּלְבֵּל אֶת הַשָּׂפוֹת.',
        svg: () => `${SKY()}${SUN}<circle cx="200" cy="150" r="80" fill="#38bdf8"/><path d="M150 110 Q180 90 200 120 T250 120 Q240 160 200 170 Q170 160 150 110Z M210 190 Q240 180 260 200 Q240 220 215 210Z" fill="#22c55e"/>
          <g class="v-spread">${['🧍', '🧍‍♀️', '🧍', '🧍‍♀️'].map((e, i) => EMO(200, 160, e, 28, `v-sp${i}`)).join('')}</g>`,
      },
    ],
  },
} satisfies Record<string, Story>;
