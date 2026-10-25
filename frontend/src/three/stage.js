import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildStack, buildLevel } from './levels.js';
import { buildCity } from './city.js';
import { easeOut, clamp01 } from './kit.js';

const BUILD = { stack: () => buildStack(), level: (o) => buildLevel(o.level || 0), city: () => buildCity() };
// ?still skips intro animations (handy for screenshots)
const STILL = typeof location !== 'undefined' && new URLSearchParams(location.search).has('still');

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d6cf, 0.7));
  const sun = new THREE.DirectionalLight(0xfff6ea, 2.4);
  sun.position.set(10, 18, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 6;
  scene.add(sun); scene.add(sun.target);

  // soft contact shadow under the model
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, 'rgba(60,62,70,.32)'); grad.addColorStop(1, 'rgba(60,62,70,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; scene.add(blob);

  const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  const tmp = new THREE.Vector3();
  let cur = null, elapsed = 0, size = { w: 1, h: 1 };

  const disposeTree = (o) => o.traverse((m) => { m.geometry?.dispose?.(); });

  const api = {
    mount(kind, opts = {}) {
      if (cur) { scene.remove(cur.root); disposeTree(cur.root); }
      cur = BUILD[kind](opts);
      scene.add(cur.root);
      elapsed = STILL ? 30 : 0;
      const s = cur.shadow;
      Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 80 });
      sun.shadow.camera.updateProjectionMatrix();
      blob.scale.setScalar(s * 1.9); blob.position.y = kind === 'city' ? -0.62 : -0.37;
    },
    setSize(w, h) { size = { w, h }; renderer.setSize(w, h, false); },
    render(dt, view) {
      if (!cur) return;
      elapsed += dt;
      for (const p of cur.parts) {
        const e = easeOut(clamp01((elapsed - p.delay) / 0.9));
        p.obj.scale.set(0.75 + 0.25 * e, Math.max(e, 0.0001), 0.75 + 0.25 * e);
        p.obj.visible = e > 0.001;
      }
      cur.update(elapsed, view);
      const { H: fh, W: fw, ty } = cur.frame;
      const aspect = size.w / size.h;
      const H = Math.max(fh, fw / aspect) / (view.zoom || 1);
      cam.left = (-H * aspect) / 2; cam.right = (H * aspect) / 2; cam.top = H / 2; cam.bottom = -H / 2;
      cam.updateProjectionMatrix();
      const r = 60, { yaw, elev } = view;
      cam.position.set(r * Math.cos(elev) * Math.sin(yaw), ty + r * Math.sin(elev), r * Math.cos(elev) * Math.cos(yaw));
      cam.lookAt(0, ty, 0);
      renderer.render(scene, cam);
    },
    // project a world point into canvas pixel coordinates
    project(x, y, z) {
      tmp.set(x, y, z).project(cam);
      return { x: (tmp.x * 0.5 + 0.5) * size.w, y: (-tmp.y * 0.5 + 0.5) * size.h };
    },
    anchors() { return cur?.anchors?.() || []; },
    dispose() { if (cur) disposeTree(cur.root); pmrem.dispose(); renderer.dispose(); },
  };
  return api;
}
