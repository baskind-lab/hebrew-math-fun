// @vitest-environment happy-dom
/** What the real weather makes of the window and the room. */
import { afterEach, expect, it, vi } from 'vitest';
import { lookOutside, outside } from '../../src/cabin/weather.svelte.ts';

const at = (day: string) => new Date(`${day}T12:00:00`),
  on = (day: string, t: number, code = 0) => outside(at(day), { t, code, at: +at(day) - 36e5 });
afterEach(() => vi.unstubAllGlobals());

it.each([
  ['snow', '2026-01-10', -3, 73, { looks: 'winter', snow: true, rain: false, hot: undefined }],
  ['snow late in spring', '2026-04-20', 5, 85, { looks: 'winter', snow: true, rain: false, hot: undefined }],
  ['a cold clear day', '2026-01-10', 3.9, 0, { looks: 'winter', snow: false, rain: false, hot: undefined }],
  ['rain in spring', '2026-04-20', 12, 61, { looks: 'spring', snow: false, rain: true, hot: undefined }],
  ['a cool day in October', '2026-10-20', 12, 3, { looks: 'autumn', snow: false, rain: false, hot: undefined }],
  ['snow from its first kind', '2026-07-20', 6, 71, { looks: 'winter', snow: true, rain: false, hot: undefined }],
  ['snow to its last kind', '2026-07-20', 6, 77, { looks: 'winter', snow: true, rain: false, hot: undefined }],
  ['a heavy snow shower', '2026-07-20', 6, 86, { looks: 'winter', snow: true, rain: false, hot: undefined }],
  ['a rain shower', '2026-07-20', 12, 80, { looks: 'spring', snow: false, rain: true, hot: undefined }],
  ['4 degrees', '2026-02-10', 4, 0, { looks: 'spring', snow: false, rain: false, hot: undefined }],
  ['a mild day in January', '2026-01-10', 8, 0, { looks: 'autumn', snow: false, rain: false, hot: undefined }],
  ['a mild day in August', '2026-08-10', 15, 0, { looks: 'autumn', snow: false, rain: false, hot: undefined }],
  ['a warm day', '2026-07-20', 20, 0, { looks: 'summer', snow: false, rain: false, hot: undefined }],
  ['a hot day', '2026-07-20', 29.6, 1, { looks: 'summer', snow: false, rain: false, hot: 30 }],
  ['a storm on a hot day', '2026-07-20', 25, 95, { looks: 'summer', snow: false, rain: true, hot: 25 }],
] as const)('%s', (_, day, t, code, seen) => expect(on(day, t, code)).toEqual(seen));
it('follows the calendar when the weather is unknown or old', () => {
  expect(outside(at('2026-01-10'), undefined)).toMatchObject({ looks: 'winter', snow: true });
  expect(outside(at('2026-10-09'), undefined)).toMatchObject({ looks: 'autumn', snow: false, rain: true });
  expect(outside(at('2026-10-10'), undefined)).toMatchObject({ looks: 'autumn', rain: false });
  expect(outside(at('2026-07-09'), undefined)).toMatchObject({ looks: 'summer', snow: false, rain: false });
  expect(outside(at('2026-01-10'), { t: 30, code: 0, at: +at('2026-01-08') })).toMatchObject({ looks: 'winter' });
});
it('remembers what the site told, and nothing that is not weather', async () => {
  const tell = (text: string, ok = true) =>
    vi.stubGlobal('fetch', async () => new Response(text, { status: ok ? 200 : 404 }));
  const hot = JSON.stringify({ t: 31, code: 0, at: Date.now() });
  tell(hot);
  await lookOutside();
  expect(outside().hot).toBe(31);
  for (const [text, ok] of [
    ['<html>', false],
    ['{"t":"hot"}', true],
    ['{"t":9}', true],
    ['null', true],
  ] as const) {
    tell(text, ok);
    await lookOutside();
  }
  expect(outside().hot).toBe(31);
  expect(localStorage.getItem('weather')).toBe(hot);
});
