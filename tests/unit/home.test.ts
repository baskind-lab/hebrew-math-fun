// @vitest-environment happy-dom
/** What the home screen is built of: every door has its picture, a room of its own, and the fire is one round without a gap. */
import { expect, it } from 'vitest';

await import('./quiet-app.ts');
const { DOORS, POP, doorPic } = await import('../../src/cabin/home-doors.ts');
const { enterRoom, roomBehind, roomPic } = await import('../../src/cabin/rooms.ts');
const { SUBJECTS } = await import('../../src/content/subjects.ts');
const { burn } = await import('../../src/cabin/fire.ts');

it('every door has a picture, a room of its own and things that jump out', () => {
  expect(new Set(DOORS.map(doorPic)).size).toBe(DOORS.length);
  expect(new Set(DOORS.map(roomBehind)).size).toBe(DOORS.length);
  for (const id of DOORS) expect(doorPic(id), id).toBeTruthy();

  for (const id of DOORS) expect(POP[id]?.length, id).toBeGreaterThan(5);
});
it('every subject has a room, and a part of a subject shares its room', () => {
  for (const { id } of SUBJECTS) expect(roomPic(id), id).toBeTruthy();
  for (const part of ['fin', 'logic', 'time']) expect(roomPic(part)).toBe(roomPic('math'));
});
it('a room stays until the child is back in the cabin', () => {
  const { classList, style } = document.documentElement;
  enterRoom('sci');
  expect(classList.contains('inroom')).toBe(true);
  expect(style.getPropertyValue('--room')).toBe(roomBehind('sci'));
  enterRoom();
  expect(classList.contains('inroom')).toBe(false);
});
it('the fire burns in every one of its pictures, and none is much brighter than another', () => {
  const drawn: number[] = [];
  const canvas = {
    getContext: () => ({
      createRadialGradient: () => ({ addColorStop() {} }),
      translate: (_: number, y: number) => drawn.push(y),
      save() {},
      restore() {},
      beginPath() {},
      rect() {},
      clip() {},
      ellipse() {},
      fill() {},
    }),
  } as unknown as HTMLCanvasElement;
  burn(canvas);
  const tall = canvas.height / 32,
    counts = Array.from({ length: 32 }, (_, i) => drawn.filter((y) => y === i * tall).length);
  expect(Math.min(...counts)).toBeGreaterThan(60);
  expect(Math.max(...counts)).toBeLessThan(2 * Math.min(...counts));
});
