// @vitest-environment happy-dom
/** ✏️ The weekly dictation: reading the teacher's message, the day, the reminder, and whose words are practised. */
import { afterEach, describe, expect, it, vi } from 'vitest';

await import('./quiet-app.ts');
const { newPlayer } = await import('./player.ts');
const { calendarURL, dayName, dayOf, daysTo, nextDay, parseTeacher, weekWords } =
  await import('../../src/dictation.ts');
const { SENT, WINTER } = await import('../../src/content/word-banks.ts');
const { ask } = await import('../../src/content/games.ts');
const { stripN } = await import('../../src/content/nikud.ts');

const TUE = new Date('2026-12-22T10:00'),
  WED = 3;
describe('the message', () => {
  it('gives its words, and leaves the greeting out', () => {
    const { words, sents } = parseTeacher('הורים יקרים שלום,\nהכתבה ביום רביעי:\nחֹרֶף, גֶּשֶׁם\n1. טִפְטוּף\nבַּחֹרֶף יוֹרֵד גֶּשֶׁם.');
    expect(words.map((w) => w[1])).toEqual(['חֹרֶף', 'גֶּשֶׁם', 'טִפְטוּף']);
    expect(words.map((w) => w[0])).toEqual(['חורף', 'גשם', 'טפטוף']);
    expect(sents).toEqual(['בַּחֹרֶף יוֹרֵד גֶּשֶׁם.']);
  });
  it('may come without nikud', () => expect(parseTeacher('שלג\nברד').words.map((w) => w[1])).toEqual(['שלג', 'ברד']));
  it.each([
    ['הכתבה ביום שלישי', 2],
    ['הכתבה ליום ד׳', 3],
    ['הַכְתָּבָה בְּיוֹם רְבִיעִי', 3],
    ['חֹרֶף', WED],
    ['יום  א׳ הכתבה', 0],
    ['הכתבה ביום שישי', 5],
    ['ביום ו', 5],
    ['היום אחרי הצהריים', WED],
  ])('%s: the day', (t, d) => expect(dayOf(t)).toBe(d));
  it('with no day in it, the last dictation tells', () => expect(dayOf('שלג', '2026-12-20')).toBe(0));
});
describe('the days', () => {
  it('counts to the next Wednesday; on the day itself, to the one after', () => {
    expect(nextDay(WED, TUE)).toBe('2026-12-23');
    expect(nextDay(WED, new Date('2026-12-23T08:00'))).toBe('2026-12-30');
    expect(daysTo('2026-12-30', TUE)).toBe(8);
    expect(daysTo('2026-12-21', TUE)).toBe(-1);
  });
  it('the calendar rings daily until the day before', () => {
    const q = new URL(calendarURL('2026-12-30', TUE)!).searchParams;
    expect([q.get('dates'), q.get('recur')]).toEqual(['20261222T170000/20261222T171500', 'RRULE:FREQ=DAILY;COUNT=8']);
    expect(calendarURL('2026-12-23', new Date('2026-12-22T17:00'))).toBe(null);
    expect(calendarURL('2026-12-23', new Date('2026-12-22T16:59'))).toContain('COUNT%3D1');
    expect(q.get('action')).toBe('TEMPLATE');
    expect(q.get('text')).toContain('הכתבה');
    expect(q.get('details')).toMatch(/#heb-dict-play$/);
  });
  it('has a name', () => {
    expect(['2026-12-20', '2026-12-26'].map(dayName)).toEqual(['ראשון', 'שבת']);
  });
});
describe('whose words', () => {
  afterEach(() => weekWords(undefined));
  const today = new Date().toLocaleDateString('sv');
  const own = (words: [string, string, string][], on = today) =>
    weekWords({ ...newPlayer(), dict: { title: 'שלי', words, sents: [], on } });
  it("the child's own until the dictation, then the site's", () => {
    own([['שלג', 'שֶׁלֶג', '📝']]);
    expect(WINTER.map((w) => w[0])).toEqual(['שלג']);
    own([['שלג', 'שֶׁלֶג', '📝']], '2020-01-01');
    expect(WINTER.length).toBeGreaterThan(5);
    expect(SENT.length).toBeGreaterThan(0);
  });
  it('nothing but Hebrew gets in', () => {
    own([
      ['<img>', 'x', ''],
      ['שלג', 'שֶׁלֶג', '<b>'],
    ]);
    expect(WINTER).toEqual([['שלג', 'שֶׁלֶג', '📝']]);
  });
  it('a picture and sentences come along when they are safe', () => {
    weekWords({
      ...newPlayer(),
      dict: { title: '<b>', words: [['שלג', 'שֶׁלֶג', '❄️']], sents: ['יורד שלג.', '<i>', 'א'.repeat(200)], on: today },
    });
    expect([WINTER, SENT]).toEqual([[['שלג', 'שֶׁלֶג', '❄️']], ['יורד שלג.']]);
  });
  it.each([
    ['with nikud', 'שֶׁלֶג', 'חֹרֶף'],
    ['without', 'שלג', 'חורף'],
  ])('every game takes a list %s', (_, a, b) => {
    own([
      ['שלג', a, '📝'],
      ['חורף', b, '📝'],
    ]);
    for (const g of ['missing', 'dictate', 'write', 'pencil', 'spell'])
      for (let k = 0; k < 60; k++) {
        const q = ask(g, 1 + (k % 10), k);
        if (g === 'dictate') expect(['שלג', 'חורף']).toContain(stripN(q.target!).replace('חרף', 'חורף'));
        if (g === 'dictate' && a === 'שלג') expect(q.nik).toBe(false);
        if (q.opts) expect(new Set(q.opts.map((o) => o.v)).size).toBe(4);
      }
  });
});
describe('messages as teachers really write them', () => {
  const read = (t: string) => {
    const { words, sents } = parseTeacher(t);
    return [words.map((w) => w[1]), sents];
  };
  it.each([
    ['a heading on the same line', 'מילים להכתבה: שלום, בית, ילד', ['שלום', 'בית', 'ילד'], []],
    ['dashes and bullets', '1. בית - ילד - עץ\nחתול • כלב', ['בית', 'ילד', 'עץ', 'חתול', 'כלב'], []],
    ['a greeting, and words with a geresh', "הורים יקרים,\nג'ירפה, צ'יפס 🍟", ['ג׳ירפה', 'צ׳יפס'], []],
    ['the same line twice', 'שלום\nשלום\nהלכנו לגן היום\nהלכנו לגן היום', ['שלום'], ['הלכנו לגן היום']],
    ['quotes and digits', 'ביקרנו בצה"ל (עם 3 חברים) היום', [], ['ביקרנו בצה״ל (עם 3 חברים) היום']],
    ['no markup', '<b onclick="x">שלום</b>', ['שלום'], []],
  ])('%s', (_, t, words, sents) => expect(read(t)).toEqual([words, sents]));
  it.each([
    ['חֹם', 'חום'],
    ['שֻׁלְחָן', 'שולחן'],
    ['לֹא', 'לא'],
    ['בּוֹר', 'בור'],
    ['מִצְוָה', 'מצווה'],
    ['וֶרֶד', 'ורד'],
    ['יֶלֶד', 'ילד'],
  ])('%s is %s in full spelling', (nik, full) => expect(parseTeacher(nik).words[0]![0]).toBe(full));
  it.each([
    ['two words are still a word to write', 'בית ספר', ['בית ספר'], []],
    ['three are a sentence', 'הלכתי לבית הספר', [], ['הלכתי לבית הספר']],
    ['two sentences in a line', 'ירד גשם חזק. הלכנו מהר הביתה!', [], ['ירד גשם חזק.', 'הלכנו מהר הביתה!']],
    ['hidden marks and empty lines', '\u200Fשלום\u200F\n\n\n  בית  ', ['שלום', 'בית'], []],
    ['numbers of a list', '12) שלום\n3 - בית', ['שלום', 'בית'], []],
  ])('%s', (_, t, words, sents) => expect(read(t)).toEqual([words, sents]));
  it('a hyphen is a space in full spelling', () => expect(parseTeacher('בֵּית־סֵפֶר').words[0]![0]).toBe('בית ספר'));
});

it.each([
  [
    'the list of the site',
    { title: 'שָׁבוּעַ', words: [['שמש', 'שֶׁמֶשׁ', '☀️'], ['x', 'y', ''], 'שלג'], sents: ['יש שמש.'] },
    ['שמש'],
  ],
  ['a list with nothing to use', { words: [['x', 'y', '']] }, null],
  ['no list at all', {}, null],
])('%s', async (_, list, words) => {
  const usual = WINTER.map((w) => w[0]);
  vi.stubGlobal('fetch', async () => Response.json(list));
  vi.resetModules();
  const banks = await import('../../src/content/word-banks.ts');
  await import('../../src/dictation.ts');
  await vi.advanceTimersByTimeAsync(10);
  expect(banks.WINTER.map((w) => w[0])).toEqual(words ?? usual);
  if (words) expect(banks.SENT).toEqual(['יש שמש.']);
  vi.unstubAllGlobals();
});
