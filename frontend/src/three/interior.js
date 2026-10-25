import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';

// Walkable, real-scale (metres) interior of The Garden Villa.
// Ground floor y 0–3.2, first floor y 3.4–6.6, roof terrace at y 6.8.
const F1 = 3.4, ROOF = 6.8;

export function buildInterior() {
  const root = new THREE.Group();
  const anims = [];

  // ---------- materials ----------
  const M = {
    oak: new THREE.MeshStandardMaterial({ map: T.oakFloor(4, 3), roughness: 0.5 }),
    oakUp: new THREE.MeshStandardMaterial({ map: T.oakFloor(4, 3), roughness: 0.5 }),
    oakSolid: new THREE.MeshStandardMaterial({ map: T.oakFloor(1, 1), roughness: 0.55 }),
    walnut: new THREE.MeshStandardMaterial({ map: T.walnut(1, 1), roughness: 0.55 }),
    walnutDark: new THREE.MeshStandardMaterial({ color: 0x2d1d13, roughness: 0.6 }),
    marble: new THREE.MeshStandardMaterial({ map: T.marble(1, 1), roughness: 0.18 }),
    marbleWall: new THREE.MeshStandardMaterial({ map: T.marble(2, 1), roughness: 0.22 }),
    plaster: new THREE.MeshStandardMaterial({ map: T.plaster('#ebe5db', 3, 2), roughness: 0.95 }),
    plasterOut: new THREE.MeshStandardMaterial({ map: T.plaster('#f3f0ea', 4, 2), roughness: 0.9 }),
    ceiling: new THREE.MeshStandardMaterial({ map: T.plaster('#f1ede6', 3, 3), roughness: 1 }),
    stone: new THREE.MeshStandardMaterial({ map: T.stone(1, 1), roughness: 0.7 }),
    boucle: new THREE.MeshStandardMaterial({ map: T.fabric('#e9e3d8', 3, 3), roughness: 1 }),
    linen: new THREE.MeshStandardMaterial({ map: T.fabric('#f4f1ea', 4, 4), roughness: 1 }),
    tan: new THREE.MeshStandardMaterial({ map: T.fabric('#b98f68', 3, 3), roughness: 0.95 }),
    cocoa: new THREE.MeshStandardMaterial({ map: T.fabric('#6c4b36', 2, 2), roughness: 1 }),
    sage: new THREE.MeshStandardMaterial({ map: T.fabric('#9fae94', 2, 2), roughness: 1 }),
    rug: new THREE.MeshStandardMaterial({ map: T.rug(), roughness: 1 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1b1b1c, roughness: 0.45, metalness: 0.6 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xc19a5b, roughness: 0.28, metalness: 1 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.35 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xa8694a, roughness: 0.9 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x3f6b3c, roughness: 0.6, side: THREE.DoubleSide }),
    leaf2: new THREE.MeshStandardMaterial({ color: 0x55804a, roughness: 0.6, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0, transmission: 0, transparent: true, opacity: 0.12, envMapIntensity: 1.5, depthWrite: false }),
    bottle: new THREE.MeshStandardMaterial({ color: 0x1d2a1f, roughness: 0.18, metalness: 0.2 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.03, metalness: 1, envMapIntensity: 1.2 }),
    tub: new THREE.MeshPhysicalMaterial({ color: 0xf7f5f1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x5fb2c4, roughness: 0.04, metalness: 0.1, clearcoat: 1, envMapIntensity: 1.6 }),
    deck: new THREE.MeshStandardMaterial({ map: T.decking(5, 4), roughness: 0.75 }),
    lawn: new THREE.MeshStandardMaterial({ color: 0xa7b38f, roughness: 1 }),
    paving: new THREE.MeshStandardMaterial({ map: T.plaster('#dcd6cb', 12, 12), roughness: 0.9 }),
    glow: new THREE.MeshStandardMaterial({ color: 0xfff1d8, emissive: 0xffd49a, emissiveIntensity: 2.2 }),
    led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd8a8, emissiveIntensity: 3 }),
    fire: new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0xff7a2a, emissiveIntensity: 4 }),
  };
  [M.art1, M.art2] = [0, 1].map((v) => new THREE.MeshStandardMaterial({ map: T.artwork(v), roughness: 0.85 }));

  // ---------- helpers (y = bottom) ----------
  const put = (mesh, cast = true) => { mesh.castShadow = cast; mesh.receiveShadow = true; root.add(mesh); return mesh; };
  const box = (w, h, d, x, y, z, m, r = 0) => {
    const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
    g.translate(0, h / 2, 0);
    const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); return put(mesh);
  };
  const cyl = (rt, rb, h, x, y, z, m, seg = 32) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(0, h / 2, 0);
    const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); return put(mesh);
  };
  const glassPane = (w, h, d, x, y, z) => { const m = box(w, h, d, x, y, z, M.glass); m.castShadow = false; m.renderOrder = 5; return m; };
  const point = (x, y, z, intensity = 6, dist = 6, color = 0xffd29a) => {
    const l = new THREE.PointLight(color, intensity, dist, 2); l.position.set(x, y, z); root.add(l); return l;
  };
  const spot = (x, y, z, tx, ty, tz, intensity = 40, shadow = false) => {
    const s = new THREE.SpotLight(0xffe2bd, intensity, 9, 0.62, 0.7, 2);
    s.position.set(x, y, z); s.target.position.set(tx, ty, tz);
    if (shadow) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0005; s.shadow.radius = 4; }
    root.add(s); root.add(s.target);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), M.led); can.position.set(x, y + 0.04, z); root.add(can);
    return s;
  };
  // wall segments (thickness 0.2); along x at fixed z, or along z at fixed x
  const wallZ = (z, x0, x1, y0, y1, m = M.plaster) => box(x1 - x0, y1 - y0, 0.2, (x0 + x1) / 2, y0, z, m);
  const wallX = (x, z0, z1, y0, y1, m = M.plaster) => box(0.2, y1 - y0, z1 - z0, x, y0, (z0 + z1) / 2, m);
  const mullionsZ = (z, x0, x1, y0, y1, n) => {
    for (let i = 0; i <= n; i++) box(0.05, y1 - y0, 0.07, x0 + ((x1 - x0) / n) * i, y0, z, M.black);
    box(x1 - x0, 0.06, 0.08, (x0 + x1) / 2, y1 - 0.06, z, M.black);
    glassPane(x1 - x0, y1 - y0, 0.02, (x0 + x1) / 2, y0, z);
  };
  const mullionsX = (x, z0, z1, y0, y1, n) => {
    for (let i = 0; i <= n; i++) box(0.07, y1 - y0, 0.05, x, y0, z0 + ((z1 - z0) / n) * i, M.black);
    box(0.08, 0.06, z1 - z0, x, y1 - 0.06, (z0 + z1) / 2, M.black);
    glassPane(0.02, y1 - y0, z1 - z0, x, y0, (z0 + z1) / 2);
  };
  const slats = (count, w, h, d, at, step, m) => {
    const inst = new THREE.InstancedMesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, d) / 2.2).translate(0, h / 2, 0), m, count);
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) { o.position.set(at.x + step.x * i, at.y, at.z + step.z * i); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); }
    inst.castShadow = true; inst.receiveShadow = true; root.add(inst); return inst;
  };
  const plant = (x, y, z, s = 1) => {
    cyl(0.28 * s, 0.22 * s, 0.55 * s, x, y, z, M.terracotta, 28);
    const g = new THREE.SphereGeometry(1, 18, 10);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + i, h = (1.0 + (i % 4) * 0.28) * s;
      const stem = cyl(0.012, 0.016, h, x, y + 0.5 * s, z, M.leaf2, 6);
      stem.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25);
      const leaf = new THREE.Mesh(g, i % 2 ? M.leaf : M.leaf2);
      leaf.scale.set(0.16 * s, 0.42 * s, 0.012);
      leaf.position.set(x + Math.cos(a) * 0.32 * s, y + 0.5 * s + h, z + Math.sin(a) * 0.32 * s);
      leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.4);
      put(leaf);
      const ph = Math.random() * 6;
      anims.push((t) => { leaf.rotation.z = Math.cos(a) * 0.4 + Math.sin(t * 0.8 + ph) * 0.03; });
    }
  };
  const tree = (x, z, s = 1) => {
    cyl(0.12 * s, 0.18 * s, 2.6 * s, x, 0, z, M.walnutDark, 10);
    const g = new THREE.IcosahedronGeometry(1, 2);
    [[0, 3.2, 0, 1.6], [0.9, 2.8, 0.4, 1.1], [-0.8, 3.6, -0.3, 1.2], [0.2, 4.2, 0.2, 1.0]].forEach(([dx, dy, dz, r], i) => {
      const m = new THREE.Mesh(g, i % 2 ? M.leaf2 : M.leaf); m.position.set(x + dx * s, dy * s, z + dz * s); m.scale.setScalar(r * s); put(m);
    });
  };

  // ---------- site ----------
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(160, 64), M.lawn);
  lawn.rotation.x = -Math.PI / 2; lawn.position.y = -0.06; lawn.receiveShadow = true; root.add(lawn);
  box(22, 0.06, 18, 0, -0.06, 0, M.paving);
  [[-13, 3, 1.2], [-15, -7, 1.4], [11, 11, 1.1], [-7, 13, 1.0], [5, 15, 1.3], [15, -3, 1.2], [1, -13, 1.5], [-11, 10, 0.9], [13, 6, 1.0], [-17, 12, 1.3]].forEach(([x, z, s]) => tree(x, z, s));
  // distant soft hills for depth
  const hillG = new THREE.SphereGeometry(1, 24, 12);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, r = 70 + (i % 3) * 12;
    const h = new THREE.Mesh(hillG, M.lawn); h.scale.set(18 + (i % 4) * 6, 6 + (i % 3) * 3, 14); h.position.set(Math.cos(a) * r, -2, Math.sin(a) * r); root.add(h);
  }

  // ---------- structure ----------
  box(14.4, 0.06, 10.4, 0, 0, 0, M.oak).castShadow = false; // ground floor finish
  // ground floor walls
  wallZ(-5, -7.2, 7.2, 0, 3.4);
  wallX(-7, -5, -4, 0, 3.4); wallX(-7, 4, 5, 0, 3.4);
  mullionsX(-7, -4, 4, 0.06, 3.2, 6);
  wallX(7, -5, 5, 0, 3.4);
  wallZ(5, -7.2, -6.5, 0, 3.4); wallZ(5, 6.5, 7.2, 0, 3.4);
  mullionsZ(5, -6.5, 6.5, 0.06, 3.2, 8);
  // ceiling / first-floor slab with stair void (x 5.6..7, z 0.6..4.8)
  const slab = (y, m) => {
    box(12.6, 0.2, 10.2, -0.7, y, 0, m); box(1.4, 0.2, 5.6, 6.3, y, -2.2, m); box(1.4, 0.2, 0.2, 6.3, y, 4.9, m);
  };
  slab(3.2, M.ceiling);
  box(12.6, 0.02, 10.2, -0.7, F1 - 0.01, 0, M.oakUp).castShadow = false;
  box(1.4, 0.02, 5.6, 6.3, F1 - 0.01, -2.2, M.oakUp).castShadow = false;
  // first floor walls
  wallZ(-5, -7.2, 7.2, F1, 6.8);
  wallX(-7, -5, -4, F1, 6.8); wallX(-7, 1, 5, F1, 6.8);
  mullionsX(-7, -4, 1, F1 + 0.04, 6.6, 4);
  wallX(7, -5, 5, F1, 6.8);
  wallZ(5, -7.2, -6.5, F1, 6.8); wallZ(5, 5.4, 7.2, F1, 6.8);
  mullionsZ(5, -6.5, 5.4, F1 + 0.04, 6.6, 7);
  // partition between bedroom (x<0) and bath (x>0) with a door gap at z 2..3.4
  wallX(0, -5, 2, F1, 6.6); wallX(0, 3.4, 5, F1, 6.6); wallX(0, 2, 3.4, 5.7, 6.6);
  // stair-void railing upstairs
  glassPane(0.02, 1.0, 4.0, 5.55, F1, 2.7); box(0.04, 0.04, 4.0, 5.55, F1 + 1.0, 2.7, M.black);
  // roof slab and terrace deck
  slab(6.6, M.ceiling);
  box(12.6, 0.04, 10.2, -0.7, ROOF - 0.02, 0, M.deck).castShadow = false;
  box(1.4, 0.04, 5.6, 6.3, ROOF - 0.02, -2.2, M.deck).castShadow = false;

  // ---------- ground floor: living ----------
  box(4.4, 0.02, 3.2, -4.3, 0.06, -0.8, M.rug).castShadow = false;
  // fireplace wall in honed stone with log niche
  box(3.6, 3.14, 0.32, -4.2, 0.06, -4.74, M.stone);
  box(2.3, 0.42, 0.06, -4.2, 0.55, -4.56, new THREE.MeshStandardMaterial({ color: 0x0c0b0a, roughness: 0.9 }));
  const flame = box(2.1, 0.16, 0.03, -4.2, 0.62, -4.52, M.fire); flame.castShadow = false;
  const fireLight = point(-4.2, 0.8, -4.2, 4, 5, 0xff9a4a);
  anims.push((t) => { const f = 0.75 + Math.sin(t * 7.1) * 0.1 + Math.sin(t * 13.3) * 0.08 + Math.sin(t * 3.7) * 0.07; M.fire.emissiveIntensity = 4 * f; fireLight.intensity = 4 * f; });
  // log niche
  box(1.2, 1.7, 0.45, -1.75, 0.06, -4.67, M.walnutDark);
  const logs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.4, 14).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7a5640, roughness: 0.95 }), 42);
  const lo = new THREE.Object3D();
  for (let i = 0; i < 42; i++) { lo.position.set(-2.24 + (i % 7) * 0.16 + (Math.floor(i / 7) % 2) * 0.05, 0.2 + Math.floor(i / 7) * 0.14, -4.52); lo.rotation.z = i; lo.updateMatrix(); logs.setMatrixAt(i, lo.matrix); }
  logs.castShadow = true; logs.receiveShadow = true; root.add(logs);
  // artwork beside fireplace
  box(1.0, 1.5, 0.04, -6.3, 1.0, -4.88, M.art1);
  // modular boucle sofa facing the fire
  box(3.0, 0.42, 1.05, -4.2, 0.06, 0.9, M.boucle, 0.14);
  box(3.0, 0.42, 0.3, -4.2, 0.46, 1.3, M.boucle, 0.13);
  box(0.95, 0.42, 2.2, -6.25, 0.06, -0.55, M.boucle, 0.14);
  box(0.3, 0.42, 2.2, -6.62, 0.46, -0.55, M.boucle, 0.13);
  [[-5.2, 1.08], [-4.6, 1.1], [-3.3, 1.1]].forEach(([x, z], i) => { const p = box(0.5, 0.42, 0.16, x, 0.46, z, i === 1 ? M.cocoa : M.tan, 0.07); p.rotation.x = -0.25; });
  // nested travertine tables
  cyl(0.55, 0.55, 0.32, -4.3, 0.06, -0.7, M.marble, 48);
  cyl(0.36, 0.36, 0.24, -3.55, 0.06, -1.25, M.marble, 48);
  cyl(0.09, 0.07, 0.24, -4.4, 0.38, -0.7, M.ceramic, 24);
  box(0.36, 0.05, 0.26, -4.0, 0.38, -0.55, M.cocoa, 0.01);
  // arc floor lamp
  cyl(0.18, 0.2, 0.05, -2.3, 0.06, 1.7, M.marble);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.018, 8, 40, Math.PI * 0.62), M.brass);
  arc.position.set(-2.3 - 1.0, 1.0, 1.7); arc.rotation.z = 0.15; put(arc);
  cyl(0.22, 0.05, 0.22, -3.5, 1.6, 1.4, M.brass, 24);
  point(-3.5, 1.5, 1.4, 3, 4);
  plant(-6.35, 0.06, 3.9, 1.25);
  plant(-0.5, 0.06, -4.4, 0.9);

  // ---------- kitchen ----------
  const cab = (x0, x1, y0, y1) => {
    box(x1 - x0, y1 - y0, 0.6, (x0 + x1) / 2, y0, -4.6, M.walnut);
    slats(Math.round((x1 - x0) / 0.1), 0.035, y1 - y0 - 0.04, 0.03, { x: x0 + 0.05, y: y0 + 0.02, z: -4.29 }, { x: 0.1, z: 0 }, M.walnutDark);
  };
  cab(1.2, 3.2, 0.06, 3.2); cab(4.8, 6.8, 0.06, 3.2); cab(3.2, 4.8, 0.06, 0.9); cab(3.2, 4.8, 2.25, 3.2);
  box(1.6, 0.05, 0.62, 4.0, 0.9, -4.6, M.marble);
  box(1.6, 1.35, 0.04, 4.0, 0.9, -4.88, M.marbleWall);
  [1.35, 1.8].forEach((y) => { box(1.6, 0.04, 0.3, 4.0, y, -4.72, M.walnut); const l = box(1.5, 0.012, 0.02, 4.0, y - 0.012, -4.62, M.led); l.castShadow = false; });
  [[3.45, 1.39, 0.08, 0.2], [3.75, 1.39, 0.06, 0.14], [4.4, 1.84, 0.1, 0.18], [4.65, 1.84, 0.05, 0.24], [3.6, 1.84, 0.12, 0.08], [4.3, 0.95, 0.14, 0.12]].forEach(([x, y, r, h]) => cyl(r, r * 0.8, h, x, y, -4.72, M.ceramic, 24));
  // island
  box(3.0, 0.88, 1.0, 4.0, 0.06, -1.7, M.walnut);
  slats(30, 0.035, 0.84, 0.03, { x: 2.55, y: 0.08, z: -1.19 }, { x: 0.1, z: 0 }, M.walnutDark);
  box(3.25, 0.06, 1.15, 4.0, 0.94, -1.7, M.marble, 0.01);
  for (let i = 0; i < 3; i++) {
    const x = 3.1 + i * 0.9;
    cyl(0.2, 0.2, 0.06, x, 0.72, -0.85, M.tan, 28);
    [[0.12, 0.12], [-0.12, 0.12], [0.12, -0.12], [-0.12, -0.12]].forEach(([dx, dz]) => cyl(0.012, 0.012, 0.68, x + dx, 0.06, -0.85 + dz, M.black, 8));
    // pendant
    cyl(0.006, 0.006, 0.95, x, 2.25, -1.7, M.black, 6);
    cyl(0.13, 0.13, 0.26, x, 2.0, -1.7, M.black, 28);
    const lens = cyl(0.11, 0.11, 0.01, x, 1.995, -1.7, M.glow, 24); lens.castShadow = false;
    point(x, 1.85, -1.7, 4, 4.5);
  }
  // wine wall on the right wall
  box(0.4, 2.6, 2.0, 6.7, 0.2, -3.5, M.walnutDark);
  const bl = box(0.02, 2.4, 1.8, 6.52, 0.3, -3.5, M.led); bl.castShadow = false; M.led.emissiveIntensity = 2.4;
  const bottles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.038, 0.038, 0.32, 12).rotateZ(Math.PI / 2), M.bottle, 60);
  const bo = new THREE.Object3D();
  for (let i = 0; i < 60; i++) { bo.position.set(6.62, 0.45 + Math.floor(i / 6) * 0.23, -4.25 + (i % 6) * 0.3); bo.updateMatrix(); bottles.setMatrixAt(i, bo.matrix); }
  bottles.castShadow = true; root.add(bottles);
  for (let r = 0; r <= 10; r++) box(0.36, 0.02, 1.9, 6.7, 0.32 + r * 0.23, -3.5, M.walnut);

  // ---------- dining ----------
  box(2.4, 0.06, 1.0, 3.5, 0.74, 2.6, M.oakSolid, 0.01);
  box(0.08, 0.68, 0.8, 2.5, 0.06, 2.6, M.oakSolid); box(0.08, 0.68, 0.8, 4.5, 0.06, 2.6, M.oakSolid);
  [[2.8, 1.85], [3.5, 1.85], [4.2, 1.85], [2.8, 3.35], [3.5, 3.35], [4.2, 3.35]].forEach(([x, z]) => {
    box(0.46, 0.08, 0.46, x, 0.44, z, M.linen, 0.04);
    box(0.46, 0.42, 0.06, x, 0.52, z + (z < 2.6 ? -0.22 : 0.22), M.linen, 0.03);
    [[0.18, 0.18], [-0.18, 0.18], [0.18, -0.18], [-0.18, -0.18]].forEach(([dx, dz]) => cyl(0.014, 0.014, 0.44, x + dx, 0.06, z + dz, M.oakSolid, 8));
  });
  box(1.7, 0.05, 0.08, 3.5, 2.2, 2.6, M.black);
  const strip = box(1.6, 0.01, 0.05, 3.5, 2.19, 2.6, M.glow); strip.castShadow = false;
  cyl(0.004, 0.004, 1.0, 2.8, 2.25, 2.6, M.black, 4); cyl(0.004, 0.004, 1.0, 4.2, 2.25, 2.6, M.black, 4);
  point(3.5, 2.0, 2.6, 4, 4.5);
  cyl(0.12, 0.09, 0.3, 3.5, 0.8, 2.6, M.ceramic, 24);

  // ---------- floating oak stair ----------
  for (let i = 0; i < 12; i++) box(1.15, 0.06, 0.33, 6.32, 0.283 * (i + 1) - 0.06, 0.9 + 0.33 * i + 0.165, M.oakSolid);
  const rail = glassPane(0.02, 0.95, 4.4, 5.72, 0, 0); rail.position.set(5.72, 1.6, 2.85); rail.rotation.x = -Math.atan2(3.4, 3.96);

  // ---------- downlights ----------
  spot(-4.2, 3.15, -3.6, -4.2, 0.8, -4.9, 55, true);
  spot(-1.8, 3.15, -3.8, -1.8, 0.6, -4.9, 35);
  spot(2.2, 3.15, -3.6, 2.2, 0.6, -4.9, 35);
  spot(5.8, 3.15, -3.6, 5.8, 0.6, -4.9, 35);
  spot(-4.3, 3.15, 0.6, -4.3, 0, 0.2, 30);

  // ---------- first floor: bedroom ----------
  box(4.2, 0.02, 3.4, -3.5, F1, -2.6, M.rug).castShadow = false;
  box(5.0, 2.7, 0.06, -3.5, F1, -4.86, M.walnut);
  slats(48, 0.04, 2.66, 0.035, { x: -5.95, y: F1 + 0.02, z: -4.81 }, { x: 0.1, z: 0 }, M.walnutDark);
  box(2.1, 0.32, 2.3, -3.5, F1, -3.6, M.tan, 0.06);
  box(2.0, 0.24, 2.2, -3.5, F1 + 0.32, -3.62, M.linen, 0.1);
  box(2.04, 0.08, 1.4, -3.5, F1 + 0.54, -3.1, M.linen, 0.04);
  box(2.06, 0.03, 0.55, -3.5, F1 + 0.61, -2.75, M.sage, 0.01);
  [[-4.05, -4.45], [-2.95, -4.45]].forEach(([x, z]) => { const p = box(0.8, 0.22, 0.42, x, F1 + 0.56, z, M.linen, 0.1); p.rotation.x = -0.35; });
  box(0.6, 0.2, 0.4, -3.5, F1 + 0.56, -4.15, M.cocoa, 0.08).rotation.x = -0.3;
  [-5.0, -2.0].forEach((x) => {
    box(0.55, 0.5, 0.42, x, F1, -4.55, M.walnut, 0.02);
    cyl(0.08, 0.1, 0.32, x, F1 + 0.5, -4.55, M.ceramic, 20);
    const shade = cyl(0.17, 0.2, 0.22, x, F1 + 0.82, -4.55, M.glow, 24); shade.castShadow = false;
    point(x, F1 + 0.9, -4.4, 3, 4);
  });
  box(1.5, 0.45, 0.45, -3.5, F1, -1.95, M.boucle, 0.08);
  plant(-6.4, F1, 0.3, 1.1);
  box(1.0, 1.4, 0.04, -0.13, F1 + 0.9, -2.0, M.art2).rotation.y = -Math.PI / 2;
  spot(-3.5, 6.55, -3.0, -3.5, F1, -4.8, 40, true);
  spot(-5.8, 6.55, -0.8, -5.8, F1, -1.0, 22);

  // ---------- first floor: bathroom ----------
  box(5.2, 3.2, 0.05, 2.8, F1, -4.86, M.marbleWall);
  const tubPts = [[0, 0], [0.5, 0], [0.7, 0.06], [0.8, 0.35], [0.84, 0.56], [0.79, 0.58], [0.74, 0.36], [0.66, 0.12], [0, 0.12]].map(([r, y]) => new THREE.Vector2(r, y));
  const tub = new THREE.Mesh(new THREE.LatheGeometry(tubPts, 64), M.tub);
  tub.scale.set(1.0, 1, 0.52); tub.position.set(2.4, F1, -3.6); put(tub);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.7, 48), M.water); water.rotation.x = -Math.PI / 2; water.scale.set(1, 0.5, 1); water.position.set(2.4, F1 + 0.42, -3.6); root.add(water);
  cyl(0.02, 0.02, 1.0, 3.45, F1, -3.6, M.black, 10); box(0.22, 0.02, 0.03, 3.36, F1 + 0.98, -3.6, M.black);
  box(1.7, 0.42, 0.5, 4.6, F1 + 0.45, -4.6, M.walnut, 0.02);
  box(1.75, 0.04, 0.54, 4.6, F1 + 0.87, -4.6, M.marble);
  const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.18, 0], [0.22, 0.12], [0.2, 0.13], [0.16, 0.03], [0, 0.03]].map(([r, y]) => new THREE.Vector2(r, y)), 40), M.ceramic);
  bowl.position.set(4.6, F1 + 0.91, -4.55); put(bowl);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.02, 12, 64), M.brass); ring.position.set(4.6, F1 + 1.72, -4.82); put(ring);
  const mir = new THREE.Mesh(new THREE.CircleGeometry(0.45, 64), M.mirror); mir.position.set(4.6, F1 + 1.72, -4.83); root.add(mir);
  [3.95, 5.25].forEach((x) => { const g = cyl(0.07, 0.07, 0.24, x, F1 + 1.5, -4.75, M.glow, 20); g.castShadow = false; point(x, F1 + 1.6, -4.5, 1.6, 3); });
  plant(1.0, F1, -4.3, 0.8);
  box(0.5, 0.45, 0.35, 1.2, F1, -2.6, M.oakSolid, 0.03);
  spot(2.4, 6.55, -3.0, 2.4, F1, -4.8, 38, true);

  // ---------- roof terrace ----------
  [[-0.7, 4.98, 12.6, 0.02], [-0.7, -4.98, 12.6, 0.02]].forEach(([x, z, w]) => glassPane(w, 1.05, 0.02, x, ROOF, z));
  glassPane(0.02, 1.05, 10.0, -6.98, ROOF, 0);
  glassPane(0.02, 1.05, 4.2, 5.55, ROOF, 2.7);
  box(4.8, 0.32, 3.8, -4.4, ROOF, -2.7, M.plasterOut, 0.03);
  const pool = box(4.4, 0.04, 3.4, -4.4, ROOF + 0.27, -2.7, M.water); pool.castShadow = false;
  anims.push((t) => { M.water.clearcoatRoughness = 0.05 + Math.sin(t * 1.3) * 0.03; });
  [[-1.4, -3.4], [-1.4, -1.9]].forEach(([x, z]) => { box(1.9, 0.28, 0.75, x + 0.2, ROOF, z, M.linen, 0.08); const b = box(0.55, 0.6, 0.75, x - 0.75, ROOF + 0.12, z, M.linen, 0.08); b.rotation.z = 0.5; });
  [[0.8, -4.4], [4.4, -4.4], [0.8, -0.8], [4.4, -0.8]].forEach(([x, z]) => box(0.12, 2.6, 0.12, x, ROOF, z, M.oakSolid));
  slats(14, 0.07, 0.12, 3.8, { x: 0.8, y: ROOF + 2.6, z: -2.6 }, { x: 0.28, z: 0 }, M.oakSolid);
  box(2.6, 0.38, 0.9, 2.6, ROOF, -3.6, M.boucle, 0.12); box(2.6, 0.4, 0.25, 2.6, ROOF + 0.38, -4.0, M.boucle, 0.1);
  cyl(0.45, 0.45, 0.34, 2.6, ROOF, -2.3, M.oakSolid, 40);
  [[-6.3, 3.6], [-3.2, 4.3], [0.2, 4.3], [3.4, 4.3]].forEach(([x, z]) => { box(1.4, 0.5, 0.6, x, ROOF, z, M.plasterOut, 0.05); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 2), M.leaf2); b.scale.set(1.2, 0.6, 0.6); b.position.set(x, ROOF + 0.7, z); put(b); });
  const bulbs = [];
  for (let i = 0; i < 16; i++) { const u = i / 15; const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M.glow); b.position.set(0.8 + u * 3.6, ROOF + 2.45 - Math.sin(u * Math.PI) * 0.3, -0.8); root.add(b); bulbs.push(b); }

  // camera stations: p = eye position, t = look target. Named ones are rooms.
  const stations = [
    { p: [-0.6, 1.6, 4.3], t: [-4.4, 1.0, -3.0], name: 'Living room', floor: 0, spots: [
      { at: [-4.2, 0.75, 0.9], title: 'Modular boucle sofa', text: 'Deep, low seating that wraps around the fire — made for long evenings.' },
      { at: [-4.2, 1.6, -4.6], title: 'Stone fireplace', text: 'Honed stone wall with a linear gas fire and a built-in log store.' } ] },
    { p: [-3.0, 1.35, 2.2], t: [-3.6, 1.0, -5.0], name: 'Fireplace lounge', floor: 0, spots: [
      { at: [-1.75, 1.0, -4.5], title: 'Log store', text: 'Walnut-lined niche, part of the fireplace composition.' } ] },
    { p: [0.8, 1.6, 1.2], t: [4.4, 1.0, -3.6], name: 'Kitchen', floor: 0, spots: [
      { at: [4.0, 1.05, -1.2], title: 'Walnut island', text: 'Fluted walnut island with a 3.2 m marble top and seating for three.' },
      { at: [4.0, 1.6, -4.6], title: 'Lit display niche', text: 'Marble-backed shelving with warm LED strips.' } ] },
    { p: [2.6, 1.55, 0.2], t: [6.9, 1.4, -3.6], name: 'Wine wall', floor: 0, spots: [
      { at: [6.6, 1.5, -3.5], title: 'Wine wall', text: 'Backlit storage for 60 bottles, built into the kitchen wall.' } ] },
    { p: [1.6, 1.6, 0.4], t: [4.0, 0.8, 3.2], name: 'Dining', floor: 0, spots: [
      { at: [3.5, 0.85, 2.6], title: 'Dining for six', text: 'Solid oak table under a linear pendant, facing the garden.' } ] },
    { p: [3.6, 1.6, 1.0], t: [6.4, 2.0, 3.4], name: 'Staircase', floor: 0, spots: [
      { at: [6.3, 1.6, 2.6], title: 'Floating oak stair', text: 'Cantilevered treads with a frameless glass balustrade.' } ] },
    { p: [6.3, 3.0, 2.3], t: [6.3, 5.0, 5.2] },
    { p: [5.1, 5.0, 4.3], t: [0.0, 4.9, 2.7] },
    { p: [-0.7, 5.0, 2.9], t: [-3.6, 4.0, -4.5], name: 'Master bedroom', floor: 1, spots: [
      { at: [-3.5, 4.1, -3.3], title: 'Master bed', text: 'King bed set against a full-width fluted walnut wall.' },
      { at: [-6.6, 5.0, -1.5], title: 'Garden window', text: 'Floor-to-ceiling glazing looking over the trees.' } ] },
    { p: [0.9, 5.0, 2.7], t: [2.6, 4.2, -4.0] },
    { p: [2.2, 5.0, 1.0], t: [2.6, 3.9, -4.4], name: 'Bathroom', floor: 1, spots: [
      { at: [2.4, 3.95, -3.6], title: 'Freestanding tub', text: 'Stone-resin tub with a floor-mounted filler.' },
      { at: [4.6, 5.1, -4.8], title: 'Marble vanity', text: 'Full-height marble wall, vessel basin and brass mirror.' } ] },
    { p: [5.0, 5.2, 2.2], t: [6.3, 7.5, 4.0] },
    { p: [6.2, 7.1, 3.0], t: [0, 8, -2] },
    { p: [3.2, 8.7, 4.0], t: [-3.0, 6.9, -2.4], name: 'Roof terrace', floor: 2, spots: [
      { at: [-4.4, 7.2, -2.7], title: 'Terrace pool', text: 'Raised plunge pool with glass railings all round.' },
      { at: [2.6, 9.2, -2.6], title: 'Oak pergola', text: 'Shaded lounge with evening string lights.' } ] },
  ];

  return { root, anims, stations, update: (t) => anims.forEach((a) => a(t)) };
}
