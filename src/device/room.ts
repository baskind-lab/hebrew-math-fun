/**
 * 📱 A solid in the child's own room (augmented reality): the phone's camera shows the room, a ring marks a flat place the
 * phone has found, and a tap stands the solid there, to walk around and count. WebXR: phones with ARCore, in Chrome.
 */
import {
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import pine from '../images/textures/pine-vertical.webp';
import { type Solid, type Vec, body } from '../content/solids.ts';

const SIZE = 0.2; // a cube 24 cm wide: it stands on a table, and one can walk around it

/** Pine boards: the page's see-through grain over a warm paint. */
async function boards() {
  const grain = new Image(),
    c = document.createElement('canvas'),
    g = c.getContext('2d')!;
  grain.src = pine;
  await grain.decode();
  [c.width, c.height] = [grain.width, grain.height];
  g.fillStyle = '#f4cd8e';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(grain, 0, 0);
  const map = new CanvasTexture(c);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.colorSpace = SRGBColorSpace;
  return map;
}
/** The solid as on the page: wood, dark edges and red corners; standing on the ground. */
async function build(kind: Solid) {
  const { faces, corners } = body(kind),
    wood = new MeshStandardMaterial({ map: await boards(), roughness: 0.8, side: DoubleSide }),
    dark = new MeshStandardMaterial({ color: '#3a2414' }),
    red = new MeshStandardMaterial({ color: '#d9343a', roughness: 0.4 }),
    all = new Group();
  const place: Vec[] = [],
    onWood: number[] = [];
  for (const { p, lines } of faces) {
    const level = p.every((v) => v[1] === p[0]![1]);
    for (let i = 2; i < p.length; i++)
      for (const v of [p[0]!, p[i - 1]!, p[i]!]) {
        place.push(v);
        onWood.push((level ? v[0] : v[0] + v[2]) / 2, (level ? v[2] : v[1]) / 2);
      }
    for (const i of lines ?? p.keys()) {
      const [a, b] = [p[i]!, p[(i + 1) % p.length]!].map((v) => new Vector3(...v)) as [Vector3, Vector3],
        edge = new Mesh(new CylinderGeometry(0.014, 0.014, a.distanceTo(b), 8), dark);
      edge.position.copy(a).lerp(b, 0.5);
      edge.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.sub(a).normalize());
      all.add(edge);
    }
  }
  const skin = faces.length ? new BufferGeometry() : new SphereGeometry(0.75, 64, 48);
  if (faces.length) {
    skin.setAttribute('position', new Float32BufferAttribute(place.flat(), 3));
    skin.setAttribute('uv', new Float32BufferAttribute(onWood, 2));
    skin.computeVertexNormals();
  }
  const solid = new Mesh(skin, wood);
  solid.castShadow = true;
  all.add(solid);
  for (const v of corners) {
    const ball = new Mesh(new SphereGeometry(0.045, 20, 16), red);
    ball.position.set(...v);
    all.add(ball);
  }
  skin.computeBoundingBox();
  all.position.y = -skin.boundingBox!.min.y;
  return all;
}

/** Opens the camera and shows `kind` in the room, until the child closes it. Fails when the phone cannot. */
export async function showInRoom(kind: Solid) {
  const words = document.createElement('div');
  words.className = 'ar-view';
  words.innerHTML = '<p aria-live="polite"></p><button class="btn2">✕ חוזרים</button>';
  document.body.append(words);
  // pressing the button is not a tap on the room
  words.lastElementChild!.addEventListener('beforexrselect', (e) => e.preventDefault());
  const tell = (text: string) => (words.firstElementChild!.textContent = text);
  tell('מזיזים את הטלפון לאט מעל הרצפה או השולחן 📱');

  const drawing = new WebGLRenderer({ alpha: true, antialias: true });
  let session: XRSession | undefined;
  try {
    session = await navigator.xr!.requestSession('immersive-ar', {
      requiredFeatures: ['hit-test'],
      optionalFeatures: ['dom-overlay'],
      domOverlay: { root: words },
    });
    const ended = new Promise((end) => session!.addEventListener('end', end));
    words.querySelector('button')!.onclick = () => session!.end();

    const scene = new Scene(),
      lamp = new DirectionalLight('#fff4e0', 2.2),
      ring = new Mesh(
        new RingGeometry(0.09, 0.11, 48).rotateX(-Math.PI / 2),
        new MeshStandardMaterial({ color: '#fff', emissive: '#fff' }),
      ),
      stand = new Group(),
      ground = new Mesh(new PlaneGeometry(6, 6).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.35 }));
    lamp.position.set(-1, 3, 1.5);
    lamp.castShadow = true;
    Object.assign(lamp.shadow.camera, { left: -0.5, right: 0.5, top: 0.5, bottom: -0.5, near: 0.1, far: 2 });
    lamp.shadow.mapSize.setScalar(1024);
    ground.receiveShadow = true;
    stand.scale.setScalar(SIZE);
    stand.add(await build(kind), ground, lamp, lamp.target);
    ring.visible = stand.visible = false;
    scene.add(new AmbientLight('#fff', 1.6), ring, stand);

    drawing.shadowMap.enabled = true;
    drawing.xr.enabled = true;
    drawing.xr.setReferenceSpaceType('local'); // the one every phone has
    session.addEventListener('select', () => {
      if (!ring.visible) return;
      stand.position.copy(ring.position);
      stand.visible = true;
      tell('הולכים מסביב וסופרים! לחיצה במקום אחר מזיזה את הגוף 🚶');
    });
    const camera = new PerspectiveCamera();
    let look: XRHitTestSource | undefined = undefined;
    // set before the session starts: later, the page's own loop would draw between the camera's frames
    drawing.setAnimationLoop((_, frame) => {
      const floor =
        look && frame.getHitTestResults(look)[0]?.getPose(drawing.xr.getReferenceSpace()!)?.transform.position;
      if (floor) {
        ring.position.set(floor.x, floor.y, floor.z);
        if (!ring.visible && !stand.visible) tell('לוחצים על המסך כדי להניח את הגוף 👆');
      }
      ring.visible = !!floor;
      drawing.render(scene, camera);
    });
    await drawing.xr.setSession(session);
    look = await session.requestHitTestSource!({ space: await session.requestReferenceSpace('viewer') });
    await ended;
  } finally {
    drawing.setAnimationLoop(null);
    await session?.end().catch(() => {}); // it may be closed already
    drawing.dispose();
    words.remove();
  }
}
