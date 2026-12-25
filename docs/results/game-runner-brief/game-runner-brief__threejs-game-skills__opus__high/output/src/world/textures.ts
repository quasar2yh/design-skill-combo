import * as THREE from 'three';
import { createSeededRandom } from '../utils/random';

function canvas2d(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [c, ctx];
}

function finish(c: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** Packed-earth forest path with worn wheel/paw tracks, pebbles and leaf litter. */
export function createPathTexture(): THREE.CanvasTexture {
  const rng = createSeededRandom(11);
  const [c, ctx] = canvas2d(512, 512);
  ctx.fillStyle = '#4a3f36';
  ctx.fillRect(0, 0, 512, 512);
  // mottled soil
  for (let i = 0; i < 2600; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 2 + rng() * 9;
    const l = 22 + rng() * 22;
    ctx.fillStyle = `hsla(${24 + rng() * 14}, ${18 + rng() * 14}%, ${l}%, ${0.08 + rng() * 0.14})`;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.5 + rng() * 0.6), rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  // worn lane tracks (lighter compacted soil)
  for (const lx of [85, 256, 427]) {
    const g = ctx.createLinearGradient(lx - 60, 0, lx + 60, 0);
    g.addColorStop(0, 'rgba(150,130,110,0)');
    g.addColorStop(0.5, 'rgba(150,130,110,0.16)');
    g.addColorStop(1, 'rgba(150,130,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 60, 0, 120, 512);
  }
  // pebbles
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 1 + rng() * 3.2;
    ctx.fillStyle = `hsl(${210 + rng() * 30}, 8%, ${44 + rng() * 26}%)`;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.3, r, rng() * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x + 1, y + 1.4, r * 1.2, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // fallen leaves
  for (let i = 0; i < 160; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng() * Math.PI * 2);
    ctx.fillStyle = `hsla(${18 + rng() * 30}, ${40 + rng() * 30}%, ${24 + rng() * 16}%, 0.85)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 5 + rng() * 4, 2 + rng() * 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // grassy fringe at both edges
  for (const side of [0, 1]) {
    for (let i = 0; i < 700; i++) {
      const edge = side === 0 ? rng() * 34 : 512 - rng() * 34;
      const y = rng() * 512;
      ctx.strokeStyle = `hsla(${120 + rng() * 40}, 30%, ${18 + rng() * 14}%, 0.8)`;
      ctx.lineWidth = 1 + rng();
      ctx.beginPath();
      ctx.moveTo(edge, y);
      ctx.lineTo(edge + (rng() - 0.5) * 8, y - 4 - rng() * 8);
      ctx.stroke();
    }
  }
  return finish(c);
}

/** Dark moss/grass forest floor. */
export function createGrassTexture(): THREE.CanvasTexture {
  const rng = createSeededRandom(23);
  const [c, ctx] = canvas2d(512, 512);
  ctx.fillStyle = '#1d2b24';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 4 + rng() * 16;
    ctx.fillStyle = `hsla(${120 + rng() * 50}, ${20 + rng() * 20}%, ${10 + rng() * 14}%, 0.22)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 5000; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.strokeStyle = `hsla(${110 + rng() * 50}, ${25 + rng() * 25}%, ${16 + rng() * 22}%, 0.7)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rng() - 0.5) * 6, y - 3 - rng() * 7);
    ctx.stroke();
  }
  return finish(c);
}

/** Vertical bark grooves, used for logs and trunks. */
export function createBarkTexture(): THREE.CanvasTexture {
  const rng = createSeededRandom(37);
  const [c, ctx] = canvas2d(256, 512);
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) {
    const x = rng() * 256;
    const w = 2 + rng() * 6;
    ctx.fillStyle = `hsla(${20 + rng() * 12}, ${18 + rng() * 10}%, ${12 + rng() * 12}%, 0.7)`;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 32) ctx.lineTo(x + Math.sin(y * 0.03 + i) * 4, y);
    ctx.lineTo(x + w, 512);
    ctx.lineTo(x + w, 0);
    ctx.fill();
  }
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = `hsla(${25 + rng() * 15}, 20%, ${30 + rng() * 20}%, 0.25)`;
    ctx.fillRect(rng() * 256, rng() * 512, 1 + rng() * 3, 4 + rng() * 16);
  }
  // moss patches
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `hsla(${95 + rng() * 30}, 35%, ${22 + rng() * 10}%, 0.45)`;
    ctx.beginPath();
    ctx.ellipse(rng() * 256, rng() * 512, 6 + rng() * 18, 4 + rng() * 10, rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(c);
}

/** Tree-ring end cap for cut logs. */
export function createRingsTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas2d(256, 256);
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, '#c9a27a');
  g.addColorStop(0.85, '#9a7552');
  g.addColorStop(0.92, '#4a3526');
  g.addColorStop(1, '#2e2219');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(90,60,40,0.45)';
  for (let r = 8; r < 112; r += 6 + (r % 5)) {
    ctx.lineWidth = 1 + (r % 3) * 0.5;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  return finish(c);
}

/** Soft round sprite for glows, mist and sparks (linear, alpha in all channels). */
export function createGlowTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas2d(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  return t;
}
