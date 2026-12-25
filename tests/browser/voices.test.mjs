// How the recordings sound: each can be played, is as loud as the others, is not distorted, starts at once and is not cut at its end.
// What they say is checked when they are made (tools/voice.py).
import { readdirSync } from 'node:fs';
import { expect, test } from './site.mjs';

/** What is wrong with a recording. The sound is looked at in pieces of 1/50 of a second. */
const listen = async (files) => {
  const RATE = 16_000,
    PIECE = RATE / 50,
    HUSH = 0.03; // of its loudest moment
  const player = new OfflineAudioContext(1, 1, RATE),
    wrong = [];
  const check = async (file) => {
    const sound = (await player.decodeAudioData(await (await fetch(`voice/${file}`)).arrayBuffer())).getChannelData(0),
      loud = [];
    let distorted = 0;
    for (let i = 0; i + PIECE <= sound.length; i += PIECE) {
      let sum = 0;
      for (const x of sound.subarray(i, i + PIECE)) {
        sum += x * x;
        if (Math.abs(x) > 0.985) distorted++;
      }
      loud.push(Math.sqrt(sum / PIECE));
    }
    const most = Math.max(...loud),
      heard = (l) => l > most * HUSH,
      speech = loud.filter((l) => l > most / 10),
      volume = 20 * Math.log10(Math.sqrt(speech.reduce((s, l) => s + l * l, 0) / speech.length)),
      [first, last] = [loud.findIndex(heard), loud.findLastIndex(heard)];
    const faults = {
      'too short or too long': loud.length < 20 || loud.length > 600,
      'too quiet': volume < -20.5,
      'too loud': volume > -7,
      distorted: distorted > 10,
      'starts late': first > 20,
      'is cut at its end': last === loud.length - 1,
    };
    for (const what in faults) if (faults[what]) wrong.push(`${file} ${what}`);
  };
  const lane = async (queue) => {
    for (const file of queue) await check(file).catch((e) => wrong.push(`${file} ${e.message}`));
  };
  const queue = files.values();
  await Promise.all(Array.from({ length: 24 }, () => lane(queue)));
  return wrong;
};

test.setTimeout(240_000);
test('the recordings sound as they should', async ({ page }) => {
  const files = readdirSync('dist/voice');
  expect(files.length).toBeGreaterThan(1000);
  await page.goto('');
  expect(await page.evaluate(listen, files)).toEqual([]);
});
