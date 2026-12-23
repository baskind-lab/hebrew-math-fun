/** The ways in from the home screen: windows with shutters, and two doors on the floor (the screen is ui/Home.svelte). Their pictures are made by tools/woodwork.py. */
const pics = import.meta.glob<string>('../images/wood/*.webp', { eager: true, import: 'default' });
const woodPic = (name: string) => pics[`../images/wood/${name}.webp`];

export const DOORS = ['math', 'heb', 'eng', 'tanakh', 'sci', 'mol']; // time, money and thinking open from inside maths
/** These stand on the floor; the others are windows. */
export const FLOOR_DOORS = ['sci', 'mol'];
/** A subject's door, or its pair of shutters. */
export const doorPic = (id: string) => woodPic(`${FLOOR_DOORS.includes(id) ? 'door' : 'shutters'}-${id}`);
/** What jumps out when a subject's door opens. */
export const POP: Record<string, string[]> = {
  math: ['1', '2', '3', '+', '−', '×', '=', '7'],
  heb: ['א', 'ב', 'ג', 'ד', 'ה', 'ש', 'ל', 'מ'],
  eng: ['A', 'B', 'C', 'D', 'E', 'F', 'a', 'b'],
  tanakh: ['📜', '🌈', '🕊️', '🌳', '⭐', '🚢'],
  sci: ['🔬', '🧪', '⚛️', '🌱', '🔭', '🦋'],
  mol: ['🗺️', '🧭', '🏔️', '🌊', '🌴', '🏜️'],
};
