/** The room behind each subject's door: its photograph, and the same room behind the screens, a little out of focus. Made by tools/rooms.py. */
import { PART_OF } from '../content/subjects.ts';

const PICS = import.meta.glob<string>('../images/rooms/*.webp', { eager: true, import: 'default' });
const pic = (id: string) => PICS[`../images/rooms/${id}.webp`];
/** The room of a subject, or of the one it is part of; the time board is in the maths room. */
const roomOf = (id: string) => PART_OF[id] ?? (pic(id) ? id : 'math');
export const roomPic = (id: string) => pic(roomOf(id));
/** The same room out of focus: through the open door, and behind the screens. */
export const roomBehind = (id: string) => `url(${pic(`${roomOf(id)}-blurred`)})`;

/** Walks into a subject's room, or back to the cabin. */
export function enterRoom(id?: string) {
  const { style, classList } = document.documentElement;
  classList.toggle('inroom', !!id);
  if (id) style.setProperty('--room', roomBehind(id));
}
