import * as THREE from 'three';
import { Kit, PAL, mat, glowMat } from './kit.js';

// Procedural facade: grey glazing with a few warm lit windows (also used as emissive map)
function facade(seed) {
  const W = 64, H = 128, cols = 4, rows = 10;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const base = mk(), glow = mk();
  const b = base.getContext('2d'), g = glow.getContext('2d');
  b.fillStyle = '#f6f5f2'; b.fillRect(0, 0, W, H);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = 4 + c * 15, y = 4 + r * 12.4, lit = rnd() < 0.22;
    b.fillStyle = lit ? '#f7d9a8' : '#c6d0d7'; b.fillRect(x, y, 11, 8);
    if (lit) { g.fillStyle = '#ffc777'; g.fillRect(x, y, 11, 8); }
  }
  const t1 = new THREE.CanvasTexture(base), t2 = new THREE.CanvasTexture(glow);
  t1.colorSpace = THREE.SRGBColorSpace;
  [t1, t2].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; });
  return [t1, t2];
}

export function buildCity() {
  const k = new Kit();
  const [fMap, fGlow] = facade(3);

  // base plate
  k.box(24, 0.6, 24, 0, -0.6, 0, PAL.grey, 0, 0.18);
  k.box(24.06, 0.06, 24.06, 0, -0.42, 0, PAL.dark, 0, 0.02);
  k.box(23.4, 0.06, 23.4, 0, 0, 0, PAL.soft, 0.05, 0.02);

  // river with bridges
  k.box(23.4, 0.05, 2.4, 0, 0.04, -9.9, mat(PAL.water, { roughness: 0.15, emissive: 0x8fd6e6, emissiveIntensity: 0.2 }), 0.1, 0.01);

  // roads + lane markings
  const road = 0x4a4f57;
  k.box(23.4, 0.04, 1.4, 0, 0.06, -2, road, 0.15, 0.01);
  k.box(23.4, 0.04, 1.4, 0, 0.06, 5.5, road, 0.15, 0.01);
  k.box(1.4, 0.04, 20.6, -3, 0.06, 1.4, road, 0.15, 0.01);
  k.box(1.4, 0.04, 20.6, 6, 0.06, 1.4, road, 0.15, 0.01);
  for (let i = -11; i < 11; i += 1.2) {
    k.box(0.5, 0.01, 0.06, i + 0.3, 0.1, -2, PAL.white, 0.25, 0.005);
    k.box(0.5, 0.01, 0.06, i + 0.3, 0.1, 5.5, PAL.white, 0.25, 0.005);
  }
  for (let z = -8.6; z < 11.5; z += 1.2) {
    k.box(0.06, 0.01, 0.5, -3, 0.1, z + 0.3, PAL.white, 0.25, 0.005);
    k.box(0.06, 0.01, 0.5, 6, 0.1, z + 0.3, PAL.white, 0.25, 0.005);
  }
  for (const x of [-3, 6]) {
    k.box(1.7, 0.22, 3.4, x, 0.25, -9.9, PAL.white, 0.3, 0.04);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.07, 8, 32, Math.PI), mat(PAL.white));
    arch.rotation.y = Math.PI / 2; arch.position.set(x + 0.8, 0.05, -9.9);
    const arch2 = arch.clone(); arch2.position.x = x - 0.8;
    k.reg(arch, 0.35); k.reg(arch2, 0.35);
  }

  // buildings
  const B = [
    [-10, -6.4, 2.2, 2.2, 4], [-7.2, -6.6, 2.6, 1.8, 6], [-5, -4.2, 1.8, 1.8, 3], [-9.8, -3.9, 2.6, 1.6, 2.4],
    [-0.6, -6.3, 2.4, 2.6, 7.5], [2.6, -6.7, 2.6, 2, 5], [3.8, -4, 2, 1.6, 3.2], [0.4, -3.9, 2.2, 1.4, 2.2],
    [-5, 3.6, 1.6, 1.6, 1.6], [-5, 0.2, 1.6, 1.6, 2],
    [4.3, 3.8, 1.6, 1.6, 4], [-1.2, 3.8, 1.6, 1.6, 3],
    [-1, 7.8, 2.4, 1.8, 3], [2.4, 7.8, 2.4, 1.8, 4.5], [8, 7.8, 2, 1.8, 2.6], [10.6, 7.6, 1.6, 2, 3.6],
  ];
  B.forEach(([x, z, w, d, h], i) => {
    const m = new THREE.MeshStandardMaterial({ map: fMap.clone(), emissiveMap: fGlow.clone(), emissive: 0xffc777, emissiveIntensity: 0.55, roughness: 0.8 });
    [m.map, m.emissiveMap].forEach((t) => { t.repeat.set(Math.max(1, Math.round(w)), Math.max(1, Math.round(h / 2.2))); t.needsUpdate = true; });
    k.box(w, h, d, x, 0.06, z, m, 0.3 + i * 0.05, 0.06);
    k.box(w + 0.08, 0.12, d + 0.08, x, h + 0.06, z, PAL.white, 0.5 + i * 0.05, 0.04);
  });

  // landmark tower with blinking beacon
  const towerM = new THREE.MeshStandardMaterial({ map: fMap.clone(), emissiveMap: fGlow.clone(), emissive: 0xffc777, emissiveIntensity: 0.6, roughness: 0.6 });
  [towerM.map, towerM.emissiveMap].forEach((t) => { t.repeat.set(3, 5); t.needsUpdate = true; });
  k.box(2.6, 9, 2.6, 1.5, 0.06, 1.6, towerM, 0.4, 0.08);
  k.box(2.0, 2, 2.0, 1.5, 9.06, 1.6, towerM, 0.6, 0.08);
  k.cyl(0.05, 2.2, 1.5, 11.06, 1.6, PAL.mid, 0.8, 8);
  const beacon = k.ball(0.14, 1.5, 13.2, 1.6, glowMat(0xffd0a0, 2), 0.9);
  beacon.castShadow = false;
  k.anims.push((t) => { beacon.material.emissiveIntensity = Math.sin(t * 3) > 0.6 ? 3 : 0.3; });

  // construction site with crane and a building rising floor by floor
  k.box(3, 0.1, 3, -8.6, 0.06, 1.6, PAL.grey, 0.4, 0.02);
  const floors = [];
  for (let i = 0; i < 7; i++) {
    const f = k.box(2.4, 0.42, 2.4, -8.6, 0.16 + i * 0.5, 1.6, i % 2 ? PAL.white : PAL.soft, 0.5, 0.03);
    floors.push(f);
  }
  k.anims.push((t) => {
    const phase = (t % 10) / 10 * 9;
    floors.forEach((f, i) => { const v = Math.min(1, Math.max(0.0001, phase - i)); f.scale.y = v; f.visible = v > 0.001; });
  });
  k.box(0.22, 6.4, 0.22, -6.5, 0.06, -0.3, PAL.amber, 0.5, 0.02);
  const jib = new THREE.Group(); jib.position.set(-6.5, 6.4, -0.3); k.reg(jib, 0.7);
  const jm = mat(PAL.amber);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(5, 0.16, 0.16), jm); arm.position.x = -1.6; jib.add(arm);
  const cw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.5), mat(PAL.dark)); cw.position.x = 0.8; jib.add(cw);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4), mat(PAL.dark)); cable.position.set(-3.4, -1.2, 0); jib.add(cable);
  const load = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.5), mat(PAL.white)); load.position.set(-3.4, -2.5, 0); jib.add(load);
  jib.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  k.anims.push((t) => { jib.rotation.y = Math.sin(t * 0.35) * 0.7; });

  // park with pond
  k.box(4.6, 0.06, 5.6, 9.2, 0.06, 1.7, PAL.sage, 0.3, 0.06);
  k.cyl(0.9, 0.04, 9.6, 0.1, 2.6, mat(PAL.water, { roughness: 0.15 }), 0.4, 32);
  [[7.8, -0.1], [10.6, 0.2], [8.0, 3.8], [10.8, 4.0], [9.3, 0.9]].forEach(([x, z], i) => k.tree(x, 0.1, z, 0.75, 0.6 + i * 0.04));

  // street trees
  [[-6, -1], [-1, -1], [3, -1], [9, -1], [-8, 4.4], [-1, 4.4], [3, 6.6], [-7, 6.6], [10.5, -3]].forEach(([x, z], i) => k.tree(x, 0.06, z, 0.55, 0.7 + i * 0.03));

  // wind turbines
  [[8, -7], [10.6, -5.4], [8.4, -3.9]].forEach(([x, z], i) => {
    k.cyl(0.08, 4.6, x, 0.06, z, PAL.white, 0.5 + i * 0.05, 12);
    const hub = new THREE.Group(); hub.position.set(x, 4.7, z + 0.15); k.reg(hub, 0.7 + i * 0.05);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.04).translate(0, 0.95, 0), mat(PAL.white));
      blade.rotation.z = (b * Math.PI * 2) / 3; blade.castShadow = true; hub.add(blade);
    }
    const sp = 1.2 + i * 0.25;
    k.anims.push((t) => { hub.rotation.z = t * sp; });
  });

  // solar field
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const p = k.box(1.5, 0.05, 0.75, -10.4 + c * 1.8, 0.45, 6.8 + r * 1.1, mat(PAL.panel, { roughness: 0.25, metalness: 0.3 }), 0.6 + (r + c) * 0.03, 0.01);
    p.rotation.x = -0.45;
    k.box(0.06, 0.4, 0.06, -10.4 + c * 1.8, 0.06, 6.8 + r * 1.1, PAL.mid, 0.6, 0.01);
  }

  // elevated metro with a train
  k.box(23.2, 0.18, 0.8, 0, 2.2, 10.6, PAL.white, 0.5, 0.05);
  for (let x = -10.5; x <= 10.5; x += 3) k.box(0.3, 2.2, 0.3, x, 0.06, 10.6, PAL.grey, 0.45, 0.04);
  const cars = [];
  for (let i = 0; i < 3; i++) {
    const c = k.box(1.4, 0.55, 0.6, 0, 2.38, 10.6, PAL.white, 0, 0.12); c.userData.i = i; cars.push(c);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.62), glowMat(0xcfe6ff, 0.8)); strip.position.y = 0.32; c.add(strip);
  }
  k.parts = k.parts.filter((p) => !cars.includes(p.obj));
  k.anims.push((t) => cars.forEach((c, i) => {
    const x = ((t * 2.6) % 34) - 17 - i * 1.5;
    c.position.x = x; c.visible = Math.abs(x) < 11.2;
  }));

  // traffic
  const traffic = [];
  const colors = [PAL.white, PAL.dark, PAL.amber, PAL.white, PAL.mid, PAL.white, PAL.amber, PAL.dark];
  const lanes = [
    { axis: 'x', fixed: -2.3, dir: 1 }, { axis: 'x', fixed: -1.7, dir: -1 },
    { axis: 'x', fixed: 5.2, dir: 1 }, { axis: 'x', fixed: 5.8, dir: -1 },
    { axis: 'z', fixed: -3.3, dir: 1 }, { axis: 'z', fixed: -2.7, dir: -1 },
    { axis: 'z', fixed: 5.7, dir: 1 }, { axis: 'z', fixed: 6.3, dir: -1 },
  ];
  lanes.forEach((l, i) => {
    for (let n = 0; n < 2; n++) {
      const car = l.axis === 'x' ? k.box(0.62, 0.26, 0.32, 0, 0.08, l.fixed, colors[(i + n) % 8], 0, 0.08) : k.box(0.32, 0.26, 0.62, l.fixed, 0.08, 0, colors[(i + n * 3) % 8], 0, 0.08);
      traffic.push({ car, l, off: n * 11 + i * 2.7, sp: 1.6 + (i % 3) * 0.4 });
    }
  });
  k.parts = k.parts.filter((p) => !traffic.some((c) => c.car === p.obj));
  k.anims.push((t) => traffic.forEach(({ car, l, off, sp }) => {
    const v = (((t * sp + off) % 21) + 21) % 21 - 10.5;
    const pos = v * l.dir;
    if (l.axis === 'x') car.position.x = pos; else car.position.z = Math.max(-8.6, Math.min(11, pos + 1.4));
  }));

  // drifting clouds that cast soft moving shadows
  const cloudM = mat(0xffffff, { transparent: true, opacity: 0.92, roughness: 1 });
  const clouds = [[-6, 12.5, -4], [5, 13.5, 3], [-2, 12, 8]].map(([x, y, z], i) => {
    const g = new THREE.Group(); g.position.set(x, y, z);
    [[0, 0, 0, 1.2], [1.1, -0.2, 0.3, 0.9], [-1.0, -0.25, -0.2, 0.8], [0.3, 0.3, -0.5, 0.85]].forEach(([dx, dy, dz, r]) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), cloudM); s.position.set(dx, dy, dz); s.scale.y = 0.6; s.castShadow = true; g.add(s);
    });
    k.root.add(g); return { g, x, sp: 0.35 + i * 0.12 };
  });
  k.anims.push((t) => clouds.forEach((c) => { c.g.position.x = ((c.x + t * c.sp + 16) % 32) - 16; }));

  return { root: k.root, parts: k.parts, anims: k.anims, frame: { H: 26, W: 38, ty: 2.6 }, shadow: 17, update: (t) => k.anims.forEach((a) => a(t)) };
}
