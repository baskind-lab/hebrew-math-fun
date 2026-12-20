/**
 * A place for a 3D solid: shows the flat drawing at once, and swaps in the turning 3D solid
 * (solids3d.ts, with Three.js) when the browser has WebGL. Three.js loads only then.
 */
import { still } from './core.ts';

export type Solid = 'cube' | 'box' | 'pyramid' | 'cylinder' | 'sphere' | 'cone';

/** The slot; `flat` is what shows until (or instead of) the 3D solid. */
export const solidSlot = (kind: Solid, flat: string) =>
  `<div class="solid3d" data-solid="${kind}" title="מסובבים עם האצבע">${flat}</div>`;

let gl: boolean | undefined;
const hasGL = () => (gl ??= !!document.createElement('canvas').getContext('webgl2'));

/** Turns every slot inside `root` into a 3D solid. */
export function hydrateSolids(root: HTMLElement) {
  const slots = [...root.querySelectorAll<HTMLElement>('.solid3d:not(.on)')];
  if (!slots.length || !hasGL()) return;
  void import('./solids3d.ts').then((m) => {
    for (const el of slots)
      if (el.isConnected) {
        el.classList.add('on');
        m.mountSolid(el, el.dataset.solid as Solid, still());
      }
  });
}
