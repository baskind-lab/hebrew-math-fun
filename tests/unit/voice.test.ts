// @vitest-environment happy-dom
/** Reading aloud: the recorded voice where there is one, the device's voice for the rest. */
import { readdirSync } from 'node:fs';
import { beforeEach, expect, it, vi } from 'vitest';
import recorded from '../../src/device/recorded.json';
import { fingerprint } from '../../src/util.ts';
import { hush, sentences, speak } from '../../src/device/voice.ts';

const said = vi.fn(), // by the device
  start = vi.fn(),
  stop = vi.fn(),
  fetched = vi.fn();
vi.stubGlobal('speechSynthesis', { speak: said, cancel() {} });
vi.stubGlobal(
  'SpeechSynthesisUtterance',
  class {
    constructor(public text: string) {}
  },
);
vi.stubGlobal(
  'AudioContext',
  class {
    state = 'running';
    currentTime = 0;
    decodeAudioData = async () => ({ duration: 1 });
  },
);
vi.stubGlobal(
  'AudioBufferSourceNode',
  class {
    connect() {}
    start = start;
    stop = stop;
  },
);
vi.stubGlobal('fetch', fetched);
beforeEach(() => {
  vi.clearAllMocks();
  fetched.mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) });
});

it('every recording on the list is there, and no other', () => {
  const files = readdirSync('public/voice');
  expect(files.filter((f) => !/^\w+\.ogg$/.test(f))).toEqual([]);
  expect(files.map((f) => f.slice(-9, -4)).toSorted()).toEqual(recorded.match(/.{5}/g));
});
it('reads a text sentence by sentence', () => {
  expect(sentences('יֵשׁ 3. בָּאוּ עוֹד 2! כַּמָּה?')).toEqual(['יֵשׁ 3.', 'בָּאוּ עוֹד 2!', 'כַּמָּה?']);
});
it('plays recorded sentences one after the other', async () => {
  await speak('כמה יש ביחד? 7');
  expect(fetched.mock.calls.flat()).toEqual(['כמה יש ביחד?', '7'].map((t) => `voice/${fingerprint(t)}.ogg`));
  expect(start.mock.calls.flat()).toEqual([0, 1.25]);
  expect(said).not.toHaveBeenCalled();
});
it('plays recorded English', async () => {
  await speak('cat', 'en');
  expect(fetched).toHaveBeenCalledExactlyOnceWith(`voice/${fingerprint('cat')}.ogg`);
  expect(said).not.toHaveBeenCalled();
});
it.each([
  ['a sentence with no recording', 'כמה יש ביחד? משפט שאין לו הקלטה.', 'he'],
  ['English with no recording', 'a word nobody recorded', 'en'],
])("the device's voice reads %s", async (_, text, lang) => {
  await speak(text, lang);
  expect(said).toHaveBeenCalledWith(expect.objectContaining({ text }));
  expect(start).not.toHaveBeenCalled();
});
it("the device's voice reads when a recording cannot be fetched", async () => {
  fetched.mockRejectedValue(new Error('offline'));
  await speak('כמה יש ביחד?');
  expect(said).toHaveBeenCalledOnce();
});
it('stops when hushed, also before the recording arrived', async () => {
  await speak('כמה יש ביחד?');
  hush();
  expect(stop).toHaveBeenCalledOnce();
  const late = speak('כמה יש ביחד?');
  hush();
  await late;
  expect(start).toHaveBeenCalledOnce();
  expect(said).not.toHaveBeenCalled();
});
