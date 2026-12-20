/**
 * 🧊 Solids in 3D (Three.js, loaded only with the first solid on screen): lit like wood in the cabin,
 * with their edges and corners marked, turning slowly; the child turns them with a finger to count.
 */
import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { Solid } from './solid-slot.ts';

/** The body of each solid, and where its corners are. */
function body(kind: Solid): { geo: BufferGeometry; corners: Vector3[] } {
  const box = (w: number, h: number, d: number) => {
    const corners: Vector3[] = [];
    for (const x of [-w / 2, w / 2])
      for (const y of [-h / 2, h / 2]) for (const z of [-d / 2, d / 2]) corners.push(new Vector3(x, y, z));
    return { geo: new BoxGeometry(w, h, d), corners };
  };
  switch (kind) {
    case 'cube':
      return box(1.2, 1.2, 1.2);
    case 'box':
      return box(1.8, 0.9, 1);
    case 'pyramid': {
      // a square base: a cone with four sides, turned so a side faces the child
      const geo = new ConeGeometry(0.95, 1.4, 4, 1).rotateY(Math.PI / 4).toNonIndexed();
      const r = 0.95 / Math.SQRT2;
      return {
        geo,
        corners: [new Vector3(0, 0.7, 0), ...[-r, r].flatMap((x) => [-r, r].map((z) => new Vector3(x, -0.7, z)))],
      };
    }
    case 'cylinder':
      return { geo: new CylinderGeometry(0.7, 0.7, 1.4, 48), corners: [] };
    case 'cone':
      return { geo: new ConeGeometry(0.8, 1.5, 48), corners: [new Vector3(0, 0.75, 0)] };
    default:
      return { geo: new SphereGeometry(0.85, 48, 32), corners: [] };
  }
}

/** Draws `kind` into `el` and keeps it turning until the element leaves the page. */
export function mountSolid(el: HTMLElement, kind: Solid, still: boolean) {
  const size = el.clientWidth || 200,
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(size, size);
  el.replaceChildren(renderer.domElement);

  const scene = new Scene(),
    camera = new PerspectiveCamera(35, 1, 0.1, 20);
  camera.position.set(0, 0.9, 4.6);
  camera.lookAt(0, 0, 0);
  scene.add(new AmbientLight(0xfff1d6, 1.6));
  const sun = new DirectionalLight(0xffe2b0, 2.4);
  sun.position.set(2, 3, 4);
  scene.add(sun);

  const { geo, corners } = body(kind),
    solid = new Group();
  solid.add(
    new Mesh(geo, new MeshStandardMaterial({ color: 0xf0c987, roughness: 0.75, flatShading: kind === 'pyramid' })),
  );
  // edges: where two faces meet at a sharp angle (a cylinder has two, a cone one, a ball none)
  solid.add(new LineSegments(new EdgesGeometry(geo, 30), new LineBasicMaterial({ color: 0x3a2414 })));
  const dot = new SphereGeometry(0.07, 16, 12),
    red = new MeshStandardMaterial({ color: 0xe5484d, roughness: 0.4 });
  for (const c of corners) {
    const m = new Mesh(dot, red);
    m.position.copy(c);
    solid.add(m);
  }
  solid.rotation.set(0.35, -0.6, 0);
  scene.add(solid);

  // turning by finger; between drags it keeps turning slowly (not when motion is off)
  let drag: [number, number] | null = null;
  const c = renderer.domElement;
  c.style.touchAction = 'none';
  c.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY];
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = (e) => {
    if (!drag) return;
    solid.rotation.y += (e.clientX - drag[0]) * 0.012;
    solid.rotation.x = Math.max(-1.3, Math.min(1.3, solid.rotation.x + (e.clientY - drag[1]) * 0.012));
    drag = [e.clientX, e.clientY];
  };
  c.onpointerup = c.onpointercancel = () => (drag = null);

  const frame = () => {
    if (!el.isConnected) {
      // let go of everything: browsers allow only a few WebGL contexts at a time
      solid.traverse((o) => {
        if (o instanceof Mesh || o instanceof LineSegments) {
          o.geometry.dispose();
          (o.material as MeshStandardMaterial).dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      return;
    }
    if (!drag && !still) solid.rotation.y += 0.006;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  };
  frame();
}
