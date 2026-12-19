/** 🗺️ Homeland for 2nd grade: places in Israel, maps and directions, holidays, family and community, road safety, home and neighbourhood. */
import type { KMeta } from './knowledge.ts';

/** The topics (their cards and questions load later, from homeland-body.ts). */
export const HOMELAND: KMeta[] = [
  { id: 'isr', t: 'ארץ ישראל', ic: '🏞️', d: 'עָרִים, יַמִּים, הָרִים וּמִדְבָּר', skill: 'מקומות בישראל' },
  { id: 'map', t: 'מפה וכיוונים', ic: '🧭', d: 'צָפוֹן, דָּרוֹם, מִזְרָח, מַעֲרָב', skill: 'מפות וכיוונים' },
  { id: 'hol', t: 'חגים ומועדים', ic: '🎉', d: 'מִנְהָגִים, מַאֲכָלִים וְסִמְלִים', skill: 'חגים ומועדים' },
  { id: 'fam', t: 'משפחה וקהילה', ic: '👨‍👩‍👧', d: 'בְּנֵי הַמִּשְׁפָּחָה וּמִי עוֹזֵר לָנוּ', skill: 'משפחה וקהילה' },
  { id: 'road', t: 'זהירות בדרכים', ic: '🚸', d: 'חוֹצִים, הוֹלְכִים וְנוֹסְעִים בִּזְהִירוּת', skill: 'זהירות בדרכים' },
  { id: 'class', t: 'אני וכיתתי', ic: '🏫', d: 'כְּלָלֵי הַכִּתָּה, תּוֹרָנוּת וַחֲבֵרוּת', skill: 'אני וכיתתי' },
  { id: 'home', t: 'הבית והשכונה', ic: '🏘️', d: 'סוּגֵי בָּתִּים, חֲדָרִים וּמְקוֹמוֹת בַּשְּׁכוּנָה', skill: 'הבית והשכונה' },
];
