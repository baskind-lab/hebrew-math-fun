/** The home screen's doors (the screen is ui/Home.svelte). Their pictures are made by tools/wood.py. */
const pics = import.meta.glob<string>('./wood/*.webp', { eager: true, import: 'default' });
/** The picture of a subject's door, or of the `fence` it is a gate in. */
export const doorPic = (id: string) => pics[`./wood/${id}.webp`];

export const DOORS = ['math', 'heb', 'eng', 'tanakh', 'sci', 'mol']; // time, money and thinking open from inside maths
/** What jumps out when a subject's door opens. */
export const POP: Record<string, string[]> = {
  math: ['1', '2', '3', '+', '−', '×', '=', '7'],
  heb: ['א', 'ב', 'ג', 'ד', 'ה', 'ש', 'ל', 'מ'],
  eng: ['A', 'B', 'C', 'D', 'E', 'F', 'a', 'b'],
  tanakh: ['📜', '🌈', '🕊️', '🌳', '⭐', '🚢'],
  sci: ['🔬', '🧪', '⚛️', '🌱', '🔭', '🦋'],
  mol: ['🗺️', '🧭', '🏔️', '🌊', '🌴', '🏜️'],
};
