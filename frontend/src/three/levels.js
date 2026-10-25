import * as THREE from 'three';
import { Kit, PAL, mat, glowMat, easeOut, clamp01 } from './kit.js';

const WALL_H = 2.7;
const SLAB = 0.35;

// shared floor plate, two back walls and the glowing lift core
function shell(k, { wallH = WALL_H, core = true } = {}) {
  k.box(8.8, SLAB, 8.8, 0, -SLAB, 0, PAL.grey, 0, 0.08);
  k.box(8.84, 0.05, 8.84, 0, -0.2, 0, PAL.dark, 0, 0.02);
  k.box(8.4, 0.06, 8.4, 0, 0, 0, PAL.white, 0.05, 0.02);
  k.box(8.8, wallH, 0.22, 0, 0.06, -4.3, PAL.white, 0.15, 0.05);
  k.box(0.22, wallH, 8.8, -4.3, 0.06, 0, PAL.soft, 0.2, 0.05);
  k.box(8.9, 0.07, 0.34, 0, wallH + 0.06, -4.3, PAL.grey, 0.3, 0.03);
  k.box(0.34, 0.07, 8.9, -4.3, wallH + 0.06, 0, PAL.grey, 0.3, 0.03);
  if (core) {
    k.cyl(0.55, WALL_H, -3.45, 0.06, -3.45, PAL.white, 0.25);
    const band = k.cyl(0.57, 0.07, -3.45, WALL_H - 0.4, -3.45, glowMat(0xfff7e6, 1.6), 0.5);
  }
}

// window opening: sky panel + glass + dark mullions along the back wall (z)
function backWindow(k, x0, x1, h, y = 0.2, delay = 0.45) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  k.box(w, h, 0.05, cx, y, -4.18, mat(PAL.sky, { emissive: 0xdff1f8, emissiveIntensity: 0.35 }), delay, 0.01);
  k.glass(w, h, 0.05, cx, y, -4.12, delay + 0.05);
  const n = Math.round(w / 1.0);
  for (let i = 0; i <= n; i++) k.box(0.05, h + 0.06, 0.09, x0 + (w / n) * i, y - 0.03, -4.12, PAL.dark, delay + 0.05, 0.01);
  k.box(w + 0.1, 0.07, 0.1, cx, y + h, -4.12, PAL.dark, delay + 0.05, 0.01);
}
function sideWindow(k, z0, z1, h, y = 0.2, delay = 0.45) {
  const w = z1 - z0, cz = (z0 + z1) / 2;
  k.box(0.05, h, w, -4.18, y, cz, mat(PAL.sky, { emissive: 0xdff1f8, emissiveIntensity: 0.35 }), delay, 0.01);
  k.glass(0.05, h, w, -4.12, y, cz, delay + 0.05);
  const n = Math.round(w / 1.0);
  for (let i = 0; i <= n; i++) k.box(0.09, h + 0.06, 0.05, -4.12, y - 0.03, z0 + (w / n) * i, PAL.dark, delay + 0.05, 0.01);
  k.box(0.1, 0.07, w + 0.1, -4.12, y + h, cz, PAL.dark, delay + 0.05, 0.01);
}

function pendant(k, x, z, y = 1.75, delay = 0.9) {
  k.cyl(0.012, 2.55 - y, x, y, z, PAL.dark, delay, 6);
  const s = k.ball(0.17, x, y - 0.3, z, glowMat(0xfff4e0, 1.8), delay + 0.05);
  s.castShadow = false;
  const ph = Math.random() * 6;
  k.anims.push((t) => { s.material.emissiveIntensity = 1.5 + Math.sin(t * 1.3 + ph) * 0.15; });
}

function ground(k) {
  shell(k);
  backWindow(k, -1.9, 3.6, 2.3);
  sideWindow(k, -1.0, 3.3, 2.3);
  // vertical oak slats along the left wall front
  for (let i = 0; i < 6; i++) k.box(0.1, 2.5, 0.12, -4.1, 0.06, -3.0 + i * 0.26 - 0.0, PAL.oak, 0.6 + i * 0.02, 0.02);
  // living: long sofa on the left wall, rug, coffee table, armchair, lamp
  k.cyl(1.9, 0.03, -1.9, 0.06, 0.4, PAL.grey, 0.5, 64);
  k.box(1.05, 0.46, 3.3, -3.4, 0.06, 0.4, PAL.soft, 0.6, 0.12);
  k.box(0.32, 0.9, 3.3, -3.82, 0.06, 0.4, PAL.soft, 0.62, 0.12);
  for (let i = 0; i < 3; i++) k.box(0.8, 0.14, 1.0, -3.3, 0.52, -0.5 + i * 1.1, PAL.white, 0.7 + i * 0.02, 0.06);
  k.box(0.9, 0.4, 0.9, -1.7, 0.06, 2.8, PAL.sage, 0.75, 0.16);
  k.cyl(0.62, 0.34, -1.9, 0.06, 0.4, PAL.oak, 0.7, 48);
  k.cyl(0.55, 0.03, -1.9, 0.4, 0.4, PAL.white, 0.72, 48);
  k.cyl(0.03, 1.9, -3.7, 0.06, -1.6, PAL.dark, 0.8, 10);
  const shade = k.cyl(0.27, 0.36, -3.7, 1.7, -1.6, glowMat(0xfff4e0, 1.1), 0.85);
  shade.castShadow = false;
  // kitchen island with stools + pendants
  k.box(2.9, 0.95, 1.15, 1.8, 0.06, -1.7, PAL.white, 0.65, 0.05);
  k.box(2.95, 0.07, 1.25, 1.8, 1.0, -1.7, PAL.soft, 0.68, 0.03);
  k.box(2.7, 0.8, 0.05, 1.8, 0.12, -1.1, PAL.oak, 0.7, 0.01);
  for (let i = 0; i < 3; i++) { k.cyl(0.19, 0.06, 1.0 + i * 0.8, 0.62, -0.6, PAL.oak, 0.85 + i * 0.03); k.cyl(0.03, 0.56, 1.0 + i * 0.8, 0.06, -0.6, PAL.dark, 0.85, 8); }
  k.box(3.2, 0.06, 0.12, 1.8, 2.55, -1.7, PAL.dark, 0.9, 0.02);
  for (let i = 0; i < 3; i++) pendant(k, 0.9 + i * 0.9, -1.7);
  // dining set
  k.cyl(0.82, 0.07, 2.2, 0.72, 1.5, PAL.white, 0.8, 48);
  k.cyl(0.07, 0.72, 2.2, 0.06, 1.5, PAL.dark, 0.8, 10);
  [[0, 1.3], [0, -1.3], [1.3, 0], [-1.3, 0]].forEach(([dx, dz], i) => k.box(0.46, 0.5, 0.46, 2.2 + dx * 0.95, 0.06, 1.5 + dz * 0.95, PAL.oak, 0.9 + i * 0.03, 0.12));
  pendant(k, 2.2, 1.5, 1.7, 1.0);
  // pool with deck at the front
  k.box(3.9, 0.16, 1.9, -2.0, 0.06, 3.1, PAL.white, 0.7, 0.05);
  const water = k.box(3.5, 0.07, 1.5, -2.0, 0.16, 3.1, mat(PAL.water, { roughness: 0.15, emissive: 0x8fd6e6, emissiveIntensity: 0.25 }), 0.8, 0.02);
  water.castShadow = false;
  k.anims.push((t) => { water.material.emissiveIntensity = 0.25 + Math.sin(t * 1.6) * 0.1; });
  for (let i = 0; i < 6; i++) k.box(0.28, 0.06, 1.7, 0.7 + i * 0.32, 0.06, 3.2, PAL.oak, 0.75 + i * 0.02, 0.01);
  k.box(0.75, 0.22, 1.7, 3.2, 0.06, 3.15, PAL.white, 0.9, 0.08);
  k.tree(3.7, 0.06, 3.7, 1.1, 1.0);
  k.plant(-3.6, 0.06, 3.5, 1.0, 0.95);
}

function first(k) {
  shell(k);
  backWindow(k, 0.1, 3.5, 1.9, 0.5);
  sideWindow(k, 0.5, 3.2, 1.9, 0.5);
  // bed with oak headboard, pillows, throw and night tables
  k.box(3.6, 0.03, 3.2, 1.7, 0.06, -2.5, PAL.grey, 0.5, 0.01);
  k.box(2.4, 0.4, 2.5, 1.7, 0.06, -2.6, PAL.white, 0.6, 0.1);
  k.box(2.3, 0.22, 2.4, 1.7, 0.46, -2.6, PAL.soft, 0.65, 0.1);
  k.box(2.7, 1.15, 0.14, 1.7, 0.06, -3.98, PAL.oak, 0.65, 0.05);
  k.box(0.85, 0.18, 0.5, 1.2, 0.68, -3.5, PAL.white, 0.7, 0.08);
  k.box(0.85, 0.18, 0.5, 2.2, 0.68, -3.5, PAL.white, 0.7, 0.08);
  k.box(2.3, 0.05, 0.85, 1.7, 0.68, -1.85, PAL.sage, 0.75, 0.02);
  for (const x of [0.05, 3.35]) {
    k.box(0.5, 0.45, 0.5, x, 0.06, -3.7, PAL.oak, 0.7, 0.05);
    const l = k.cyl(0.11, 0.3, x, 0.51, -3.7, glowMat(0xfff4e0, 1.3), 0.8); l.castShadow = false;
  }
  // wardrobe + bookshelf
  k.box(0.62, 2.4, 2.4, -3.85, 0.06, -1.1, PAL.white, 0.6, 0.04);
  for (let i = 0; i < 4; i++) k.box(0.04, 2.1, 0.02, -3.52, 0.2, -2.1 + i * 0.6, PAL.mid, 0.7, 0.005);
  k.box(0.42, 2.0, 1.9, -3.98, 0.06, 2.3, PAL.oak, 0.65, 0.03);
  for (let i = 0; i < 7; i++) k.box(0.3, 0.28 + (i % 3) * 0.08, 0.1, -3.75, 0.5 + (i % 4) * 0.45, 1.6 + i * 0.22, i % 2 ? PAL.white : PAL.mid, 0.8 + i * 0.02, 0.01);
  // reading nook
  k.box(0.95, 0.5, 0.95, -2.0, 0.06, 1.4, PAL.sage, 0.75, 0.2);
  k.box(0.95, 0.55, 0.22, -2.4, 0.06, 1.4, PAL.sage, 0.75, 0.1);
  k.cyl(0.28, 0.5, -1.1, 0.06, 2.2, PAL.oak, 0.8, 32);
  k.plant(-3.4, 0.06, 3.5, 1.1, 0.9);
  // desk
  k.box(1.9, 0.07, 0.8, 2.7, 0.78, 2.6, PAL.oak, 0.8, 0.02);
  k.box(0.08, 0.78, 0.7, 1.8, 0.06, 2.6, PAL.white, 0.8, 0.01);
  k.box(0.08, 0.78, 0.7, 3.6, 0.06, 2.6, PAL.white, 0.8, 0.01);
  const scr = k.box(0.95, 0.52, 0.04, 2.7, 0.86, 2.4, mat(PAL.dark, { emissive: 0x8fb6dd, emissiveIntensity: 0.55 }), 0.9, 0.01);
  scr.castShadow = false;
  k.anims.push((t) => { scr.material.emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.08; });
  k.box(0.5, 0.5, 0.5, 2.7, 0.06, 3.4, PAL.dark, 0.9, 0.12);
  // balcony glass railing on the open edges
  k.glass(8.4, 0.95, 0.04, 0, 0.06, 4.15, 0.6);
  k.glass(0.04, 0.95, 8.4, 4.15, 0.06, 0, 0.6);
  k.box(8.5, 0.05, 0.07, 0, 1.0, 4.15, PAL.dark, 0.65, 0.01);
  k.box(0.07, 0.05, 8.5, 4.15, 1.0, 0, PAL.dark, 0.65, 0.01);
}

function roof(k) {
  shell(k, { wallH: 1.05 });
  // pergola
  [[0.2, -0.9], [3.8, -0.9], [0.2, 2.5], [3.8, 2.5]].forEach(([x, z], i) => k.box(0.16, 2.8, 0.16, x, 0.06, z, PAL.white, 0.5 + i * 0.03, 0.04));
  for (let i = 0; i < 9; i++) k.box(0.1, 0.13, 3.9, 0.2 + i * 0.45, 2.86, 0.8, PAL.oak, 0.7 + i * 0.02, 0.02);
  k.box(3.8, 0.16, 0.16, 2.0, 2.72, -0.9, PAL.white, 0.65, 0.03);
  k.box(3.8, 0.16, 0.16, 2.0, 2.72, 2.5, PAL.white, 0.65, 0.03);
  // loungers + low table
  [[1.2, 0.2], [2.9, 0.2]].forEach(([x, z], i) => {
    k.box(0.85, 0.28, 2.0, x, 0.06, z + 0.4, PAL.white, 0.8 + i * 0.03, 0.1);
    k.box(0.85, 0.6, 0.18, x, 0.2, z - 0.55, PAL.soft, 0.82, 0.08);
  });
  k.cyl(0.38, 0.32, 2.05, 0.06, 0.8, PAL.oak, 0.88, 32);
  // string lights
  const bulbs = [];
  for (let i = 0; i < 14; i++) {
    const u = i / 13, x = 0.2 + u * 3.6, y = 2.6 - Math.sin(u * Math.PI) * 0.25;
    const b = k.ball(0.06, x, y, 2.5, glowMat(0xfff0cc, 2), 1.0 + i * 0.02); b.castShadow = false; bulbs.push(b);
  }
  k.anims.push((t) => { bulbs[0].material.emissiveIntensity = 1.8 + Math.sin(t * 2.2) * 0.4; });
  // hot tub
  k.cyl(1.0, 0.62, -2.0, 0.06, 2.3, PAL.white, 0.75, 48);
  const tub = k.cyl(0.84, 0.03, -2.0, 0.66, 2.3, mat(PAL.water, { roughness: 0.1, emissive: 0x8fd6e6, emissiveIntensity: 0.3 }), 0.8, 48);
  tub.castShadow = false;
  k.anims.push((t) => { tub.material.emissiveIntensity = 0.3 + Math.sin(t * 1.8) * 0.12; });
  // solar panels
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const p = k.box(1.15, 0.05, 0.8, -1.2 + c * 1.3, 0.5, -3.0 + r * 1.0, mat(PAL.panel, { roughness: 0.25, metalness: 0.3 }), 0.9 + c * 0.03, 0.01);
    p.rotation.x = -0.45;
    k.box(0.06, 0.45, 0.06, -1.2 + c * 1.3, 0.06, -3.0 + r * 1.0, PAL.mid, 0.9, 0.01);
  }
  // planters along the front edge
  for (let i = 0; i < 5; i++) {
    k.box(1.0, 0.42, 0.5, -3.2 + i * 1.6, 0.06, 3.9, PAL.white, 0.7 + i * 0.03, 0.06);
    k.ball(0.36, -3.2 + i * 1.6, 0.4, 3.9, PAL.leaf, 0.8 + i * 0.03, 0.8);
  }
  k.tree(-3.4, 0.06, 0.8, 1.0, 1.0);
  k.glass(0.04, 0.95, 8.4, 4.15, 0.06, 0, 0.6);
}

const BUILDERS = [ground, first, roof];

// A single storey diorama (used on the listing page, one floor at a time)
export function buildLevel(index = 0) {
  const k = new Kit();
  BUILDERS[index % 3](k);
  return { root: k.root, parts: k.parts, anims: k.anims, frame: { H: 12.4, W: 14, ty: 2.1 }, shadow: 8, update: (t) => k.anims.forEach((a) => a(t)) };
}

// All three storeys as an exploded stack with a travelling lift cab
export function buildStack() {
  const k = new Kit();
  const levels = [];
  BUILDERS.forEach((b, i) => {
    const g = new THREE.Group(); k.root.add(g); k.parent = g; k.base = i * 0.45;
    b(k); levels.push(g);
  });
  k.parent = k.root; k.base = 1.6;
  const cab = k.box(0.8, 0.7, 0.8, -3.45, 0, -3.45, glowMat(0xffffff, 0.9), 0, 0.12);
  cab.castShadow = false;
  const pitch = WALL_H + SLAB;
  return {
    root: k.root, parts: k.parts, anims: k.anims,
    frame: { H: 18.8, W: 15, ty: 5.4 }, shadow: 11,
    anchors: () => levels.map((g) => ({ x: 4.4, y: g.position.y + 1.2, z: -4.4 })),
    update(t, view = {}) {
      const gap = 1.5 + (view.explode || 0) * 2.4;
      levels.forEach((g, i) => {
        const drop = (1 - easeOut(clamp01((t - i * 0.35) / 1.4))) * 9;
        g.position.y = i * (pitch + gap) + Math.sin(t * 0.8 + i * 1.7) * 0.07 + drop;
      });
      const top = 2 * (pitch + gap) + WALL_H - 0.7;
      cab.position.y = 0.2 + (Math.sin(t * 0.55) * 0.5 + 0.5) * top;
      k.anims.forEach((a) => a(t));
    },
  };
}
