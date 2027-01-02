// 벽화: 빛기둥 아래의 황금 태양과 공물을 바치는 사람들. 보물이 무엇인지 그림이 먼저 말해 준다.
import * as THREE from 'three';
import { rng } from './core.js';
import { canvas, Pen, sun, figure, bird, serpent, glyph, poly, smooth } from './art.js';

export function paintMural() {
  const W = 3072, H = Math.round(3072 * 4.3 / 5.65), k = W / 5.65, [c, x] = canvas(W, H), r = rng(12);
  const roles = { ray: '#d9a02c', ray2: '#b8431f', ring: '#e7b43c', band: '#1f6f6b', bead: '#f3e2b4', sign: '#efd9a0', sign2: '#b8431f', face: '#e9b53e', brow: '#8a3316', eye: '#f6ecd2', pupil: '#2a140c', cheek: '#c6512a', nose: '#dca02f', lip: '#b23c1e', gem: '#1f8a80', skin: '#a5502b', skin2: '#8a3f22', cloth: '#efe2bd', cloth2: '#1f6f6b', gold: '#e0a932', plume1: '#1d7d6c', plume2: '#c04a24', plume3: '#e3b244', wood: '#5b3018', snake: '#2c7a63', snake2: '#e0b040' };
  // plaster ground: warm cream with a red earth band below and a deep blue-green sky above
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#24504f'); gr.addColorStop(0.30, '#3b6a62'); gr.addColorStop(0.46, '#c9ae78'); gr.addColorStop(0.80, '#d8bd86'); gr.addColorStop(0.81, '#8c3a1e'); gr.addColorStop(1, '#6d2a16'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  const pen = new Pen(x, x, roles, '#2a130b', 0.0125), at = (X, Y, s, fn, f = 1, rot = 0) => pen.at(X * k, H - Y * k, s * k, f, fn, rot);   // metres, y up
  // the shaft of light falling on the sun
  x.fillStyle = 'rgba(247,228,170,.55)'; x.beginPath(); x.moveTo(2.30 * k, 0); x.lineTo(3.35 * k, 0); x.lineTo(4.10 * k, H - 0.86 * k); x.lineTo(1.55 * k, H - 0.86 * k); x.fill(); x.fillStyle = 'rgba(250,236,190,.45)'; x.beginPath(); x.moveTo(2.55 * k, 0); x.lineTo(3.10 * k, 0); x.lineTo(3.55 * k, H - 0.86 * k); x.lineTo(2.10 * k, H - 0.86 * k); x.fill();
  // stars and birds in the sky
  for (let i = 0; i < 46; i++) { const X = r() * 5.65, Y = 2.9 + r() * 1.2; if (X > 1.9 && X < 3.75) continue; at(X, Y, 0.035 + r() * 0.03, () => pen.shape(poly([[0, 1], [0.25, 0.25], [1, 0], [0.25, -0.25], [0, -1], [-0.25, -0.25], [-1, 0], [-0.25, 0.25]]), 'bead', 0)); }
  at(1.05, 3.02, 0.46, () => bird(pen), 1, -0.12); at(4.62, 3.06, 0.46, () => bird(pen), -1, 0.12);
  // stepped altar with the sun above it
  for (let i = 0; i < 3; i++) at(2.825, 0.86 + i * 0.13, 1, () => pen.shape(poly([[-0.62 + i * 0.15, 0], [0.62 - i * 0.15, 0], [0.62 - i * 0.15, 0.125], [-0.62 + i * 0.15, 0.125]]), ['gold', 'cloth', 'sign2'][i], 0.011));
  pen.lw = 0.014; at(2.825, 1.98, 0.74, () => sun(pen, { rays: 16, seed: 5 })); pen.lw = 0.0125;
  // two processions that meet at the altar
  const off = ['bowl', 'disc', 'staff']; for (let i = 0; i < 3; i++) { at(1.72 - i * 0.66, 0.86, 1.28 - i * 0.05, () => figure(pen, { offer: off[i], seed: i + 2, plumes: 6 + i })); at(3.93 + i * 0.66, 0.86, 1.28 - i * 0.05, () => figure(pen, { offer: off[(i + 1) % 3], seed: i + 7, plumes: 7 - (i % 2) }), -1); }
  // ground band: water, leaves, glyphs; top band: glyph frieze
  for (let i = 0; i < 24; i++) at(0.12 + i * 0.236, 0.66, 0.2, () => pen.shape(smooth([[-0.55, -0.1], [-0.3, 0.35], [0.1, 0.3], [0.2, 0.0], [0.0, -0.12], [0.3, -0.25], [0.55, -0.1], [0.3, -0.42], [-0.3, -0.42]]), i % 2 ? 'cloth2' : 'gem', 0.05));
  for (let i = 0; i < 20; i++) at(0.15 + i * 0.282, 0.33, 0.235, () => glyph(pen, r));
  x.fillStyle = '#7a2f18'; x.fillRect(0, 0, W, 0.34 * k); for (let i = 0; i < 20; i++) at(0.15 + i * 0.282, 4.13, 0.235, () => glyph(pen, r));
  for (const y of [0.50, 0.83, 3.94]) { x.fillStyle = '#e3b244'; x.fillRect(0, H - y * k - 0.018 * k, W, 0.030 * k); x.fillStyle = '#2a130b'; x.fillRect(0, H - y * k + 0.012 * k, W, 0.008 * k); }
  // brush texture: slight unevenness in every flat area
  x.globalAlpha = 0.05; for (let i = 0; i < 900; i++) { x.strokeStyle = r() < 0.5 ? '#fff' : '#201008'; x.lineWidth = 4 + r() * 22; const X = r() * W, Y = r() * H, a = r() * 6.28, l = 40 + r() * 180; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * l * 0.5 + 15, Y + Math.sin(a) * l * 0.5, X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); } x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
