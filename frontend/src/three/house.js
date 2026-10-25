import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Tone-on-tone sand palette, inspired by the isometric diorama reference.
const C = {
  wall: 0xebe2d2, wall2: 0xdfd3bf, floor: 0xd6c9b0, inlay: 0xe6dccb,
  sofa: 0xcbbb9f, dark: 0xb6a584, accent: 0xa89479, glass: 0xf4efe5,
  water: 0xc9d8d3, plant: 0xb3ad88, plantDark: 0x9d976f, wood: 0xc4ad88,
};

const mats = new Map();
const mat = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0, ...o }));
  return mats.get(k);
};

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function buildHouse() {
  const root = new THREE.Group();
  const parts = [];
  const add = (obj, delay) => { obj.castShadow = true; obj.receiveShadow = true; root.add(obj); parts.push({ obj, delay }); return obj; };

  // y = bottom of the object, so it "grows" up from the floor on intro
  const box = (w, h, d, x, y, z, color, delay = 0.3, o) => {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
    const m = new THREE.Mesh(g, mat(color, o)); m.position.set(x, y, z); return add(m, delay);
  };
  const cyl = (r, h, x, y, z, color, delay = 0.3, seg = 48) => {
    const g = new THREE.CylinderGeometry(r, r, h, seg); g.translate(0, h / 2, 0);
    const m = new THREE.Mesh(g, mat(color)); m.position.set(x, y, z); return add(m, delay);
  };
  const ball = (r, x, y, z, color, delay = 0.3) => {
    const g = new THREE.SphereGeometry(r, 28, 20); g.translate(0, r, 0);
    const m = new THREE.Mesh(g, mat(color)); m.position.set(x, y, z); return add(m, delay);
  };

  // base platform
  box(10, 0.5, 10, 0, -0.5, 0, C.floor, 0);
  box(9.2, 0.08, 9.2, 0, 0, 0, C.inlay, 0.1);

  // walls (open corner towards the viewer)
  box(9.2, 6.4, 0.3, 0, 0, -4.45, C.wall, 0.2);
  box(0.3, 6.4, 9.2, -4.45, 0, 0, C.wall2, 0.25);
  // wall-top caps for definition
  box(9.4, 0.12, 0.45, 0, 6.4, -4.45, C.wall, 0.35);
  box(0.45, 0.12, 9.4, -4.45, 6.4, 0, C.wall2, 0.35);

  // round "porthole" windows on back wall (ground floor) and tall openings
  for (let i = 0; i < 3; i++) {
    const w = cyl(0.55, 0.12, -2.2 + i * 1.5, 0, 0, C.dark, 0.45 + i * 0.05);
    w.rotation.x = Math.PI / 2; w.position.set(-2.4 + i * 1.5, 4.9, -4.25);
  }
  box(1.1, 2.3, 0.14, 2.6, 0.08, -4.27, C.glass, 0.5, { emissive: 0xfff2d6, emissiveIntensity: 0.25 });
  box(1.1, 2.3, 0.14, 3.7, 0.08, -4.27, C.glass, 0.52, { emissive: 0xfff2d6, emissiveIntensity: 0.25 });
  box(1.1, 1.8, 0.14, 1.4, 3.9, -4.27, C.glass, 0.6, { emissive: 0xfff2d6, emissiveIntensity: 0.25 });
  box(1.1, 1.8, 0.14, 3.0, 3.9, -4.27, C.glass, 0.62, { emissive: 0xfff2d6, emissiveIntensity: 0.25 });
  // left wall windows
  box(0.14, 2.0, 1.8, -4.27, 0.9, 1.4, C.glass, 0.55, { emissive: 0xfff2d6, emissiveIntensity: 0.25 });
  box(0.14, 1.8, 1.8, -4.27, 3.9, 1.0, C.glass, 0.65, { emissive: 0xfff2d6, emissiveIntensity: 0.25 });

  // mezzanine (back-right) so the ground floor stays visible from above
  box(3.7, 0.25, 3.1, 2.45, 3.2, -2.7, C.wall, 0.5);
  box(3.7, 0.5, 0.06, 2.45, 3.45, -1.17, C.glass, 0.7, { transparent: true, opacity: 0.55 });
  // stairs along the back wall, rising to the mezzanine
  for (let i = 0; i < 11; i++) {
    box(0.4, 0.29 * (i + 1), 1.0, -3.6 + i * 0.4, 0.08, -3.5, C.sofa, 0.55 + i * 0.03);
  }
  box(4.4, 0.06, 0.06, -1.4, 0.1 + 1.8, -2.95, C.dark, 0.9).rotation.z = 0.69;

  // living area (left wall)
  cyl(1.7, 0.04, -1.6, 0.08, 0.3, C.sofa, 0.5);                    // rug
  box(1.1, 0.5, 3.2, -3.4, 0.08, 0.3, C.sofa, 0.6);                // sofa base
  box(0.3, 0.7, 3.2, -3.9, 0.58, 0.3, C.sofa, 0.62);               // back
  box(1.1, 0.55, 0.3, -3.4, 0.08, -1.45, C.sofa, 0.62);            // arm
  box(1.1, 0.55, 0.3, -3.4, 0.08, 2.05, C.sofa, 0.62);             // arm
  cyl(0.55, 0.34, -1.8, 0.08, 0.3, C.dark, 0.7);                   // coffee table
  cyl(0.24, 0.28, -1.6, 0.08, 1.9, C.wall2, 0.72);                 // pouf
  cyl(0.04, 1.9, -3.7, 0.08, 2.4, C.accent, 0.75, 12);             // floor lamp
  cyl(0.28, 0.35, -3.7, 1.9, 2.4, C.wall, 0.78);

  // kitchen island (right side)
  box(2.6, 0.95, 1.1, 2.4, 0.08, 0.2, C.wall2, 0.65);
  box(2.8, 0.08, 1.3, 2.4, 1.03, 0.2, C.accent, 0.68);
  for (let i = 0; i < 3; i++) cyl(0.17, 0.6, 1.7 + i * 0.7, 0.08, 1.2, C.dark, 0.8 + i * 0.04);
  cyl(0.45, 0.04, 3.3, 0.08, 2.3, C.sofa, 0.8);

  // bedroom on the mezzanine
  box(2.2, 0.45, 2.3, 2.3, 3.45, -3.0, C.sofa, 0.85);
  box(2.2, 1.0, 0.2, 2.3, 3.45, -4.2, C.dark, 0.88);
  box(0.9, 0.2, 0.6, 1.7, 3.9, -3.7, C.wall, 0.9);
  box(0.9, 0.2, 0.6, 2.9, 3.9, -3.7, C.wall, 0.9);
  cyl(0.28, 0.4, 3.85, 3.45, -1.6, C.wood, 0.95);
  ball(0.45, 3.85, 3.8, -1.6, C.plant, 1.0);

  // ground-level plant
  cyl(0.3, 0.45, -3.6, 0.08, 3.5, C.wood, 0.85);
  ball(0.62, -3.6, 0.5, 3.5, C.plant, 0.95);

  // pool + deck at the front
  box(4.6, 0.12, 2.2, 1.6, 0.08, 2.9, C.wall, 0.7);
  const water = box(4.0, 0.06, 1.6, 1.6, 0.16, 2.9, C.water, 0.8, { roughness: 0.25, metalness: 0.1 });
  water.castShadow = false;
  // lounger
  box(0.7, 0.2, 1.6, -2.1, 0.08, 3.4, C.sofa, 0.9);
  box(0.7, 0.45, 0.35, -2.1, 0.08, 2.6, C.sofa, 0.92);

  // trees
  const tree = (x, z, s, d) => {
    cyl(0.1 * s, 1.2 * s, x, 0.08, z, C.accent, d, 10);
    ball(0.75 * s, x, 0.9 * s, z, C.plant, d + 0.05);
    ball(0.55 * s, x + 0.35 * s, 1.5 * s, z - 0.1 * s, C.plantDark, d + 0.1);
  };
  tree(4.1, 4.0, 0.85, 1.0); tree(4.2, 1.6, 0.7, 1.1);

  return { root, parts };
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;

  scene.add(new THREE.HemisphereLight(0xfff6e6, 0xcdbf9f, 0.55));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.6);
  sun.position.set(9, 15, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  scene.add(sun);

  const { root, parts } = buildHouse();
  scene.add(root);

  // soft contact shadow blob under the platform
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  grad.addColorStop(0, 'rgba(92,70,40,.45)'); grad.addColorStop(1, 'rgba(92,70,40,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = -0.52; scene.add(blob);

  const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 100);
  let size = { w: 1, h: 1 };
  let elapsed = new URLSearchParams(location.search).has('still') ? 10 : 0; // ?still skips the intro (for screenshots)

  return {
    setSize(w, h) { size = { w, h }; renderer.setSize(w, h, false); },
    // yaw/elev in radians; zoom multiplies visible area; ty shifts the view target vertically
    render(dt, { yaw, elev, zoom = 1, ty = 2.4 }) {
      elapsed += dt;
      for (const p of parts) {
        const e = easeOut(clamp01((elapsed - p.delay) / 0.9));
        p.obj.scale.set(0.7 + 0.3 * e, Math.max(e, 0.0001), 0.7 + 0.3 * e);
        p.obj.visible = e > 0.001;
      }
      const aspect = size.w / size.h;
      const H = Math.max(14.8, 15.5 / aspect) / zoom;
      cam.left = -H * aspect / 2; cam.right = H * aspect / 2; cam.top = H / 2; cam.bottom = -H / 2;
      cam.updateProjectionMatrix();
      const r = 30;
      cam.position.set(r * Math.cos(elev) * Math.sin(yaw), ty + r * Math.sin(elev), r * Math.cos(elev) * Math.cos(yaw));
      cam.lookAt(0, ty, 0);
      renderer.render(scene, cam);
    },
    dispose() {
      scene.traverse((o) => { o.geometry?.dispose?.(); });
      mats.forEach((m) => m.dispose()); mats.clear();
      pmrem.dispose(); renderer.dispose();
    },
  };
}
