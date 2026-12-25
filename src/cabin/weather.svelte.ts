/**
 * The weather outside the cabin is the real one in Chamonix, a town of wooden cabins in the Alps. GitHub asks for it and puts it
 * beside the site (tools/weather.mjs); the phone asks nobody but this site. Without it the season follows the calendar.
 */
import { lightAt, season } from '../util.ts';

/** Degrees outside, the kind of weather by its WMO number, and when it was measured. */
export interface Weather {
  t: number;
  code: number;
  at: number;
}
const DAY = 864e5;
const read = (text: string | null): Weather | undefined => {
  try {
    const w = JSON.parse(text!) as Weather;
    return [w.t, w.code, w.at].every(Number.isFinite) ? w : undefined;
  } catch {
    return undefined;
  }
};
let known = $state(read(localStorage.getItem('weather')));

/** The light of the hour; effects.ts keeps it. */
export const sky = $state({ light: lightAt() });

/** What is seen through the window and felt in the room: the season it looks like, what falls, and how hot it is. */
export function outside(now = new Date(), w = known) {
  if (!w || Math.abs(+now - w.at) > DAY) {
    const looks = season(now);
    return { looks, snow: looks === 'winter', rain: looks === 'autumn' && now.getDate() % 3 === 0, hot: undefined }; // some autumn days are wet
  }
  const snow = (w.code > 70 && w.code < 78) || w.code === 85 || w.code === 86,
    warming = now.getMonth() > 0 && now.getMonth() < 7,
    looks = snow || w.t < 4 ? 'winter' : w.t >= 20 ? 'summer' : warming ? 'spring' : 'autumn';
  return { looks, snow, rain: !snow && w.code > 50, hot: w.t >= 25 ? Math.round(w.t) : undefined } as const;
}
/** Asks the site what the weather is now; what was known stays when there is no network. */
export async function lookOutside() {
  try {
    const r = await fetch('weather.json'),
      text = r.ok ? await r.text() : null,
      w = read(text);
    if (!w) return;
    known = w;
    localStorage.setItem('weather', text!);
  } catch {}
}
