import * as THREE from 'three';

// Procedural canvas textures so the interior looks material-rich without shipping image assets.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, rx = 1, ry = 1, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
};
const noise = (g, w, h, n, a, colors) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[(rnd() * colors.length) | 0]; g.globalAlpha = rnd() * a;
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  g.globalAlpha = 1;
};

function grainLines(g, x, y, w, h, color, count, alpha) {
  g.strokeStyle = color;
  for (let i = 0; i < count; i++) {
    g.globalAlpha = alpha * (0.4 + rnd() * 0.6); g.lineWidth = 0.6 + rnd() * 1.4;
    const yy = y + rnd() * h, amp = 1 + rnd() * 4, f = 0.004 + rnd() * 0.01;
    g.beginPath();
    for (let xx = x; xx <= x + w; xx += 8) g.lineTo(xx, yy + Math.sin(xx * f + i) * amp);
    g.stroke();
  }
  g.globalAlpha = 1;
}

// light oak planks, laid along x
export function oakFloor(rx = 3, ry = 3) {
  const S = 1024, [c, g] = canvas(S);
  const rows = 8, rh = S / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * 400;
    while (x < S) {
      const len = 380 + rnd() * 420, tone = 0.86 + rnd() * 0.18;
      g.fillStyle = `rgb(${(206 * tone) | 0},${(170 * tone) | 0},${(126 * tone) | 0})`;
      g.fillRect(x, r * rh, len, rh);
      grainLines(g, x, r * rh, len, rh, '#7a5534', 26, 0.22);
      g.fillStyle = 'rgba(60,40,25,.55)'; g.fillRect(x, r * rh, 2, rh);
      x += len;
    }
    g.fillStyle = 'rgba(60,40,25,.6)'; g.fillRect(0, r * rh, S, 2);
  }
  noise(g, S, S, 9000, 0.12, ['#5b3d24', '#fff2dc']);
  return tex(c, rx, ry);
}

// dark walnut with vertical grain
export function walnut(rx = 1, ry = 1) {
  const S = 512, [c, g] = canvas(S);
  g.fillStyle = '#5b3a24'; g.fillRect(0, 0, S, S);
  g.save(); g.translate(S, 0); g.rotate(Math.PI / 2);
  grainLines(g, 0, 0, S, S, '#2e1b10', 70, 0.35);
  grainLines(g, 0, 0, S, S, '#8a5f3e', 30, 0.25);
  g.restore();
  noise(g, S, S, 5000, 0.15, ['#24140b', '#9a6c48']);
  return tex(c, rx, ry);
}

// white marble with soft grey veins
export function marble(rx = 1, ry = 1) {
  const S = 1024, [c, g] = canvas(S);
  g.fillStyle = '#f1eee9'; g.fillRect(0, 0, S, S);
  g.filter = 'blur(2px)';
  for (let i = 0; i < 22; i++) {
    g.strokeStyle = rnd() < 0.3 ? '#b8a68e' : '#9b9a98'; g.globalAlpha = 0.12 + rnd() * 0.3; g.lineWidth = 0.6 + rnd() * 3;
    g.beginPath(); let x = rnd() * S, y = -20; g.moveTo(x, y);
    while (y < S + 20) { x += (rnd() - 0.45) * 60; y += 20 + rnd() * 40; g.lineTo(x, y); }
    g.stroke();
  }
  g.filter = 'none'; g.globalAlpha = 1;
  noise(g, S, S, 7000, 0.08, ['#8a8580', '#ffffff']);
  return tex(c, rx, ry);
}

// warm limewash plaster
export function plaster(color = '#ece6dc', rx = 2, ry = 2) {
  const S = 512, [c, g] = canvas(S);
  g.fillStyle = color; g.fillRect(0, 0, S, S);
  g.filter = 'blur(6px)';
  for (let i = 0; i < 90; i++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(150,130,110,.07)';
    g.beginPath(); g.arc(rnd() * S, rnd() * S, 10 + rnd() * 60, 0, Math.PI * 2); g.fill();
  }
  g.filter = 'none';
  noise(g, S, S, 6000, 0.08, ['#9c9182', '#ffffff']);
  return tex(c, rx, ry);
}

// dark honed stone (fireplace wall)
export function stone(rx = 1, ry = 1) {
  const S = 512, [c, g] = canvas(S);
  g.fillStyle = '#3f3a35'; g.fillRect(0, 0, S, S);
  g.filter = 'blur(4px)';
  for (let i = 0; i < 70; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.12)'; g.fillRect(rnd() * S, rnd() * S, 30 + rnd() * 120, 8 + rnd() * 40); }
  g.filter = 'none';
  noise(g, S, S, 9000, 0.18, ['#1c1a18', '#8a8178']);
  return tex(c, rx, ry);
}

// nubby boucle / linen
export function fabric(color = '#e8e2d6', rx = 3, ry = 3) {
  const S = 256, [c, g] = canvas(S);
  g.fillStyle = color; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(90,75,60,.16)';
    g.beginPath(); g.arc(rnd() * S, rnd() * S, 0.8 + rnd() * 1.8, 0, Math.PI * 2); g.fill();
  }
  return tex(c, rx, ry);
}

// hand-knotted rug with a quiet border
export function rug() {
  const S = 512, [c, g] = canvas(S);
  g.fillStyle = '#d8cdbb'; g.fillRect(0, 0, S, S);
  noise(g, S, S, 20000, 0.25, ['#a99a84', '#efe7da', '#8b7a66']);
  g.strokeStyle = 'rgba(110,92,72,.55)'; g.lineWidth = 6; g.strokeRect(26, 26, S - 52, S - 52);
  g.lineWidth = 2; g.strokeRect(44, 44, S - 88, S - 88);
  g.globalAlpha = 0.18; g.fillStyle = '#7d6a55';
  for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(S / 2 + (rnd() - 0.5) * 300, S / 2 + (rnd() - 0.5) * 300, 20 + rnd() * 60, 8 + rnd() * 20, rnd() * 3, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;
  return tex(c, 1, 1);
}

// abstract artwork in earthy tones
export function artwork(variant = 0) {
  const W = 512, H = 768, [c, g] = canvas(W, H);
  const pal = [['#e9e1d3', '#b86b45', '#3a3532', '#c9b79c'], ['#efe9df', '#6f7a6b', '#2f2b28', '#d8c3a5']][variant % 2];
  g.fillStyle = pal[0]; g.fillRect(0, 0, W, H);
  g.filter = 'blur(1px)';
  for (let i = 0; i < 6; i++) {
    g.fillStyle = pal[1 + (i % 3)]; g.globalAlpha = 0.5 + rnd() * 0.4;
    g.beginPath(); g.ellipse(W * (0.2 + rnd() * 0.6), H * (0.15 + rnd() * 0.7), 40 + rnd() * 160, 30 + rnd() * 140, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
  g.filter = 'none'; g.globalAlpha = 1;
  noise(g, W, H, 8000, 0.12, ['#000', '#fff']);
  return tex(c, 1, 1);
}

// outdoor composite decking
export function decking(rx = 4, ry = 4) {
  const S = 512, [c, g] = canvas(S);
  const n = 10, w = S / n;
  for (let i = 0; i < n; i++) {
    const tone = 0.85 + rnd() * 0.2;
    g.fillStyle = `rgb(${(176 * tone) | 0},${(140 * tone) | 0},${(104 * tone) | 0})`; g.fillRect(i * w, 0, w, S);
    g.fillStyle = 'rgba(40,28,18,.5)'; g.fillRect(i * w, 0, 3, S);
  }
  g.save(); g.translate(S, 0); g.rotate(Math.PI / 2); grainLines(g, 0, 0, S, S, '#6d4c30', 40, 0.18); g.restore();
  return tex(c, rx, ry);
}
