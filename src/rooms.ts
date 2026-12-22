/** The room behind each subject's door: its photograph, and the same room behind the screens, a little out of focus. Made by tools/rooms.py. */
import { PART_OF } from './subjects.ts';

const PICS = import.meta.glob<string>('./rooms/*.webp', { eager: true, import: 'default' });
const pic = (id: string) => PICS[`./rooms/${id}.webp`];
/** The room of a subject, or of the one it is part of; the time board is in the maths room. */
const roomOf = (id: string) => PART_OF[id] ?? (pic(id) ? id : 'math');
export const roomPic = (id: string) => pic(roomOf(id));

/** Walks into a subject's room, or back to the cabin. */
export function enterRoom(id?: string) {
  const { style, classList } = document.documentElement;
  classList.toggle('inroom', !!id);
  if (id) style.setProperty('--room', `url(${pic(`${roomOf(id)}-far`)})`);
}
