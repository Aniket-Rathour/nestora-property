import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { buildInterior } from './interior.js';

// Gradient sky dome: warm haze at the horizon, soft blue overhead.
function sky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0xbcd2e3) }, mid: { value: new THREE.Color(0xf3e7d6) }, bottom: { value: new THREE.Color(0xe6e0d4) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h*1.6,0.0,1.0),0.7)) : mix(mid, bottom, clamp(-h*4.0,0.0,1.0)); gl_FragColor = vec4(c,1.0); }',
  });
  return new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), mat);
}

export function createTour(canvas, { quality = 'high' } = {}) {
  const high = quality === 'high';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !high, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.25));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xece5d9, 28, 140);
  const skyDome = sky();
  scene.add(skyDome);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;

  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xb8b0a2, 0.55));
  // late-afternoon sun pouring through the front and side glazing
  const sun = new THREE.DirectionalLight(0xffe2bf, 3.2);
  sun.position.set(-14, 13, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(high ? 4096 : 2048, high ? 4096 : 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  scene.add(sun); scene.add(sun.target);

  const house = buildInterior();
  scene.add(house.root);

  // Poly Haven sky (lighting + view through the glazing) and furniture models, loaded progressively
  const base = import.meta.env.BASE_URL + 'assets/';
  new HDRLoader().load(base + 'hdri/eilenriede_park_2k.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const env = pmrem.fromEquirectangular(hdr).texture;
    scene.environment = env; scene.environmentIntensity = 0.42;
    scene.background = hdr; scene.backgroundIntensity = 0.85; scene.backgroundRotation.y = 1.2; scene.environmentRotation.y = 1.2;
    skyDome.visible = false;
    house.root.traverse((o) => { if (o.name === 'hill' || o.name === 'tree') o.visible = false; });
    scene.fog = new THREE.Fog(0xe9e6df, 60, 400);
  });
  const loader = new GLTFLoader();
  const cache = new Map();
  const getModel = (id) => {
    if (!cache.has(id)) cache.set(id, loader.loadAsync(`${base}models/${id}.glb`).then((g) => {
      g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) o.material.envMapIntensity = 1; } });
      return g.scene;
    }));
    return cache.get(id);
  };
  house.models.forEach(({ id, at, ry = 0, s = 1, align = 'floor' }) => {
    getModel(id).then((src) => {
      const obj = src.clone(true);
      obj.scale.setScalar(s); obj.rotation.y = ry; obj.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(obj), c = bb.getCenter(new THREE.Vector3());
      obj.position.set(at[0] - c.x, at[1] - (align === 'hang' ? bb.max.y : bb.min.y), at[2] - c.z);
      house.root.add(obj);
    }).catch(() => {});
  });

  const cam = new THREE.PerspectiveCamera(52, 1, 0.05, 600);
  const st = house.stations;
  const posCurve = new THREE.CatmullRomCurve3(st.map((s) => new THREE.Vector3(...s.p)), false, 'centripetal');
  const tgtCurve = new THREE.CatmullRomCurve3(st.map((s) => new THREE.Vector3(...s.t)), false, 'centripetal');
  const named = st.map((s, i) => ({ ...s, i, u: i / (st.length - 1) })).filter((s) => s.name);

  let composer = null, gtao = null;
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: high ? 4 : 0 });
  composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, cam));
  if (high) {
    gtao = new GTAOPass(scene, cam, 1, 1);
    gtao.blendIntensity = 0.9;
    gtao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 16 });
    composer.addPass(gtao);
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.16, 0.4, 0.96);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const pos = new THREE.Vector3(), look = new THREE.Vector3(), dir = new THREE.Vector3(), tmp = new THREE.Vector3();
  let elapsed = 0, size = { w: 1, h: 1 };

  return {
    stations: named,
    setSize(w, h) {
      size = { w, h };
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      cam.aspect = w / h;
      cam.fov = w / h < 0.8 ? 68 : 52;
      cam.updateProjectionMatrix();
    },
    // u: 0..1 along the walkthrough path; lx/ly: -1..1 look offset from the pointer
    render(dt, { u, lx = 0, ly = 0 }) {
      elapsed += dt;
      house.update(elapsed);
      posCurve.getPoint(u, pos);
      tgtCurve.getPoint(u, look);
      // gentle handheld breathing
      pos.y += Math.sin(elapsed * 0.9) * 0.012;
      dir.subVectors(look, pos);
      dir.applyAxisAngle(THREE.Object3D.DEFAULT_UP, -lx * 0.16);
      const right = tmp.crossVectors(dir, THREE.Object3D.DEFAULT_UP).normalize();
      dir.applyAxisAngle(right, -ly * 0.08);
      cam.position.copy(pos);
      cam.lookAt(pos.x + dir.x, pos.y + dir.y, pos.z + dir.z);
      composer.render(dt);
    },
    // project a world point to canvas pixels; returns null when behind the camera
    project([x, y, z]) {
      tmp.set(x, y, z);
      const d = tmp.distanceTo(cam.position);
      tmp.project(cam);
      if (tmp.z > 1 || tmp.x < -1.1 || tmp.x > 1.1 || tmp.y < -1.1 || tmp.y > 1.1) return null;
      return { x: (tmp.x * 0.5 + 0.5) * size.w, y: (-tmp.y * 0.5 + 0.5) * size.h, d };
    },
    dispose() {
      scene.traverse((o) => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose?.(); m.dispose?.(); }); });
      composer.dispose?.(); target.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
