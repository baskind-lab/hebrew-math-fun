// @vitest-environment happy-dom
/** What stands on the window sill: the season's thing, or a holiday's by the Hebrew calendar. */
import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { onSill } from '../../src/cabin/window-sill.ts';

it.each([
  ['2026-12-23T12:00', 'winter', 0],
  ['2027-04-10T12:00', 'spring', 0],
  ['2026-07-10T12:00', 'summer', 0],
  ['2026-10-20T12:00', 'autumn', 0],
  // the first candle is lit in the evening, and the eighth stands until the next one
  ['2026-12-04T16:00', 'winter', 0],
  ['2026-12-04T18:00', 'hanukkah', 1],
  ['2026-12-05T10:00', 'hanukkah', 1],
  ['2026-12-05T18:00', 'hanukkah', 2],
  ['2026-12-12T10:00', 'hanukkah', 8],
  ['2026-12-12T18:00', 'winter', 0],
  ['2026-09-12T10:00', 'newyear', 6],
  ['2027-01-23T10:00', 'shevat', 5],
  ['2026-03-03T10:00', 'purim', 6],
  // a leap year: not in the first Adar
  ['2027-02-21T10:00', 'winter', 0],
  ['2027-03-23T10:00', 'purim', 6],
])('%s: %s, day %i', (at, thing, day) => {
  expect(onSill(new Date(at))).toMatchObject({ thing, day });
});
it('every thing has a picture, and every picture is used', () => {
  const seen = new Set<string>();
  for (let d = 0; d < 366; d++) {
    const { thing, pic } = onSill(new Date(2026, 0, 1 + d, 12));
    expect(pic, thing).toContain(thing);
    seen.add(`${thing}.webp`);
  }
  expect([...seen].toSorted()).toEqual(readdirSync('src/images/sill').toSorted());
});
