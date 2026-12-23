/** Visitors on the home screen: now and then someone flies past, hangs from the roof or peeks in from the side. */
import { still } from '../core.ts';
import { rnd, shuffle } from '../util.ts';

/** Each visit (visitors3d.ts), and the side it goes to: 1 left, -1 right. */
const WHO: [name: string, side: number][] = [
  ['dragon', 1],
  ['witch', 1],
  ['carpet', -1],
  ['balloon', -1],
  ['roof', 1],
  ['side', 1],
  ['side', -1],
];
let queue: typeof WHO = [],
  guest: HTMLElement | undefined;

/** Everyone comes once before anyone comes again. */
function visit() {
  setTimeout(visit, rnd(18, 28) * 1000);
  if (guest || document.hidden || still() || !document.querySelector('.doors')) return;
  if (!queue.length) queue = shuffle(WHO);
  const [name, side] = queue.pop()!,
    el = document.createElement('div');
  el.id = 'visitor';
  el.className = `${name} ${side > 0 ? 'west' : 'east'}`;
  el.setAttribute('aria-hidden', 'true');
  el.addEventListener('animationend', leave);
  document.body.append((guest = el));
  void import('./visitors3d.ts')
    .then((v) => v.play(el, name, side))
    .catch(() => false)
    .then((came) => came || guest !== el || leave());
}
function leave() {
  guest?.remove();
  guest = undefined;
}
addEventListener('hashchange', leave);
setTimeout(visit, 4000);
