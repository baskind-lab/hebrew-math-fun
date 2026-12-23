/**
 * 🧸 Characters in real 3D, without a library: modelled in clay (clay.ts) and painted by the phone's graphics chip from any
 * side, lit by the cabin's lamp.
 */
import { type Mesh, type Piece, type Vec, SIZE } from './clay.ts';

/** Where a piece is now: turned around x, y and z, moved, stretched, and bent sideways (a tail). */
export interface Pose {
  turn?: Vec;
  move?: Vec;
  scale?: Vec;
  bend?: number;
  /** the same piece on the other side of the body */
  mirror?: boolean;
}

/* ---------- places: 4×4 matrices, column by column ---------- */
type Mat = number[];
const times = (a: Mat, b: Mat): Mat =>
  b.map((_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + (i % 4)]! * b[(i >> 2) * 4 + k]!, 0));
const moved = ([x, y, z]: Vec): Mat => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
function place(pose: Pose, p: Vec): Mat {
  const { turn: [x, y, z] = [0, 0, 0], move = [0, 0, 0], scale: s = [1, 1, 1], mirror } = pose;
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)],
    spin = [
      [1, 0, 0, 0, 0, a, b, 0, 0, -b, a, 0, 0, 0, 0, 1],
      [e, f, 0, 0, -f, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      [s[0], 0, 0, 0, 0, s[1], 0, 0, 0, 0, s[2], 0, 0, 0, 0, 1],
      moved(p.map((q) => -q) as Vec),
    ].reduce(times, [c, 0, -d, 0, 0, 1, 0, 0, d, 0, c, 0, 0, 0, 0, 1]);
  const m = times(moved(p.map((q, i) => q + move[i]!) as Vec), spin);
  return mirror ? m.map((v, i) => (i % 4 ? v : -v)) : m;
}

/* ---------- the picture ---------- */
const VERTEX = `attribute vec3 p,n,c;attribute float o;uniform mat4 m;uniform float bend,shell,fur;uniform vec2 zoom;varying vec3 N,C,P;varying float O;
void main(){vec3 q=p+(n+vec3(0,-.55*shell,0))*fur*shell;q.x+=bend*p.z*p.z;vec4 w=m*vec4(q,1.);N=mat3(m)*n;C=c;P=p;O=o;
gl_Position=vec4(w.xy*zoom,-w.z*.3,1.-w.z*.16);}`;
// the same lamp as the rest of the cabin: warm, from the upper left; soft skin, a shine, and a glow around the edge.
// Fur is drawn in shells, each a little further out, where only the hairs are left.
const FRAGMENT = `precision highp float;varying vec3 N,C,P;varying float O;uniform float gloss,shell,fur,cloth;
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);
return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),
mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+e.yyy),f.x),f.y),f.z);}
void main(){vec3 n=normalize(N),l=normalize(vec3(-.5,.68,.62)),col=C;float a;
if(fur>0.){a=noise(P*68.);if(shell>0.&&a<.25+.5*shell)discard;col*=.62+.5*shell+.16*a;}
else{vec3 q=P*26.;a=noise(q);
n=normalize(n-(vec3(noise(q+vec3(.3,0,0)),noise(q+vec3(0,.3,0)),noise(q+vec3(0,0,.3)))-a)*(1.-gloss)*.7);
col*=.86+.28*a*(1.-gloss);}
if(cloth>0.){vec2 g=fract(P.xy*4.4+.27);col*=(g.x<.46?.6:1.)*(g.y<.46?.6:1.);
col=mix(col,vec3(1.,.9,.68),.5*max(step(abs(g.x-.73),.035),step(abs(g.y-.73),.035)));}
float d=dot(n,l),lit=max(0.,(d+.25)/1.25);
vec3 light=mix(vec3(.3,.19,.13),vec3(.5,.52,.6),n.y*.5+.5)*O+vec3(1.5,1.3,1.02)*lit*mix(.45,1.,O)+vec3(.3,.15,.05)*max(0.,-d)*O;
float h=max(0.,dot(n,normalize(l+vec3(0,0,1))));
col=col*light+vec3(1.,.93,.8)*(pow(h,mix(18.,140.,gloss))*mix(.14,1.3,gloss))*O*(1.-cloth);
col+=(C*.7+.12)*pow(1.-max(0.,n.z),3.)*.55*O;
gl_FragColor=vec4(pow(col/(1.+col*.22),vec3(.4545)),1);}`;
const SHELLS = 9;

/** The pieces' meshes, made in the background; nothing if that fails. */
const inBackground = (pieces: Piece[]) =>
  new Promise<Mesh[] | undefined>((done) => {
    const w = new Worker(new URL('./clay-worker.ts', import.meta.url), { type: 'module' }),
      end = (m?: Mesh[]) => {
        w.terminate();
        done(m);
      };
    w.onmessage = (e) => end(e.data);
    w.onerror = () => end();
    w.postMessage(pieces);
  });

/** One studio paints everyone: phones allow only a few of them. */
function openStudio() {
  const canvas = document.createElement('canvas'),
    gl = canvas.getContext('webgl', { antialias: true, alpha: true });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const at = (n: string) => gl.getUniformLocation(program, n),
    attribute = (n: string, size: number) => {
      const where = gl.getAttribLocation(program, n);
      gl.enableVertexAttribArray(where);
      return [where, size] as const;
    };
  return {
    canvas,
    gl,
    attributes: [attribute('p', 3), attribute('n', 3), attribute('c', 3), attribute('o', 1)],
    u: {
      m: at('m'),
      bend: at('bend'),
      zoom: at('zoom'),
      gloss: at('gloss'),
      shell: at('shell'),
      fur: at('fur'),
      cloth: at('cloth'),
    },
  };
}
/** null: this phone refused, and asking again takes long */
let studio: ReturnType<typeof openStudio> | null;
/** Slow drawings, less the quick ones: where drawing holds up the page, everyone goes back to pictures. */
let slow = 0;
const tooSlow = () => slow > 8;
const models = new Map<string, Promise<Model | undefined>>();

export type Pieces = Record<string, Piece>;
export type Poses = Record<string, Pose>;
export interface Model {
  pieces: Pieces;
  ready: { name: string; corners: WebGLBuffer; faces: WebGLBuffer; count: number }[];
}
async function make(pieces: Pieces): Promise<Model | undefined> {
  if (studio === undefined) {
    studio = openStudio() ?? null;
    // the phone took it back: everything is made again when it is next needed
    studio?.canvas.addEventListener('webglcontextlost', () => {
      studio = undefined;
      models.clear();
    });
  }
  const meshes = studio && (await inBackground(Object.values(pieces)));
  if (!meshes || !studio) return;
  const { gl } = studio,
    names = Object.keys(pieces),
    store = (kind: GLenum, data: BufferSource) => {
      const b = gl.createBuffer();
      gl.bindBuffer(kind, b);
      gl.bufferData(kind, data, gl.STATIC_DRAW);
      return b;
    };
  return {
    pieces,
    ready: meshes.map((m, i) => ({
      name: names[i]!,
      corners: store(gl.ARRAY_BUFFER, m.corners),
      faces: store(gl.ELEMENT_ARRAY_BUFFER, m.faces),
      count: m.faces.length,
    })),
  };
}
/** The model called `name`, made once. Nothing if this phone has no 3D. */
export async function model(name: string, pieces: () => Pieces): Promise<Model | undefined> {
  if (tooSlow()) return;
  let m = models.get(name);
  if (!m) models.set(name, (m = make(pieces())));
  return m;
}

/** A canvas for a picture `w`×`h` on the page. */
export function sheet(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas'),
    sharp = Math.min(devicePixelRatio || 1, 2);
  c.width = w * sharp;
  c.height = h * sharp;
  return c;
}
/** Plays `draw` on the canvas, half as often as the screen can, until it leaves the page or has nothing to show. */
export function roll(canvas: HTMLCanvasElement, draw: (seconds: number) => boolean, stopped = () => {}) {
  let last = 0;
  const frame = (now: number) => {
    if (!canvas.isConnected) return;
    if (now - last > 28) {
      last = now;
      const from = performance.now(),
        drawn = draw(now / 1000);
      slow = Math.max(0, slow + (performance.now() - from > 20 ? 1 : -1));
      if (tooSlow() || !drawn) return stopped();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
/** Paints models onto `to`; `whole` places all of them together. False if the phone lost its 3D. */
export function paint(to: HTMLCanvasElement, zoom: number, whole: Pose, cast: [Model, Poses][]): boolean {
  if (!studio || studio.gl.isContextLost()) return false;
  const { canvas, gl, attributes, u } = studio;
  if (canvas.width < to.width) canvas.width = to.width;
  if (canvas.height < to.height) canvas.height = to.height;
  gl.viewport(0, canvas.height - to.height, to.width, to.height);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(u.zoom, (zoom * to.height) / to.width, zoom);
  const all = place(whole, [0, 0, 0]);
  for (const [{ pieces, ready }, poses] of cast) {
    const where = (name: string): Mat => {
      const { pivot = [0, 0, 0], on } = pieces[name]!;
      return times(on ? where(on) : all, place(poses[name] ?? {}, pivot));
    };
    for (const { name, corners, faces, count } of ready) {
      const { gloss = 0.25, fur = 0, cloth } = pieces[name]!;
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
      let from = 0;
      for (const [at, size] of attributes) {
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, SIZE * 4, from * 4);
        from += size;
      }
      gl.uniformMatrix4fv(u.m, false, where(name));
      gl.uniform1f(u.bend, poses[name]?.bend ?? 0);
      gl.uniform1f(u.gloss, gloss);
      gl.uniform1f(u.fur, fur);
      gl.uniform1f(u.cloth, cloth ? 1 : 0);
      for (let i = 0; i < (fur ? SHELLS : 1); i++) {
        gl.uniform1f(u.shell, i / SHELLS);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      }
    }
  }
  const g = to.getContext('2d')!;
  g.clearRect(0, 0, to.width, to.height);
  g.drawImage(canvas, 0, 0, to.width, to.height, 0, 0, to.width, to.height);
  return true;
}
