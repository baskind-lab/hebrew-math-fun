/** 🔬 Science for 2nd grade: materials, animals, plants, the body and senses, water and weather, the sky, the environment. */
import type { KMeta } from './knowledge.ts';

/** The topics (their cards and questions load later, from science-body.ts). */
export const SCIENCE: KMeta[] = [
  { id: 'life', t: 'חי, צומח ודומם', ic: '🌱', d: 'מָה מְאַפְיֵן יְצוּר חַי', skill: 'חי, צומח ודומם' },
  { id: 'mat', t: 'חומרים', ic: '🪵', d: 'עֵץ, מַתֶּכֶת, זְכוּכִית, בַּד', skill: 'חומרים ותכונות' },
  { id: 'ani', t: 'בעלי חיים', ic: '🐾', d: 'יוֹנְקִים, עוֹפוֹת, דָּגִים, זוֹחֲלִים, חֲרָקִים', skill: 'קבוצות של בעלי חיים' },
  { id: 'plant', t: 'צמחים', ic: '🌱', d: 'שֹׁרֶשׁ, גִּבְעוֹל, עָלִים, פֶּרַח, פְּרִי', skill: 'חלקי הצמח' },
  { id: 'body', t: 'הגוף והחושים', ic: '👁️', d: 'חֲמֵשֶׁת הַחוּשִׁים וּבְרִיאוּת', skill: 'החושים והגוף' },
  { id: 'water', t: 'מים ומזג אוויר', ic: '🌦️', d: 'קֶרַח, מַיִם, אֵדִים וְעוֹנוֹת', skill: 'מים, מזג אוויר ועונות' },
  { id: 'sky', t: 'שמש, ירח וכוכבים', ic: '🌙', d: 'יוֹם וְלַיְלָה, הַיָּרֵחַ וְהַצֵּל', skill: 'כדור הארץ והשמיים' },
  { id: 'env', t: 'שומרים על הסביבה', ic: '♻️', d: 'מִחְזוּר וְחִסָּכוֹן', skill: 'שמירה על הסביבה' },
];
