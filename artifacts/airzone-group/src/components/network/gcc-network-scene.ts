/**
 * Lazy-loaded Three.js scene: an illustrative network of Saudi warehouse
 * cities and GCC road destinations on a tilted dot-grid plane, with cargo
 * pulses travelling along route arcs. Renders only while visible.
 */
import {
  AdditiveBlending, Box3, BufferGeometry, CircleGeometry, Color, Float32BufferAttribute, Group, Line, LineBasicMaterial,
  Mesh, MeshBasicMaterial, PerspectiveCamera, Points, PointsMaterial, QuadraticBezierCurve3, RingGeometry, Scene,
  Vector3, WebGLRenderer,
} from 'three';
import { bahrain, coastline, nodes, project, routes } from './gcc-geo';

export type NetworkScene = { setVisible: (visible: boolean) => void; dispose: () => void };

const GREEN = new Color('#5cc23f');
const BLUE = new Color('#3aa0ff');
const LINE = new Color('#7fb4e6');

export function createNetworkScene(host: HTMLElement, labels: Map<string, HTMLElement>, onContextLost?: () => void): NetworkScene {
  const canvas = document.createElement('canvas');
  canvas.className = 'az-net-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);

  const onLost = (e: Event) => { e.preventDefault(); onContextLost?.(); };
  canvas.addEventListener('webglcontextlost', onLost);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 100);
  // A gentle tilt (28° from overhead): steeper angles squeeze the Gulf cities, which sit close together, into one cluster.
  const TILT = (28 * Math.PI) / 180;
  const view = new Vector3(0, -Math.sin(TILT), Math.cos(TILT));

  // Geography is never mirrored, including in right-to-left layouts.
  const world = new Group();
  scene.add(world);

  // Map design-space (600x300) into scene units centred on the origin.
  const toWorld = (lat: number, lon: number, z = 0) => {
    const p = project(lat, lon);
    return new Vector3((p.x - 300) / 60, (150 - p.y) / 60, z);
  };

  // Dot-grid ground plane.
  const grid: number[] = [];
  for (let x = -8; x <= 8; x += 0.22) for (let y = -5; y <= 5; y += 0.22) grid.push(x, y, 0);
  const gridGeo = new BufferGeometry();
  gridGeo.setAttribute('position', new Float32BufferAttribute(grid, 3));
  const gridMat = new PointsMaterial({ color: 0x5f86b3, size: 0.025, transparent: true, opacity: 0.45 });
  world.add(new Points(gridGeo, gridMat));

  const disposables: { dispose: () => void }[] = [gridGeo, gridMat];
  // Simplified coastline for geographic context.
  for (const shape of [coastline, bahrain]) {
    const geo = new BufferGeometry().setFromPoints(shape.map(([lon, lat]) => toWorld(lat, lon, 0.004)));
    const mat = new LineBasicMaterial({ color: 0x5b88ba, transparent: true, opacity: 0.75 });
    disposables.push(geo, mat);
    world.add(new Line(geo, mat));
  }

  // City markers with soft halos.
  const markerGeo = new CircleGeometry(0.075, 24);
  const ringGeo = new RingGeometry(0.11, 0.14, 32);
  disposables.push(markerGeo, ringGeo);
  const rings: { mesh: Mesh; phase: number }[] = [];
  const positions = new Map<string, Vector3>();
  for (const n of nodes) {
    const pos = toWorld(n.lat, n.lon, 0.01);
    positions.set(n.id, pos);
    const color = n.kind === 'warehouse' ? GREEN : BLUE;
    const dotMat = new MeshBasicMaterial({ color });
    const ringMat = new MeshBasicMaterial({ color, transparent: true, opacity: 0.6, blending: AdditiveBlending, depthWrite: false });
    disposables.push(dotMat, ringMat);
    const dot = new Mesh(markerGeo, dotMat); dot.position.copy(pos); world.add(dot);
    const ring = new Mesh(ringGeo, ringMat); ring.position.copy(pos); world.add(ring);
    rings.push({ mesh: ring, phase: Math.random() * Math.PI * 2 });
  }

  // Route arcs and travelling pulses.
  const curves: QuadraticBezierCurve3[] = [];
  for (const [a, b] of routes) {
    const p0 = positions.get(a)!, p2 = positions.get(b)!;
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.z = 0.25 + p0.distanceTo(p2) * 0.22;
    const curve = new QuadraticBezierCurve3(p0, mid, p2);
    curves.push(curve);
    const geo = new BufferGeometry().setFromPoints(curve.getPoints(48));
    const mat = new LineBasicMaterial({ color: LINE, transparent: true, opacity: 0.55 });
    disposables.push(geo, mat);
    world.add(new Line(geo, mat));
  }
  const pulseGeo = new BufferGeometry();
  const pulsePos = new Float32Array(curves.length * 3);
  pulseGeo.setAttribute('position', new Float32BufferAttribute(pulsePos, 3));
  const pulseMat = new PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.95, blending: AdditiveBlending, depthWrite: false });
  disposables.push(pulseGeo, pulseMat);
  world.add(new Points(pulseGeo, pulseMat));
  const offsets = curves.map(() => Math.random());

  // Pointer parallax (desktop pointers only).
  let targetX = 0, targetY = 0;
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    targetX = ((e.clientX - r.left) / r.width - 0.5) * 0.25;
    targetY = ((e.clientY - r.top) / r.height - 0.5) * 0.15;
  };
  host.addEventListener('pointermove', onPointer);

  // Frame the cities rather than the whole peninsula: centre them and bring the camera as close as it can go while
  // every marker, with room for its label, stays inside these screen-space limits.
  const nodePoints = [...positions.values()];
  const nodeBox = new Box3().setFromPoints(nodePoints);
  const LIMIT_X = 0.8, LIMIT_TOP = 0.66, LIMIT_BOTTOM = -0.7;
  const q = new Vector3();
  const place = (target: Vector3, distance: number) => {
    camera.position.copy(target).addScaledVector(view, distance);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };
  const extent = () => {
    const e = { left: Infinity, right: -Infinity, bottom: Infinity, top: -Infinity };
    for (const p of nodePoints) {
      q.copy(p).project(camera);
      e.left = Math.min(e.left, q.x); e.right = Math.max(e.right, q.x); e.bottom = Math.min(e.bottom, q.y); e.top = Math.max(e.top, q.y);
    }
    return e;
  };
  const fitCamera = () => {
    const target = nodeBox.getCenter(new Vector3());
    const halfHeight = Math.tan((camera.fov * Math.PI) / 360);
    let distance = 10;
    for (let pass = 0; pass < 3; pass++) {
      let near = 1, far = 60;
      for (let i = 0; i < 24; i++) {
        distance = (near + far) / 2;
        place(target, distance);
        const e = extent();
        if (e.right <= LIMIT_X && e.left >= -LIMIT_X && e.top <= LIMIT_TOP && e.bottom >= LIMIT_BOTTOM) far = distance; else near = distance;
      }
      distance = far;
      place(target, distance);
      if (pass === 2) break;
      // Perspective makes the framing lopsided; nudge the target so the markers sit centred within the limits.
      const e = extent();
      target.x += ((e.left + e.right) / 2) * distance * halfHeight * camera.aspect;
      target.y += ((e.bottom + e.top) / 2 - (LIMIT_TOP + LIMIT_BOTTOM) / 2) * distance * halfHeight;
    }
  };

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    fitCamera();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  const v = new Vector3();
  let raf = 0, visible = false, start = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = (now - start) / 1000;
    world.rotation.z += ((targetX * -1) - world.rotation.z) * 0.04;
    world.rotation.x += ((targetY) - world.rotation.x) * 0.04;
    curves.forEach((c, i) => {
      c.getPoint((offsets[i] + t * 0.18) % 1, v);
      pulsePos.set([v.x, v.y, v.z], i * 3);
    });
    pulseGeo.attributes.position.needsUpdate = true;
    for (const r of rings) {
      const s = 1 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + r.phase));
      r.mesh.scale.setScalar(s);
      (r.mesh.material as MeshBasicMaterial).opacity = 0.7 - (s - 1) * 1.2;
    }
    renderer.render(scene, camera);
    // Keep HTML labels attached to their projected markers.
    const rect = canvas.getBoundingClientRect();
    for (const [id, el] of labels) {
      const p = positions.get(id);
      if (!p) continue;
      v.copy(p).applyMatrix4(world.matrixWorld).project(camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * rect.width}px, ${((1 - v.y) / 2) * rect.height}px)`;
    }
  };

  return {
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      if (visible) { start = performance.now() - 1000; raf = requestAnimationFrame(frame); }
      else cancelAnimationFrame(raf);
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('webglcontextlost', onLost);
      disposables.forEach(d => d.dispose());
      labels.forEach(el => { el.style.transform = ''; });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
