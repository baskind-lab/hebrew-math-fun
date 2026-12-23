/** 🚪 An old barn door: the latch, then the hinges. Made from Kenney's "RPG Audio" recordings (CC0). */
import { play } from '../core.ts';
import file from './door-creak.mp3';

let sound: Promise<AudioBuffer> | undefined;
export const creak = () =>
  play((ac) => {
    sound ??= fetch(file)
      .then((r) => r.arrayBuffer())
      .then((b) => ac.decodeAudioData(b));
    sound
      .then((buffer) => {
        const source = ac.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = 0.92 + Math.random() * 0.16; // no two doors are alike
        source.connect(ac.destination);
        source.start();
      })
      .catch(() => (sound = undefined)); // not heard this time: tried again at the next door
  });
