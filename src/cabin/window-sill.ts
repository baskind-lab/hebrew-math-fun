/** What stands on the sill of the home screen's window: something of the season, or of a holiday that is near. Pictures by tools/window-sill.mjs. */
import { outside } from './weather.svelte.ts';

const PICS = import.meta.glob<string>('../images/sill/*.webp', { eager: true, import: 'default' });
/** The Hebrew dates each holiday's thing is put out on (in a leap year Purim is in the second Adar), and for how many days. */
const HOLIDAYS: [thing: string, from: string[], days: number][] = [
  ['newyear', ['25 Elul'], 8],
  ['hanukkah', ['25 Kislev'], 8],
  ['shevat', ['11 Shevat'], 6],
  ['purim', ['9 Adar', '9 Adar II'], 7],
];
const hebrew = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' });

/** Today's thing and its picture, and which day of its holiday it is (0 for a season). A Hebrew day begins in the evening before. */
export function onSill(now = new Date()): { thing: string; pic: string; day: number } {
  const hours = now.getHours() < 17 ? 0 : 24;
  for (let back = 0; back < 8; back++) {
    const date = hebrew.format(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back, 12 + hours));
    for (const [thing, from, days] of HOLIDAYS)
      if (back < days && from.includes(date))
        return { thing, pic: PICS[`../images/sill/${thing}.webp`]!, day: back + 1 };
  }
  const thing = outside(now).looks;
  return { thing, pic: PICS[`../images/sill/${thing}.webp`]!, day: 0 };
}
