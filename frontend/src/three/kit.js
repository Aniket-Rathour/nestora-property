import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// White-theme palette: crisp whites and greys with oak, sage and aqua accents.
export const PAL = {
  white: 0xfafaf8, soft: 0xeeeeec, grey: 0xdcdddf, mid: 0xb9bcc1, dark: 0x30343a,
  oak: 0xcfae82, oakDark: 0xb08c60, sage: 0xa9c3a0, leaf: 0x86a97c, leafDark: 0x6f9468,
  water: 0xa9dbe6, sky: 0xd9e8ef, panel: 0x2f4a6b, amber: 0xf2b46b,
};

const cache = new Map();
export const mat = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, ...o }));
  return cache.get(k);
};
export const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0xd3e9f1, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.3, envMapIntensity: 1.4, depthWrite: false,
});
export const glowMat = (c = 0xfff1d6, i = 1.4) => mat(c, { emissive: 0xffc982, emissiveIntensity: i, roughness: 0.4 });
export const disposeMaterials = () => { cache.forEach((m) => m.dispose()); cache.clear(); };

// Collects meshes with a staggered "grow from the floor" intro and per-frame animations.
export class Kit {
  constructor() {
    this.root = new THREE.Group();
    this.parts = [];
    this.anims = [];
    this.parent = this.root;
    this.base = 0;
  }

  reg(obj, delay, intro = true) {
    obj.traverse((o) => { if (o.isMesh) { o.castShadow = !o.userData.noShadow; o.receiveShadow = true; } });
    this.parent.add(obj);
    if (intro) this.parts.push({ obj, delay: this.base + delay });
    return obj;
  }

  // y = bottom of the object so it grows upward on intro
  box(w, h, d, x, y, z, m, delay = 0.3, r = 0.03) {
    const rad = Math.max(0.001, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
    const g = new RoundedBoxGeometry(w, h, d, 2, rad); g.translate(0, h / 2, 0);
    const mesh = new THREE.Mesh(g, typeof m === 'number' ? mat(m) : m);
    mesh.position.set(x, y, z);
    return this.reg(mesh, delay);
  }

  glass(w, h, d, x, y, z, delay = 0.4) {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
    const mesh = new THREE.Mesh(g, glassMat); mesh.userData.noShadow = true;
    mesh.position.set(x, y, z); mesh.renderOrder = 2;
    return this.reg(mesh, delay);
  }

  cyl(r, h, x, y, z, m, delay = 0.3, seg = 40) {
    const g = new THREE.CylinderGeometry(r, r, h, seg); g.translate(0, h / 2, 0);
    const mesh = new THREE.Mesh(g, typeof m === 'number' ? mat(m) : m);
    mesh.position.set(x, y, z);
    return this.reg(mesh, delay);
  }

  ball(r, x, y, z, m, delay = 0.3, sy = 1) {
    const g = new THREE.SphereGeometry(r, 28, 20); g.translate(0, r, 0);
    const mesh = new THREE.Mesh(g, typeof m === 'number' ? mat(m) : m);
    mesh.position.set(x, y, z); mesh.scale.y = sy;
    return this.reg(mesh, delay);
  }

  // leafy tree with a gently swaying canopy
  tree(x, y, z, s = 1, delay = 0.6) {
    const t = new THREE.Group(); t.position.set(x, y, z);
    this.reg(t, delay);
    const prev = this.parent; this.parent = t;
    const add = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; t.add(mesh); return mesh; };
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 1.1 * s, 10).translate(0, 0.55 * s, 0), mat(PAL.oakDark));
    add(trunk);
    const canopy = new THREE.Group(); canopy.position.y = 0.9 * s; t.add(canopy);
    [[0, 0.3, 0, 0.62, PAL.leaf], [0.3, 0.75, 0.05, 0.46, PAL.leafDark], [-0.22, 0.85, -0.1, 0.38, PAL.sage]].forEach(([dx, dy, dz, r, c]) => {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 2), mat(c, { flatShading: false }));
      b.position.set(dx * s, dy * s, dz * s); b.castShadow = true; canopy.add(b);
    });
    const seed = Math.random() * 6;
    this.anims.push((tm) => { canopy.rotation.z = Math.sin(tm * 0.9 + seed) * 0.03; canopy.rotation.x = Math.cos(tm * 0.7 + seed) * 0.025; });
    this.parent = prev;
    return t;
  }

  // slim potted plant
  plant(x, y, z, s = 1, delay = 0.6) {
    this.cyl(0.26 * s, 0.4 * s, x, y, z, PAL.white, delay);
    this.ball(0.5 * s, x, y + 0.34 * s, z, PAL.leaf, delay + 0.05, 1.25);
    this.ball(0.32 * s, x + 0.2 * s, y + 0.55 * s, z - 0.1 * s, PAL.leafDark, delay + 0.08, 1.2);
  }
}

export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
