/**
 * ⚖️ A pair of scales on a wooden stand. What is put on them falls, rolls and piles up (Matter.js), and the beam swings until it
 * rests: level only when both sides weigh the same.
 */
import type { Bodies, Body } from 'matter-js';
import hessian from '../images/textures/hessian.webp';
import pine from '../images/textures/pine-horizontal.webp';
import { still } from '../core.ts';

/** Something on a pan: what it weighs, and how it looks: a picture, a sack, or else a brass weight with its number. */
export interface Load {
  v: number;
  pic?: string;
  /** what is written on the sack */
  sack?: string;
}
type Matter = { Bodies: typeof Bodies; Body: typeof Body } & typeof import('matter-js');

/** The drawing's size; the pin the beam turns on, half the beam, how far the pans hang and half of a pan. */
export const [W, H] = [360, 236];
const [X, Y, ARM, DROP, PAN] = [W / 2, 40, 110, 128, 62];
const STEP = 1000 / 60;

const sizeOf = ({ pic, sack }: Load) => (pic ? 27 : sack ? 58 : 38);

/** The pans, what is on them, and the beam: everything but the drawing. */
export function newScales({ Bodies, Body, Composite, Engine }: Matter) {
  const engine = Engine.create(),
    things = new Map<Load, Body>();
  /** A floor, and walls that are not drawn: nothing falls off. */
  const pans = [-1, 1].map((side) => {
    const x = X + side * ARM,
      solid = { isStatic: true, friction: 0.9 },
      parts = [
        Bodies.rectangle(x, Y + DROP + 20, PAN * 2 + 40, 40, solid),
        Bodies.rectangle(x - PAN - 20, Y + DROP - 160, 40, 400, solid),
        Bodies.rectangle(x + PAN + 20, Y + DROP - 160, 40, 400, solid),
      ];
    Composite.add(engine.world, parts);
    return { side, parts, load: 0, y: Y + DROP };
  });
  /** How far the beam leans to the left, in radians, and how fast it turns. */
  let lean = 0,
    speed = 0;
  /** Where it comes to rest: the heavier side is lower, also when the difference is small. */
  const rest = () => {
    const [left, right] = pans.map((p) => p.load) as [number, number],
      more = left - right;
    return more && Math.sign(more) * (0.05 + (0.17 * Math.abs(more)) / Math.max(left, right));
  };
  return {
    things,
    pans,
    lean: () => lean,
    /** Puts on each pan what is not there yet, and takes off what is no more. */
    show(...sides: [left: Load[], right: Load[]]) {
      const all = new Set(sides.flat());
      for (const [load, body] of things)
        if (!all.has(load)) {
          Composite.remove(engine.world, body);
          things.delete(load);
        }
      sides.forEach((loads, i) => {
        const { side } = pans[i]!;
        pans[i]!.load = loads.reduce((sum, { v }) => sum + v, 0);
        loads
          .filter((load) => !things.has(load))
          .forEach((load, n) => {
            const size = sizeOf(load),
              x = X + side * ARM + (((n * 37) % 60) - 30) * (load.sack ? 0.2 : 0.8),
              y = Y - n * size,
              how = { restitution: 0.25, friction: 0.6, density: 0.002 },
              body = load.pic
                ? Bodies.circle(x, y, size / 2, how)
                : Bodies.rectangle(x, y, size * 0.9, size, { ...how, chamfer: { radius: 5 } });
            if (!load.pic) Body.setInertia(body, body.inertia * 8); // stands on its base
            Composite.add(engine.world, body);
            things.set(load, body);
          });
      });
    },
    /** One moment of 1/60 second. True when all is at rest. */
    step() {
      speed = (speed + (rest() - lean) * 0.012) * 0.95;
      lean += speed;
      for (const pan of pans) {
        const y = Y + DROP - pan.side * Math.sin(lean) * ARM;
        for (const part of pan.parts) Body.setPosition(part, { x: part.position.x, y: part.position.y + y - pan.y });
        pan.y = y;
      }
      Engine.update(engine, STEP);
      return Math.abs(speed) + Math.abs(rest() - lean) < 0.0005 && [...things.values()].every((b) => b.speed < 0.15);
    },
  };
}

/* ---------- the drawing: lit from the top left, like the rest of the cabin ---------- */
const picture = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};
function painter(c: CanvasRenderingContext2D, wood: CanvasPattern, cloth: CanvasPattern) {
  /** Colours from one place to another. */
  const blend = (x0: number, y0: number, x1: number, y1: number, ...colors: string[]) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  };
  const brass = (x0: number, x1: number) => blend(x0, 0, x1, 0, '#8a5a12', '#ffe9a0', '#d9a02c', '#7a4c0c');
  /** Something of a material: its colour, its grain and its shade. */
  function solid(shape: Path2D, color: string, grain: CanvasPattern, shade: CanvasGradient) {
    c.save();
    c.shadowColor = 'rgba(30,12,0,.5)';
    c.shadowBlur = 6;
    c.shadowOffsetY = 3;
    c.fillStyle = color;
    c.fill(shape);
    c.restore();
    c.fillStyle = grain;
    c.fill(shape);
    c.fillStyle = shade;
    c.fill(shape);
  }
  function board(x: number, y: number, w: number, h: number, r: number) {
    const shape = new Path2D();
    shape.roundRect(x, y, w, h, r);
    solid(shape, '#a8662d', wood, blend(0, y, 0, y + h, 'rgba(255,240,210,.5)', 'rgba(60,25,0,0)', 'rgba(40,15,0,.6)'));
  }
  function words(text: string, size: number, color: string, y: number) {
    c.font = `800 ${text.length > 2 ? size * 0.75 : size}px "Rubik Variable", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,245,215,.6)';
    c.fillText(text, 0, y + 1);
    c.fillStyle = color;
    c.fillText(text, 0, y);
  }
  function weight(size: number, v: number) {
    const s = size / 2,
      shape = new Path2D(
        `M${-s * 0.9} ${s}L${-s * 0.68} ${-s * 0.5}Q0 ${-s * 0.68} ${s * 0.68} ${-s * 0.5}L${s * 0.9} ${s}Z`,
      );
    c.fillStyle = brass(-s * 0.4, s * 0.4);
    c.beginPath();
    c.roundRect(-s * 0.32, -s, s * 0.64, s * 0.5, 4);
    c.fill();
    solid(shape, '#d9a02c', wood, brass(-s, s));
    c.strokeStyle = '#6b430c';
    c.lineWidth = 1;
    c.stroke(shape);
    words(String(v), size * 0.5, '#3d2303', s * 0.25);
  }
  function sack(size: number, text: string) {
    const s = size / 2,
      shape = new Path2D(
        `M${-s * 0.3} ${-s * 0.62}Q${-s} ${-s * 0.2} ${-s * 0.9} ${s * 0.6}Q${-s * 0.85} ${s} ${-s * 0.4} ${s}H${s * 0.4}Q${s * 0.85} ${s} ${s * 0.9} ${s * 0.6}Q${s} ${-s * 0.2} ${s * 0.3} ${-s * 0.62}L${s * 0.5} ${-s}Q0 ${-s * 0.8} ${-s * 0.5} ${-s}Z`,
      );
    solid(
      shape,
      '#c9a468',
      cloth,
      blend(-s, -s, s, s, 'rgba(255,245,215,.55)', 'rgba(255,240,200,.1)', 'rgba(60,30,0,.55)'),
    );
    c.strokeStyle = '#7a3b1c';
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(-s * 0.34, -s * 0.6);
    c.quadraticCurveTo(0, -s * 0.46, s * 0.34, -s * 0.6);
    c.stroke();
    words(text, size * 0.44, '#3d2303', s * 0.25);
  }
  return ({ things, pans, lean }: ReturnType<typeof newScales>) => {
    c.clearRect(0, 0, W, H);
    // the stand
    board(X - 7, Y - 6, 14, H - Y - 14, 5);
    board(X - 62, H - 20, 124, 14, 7);
    const t = lean();
    for (const [load, body] of things) {
      c.save();
      c.translate(body.position.x, body.position.y);
      c.rotate(body.angle);
      const size = sizeOf(load);
      if (load.sack) sack(size, load.sack);
      else if (load.pic) {
        c.font = `${size}px Pics, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#000';
        c.fillText(load.pic, 0, 1);
      } else weight(size, load.v);
      c.restore();
    }
    for (const { side, y } of pans) {
      const x = X + side * ARM * Math.cos(t),
        end = Y - side * Math.sin(t) * ARM,
        at = X + side * ARM;
      // chains, and a brass dish
      c.strokeStyle = '#c99a3a';
      c.lineWidth = 1.8;
      c.setLineDash([4, 2]);
      c.beginPath();
      for (const to of [-PAN - 3, PAN + 3]) {
        c.moveTo(x, end);
        c.lineTo(at + to, y);
      }
      c.stroke();
      c.setLineDash([]);
      const dish = new Path2D(
        `M${at - PAN - 6} ${y - 3}H${at + PAN + 6}Q${at + PAN - 8} ${y + 17} ${at} ${y + 17}Q${at - PAN + 8} ${y + 17} ${at - PAN - 6} ${y - 3}Z`,
      );
      c.save();
      c.shadowColor = 'rgba(30,12,0,.5)';
      c.shadowBlur = 7;
      c.shadowOffsetY = 4;
      c.fillStyle = brass(at - PAN, at + PAN);
      c.fill(dish);
      c.restore();
      c.fillStyle = blend(0, y - 3, 0, y + 17, 'rgba(255,250,220,.5)', 'rgba(90,50,0,0)', 'rgba(60,30,0,.5)');
      c.fill(dish);
    }
    c.save();
    c.translate(X, Y);
    c.rotate(-t);
    board(-ARM - 9, -7, ARM * 2 + 18, 14, 7);
    c.restore();
    c.fillStyle = brass(X - 10, X + 10);
    c.beginPath();
    c.arc(X, Y, 10, 0, 7);
    c.fill();
  };
}

/** Sets up scales on the canvas. Give it the same `Load` again for what stays where it is. */
export async function openScales(canvas: HTMLCanvasElement) {
  const [{ default: matter }, wood, cloth] = await Promise.all([import('matter-js'), picture(pine), picture(hessian)]),
    c = canvas.getContext('2d')!,
    sharp = Math.min(devicePixelRatio || 1, 2) * 1.5;
  canvas.width = W * sharp;
  canvas.height = H * sharp;
  c.scale(sharp, sharp);
  const scales = newScales(matter),
    paint = painter(c, c.createPattern(wood, 'repeat')!, c.createPattern(cloth, 'repeat')!);
  let running = false,
    last = 0;
  function frame(now: number) {
    if (!canvas.isConnected) return;
    // as many moments as passed: the same speed on every screen
    let rest = false;
    for (last = Math.max(last, now - 100); last + STEP <= now; last += STEP) rest = scales.step();
    paint(scales);
    running = !rest;
    if (running) requestAnimationFrame(frame);
  }
  return (left: Load[], right: Load[]) => {
    scales.show(left, right);
    if (still()) {
      for (let i = 0; i < 600 && !scales.step(); i++);
      paint(scales);
    } else if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  };
}
