import * as THREE from 'three';

type Rng = () => number;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [canvas, ctx];
}

function finish(canvas: HTMLCanvasElement, srgb = true, repeat = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** One 4x4 m deck tile: four plates, seams, rivets, scuffs. Returns albedo + roughness. */
export function createDeckTextures(rng: Rng): { map: THREE.CanvasTexture; rough: THREE.CanvasTexture } {
  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const [rc, rctx] = makeCanvas(size, size);

  ctx.fillStyle = '#30343a';
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#9a9a9a';
  rctx.fillRect(0, 0, size, size);

  const half = size / 2;
  const plates = [
    [0, 0],
    [half, 0],
    [0, half],
    [half, half],
  ];
  for (const [px, py] of plates) {
    const tone = 44 + Math.floor(rng() * 10);
    ctx.fillStyle = `rgb(${tone},${tone + 3},${tone + 8})`;
    ctx.fillRect(px + 3, py + 3, half - 6, half - 6);
    // tread pattern on two of the plates
    if (rng() > 0.5) {
      ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 18; i += 1) {
        for (let j = 0; j < 18; j += 1) {
          const x = px + 14 + i * 13.5;
          const y = py + 14 + j * 13.5;
          ctx.beginPath();
          if ((i + j) % 2 === 0) {
            ctx.moveTo(x - 4, y - 4);
            ctx.lineTo(x + 4, y + 4);
          } else {
            ctx.moveTo(x + 4, y - 4);
            ctx.lineTo(x - 4, y + 4);
          }
          ctx.stroke();
        }
      }
    }
    // bevel highlight / shadow
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(px + 3, py + 3, half - 6, 2);
    ctx.fillRect(px + 3, py + 3, 2, half - 6);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(px + 3, py + half - 5, half - 6, 2);
    ctx.fillRect(px + half - 5, py + 3, 2, half - 6);
    // rivets
    for (const [rx, ry] of [
      [12, 12],
      [half - 12, 12],
      [12, half - 12],
      [half - 12, half - 12],
    ]) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath();
      ctx.arc(px + rx + 1, py + ry + 1, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(190,198,210,0.35)';
      ctx.beginPath();
      ctx.arc(px + rx, py + ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // roughness: plates slightly polished in the middle
    const g = rctx.createRadialGradient(px + half / 2, py + half / 2, 10, px + half / 2, py + half / 2, half * 0.7);
    g.addColorStop(0, '#6f6f6f');
    g.addColorStop(1, '#a8a8a8');
    rctx.fillStyle = g;
    rctx.fillRect(px + 3, py + 3, half - 6, half - 6);
  }

  // seams
  ctx.fillStyle = '#15171a';
  ctx.fillRect(0, half - 2, size, 4);
  ctx.fillRect(half - 2, 0, 4, size);
  ctx.fillRect(0, 0, size, 3);
  ctx.fillRect(0, 0, 3, size);

  // scuffs and grime
  for (let i = 0; i < 220; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 6 + rng() * 30;
    const a = rng() * Math.PI;
    ctx.strokeStyle = rng() > 0.6 ? 'rgba(200,210,220,0.06)' : 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1 + rng() * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
    rctx.strokeStyle = 'rgba(40,40,40,0.25)';
    rctx.beginPath();
    rctx.moveTo(x, y);
    rctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    rctx.stroke();
  }
  for (let i = 0; i < 14; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 18 + rng() * 50;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(10,8,6,0.22)');
    g.addColorStop(1, 'rgba(10,8,6,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  return { map: finish(c, true, 10), rough: finish(rc, false, 10) };
}

/** Full-deck painted markings (hazard border, reactor ring, gate lanes). 40 x 40 m. */
export function createDeckDecal(): THREE.CanvasTexture {
  const size = 2048;
  const [c, ctx] = makeCanvas(size, size);
  const m = size / 40; // pixels per metre
  ctx.clearRect(0, 0, size, size);

  const hazard = (x: number, y: number, w: number, h: number, alpha: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = `rgba(214,170,40,${alpha})`;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(16,16,18,${alpha})`;
    const step = 0.7 * m;
    for (let i = -h - w; i < w + h; i += step * 2) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i + step, y);
      ctx.lineTo(x + i + step + h, y + h);
      ctx.lineTo(x + i + h, y + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  // border hazard band
  const band = 0.55 * m;
  const inset = 0.25 * m;
  hazard(inset, inset, size - inset * 2, band, 0.55);
  hazard(inset, size - inset - band, size - inset * 2, band, 0.55);
  hazard(inset, inset, band, size - inset * 2, 0.55);
  hazard(size - inset - band, inset, band, size - inset * 2, 0.55);

  // gate entry lanes (N, S, E, W)
  ctx.fillStyle = 'rgba(255,70,50,0.16)';
  const laneW = 4 * m;
  ctx.fillRect(size / 2 - laneW / 2, 0, laneW, 3.2 * m);
  ctx.fillRect(size / 2 - laneW / 2, size - 3.2 * m, laneW, 3.2 * m);
  ctx.fillRect(0, size / 2 - laneW / 2, 3.2 * m, laneW);
  ctx.fillRect(size - 3.2 * m, size / 2 - laneW / 2, 3.2 * m, laneW);

  // reactor safety rings
  ctx.strokeStyle = 'rgba(90,170,255,0.38)';
  ctx.lineWidth = 0.12 * m;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 3.4 * m, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([0.5 * m, 0.35 * m]);
  ctx.lineWidth = 0.08 * m;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 4.3 * m, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // guide lines from reactor to gates
  ctx.strokeStyle = 'rgba(230,232,236,0.10)';
  ctx.lineWidth = 0.1 * m;
  for (const [dx, dy] of [
    [0, -1],
    [0, 1],
    [1, 0],
    [-1, 0],
  ]) {
    ctx.beginPath();
    ctx.moveTo(size / 2 + dx * 4.8 * m, size / 2 + dy * 4.8 * m);
    ctx.lineTo(size / 2 + dx * 16.5 * m, size / 2 + dy * 16.5 * m);
    ctx.stroke();
  }

  // stencils
  ctx.fillStyle = 'rgba(225,228,232,0.06)';
  ctx.textAlign = 'center';
  ctx.font = `700 ${0.8 * m}px "Segoe UI", sans-serif`;
  ctx.fillText('GATE N', size / 2, 4.6 * m);
  ctx.fillText('GATE S', size / 2, size - 3.8 * m);
  ctx.save();
  ctx.translate(4.4 * m, size / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('GATE W', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(size - 4.4 * m, size / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillText('GATE E', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createCrateTexture(base: string, label: string, rng: Rng): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  // vertical corrugation
  for (let x = 0; x < size; x += 16) {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, 0, 3, size);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + 10, 0, 3, size);
  }
  // frame
  ctx.strokeStyle = 'rgba(20,20,22,0.85)';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, size - 14, size - 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(15, 15, size - 30, size - 30);
  // label plate
  ctx.fillStyle = 'rgba(230,230,225,0.82)';
  ctx.fillRect(36, size / 2 - 22, size - 72, 44);
  ctx.fillStyle = '#1a1b1e';
  ctx.font = '800 26px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, size / 2, size / 2 + 1);
  // hazard corner
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(14, size - 14);
  ctx.lineTo(70, size - 14);
  ctx.lineTo(14, size - 70);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#d6aa28';
  ctx.fillRect(0, size - 80, 80, 80);
  ctx.fillStyle = '#18181a';
  for (let i = -80; i < 80; i += 16) {
    ctx.fillRect(i, size - 80 + 0, 8, 80);
  }
  ctx.restore();
  // wear
  for (let i = 0; i < 70; i += 1) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.07)';
    ctx.fillRect(rng() * size, rng() * size, 2 + rng() * 10, 1 + rng() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Soft radial glow sprite used by bullets, sparks and flashes (white, tinted by material colour). */
export function createGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Streak texture: bright head at +V fading to a tail at -V (for bullet trails/sparks). */
export function createStreakTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);
  const lg = ctx.createLinearGradient(0, h, 0, 0);
  lg.addColorStop(0, 'rgba(255,255,255,0)');
  lg.addColorStop(0.7, 'rgba(255,255,255,0.55)');
  lg.addColorStop(0.9, 'rgba(255,255,255,1)');
  lg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, w, h);
  // horizontal falloff
  ctx.globalCompositeOperation = 'destination-in';
  const hg = ctx.createLinearGradient(0, 0, w, 0);
  hg.addColorStop(0, 'rgba(255,255,255,0)');
  hg.addColorStop(0.5, 'rgba(255,255,255,1)');
  hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Thin ring texture for shockwaves / telegraph rings. */
export function createRingTexture(): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.3, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.75, 'rgba(255,255,255,0.15)');
  g.addColorStop(0.9, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
