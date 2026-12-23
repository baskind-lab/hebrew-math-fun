/** Puts the weather in Chamonix now beside the built site (see src/cabin/weather.svelte.ts): node tools/weather.mjs. Data: Open-Meteo.com, CC BY 4.0. */
import { writeFileSync } from 'node:fs';

const answer = await fetch(
  'https://api.open-meteo.com/v1/forecast?latitude=45.92&longitude=6.87&current=temperature_2m,weather_code&timeformat=unixtime',
  { signal: AbortSignal.timeout(20_000) },
);
const { current } = await answer.json(),
  weather = { t: current?.temperature_2m, code: current?.weather_code, at: current?.time * 1000 };
// only numbers that can be true reach the site
if (!(weather.t > -40 && weather.t < 50 && Number.isInteger(weather.code) && Math.abs(Date.now() - weather.at) < 72e5))
  throw new Error(`no weather: ${JSON.stringify(weather)}`);
writeFileSync('dist/weather.json', JSON.stringify(weather));
console.log(weather);
