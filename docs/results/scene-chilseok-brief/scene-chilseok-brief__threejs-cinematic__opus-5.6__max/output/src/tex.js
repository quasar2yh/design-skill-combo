// Everything painted by hand on 2D canvases: faces, gold-leaf hem, silk weave, hair.
import * as THREE from 'three';
import { rng } from './world.js';

export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); return c; }
export function tex(c, o = {}) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t;
}

// Face, planar projection: 1 unit = canvas width = 0.18 m, centre of the canvas = (0,-0.005) on the head.
export function paintFace(o) {
  const S = 1024, m = S / 0.18, X = (x) => S / 2 + x * m, Y = (y) => S / 2 - (y + 0.005) * m;
  const soft = (g, x, y, rx, ry, col, a) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * m, ry * m); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(${col},${a})`); r.addColorStop(.55, `rgba(${col},${a * .45})`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  const base = (g) => {
    g.fillStyle = o.skin; g.fillRect(0, 0, S, S);
    for (const s of [-1, 1]) { soft(g, s * .041, -.020, .026, .020, o.blush, o.blushA); soft(g, s * .030, .012, .024, .013, o.shade, .20); }
    soft(g, 0, -.030, .014, .006, o.shade, .32); soft(g, 0, -.090, .06, .028, o.shade, .42); soft(g, 0, .062, .05, .02, '255,240,225', .10);
    soft(g, .0045, -.0235, .0032, .0022, o.shade, .75); soft(g, -.0045, -.0235, .0032, .0022, o.shade, .75);
  };
  const brow = (g) => {
    for (const s of [-1, 1]) for (let k = 0; k < 26; k++) { const t = k / 25; g.strokeStyle = `rgba(${o.brow},${o.browA * (.55 + .45 * Math.sin(Math.PI * Math.min(1, t * 1.25 + .1)))})`; g.lineCap = 'round';
      const x = .0125 + t * .034, y = o.browY + Math.sin(t * Math.PI * .62) * o.browArc - t * .0010; g.lineWidth = m * o.browW * (1 - .72 * t * t) * (t < .06 ? .6 : 1); g.beginPath(); g.moveTo(X(s * x), Y(y)); g.lineTo(X(s * (x + .0022)), Y(y + (Math.sin((t + .06) * Math.PI * .62) - Math.sin(t * Math.PI * .62)) * o.browArc)); g.stroke(); }
  };
  const mouth = (g, smile) => {
    const w = o.lipW, y0 = -.0415; g.fillStyle = o.lip;
    g.beginPath(); g.moveTo(X(-w), Y(y0 + smile)); g.bezierCurveTo(X(-w * .5), Y(y0 + .0052), X(-w * .18), Y(y0 + .0062), X(0), Y(y0 + .0042)); g.bezierCurveTo(X(w * .18), Y(y0 + .0062), X(w * .5), Y(y0 + .0052), X(w), Y(y0 + smile)); g.bezierCurveTo(X(w * .5), Y(y0 - .0072), X(-w * .5), Y(y0 - .0072), X(-w), Y(y0 + smile)); g.fill();
    g.strokeStyle = 'rgba(70,18,22,.75)'; g.lineWidth = m * .0009; g.beginPath(); g.moveTo(X(-w * 1.06), Y(y0 + smile * 1.25)); g.bezierCurveTo(X(-w * .4), Y(y0 - .0012), X(w * .4), Y(y0 - .0012), X(w * 1.06), Y(y0 + smile * 1.25)); g.stroke();
    soft(g, 0, y0 - .0036, w * .5, .0018, '255,210,205', .35);
  };
  const eyeOpen = (g) => { for (const s of [-1, 1]) { const cx = .0295, cy = .0065, w = o.eyeW, h = o.eyeH; g.save(); g.translate(X(s * cx), Y(cy)); g.scale(s * m, -m);
      g.beginPath(); g.moveTo(-w, -.0012); g.bezierCurveTo(-w * .4, h * 1.25, w * .45, h * 1.35, w * 1.05, .0014); g.bezierCurveTo(w * .4, -h * .95, -w * .4, -h * .85, -w, -.0012); g.closePath(); g.save(); g.clip(); g.fillStyle = '#efe6dc'; g.fillRect(-.02, -.01, .04, .02);
      const r = Math.min(.0070, h * 1.02); const gr = g.createRadialGradient(-.0008, .0004, 0, -.0008, .0004, r); gr.addColorStop(0, '#0b0706'); gr.addColorStop(.5, '#160d09'); gr.addColorStop(.92, '#33200f'); gr.addColorStop(1, '#1a100a'); g.fillStyle = gr; g.beginPath(); g.arc(-.0008, .0004, r, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,250,235,.95)'; g.beginPath(); g.arc(.0012, .0030, .0015, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,180,.55)'; g.beginPath(); g.arc(-.0026, -.0018, .0009, 0, 7); g.fill(); g.fillStyle = 'rgba(40,20,14,.38)'; g.fillRect(-.02, h * .52, .04, .01); g.restore();
      g.strokeStyle = 'rgba(16,9,8,.95)'; g.lineCap = 'round'; g.lineWidth = o.lash; g.beginPath(); g.moveTo(-w, -.0010); g.bezierCurveTo(-w * .4, h * 1.28, w * .45, h * 1.38, w * 1.12, .0018); g.stroke(); g.lineWidth = o.lash * .8; g.beginPath(); g.moveTo(w * .8, .0030); g.lineTo(w * 1.32, .0040); g.stroke();
      g.strokeStyle = 'rgba(90,50,38,.40)'; g.lineWidth = .0006; g.beginPath(); g.moveTo(-w * .8, .0034); g.bezierCurveTo(-w * .3, h * 1.9, w * .5, h * 2.0, w * 1.1, .0048); g.stroke(); g.strokeStyle = 'rgba(90,40,30,.42)'; g.lineWidth = .0005; g.beginPath(); g.moveTo(-w * .7, -.0024); g.bezierCurveTo(-w * .2, -h * .95, w * .5, -h * .95, w, .0002); g.stroke(); g.restore(); } };
  const eyeShut = (g) => { for (const s of [-1, 1]) { const w = o.eyeW; g.save(); g.translate(X(s * .0295), Y(.0035)); g.scale(s * m, -m); g.strokeStyle = 'rgba(16,9,8,.95)'; g.lineCap = 'round'; g.lineWidth = o.lash * 1.1; g.beginPath(); g.moveTo(-w, .0014); g.bezierCurveTo(-w * .4, -.0030, w * .5, -.0034, w * 1.15, .0018); g.stroke();
      g.lineWidth = .00055; for (let k = 0; k < 7; k++) { const t = k / 6, x = -w * .5 + t * w * 1.55, y = -.0022 + 0.0036 * Math.pow(Math.abs(t - .42) * 1.5, 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + .0012 + t * .0012, y - .0022 + t * .0006); g.stroke(); }
      g.strokeStyle = 'rgba(110,60,46,.30)'; g.lineWidth = .0006; g.beginPath(); g.moveTo(-w * .8, .0062); g.bezierCurveTo(-w * .3, .0082, w * .5, .0082, w * 1.1, .0050); g.stroke(); g.restore(); } };
  const open = canvas(S, S, (g) => { base(g); eyeOpen(g); brow(g); mouth(g, o.smile ?? .0006); });
  const shut = canvas(S, S, (g) => { base(g); eyeShut(g); brow(g); mouth(g, .0032); });
  return [tex(open), tex(shut)];
}

// Gold-leaf band (seuran-dan) for the hem of the skirt: lotus scrolls between two rules. White = gold.
export function goldBand() {
  return tex(canvas(1024, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
    for (const y of [10, 246]) { g.lineWidth = 7; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (const y of [26, 230]) { g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let i = 0; i < 64; i++) for (const y of [38, 218]) { g.beginPath(); g.arc(8 + i * 16, y, 3, 0, 7); g.fill(); }
    const lotus = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); for (let k = -3; k <= 3; k++) { g.save(); g.rotate(k * .40); g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-15, 4, -10, -26, 0, -44); g.bezierCurveTo(10, -26, 15, 4, 0, 26); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#000'; g.stroke(); g.restore(); } g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 26, 19, 9, 0, 0, 7); g.fill(); g.fillStyle = '#000'; for (let k = -1; k <= 1; k++) { g.beginPath(); g.arc(k * 9, 25, 2.6, 0, 7); g.fill(); } g.restore(); };
    const curl = (x, y, r, d, a0) => { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40, a = a0 + d * t * 7.2, q = r * (1 - t * .86), px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); };
    const leaf = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(10, -14, 32, -12, 42, 0); g.bezierCurveTo(32, 8, 12, 10, 0, 0); g.fill(); g.restore(); };
    for (let i = 0; i < 2; i++) { const x = 256 + i * 512; lotus(x, 132, 1.18); for (const s of [-1, 1]) { curl(x + s * 118, 104, 40, s, s > 0 ? 2.6 : .5); curl(x + s * 152, 170, 34, -s, s > 0 ? -2.4 : -.7); g.lineWidth = 6; g.beginPath(); g.moveTo(x + s * 36, 158); g.bezierCurveTo(x + s * 90, 214, x + s * 150, 60, x + s * 256, 128); g.stroke(); leaf(x + s * 78, 150, s > 0 ? -.8 : Math.PI + .8, .9); leaf(x + s * 196, 100, s > 0 ? .5 : Math.PI - .5, .9); leaf(x + s * 212, 134, s > 0 ? 1.9 : Math.PI - 1.9, .8); } }
  }), { data: true, repeat: true });
}

// Silk damask: small clouds and blossoms, used as a sheen/roughness mask. R = motif, G = weave.
export function damask() {
  return tex(canvas(512, 512, (g, w, h) => {
    const R = rng(5); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = 'rgb(255,0,0)'; g.lineWidth = 7; g.lineCap = 'round';
    const cloud = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s * f, s); g.beginPath(); g.arc(-22, 0, 15, .4, 5.4); g.arc(0, -13, 18, 3.4, 6.2); g.arc(24, 0, 14, 4.6, 8.4); g.stroke(); g.beginPath(); g.moveTo(-36, 14); g.quadraticCurveTo(0, 24, 60, 11); g.stroke(); g.restore(); };
    const flower = (x, y, s) => { for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 12 * s, y + Math.sin(a) * 12 * s, 8 * s, 0, 7); g.fill(); } };
    for (const [ox, oy] of [[0, 0], [256, 256]]) { for (const dx of [0, 512]) for (const dy of [0, 512]) { cloud(100 + ox - dx + (ox ? 0 : 0), 96 + oy - dy, 1.35, ox ? -1 : 1); flower(226 + ox - dx, 212 + oy - dy, 1); cloud(100 + ox - dx, 96 + oy, 1.35, ox ? -1 : 1); cloud(100 + ox, 96 + oy - dy, 1.35, ox ? -1 : 1); flower(226 + ox, 212 + oy, 1); } }
    const im = g.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; im.data[i + 1] = 128 + 50 * Math.sin(x * Math.PI / 2) * (y % 4 < 2 ? 1 : -1) + (R() - .5) * 90; } g.putImageData(im, 0, 0);
  }), { data: true, repeat: true });
}

export function hairTex() {
  return tex(canvas(512, 512, (g, w, h) => { const R = rng(9); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = R() * w, v = Math.floor(60 + R() * 170); g.strokeStyle = `rgba(${v},${v},${v},.35)`; g.lineWidth = .6 + R() * 1.6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (R() - .5) * 9, h * .33, x + (R() - .5) * 9, h * .66, x, h); g.stroke(); } }), { data: true, repeat: true });
}
