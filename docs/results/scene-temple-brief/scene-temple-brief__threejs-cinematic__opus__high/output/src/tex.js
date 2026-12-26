// Procedural foliage textures painted on canvases at load time (no external image assets).
import * as THREE from 'three';
import { rng } from './shared.js';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function toTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

function leafPath(ctx, len, wid) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(wid, -len * 0.25, wid * 0.8, -len * 0.8, 0, -len);
  ctx.bezierCurveTo(-wid * 0.8, -len * 0.8, -wid, -len * 0.25, 0, 0);
  ctx.closePath();
}

// a clump of small canopy leaves
export function leafClusterTex() {
  const [c, ctx] = canvas(512, 512);
  const r = rng(11);
  for (let i = 0; i < 190; i++) {
    const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * 205;
    const x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d;
    const len = 34 + r() * 46, wid = len * (0.28 + r() * 0.12);
    const inner = 1 - d / 230;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a + Math.PI / 2 + (r() - 0.5) * 1.6);
    leafPath(ctx, len, wid);
    const l = 16 + r() * 20 - inner * 7, hh = 82 + r() * 40;
    const g = ctx.createLinearGradient(0, 0, 0, -len);
    g.addColorStop(0, hsl(hh, 50, l * 0.75)); g.addColorStop(1, hsl(hh - 6, 58, l));
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = hsl(hh, 40, l + 10, 0.6); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len * 0.92); ctx.stroke();
    ctx.restore();
  }
  return toTex(c);
}

// a big tropical (banana-like) leaf with petiole and tears
export function bigLeafTex() {
  const [c, ctx] = canvas(256, 512);
  const r = rng(23);
  // petiole
  ctx.strokeStyle = hsl(90, 35, 22); ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(128, 512); ctx.lineTo(128, 400); ctx.stroke();
  // blade
  ctx.save();
  ctx.translate(128, 405);
  leafPath(ctx, 395, 150);
  const g = ctx.createLinearGradient(-120, 0, 120, 0);
  g.addColorStop(0, hsl(100, 55, 17)); g.addColorStop(0.5, hsl(95, 50, 27)); g.addColorStop(1, hsl(102, 55, 16));
  ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  // lateral veins
  for (let i = 0; i < 46; i++) {
    const y = -12 - i * 8.3;
    ctx.strokeStyle = hsl(85, 40, 32, 0.35); ctx.lineWidth = 1.1;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(s * 60, y - 14, s * 150, y - 40); ctx.stroke();
    }
  }
  // brown dry edges
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 26; i++) {
    const y = -20 - r() * 360, s = r() < 0.5 ? -1 : 1;
    ctx.fillStyle = hsl(35, 45, 20 + r() * 10, 0.55);
    ctx.beginPath(); ctx.ellipse(s * (70 + r() * 40), y, 18 + r() * 24, 10 + r() * 16, r() * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = hsl(80, 35, 40); ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -385); ctx.stroke();
  // tears along the veins
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9; i++) {
    const y = -40 - r() * 320, s = r() < 0.5 ? -1 : 1;
    ctx.lineWidth = 2 + r() * 2.5;
    ctx.beginPath(); ctx.moveTo(s * (12 + r() * 25), y); ctx.quadraticCurveTo(s * 60, y - 14, s * 160, y - 42); ctx.stroke();
  }
  ctx.restore();
  return toTex(c);
}

// fern frond
export function fernTex() {
  const [c, ctx] = canvas(256, 512);
  const r = rng(37);
  ctx.translate(128, 505);
  const N = 30;
  for (let i = 0; i < N; i++) {
    const t = i / N, y = -t * 480;
    const len = 112 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95)) * (1 - t * 0.35) + 6;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(0, y);
      ctx.rotate(s * (1.05 + t * 0.35));
      const l = 18 + r() * 14;
      ctx.fillStyle = hsl(92 + r() * 20, 55, l);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(7, -len * 0.5, 0, -len);
      ctx.quadraticCurveTo(-7, -len * 0.5, 0, 0); ctx.fill();
      ctx.restore();
    }
  }
  ctx.strokeStyle = hsl(80, 40, 20); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -485); ctx.stroke();
  return toTex(c);
}

// grass / sedge tuft
export function grassTex() {
  const [c, ctx] = canvas(256, 256);
  const r = rng(51);
  for (let i = 0; i < 60; i++) {
    const x0 = 128 + (r() - 0.5) * 60, lean = (r() - 0.5) * 180, h = 120 + r() * 130;
    ctx.strokeStyle = hsl(70 + r() * 35, 45, 14 + r() * 22);
    ctx.lineWidth = 2 + r() * 2.5;
    ctx.beginPath(); ctx.moveTo(x0, 256); ctx.quadraticCurveTo(x0 + lean * 0.3, 256 - h * 0.6, x0 + lean, 256 - h); ctx.stroke();
  }
  return toTex(c);
}

// fallen leaves for the forest floor
export function litterTex() {
  const [c, ctx] = canvas(256, 256);
  const r = rng(67);
  for (let i = 0; i < 26; i++) {
    ctx.save();
    ctx.translate(30 + r() * 196, 30 + r() * 196); ctx.rotate(r() * 6.3);
    const len = 30 + r() * 40;
    leafPath(ctx, len, len * 0.35);
    ctx.fillStyle = hsl(22 + r() * 25, 40 + r() * 25, 12 + r() * 16);
    ctx.fill();
    ctx.restore();
  }
  return toTex(c);
}

// soft round sprite for motes
export function spriteTex() {
  const [c, ctx] = canvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return t;
}
