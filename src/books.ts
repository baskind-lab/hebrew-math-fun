/**
 * 📘 Practice by the schoolbook: each book of Shvilim (maths, CET) and of Kesem ve-Haverim (language, CET)
 * practises the topics of its chapters, so a child can practise exactly what the class is learning now.
 * Shvilim follows the books' tables of contents; Kesem follows the booklets' names and the language curriculum.
 */
import { grOf } from './core.ts';
import { SUB } from './games.ts';
import { app, topbar } from './app.ts';
import { route } from './routes.ts';

/** [school stage, book, what it covers, the generators that practise it] */
type Book = [gr: number, book: string, covers: string, g: string[]];
const SERIES: Record<string, { name: string; id: string; numbered?: true; books: Book[] }> = {
  math: {
    name: 'שבילים',
    id: 'sh',
    numbered: true,
    books: [
      [2, '1', 'מספרים עד 10, חיבור וחיסור עד 10, מצולעים', ['count', 'ten', 'add', 'sub', 'shape']],
      [2, '2', 'חיבור וחיסור עד 10, מספרים עד 20, מדידת אורך', ['add', 'sub', 'cmp', 'count', 'math_meas']],
      [2, '3', 'חיבור וחיסור עד 20, מספרים עד 100, מדידת אורך', ['add', 'sub', 'tens', 'cmp', 'math_meas']],
      [2, '4', 'חיבור וחיסור עד 20, מספרים עד 100, מצולעים', ['add', 'sub', 'tens', 'even', 'shape']],
      [3, '5', 'חיבור וחיסור עד 20, המבנה העשרוני, מדידת אורך', ['add', 'sub', 'tens', 'math_meas']],
      [3, '6', 'כפל, חיבור וחיסור עם המרה, מצולעים', ['mul', 'groups', 'carry', 'shape']],
      [3, '7', 'כפל וחילוק, מספרים עד 1000, משולשים', ['mul', 'div', 'bigpv', 'angle']],
      [3, '8', 'כפל וחילוק, מספרים ופעולות עד 1000, גופים', ['mul', 'div', 'carry', 'solid', 'solidParts']],
      [4, '9', 'כפל וחילוק עד 10×10, מספרים עד 1000, זוויות', ['mul', 'div', 'bigcmp', 'angleDeg']],
      [4, '10', 'סדר פעולות, חילוק עם שארית, מספרים עד 10,000, משולשים', ['opord', 'divx', 'carry', 'bigpv', 'tri']],
      [4, '11', 'כפל וחילוק עד 10,000, המבנה העשרוני, שטח', ['mulx', 'divx', 'bigpv', 'area']],
      [4, '12', 'כפל וחילוק, גימטרייה, שטח מלבן', ['mulx', 'divx', 'gem', 'area']],
      [5, 'פלוס 10', 'שברים, מספרים עד מיליון, גימטרייה', ['fpart', 'fof', 'fcmp', 'bigpv', 'round', 'gem']],
      [5, 'פלוס 11', 'התחלקות ב־3, 6 ו־9, בעיות בשני שלבים', ['divis', 'word2']],
      [5, 'פלוס 12', 'ראשוניים ופריקים, נתונים וסיכויים, חזקות', ['prime', 'power', 'chartRead', 'chance']],
      [5, 'פלוס 13', 'מצולעים, שטח, סימטרייה, תיבות ונפח', ['area', 'symm', 'vol', 'tri']],
    ],
  },
  heb: {
    name: 'קסם וחברים',
    id: 'ks',
    books: [
      [2, 'חוברת 1 – הכרת האותיות', 'האותיות, הצליל הפותח וכתיבת אותיות', ['letter', 'ksound', 'first', 'kwrite']],
      [2, 'חוברת 2 – ראשית קריאה וכתיבה', 'הברות ותנועות, קריאת מילים ראשונות', ['ksyl', 'letter', 'read']],
      [2, 'חוברת 3 – ראשית קריאה וכתיבה', 'הברות ומילים, סדר האותיות', ['ksyl', 'read', 'order']],
      [2, 'חוברת 4 – ראשית קריאה וכתיבה', 'קריאת מילים, האות החסרה וכתיבה', ['read', 'missing', 'write']],
      [2, 'חוברת 5 – ראשית קריאה וכתיבה', 'כתיבה נכונה, הכתבה ובניית משפטים', ['spell', 'dictate', 'sentence']],
      [2, 'זמן קסם', 'קוראים סיפורים ועונים על שאלות', ['comp', 'read']],
      [2, 'מחברת אותיות הכתב', 'כותבים בכתב יד', ['kscript']],
      [3, 'חוברת 1 – התחלה', 'הבנת הנקרא, כתיבה נכונה ומשפטים', ['comp', 'spell', 'sentence']],
      [3, 'חוברת 2 – משחק', 'חרוזים, מילים הפוכות והבנת הנקרא', ['rhyme', 'opp', 'comp']],
      [3, 'חוברת 3 – קשר', 'יחיד ורבים, זכר ונקבה, סימני פיסוק', ['plural', 'gender', 'punct']],
      [3, 'חוברת 4 – יצירה', 'יוצרים מילים, הכתבה ומשפטים', ['heb_make', 'dicto', 'sentence', 'comp']],
    ],
  },
};

// Hidden topics (not on the board): one per book, so each keeps its own level.
for (const [sub, { name, id, books }] of Object.entries(SERIES))
  SUB[sub]!.topics.push(
    ...books.map(([gr, book, d, g], i) => ({
      id: `${id}${i + 1}`,
      t: `${name} ${book}`,
      ic: '📘',
      d,
      gr: [gr, gr] as [number, number],
      g,
      book: true,
    })),
  );
/** The book series of a subject, for its card on the board. */
export const seriesName = (sub: string) => SERIES[sub]?.name;

for (const [sub, { name, id, numbered, books }] of Object.entries(SERIES))
  route(`books-${sub}`, () => {
    const mine = books.map((b, i) => [b, i] as const).filter(([[gr]]) => gr === grOf());
    app.innerHTML = `${topbar(sub, `📘 ${name}`)}<div class="panel">
  <div class="tip">📘 בוחרים את הספר שלומדים עכשיו בכיתה – ומתרגלים בדיוק את מה שיש בו.</div>
  <div class="bklist">${
    mine
      .map(
        ([[, book, d], i]) =>
          `<a class="bookc" href="#${sub}-${id}${i + 1}-play"><b>${numbered ? `${name} ${book}` : book}</b><small>${d}</small><span>🎮 מתרגלים</span></a>`,
      )
      .join('') || `<p class="center">אין ספרים של ${name} לכיתה הזאת.</p>`
  }</div></div>`;
  });
