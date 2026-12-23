/** 🎈 The visits of the home screen in 3D: who comes, on what, and how they move. The way across the screen is in effects.css. */
import { me } from '../core.ts';
import type { Lump, Vec } from './clay.ts';
import { DRAGON, dragonPoses } from './dragon3d.ts';
import { HEROES } from './heroes.ts';
import { REST, friend, poses, ring, stick } from './friends3d.ts';
import { type Model, type Pieces, type Pose, type Poses, model, paint, roll, sheet } from './character3d.ts';
import { one } from '../util.ts';

const WOOD = '#a06a3c',
  STRAW = '#e2b75a';
const BROOM: Pieces = {
  broom: {
    lumps: [
      stick(WOOD, [0, -0.36, 1.15], [0, -0.42, -0.75], 0.04, 0.05),
      ...Array.from({ length: 22 }, (_, i): Lump => {
        const a = i * 2.4,
          r = 0.24 * Math.sqrt((i + 0.5) / 22);
        return stick(
          i % 3 ? STRAW : '#c9963c',
          [r * 0.25 * Math.cos(a), -0.42 + r * 0.25 * Math.sin(a), -0.7],
          [r * Math.cos(a), -0.44 + r * Math.sin(a), -1.4 - (i % 4) * 0.05],
          0.035,
          0.014,
          { k: 0.01 },
        );
      }),
      stick('#8a3424', [0, -0.42, -0.72], [0, -0.42, -0.8], 0.1, 0.11),
    ],
    step: 0.026,
  },
};
const CARPET: Pieces = {
  carpet: {
    lumps: Array.from({ length: 21 }, (_, i): Lump => {
      const z = (i / 20 - 0.5) * 2.1,
        y = -0.5 + 0.07 * Math.sin(i * 0.75),
        edge = i < 2 || i > 18;
      return stick(
        edge ? '#f0c65c' : ['#a8302f', '#a8302f', '#2c6e86', '#e8b54a'][i % 4]!,
        [-0.72, y, z],
        [0.72, y, z],
        0.062,
        0.062,
        { k: 0.04 },
      );
    }).concat(
      [-1.1, 1.1].flatMap((z) =>
        Array.from({ length: 11 }, (_, i): Lump =>
          stick('#f7e6bd', [-0.7 + i * 0.14, -0.5, z], [-0.7 + i * 0.14, -0.54, z * 1.13], 0.026, 0.018),
        ),
      ),
    ),
    step: 0.032,
    gloss: 0,
  },
};
const GORES = ['#d6453d', '#fff1d2', '#2f86b8', '#fff1d2'];
const BALLOON: Pieces = {
  cloth: {
    lumps: Array.from({ length: 12 }, (_, i): Lump[] => {
      const a = (i / 12) * 2 * Math.PI,
        at = (r: number, y: number): Vec => [r * Math.cos(a), y, r * Math.sin(a)],
        c = GORES[i % 4]!;
      return [
        { c, a: at(0.62, 2.75), s: [0.52, 1.02, 0.52], k: 0.03 },
        stick(c, at(0.72, 2.35), at(0.24, 1.55), 0.32, 0.09, { k: 0.03 }),
      ];
    }).flat(),
    step: 0.06,
    gloss: 0.35,
  },
  basket: {
    lumps: [
      ...[-0.72, -0.6, -0.48, -0.36, -0.24].flatMap((y, i) =>
        ring(i % 2 ? '#9c6530' : '#c08848', [0, y, 0], 0.5 + i * 0.02, 0.5 + i * 0.02, 0.072, { k: 0.01 }, 14),
      ),
      ...ring('#7d4a22', [0, -0.13, 0], 0.6, 0.6, 0.07, { k: 0.01 }, 14),
      ...ring('#7d4a22', [0, 1.5, 0], 0.3, 0.3, 0.05, { k: 0.01 }, 14),
      ...[0.8, 2.35, 3.93, 5.5].map((a) =>
        stick(
          '#e9cf9c',
          [0.6 * Math.cos(a), -0.13, 0.6 * Math.sin(a)],
          [0.3 * Math.cos(a), 1.5, 0.3 * Math.sin(a)],
          0.022,
        ),
      ),
    ],
    step: 0.034,
    gloss: 0,
  },
};

/** One moment of a visit: where everything is, and what each model does. */
type Moment = [whole: Pose, ...Poses[]];
interface Visit {
  w: number;
  h: number;
  zoom: number;
  cast: () => Promise<Model | undefined>[];
  /** `s` seconds into the visit; `side` is 1 when it goes left and -1 when it goes right */
  at: (s: number, side: number) => Moment;
}
/** A smooth step from 0 to 1 while `t` goes from `a` to `b`. */
const ease = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
/** Flying in, a stop to wave at the child, a full turn, and on. */
const flight = (s: number, side: number) => {
  const stay = ease(2.6, 3.6, s) - ease(7.6, 8.4, s);
  return {
    stay,
    wave: ease(3.8, 4.3, s) - ease(6, 6.5, s),
    yaw: side * (-1.05 * (1 - stay) + ease(6.5, 8, s) * 2 * Math.PI) + 0.12 * Math.sin(s * 1.3) * stay,
  };
};
/** Someone from the woods, not the one the child plays as. */
const anyone = () => friend(one(HEROES.filter((h) => h.id !== 'witch' && me()?.avatar !== `h:${h.id}`)).id);
const peek = (s: number) => ({
  ...REST,
  look: [Math.sin(s * 1.9) * 0.7, 0] as [number, number],
  wave: ease(2.2, 2.6, s) - ease(4.2, 4.6, s),
});

const VISITS: Record<string, Visit> = {
  dragon: {
    w: 200,
    h: 200,
    zoom: 0.62,
    cast: () => [model('dragon', () => DRAGON)],
    at: (s, side) => {
      const { stay, wave, yaw } = flight(s, side);
      return [{ turn: [0, yaw, 0], move: [0, -0.22, 0] }, dragonPoses(s, stay, wave)];
    },
  },
  witch: {
    w: 210,
    h: 210,
    zoom: 0.6,
    cast: () => [friend('witch'), model('broom', () => BROOM)],
    at: (s, side) => {
      const { stay, wave, yaw } = flight(s, side);
      return [
        {
          turn: [0.08 * Math.sin(s * 2.6), yaw + 0.5 * stay * side, 0.05 * Math.sin(s * 2)],
          move: [0, -0.5 + 0.05 * Math.sin(s * 3), 0],
        },
        { ...poses(s, { ...REST, wave, look: [-0.8 * stay * side, 0] }), legs: { turn: [-0.5, 0, 0] } },
        {},
      ];
    },
  },
  carpet: {
    w: 200,
    h: 200,
    zoom: 0.64,
    cast: () => [anyone(), model('carpet', () => CARPET)],
    at: (s, side) => {
      const { wave, yaw } = flight(s, side);
      return [
        {
          turn: [0.16 + 0.07 * Math.sin(s * 2.6), yaw, 0.06 * Math.sin(s * 2)],
          move: [0, -0.4 + 0.05 * Math.sin(s * 3), 0],
        },
        { ...poses(s, { ...REST, wave }), legs: { turn: [-1.35, 0, 0], move: [0, 0.02, 0] } },
        {},
      ];
    },
  },
  balloon: {
    w: 190,
    h: 260,
    zoom: 0.385,
    cast: () => [anyone(), model('balloon', () => BALLOON)],
    at: (s, side) => [
      { turn: [0.06, side * -0.35 + 0.5 * Math.sin(s * 0.7), 0.05 * Math.sin(s * 1.5)], move: [0, -1.52, 0] },
      poses(s, { ...REST, look: [side * 0.3, 0], wave: flight(s, side).wave }),
      {},
    ],
  },
  roof: {
    w: 130,
    h: 130,
    zoom: 0.82,
    cast: () => [anyone()],
    at: (s) => [{ turn: [0, 0, Math.PI + 0.1 * Math.sin(s * 2.2)], move: [0, 0.8, 0] }, poses(s, peek(s))],
  },
  side: {
    w: 130,
    h: 130,
    zoom: 0.82,
    cast: () => [anyone()],
    at: (s, side) => [
      { turn: [0, 0, side * (1.05 + 0.08 * Math.sin(s * 2))], move: [side * 0.55, -0.4, 0] },
      poses(s, peek(s)),
    ],
  },
};

/** Plays a visit inside `el`; false if this phone has no 3D. */
export async function play(el: HTMLElement, name: string, side: number): Promise<boolean> {
  const { w, h, zoom, cast, at } = VISITS[name]!,
    models = await Promise.all(cast());
  if (!models.every((m) => m)) return false;
  const c = sheet(w, h);
  el.style.width = `${w}px`;
  el.append(c);
  const [way] = c.getAnimations();
  roll(
    c,
    () => {
      const [whole, ...p] = at(Number(way?.currentTime ?? 0) / 1000, side);
      return paint(
        c,
        zoom,
        whole,
        models.map((m, i) => [m!, p[i]!]),
      );
    },
    () => way?.finish(), // and the visit is over
  );
  return true;
}
