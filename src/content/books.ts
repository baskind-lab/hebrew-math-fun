/**
 * 📘 Practice by the schoolbook: the books of CET that most schools learn from, by subject. Each book practises the topics
 * of its chapters (named in its table of contents) with the site's own questions, so a child can practise exactly what the
 * class is learning now.
 */
import { grOf } from '../core.ts';
import type { TopicsBy } from '../types.ts';

/** [school stage, book, what it covers, the generators that practise it] */
export type Book = [gr: number, book: string, covers: string, g: string[]];
/** The place of a book in its series is part of its topic's id, and the child's level is kept by it: add new books at the end. */
interface Series {
  name: string;
  id: string;
  numbered?: true;
  books: Book[];
}
/** The series of each subject, by grade: a grade's books are all in one series. */
const SERIES: Record<string, Series[]> = {
  math: [
    {
      name: 'שבילים',
      id: 'sh',
      numbered: true,
      books: [
        [2, '1', 'מספרים עד 10, חיבור וחיסור עד 10, מצולעים', ['count', 'ten', 'add', 'sub', 'shape']],
        [
          2,
          '2',
          'חיבור וחיסור עד 10, מספרים עד 20, מיקום וכיוונים, אורך',
          ['add', 'sub', 'cmp', 'count', 'where', 'math_meas'],
        ],
        [
          2,
          '3',
          'חיבור וחיסור עד 20, מספרים עד 100, נתונים, כיוונים',
          ['add', 'sub', 'tens', 'cmp', 'chart', 'where', 'math_meas'],
        ],
        [2, '4', 'חיבור וחיסור עד 20, לוח המאה, נתונים, מצולעים', ['add', 'sub', 'tens', 'chart', 'shape']],
        [
          3,
          '5',
          'משוואות, המבנה העשרוני, זוגי ואי־זוגי, סנטימטר ומטר',
          ['add', 'sub', 'balance', 'tens', 'even', 'math_meas'],
        ],
        [3, '6', 'כפל, חיבור וחיסור עם המרה, מצולעים וזוויות ישרות', ['mul', 'groups', 'carry', 'shape', 'angle']],
        [3, '7', 'חילוק, מספרים עד 1,000, משולשים', ['mul', 'div', 'bigpv', 'angle']],
        [
          3,
          '8',
          'כפל וחילוק, מספרים עד 1,000, גופים ומבנים מקוביות',
          ['mul', 'div', 'carry', 'solid', 'solidParts', 'cubes'],
        ],
        [4, '9', 'כפל וחילוק עד 10×10, סימני התחלקות, זוויות', ['mul', 'div', 'divis', 'bigcmp', 'angleDeg']],
        [
          4,
          '10',
          'סדר פעולות, חילוק עם שארית, מספרים עד 10,000, משולשים',
          ['opord', 'divrem', 'carry', 'bigpv', 'tri'],
        ],
        [4, '11', 'כפל וחילוק ב־10 וב־100, מספרים עד 10,000, שטח', ['mulx', 'divx', 'bigpv', 'area']],
        [4, '12', 'כפל וחילוק גדולים, גימטרייה, אומדן ועיגול, שטח', ['mulx', 'divx', 'gem', 'round', 'estim', 'area']],
        [
          5,
          'פלוס 10',
          'שברים, מספרים עד מיליון, גימטרייה, זוויות',
          ['fpart', 'fcmp', 'bigpv', 'round', 'gem', 'angleDeg'],
        ],
        [
          5,
          'פלוס 11',
          'חיבור וחיסור שברים, התחלקות, בעיות בשני שלבים, מספרים שליליים',
          ['fcmp', 'fadd', 'mulx', 'divis', 'word2', 'neg'],
        ],
        [
          5,
          'פלוס 12',
          'חלק מכמות, כפל וחילוק במאונך, ראשוניים, נתונים וסיכויים, חזקות',
          ['fof', 'mul2', 'ldiv', 'divrem', 'prime', 'power', 'chartRead', 'chance'],
        ],
        [
          5,
          'גאומטריה',
          'לוח שנה, מצולעים, שטח והיקף, סימטרייה, תיבות ונפח',
          ['time_cal', 'tri', 'area', 'symm', 'solidParts', 'cubes', 'vol'],
        ],
      ],
    },
  ],
  heb: [
    {
      name: 'קסם וחברים',
      id: 'ks',
      books: [
        [2, 'חוברת 1 – הכרת האותיות', 'האותיות, הצליל הפותח וכתיבת אותיות', ['letter', 'ksound', 'first', 'kwrite']],
        [2, 'חוברת 2 – ראשית קריאה וכתיבה', 'קמץ, פתח ושווא, מילים ראשונות', ['ksyl', 'letter', 'read']],
        [2, 'חוברת 3 – ראשית קריאה וכתיבה', 'חיריק, הברות ומילים', ['ksyl', 'read', 'order']],
        [2, 'חוברת 4 – ראשית קריאה וכתיבה', 'חולם, צירה וסגול, קריאה וכתיבה', ['ksyl', 'read', 'missing', 'write']],
        [2, 'חוברת 5 – ראשית קריאה וכתיבה', 'שורוק וקובוץ, הכתבה ומשפטים', ['read', 'spell', 'dictate', 'sentence']],
        [2, 'זמן קסם', 'קוראים סיפורים ועונים על שאלות', ['comp', 'read']],
        [2, 'מחברת אותיות הכתב', 'כותבים בכתב יד', ['kscript']],
        [3, 'חוברת 1 – התחלה', 'הפכים, מילים נרדפות והבנת הנקרא', ['opp', 'syn', 'comp', 'spell']],
        [3, 'חוברת 2 – משחק', 'פעלים, יצירת מילים והבנת הנקרא', ['tense', 'heb_make', 'rhyme', 'comp']],
        [3, 'חוברת 3 – קשר', 'שמות עצם: יחיד ורבים, זכר ונקבה', ['plural', 'gender', 'howmany', 'punct', 'comp']],
        [3, 'חוברת 4 – יצירה', 'משפחות מילים, הכתבה ומשפטים', ['heb_make', 'dicto', 'sentence', 'comp']],
      ],
    },
    {
      name: 'עולמות',
      id: 'ol',
      books: [
        [4, 'שער 1 – מסעות', 'שורשים, משפחות מילים ושמות תואר', ['root', 'fam', 'pos', 'compx']],
        [4, 'שער 2 – מפגשים', 'מילות זמן, פעלים וכינויי גוף', ['tense', 'heb_link', 'compx']],
        [4, 'שער 3 – המצאות', 'מילות סיבה, ציטוטים והבנת הנקרא', ['heb_link', 'punct', 'compx']],
        [5, 'שער 1 – לזוז', 'שם המספר ופעלים', ['howmany', 'pos', 'compx', 'plaint']],
        [5, 'שער 2 – לשנות', 'פעלים, אוצר מילים וקריאה', ['tense', 'syn', 'opp', 'compx', 'plaint']],
        [5, 'שער 3 – ליצור', 'מילות קישור, משפחות מילים וקריאה', ['heb_link', 'root', 'fam', 'compx', 'plaint']],
      ],
    },
  ],
  eng: [
    {
      name: 'My Way',
      id: 'mw',
      books: [
        [4, 'School', 'האותיות, הכיתה והצבעים', ['abcCase', 'abcFirst', 'ew_clothes', 'colWord']],
        [4, 'Carnival', 'המשפחה, מספרים ופעולות', ['ew_family', 'numWord', 'ew_verbs']],
        [4, 'Safari', 'בעלי חיים וטבע', ['vPic', 'vHear', 'ew_nature']],
        [4, 'Beach', 'הים, בגדים ואוכל', ['ew_nature', 'ew_clothes', 'ew_food']],
        [4, 'City', 'העיר, כלי תחבורה וקריאת משפטים', ['ew_city', 'ephon', 'esent']],
        [5, 'My Way 2', 'מטיילים בעולם: קוראים מילים ומשפטים', ['ephon', 'esent', 'ew_city', 'ew_nature', 'ew_verbs']],
      ],
    },
  ],
  sci: [
    {
      name: 'פלא טבע',
      id: 'pt',
      books: [
        [2, 'חוברת 1 – חושים', 'חמשת החושים', ['sci_body']],
        [2, 'חוברת 2 – סביבה', 'מזג האוויר, העונות והשמש', ['sci_water', 'sci_sky']],
        [2, 'חוברת 3 – צמחים', 'חלקי הצמח ומה הוא צריך', ['sci_plant']],
        [2, 'חוברת 4 – בעלי חיים', 'קבוצות של בעלי חיים, הורים וצאצאים', ['sci_ani', 'sci_grow']],
        [2, 'חוברת 5 – האדם', 'תזונה, פעילות ושמירה על הגוף', ['sci_eat', 'sci_body']],
        [3, 'חוברת 1 – חומרים', 'חומרים ותכונותיהם', ['sci_mat']],
        [3, 'חוברת 2 – חיים', 'מה חי, תזונה ושיניים', ['sci_life', 'sci_eat']],
        [3, 'חוברת 3 – עולם מגוון', 'הורים וצאצאים, בעלי חיים ושמירה על הסביבה', ['sci_grow', 'sci_ani', 'sci_env']],
        [4, 'פלא טבע ג', 'חלל, צמחים, חומרים ואנרגיה', ['sci_space', 'sci_plant', 'sci_matmix', 'sci_energy']],
        [
          5,
          'פלא טבע ד',
          'גוף האדם, בעלי חיים, חומרים וסביבה',
          ['sci_sys', 'sci_adapt', 'sci_matmix', 'sci_water', 'sci_env'],
        ],
      ],
    },
  ],
  mol: [
    {
      name: 'יחד בישראל',
      id: 'yb',
      books: [
        [3, 'אני, הבית והמשפחה', 'תעודת זהות, הבית, המשפחה והסיפור שלה', ['mol_fam']],
        [3, 'הסביבה הקרובה', 'השכונה, כללים וחיים יחד', ['mol_fam', 'mol_class', 'mol_road']],
        [3, 'מה זה כסף?', 'קניות, תקציב וקונים בחוכמה', ['fin_smart', 'mTotal', 'mChange']],
        [4, 'היישוב והטבע', 'איפה היישוב נמצא, מפה וכיוונים', ['mol_regions', 'ilmap', 'mol_map']],
        [4, 'סוגי יישובים והרשות המקומית', 'עיר, קיבוץ ומושב, ומי דואג ליישוב', ['mol_town']],
        [4, 'סימנים מהעבר', 'הסיפור של היישוב', ['mol_past']],
        [5, 'ישראל על המפה והקמת המדינה', 'אזורי הארץ, המדינה וסמליה', ['ilmap', 'mol_regions', 'mol_state']],
        [5, 'מדינה יהודית ודמוקרטית', 'זכויות, חובות ושלוש הרשויות', ['mol_gov', 'mol_state']],
        [5, 'לחיות יחד בישראל', 'עליות, קבוצות ושפות', ['mol_people']],
        [5, 'ישראל במבט לעתיד', 'מים, סביבה ואקלים', ['mol_water2', 'sci_env']],
      ],
    },
  ],
};

// Hidden topics (not on the board): one per book, so each keeps its own level.
export const TOPICS: TopicsBy = Object.fromEntries(
  Object.entries(SERIES).map(([sub, all]) => [
    sub,
    all.flatMap(({ name, id, books }) =>
      books.map(([gr, book, d, g], i) => ({
        id: `${id}${i + 1}`,
        t: book.startsWith(name) ? book : `${name} ${book}`,
        ic: '📘',
        d,
        gr: [gr, gr] as [number, number],
        g,
        book: true,
      })),
    ),
  ]),
);

/** The books this child's grade learns a subject from, or nothing when it has none. */
export function booksFor(sub: string) {
  const sr = SERIES[sub]?.find((s) => s.books.some(([gr]) => gr === grOf()));
  return (
    sr && {
      sub,
      name: sr.name,
      id: sr.id,
      numbered: sr.numbered,
      books: sr.books.map((b, i) => [b, i] as const).filter(([[gr]]) => gr === grOf()),
    }
  );
}
