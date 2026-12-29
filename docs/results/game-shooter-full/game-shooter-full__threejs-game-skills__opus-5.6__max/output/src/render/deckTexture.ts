import * as THREE from 'three';
import { CFG, CRATES, GATES } from '../sim/config.ts';
import { createRng } from '../sim/rng.ts';

export interface DeckTextures {
  map: THREE.CanvasTexture;
  orm: THREE.DataTexture;
  normal: THREE.DataTexture;
}

const HALF = CFG.arena.half;
export const DISPLAY_FONT = 'Deck Display';

interface Rect {
  x: number;
  z: number;
  w: number;
  d: number;
}

function makeCanvas(size: number, w = size, h = size): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('갑판 텍스처를 그릴 2D 캔버스를 만들지 못했습니다.');
  return ctx;
}

/** 부드러운 얼룩 노이즈. 작은 캔버스에 그려 크게 늘려 쓴다 */
export function noiseCanvas(size: number, seed: number, lo: number, hi: number, cells = 24): HTMLCanvasElement {
  const ctx = makeCanvas(size);
  const img = ctx.createImageData(size, size);
  const rng = createRng(seed);
  const octaves = [cells, cells * 2, cells * 4].map((n) => {
    const grid = new Float32Array(n * n);
    for (let i = 0; i < grid.length; i += 1) grid[i] = rng();
    return { n, grid };
  });
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let v = 0;
      let amp = 0.55;
      for (const { n, grid } of octaves) {
        const fx = (x / size) * n;
        const fy = (y / size) * n;
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        const tx = fx - ix;
        const ty = fy - iy;
        const ux = tx * tx * (3 - 2 * tx);
        const uy = ty * ty * (3 - 2 * ty);
        const x0 = ix % n;
        const x1 = (ix + 1) % n;
        const y0 = (iy % n) * n;
        const y1 = ((iy + 1) % n) * n;
        const a = grid[y0 + x0] + (grid[y0 + x1] - grid[y0 + x0]) * ux;
        const b = grid[y1 + x0] + (grid[y1 + x1] - grid[y1 + x0]) * ux;
        v += (a + (b - a) * uy) * amp;
        amp *= 0.5;
      }
      const c = lo + (hi - lo) * Math.min(1, v);
      const i = (y * size + x) * 4;
      img.data[i] = c;
      img.data[i + 1] = c;
      img.data[i + 2] = c;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return ctx.canvas;
}

/**
 * 40×40m 갑판을 한 장으로 굽는다: 색, ORM(거칠기·금속), 노멀.
 * 판 이음매 · 볼트 · 미끄럼 방지 무늬 · 칠한 표식 · 마모까지 미터 단위로 그린다.
 */
export function bakeDeck(size: number, anisotropy: number): DeckTextures {
  const rng = createRng(20260);
  const color = makeCanvas(size);
  const orm = makeCanvas(size);
  const height = makeCanvas(size);
  const paint = makeCanvas(size);
  const k = size / (HALF * 2);
  const all = [color, orm, height, paint];
  for (const ctx of all) ctx.setTransform(k, 0, 0, k, size / 2, size / 2);

  const rough = (r: number, m: number): string => `rgb(255,${Math.round(r * 255)},${Math.round(m * 255)})`;
  const tall = (h: number): string => {
    const v = Math.round(h * 255);
    return `rgb(${v},${v},${v})`;
  };

  color.fillStyle = '#3f4349';
  color.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  orm.fillStyle = rough(0.6, 0.36);
  orm.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  height.fillStyle = tall(0.5);
  height.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);

  // ── 판 나누기 ──
  const plates: Rect[] = [];
  const split = (r: Rect, depth: number): void => {
    const canX = r.w > 1.6;
    const canZ = r.d > 1.6;
    if (depth <= 0 || (!canX && !canZ) || (depth < 3 && rng() < 0.3)) {
      plates.push(r);
      return;
    }
    const alongX = canX && (!canZ || r.w > r.d * 1.2 || (r.w >= r.d && rng() < 0.5));
    if (alongX) {
      const c = r.w * (rng() < 0.6 ? 0.5 : rng() < 0.5 ? 0.3 : 0.7);
      split({ x: r.x, z: r.z, w: c, d: r.d }, depth - 1);
      split({ x: r.x + c, z: r.z, w: r.w - c, d: r.d }, depth - 1);
    } else {
      const c = r.d * (rng() < 0.6 ? 0.5 : rng() < 0.5 ? 0.3 : 0.7);
      split({ x: r.x, z: r.z, w: r.w, d: c }, depth - 1);
      split({ x: r.x, z: r.z + c, w: r.w, d: r.d - c }, depth - 1);
    }
  };
  for (let z = -HALF; z < HALF; z += 5) {
    for (let x = -HALF; x < HALF; x += 5) split({ x, z, w: 5, d: 5 }, 3);
  }

  const seam = (r: Rect, w: number): void => {
    color.lineWidth = w;
    color.strokeStyle = '#14171b';
    color.strokeRect(r.x, r.z, r.w, r.d);
    // 이음매 아래·왼쪽에 얇은 밝은 선을 넣어 깎인 모서리처럼 보이게 한다
    color.lineWidth = w * 0.42;
    color.strokeStyle = 'rgba(156,164,174,0.15)';
    color.beginPath();
    color.moveTo(r.x + w * 0.8, r.z + r.d - w * 0.5);
    color.lineTo(r.x + w * 0.8, r.z + w * 0.8);
    color.lineTo(r.x + r.w - w * 0.5, r.z + w * 0.8);
    color.stroke();
    orm.lineWidth = w;
    orm.strokeStyle = rough(0.92, 0.2);
    orm.strokeRect(r.x, r.z, r.w, r.d);
    height.lineWidth = w * 1.5;
    height.strokeStyle = tall(0.18);
    height.strokeRect(r.x, r.z, r.w, r.d);
  };
  const bolt = (x: number, z: number, r = 0.042): void => {
    color.fillStyle = '#24272c';
    color.beginPath();
    color.arc(x, z, r * 1.45, 0, 7);
    color.fill();
    color.fillStyle = '#575c63';
    color.beginPath();
    color.arc(x - r * 0.15, z - r * 0.15, r * 0.85, 0, 7);
    color.fill();
    height.fillStyle = tall(0.68);
    height.beginPath();
    height.arc(x, z, r, 0, 7);
    height.fill();
  };

  for (const p of plates) {
    const v = rng();
    const tint = rng();
    color.fillStyle = v < 0.5 ? `rgba(10,13,17,${0.05 + v * 0.26})` : `rgba(150,156,164,${(v - 0.5) * 0.1})`;
    color.fillRect(p.x, p.z, p.w, p.d);
    if (tint < 0.12) {
      color.fillStyle = 'rgba(96,74,56,0.16)';
      color.fillRect(p.x, p.z, p.w, p.d);
    }
    orm.fillStyle = rough(0.55 + rng() * 0.2, 0.26 + rng() * 0.12);
    orm.fillRect(p.x, p.z, p.w, p.d);

    // 일부 판에는 미끄럼 방지 무늬
    if (tint > 0.8 && p.w > 1.4 && p.d > 1.4) {
      const step = 0.24;
      for (let gz = p.z + 0.2; gz < p.z + p.d - 0.16; gz += step) {
        for (let gx = p.x + 0.2; gx < p.x + p.w - 0.16; gx += step) {
          const odd = (Math.round((gx - p.x) / step) + Math.round((gz - p.z) / step)) % 2 === 0;
          const s = odd ? 0.055 : -0.055;
          for (const [ctx, style] of [[color, 'rgba(156,163,172,0.12)'], [height, tall(0.66)]] as const) {
            ctx.strokeStyle = style;
            ctx.lineWidth = 0.035;
            ctx.beginPath();
            ctx.moveTo(gx - s, gz - 0.055);
            ctx.lineTo(gx + s, gz + 0.055);
            ctx.stroke();
          }
        }
      }
    }
    seam(p, 0.05);
    const inset = 0.17;
    if (p.w > 1.3 && p.d > 1.3 && rng() < 0.7) {
      bolt(p.x + inset, p.z + inset);
      bolt(p.x + p.w - inset, p.z + inset);
      bolt(p.x + inset, p.z + p.d - inset);
      bolt(p.x + p.w - inset, p.z + p.d - inset);
    }
  }

  // ── 게이트에서 반응로로 이어지는 통로 ──
  for (const g of GATES) {
    const along = g.dx !== 0;
    const from = 5.2;
    const len = HALF - from;
    const r: Rect = along
      ? { x: g.dx > 0 ? from : -HALF, z: -1.9, w: len, d: 3.8 }
      : { x: -1.9, z: g.dz > 0 ? from : -HALF, w: 3.8, d: len };
    color.fillStyle = 'rgba(140,147,156,0.1)';
    color.fillRect(r.x, r.z, r.w, r.d);
    orm.fillStyle = rough(0.44, 0.46);
    orm.fillRect(r.x, r.z, r.w, r.d);
    seam(r, 0.075);
    const n = Math.floor(len / 1.85);
    for (let i = 1; i < n; i += 1) {
      const t = (i / n) * len;
      const cut: Rect = along ? { x: r.x + t, z: r.z, w: 0.001, d: r.d } : { x: r.x, z: r.z + t, w: r.w, d: 0.001 };
      seam(cut, 0.045);
    }
  }

  // ── 반응로 주변 원형 판 ──
  const ringPlate = (r0: number, r1: number, sectors: number, shade: string): void => {
    color.fillStyle = shade;
    color.beginPath();
    color.arc(0, 0, r1, 0, 7);
    color.arc(0, 0, r0, 0, 7, true);
    color.fill();
    orm.fillStyle = rough(0.46, 0.5);
    orm.beginPath();
    orm.arc(0, 0, r1, 0, 7);
    orm.arc(0, 0, r0, 0, 7, true);
    orm.fill();
    height.fillStyle = tall(0.5);
    height.beginPath();
    height.arc(0, 0, r1, 0, 7);
    height.fill();
    for (const [ctx, style, w] of [[color, '#121519', 0.06], [height, tall(0.16), 0.09]] as const) {
      ctx.strokeStyle = style;
      ctx.lineWidth = w;
      for (const r of [r0, r1]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 7);
        ctx.stroke();
      }
      for (let i = 0; i < sectors; i += 1) {
        const a = ((i + 0.5) / sectors) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }
    }
  };
  ringPlate(4.1, 5.4, 16, '#383c42');
  ringPlate(0, 4.1, 8, '#2e3237');
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    bolt(Math.cos(a) * 5.1, Math.sin(a) * 5.1, 0.055);
    bolt(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0.05);
  }

  // ── 칠한 표식(따로 그려서 긁어 낸 뒤 얹는다) ──
  const stripes = (x: number, z: number, w: number, d: number, step: number): void => {
    paint.save();
    paint.beginPath();
    paint.rect(x, z, w, d);
    paint.clip();
    paint.fillStyle = '#17191c';
    paint.fillRect(x, z, w, d);
    paint.fillStyle = '#c99a24';
    for (let s = -d; s < w + d; s += step) {
      paint.beginPath();
      paint.moveTo(x + s, z + d);
      paint.lineTo(x + s + step * 0.5, z + d);
      paint.lineTo(x + s + step * 0.5 + d, z);
      paint.lineTo(x + s + d, z);
      paint.fill();
    }
    paint.restore();
  };
  // 비스듬히 내려다보면 글자가 눌려 보인다. 도로 표시처럼 세로로 늘여 칠한다
  const text = (str: string, x: number, z: number, h: number, fill: string): void => {
    paint.save();
    paint.setTransform(1, 0, 0, 1.24, size / 2 + x * k, size / 2 + z * k);
    paint.font = `700 ${Math.round(h * k * 1.2)}px "Deck UI", "Malgun Gothic", sans-serif`;
    paint.textAlign = 'center';
    paint.textBaseline = 'middle';
    paint.fillStyle = fill;
    paint.fillText(str, 0, 0);
    paint.restore();
  };

  const gw = CFG.arena.gateWidth;
  for (const g of GATES) {
    if (g.dx === 0) stripes(-gw / 2, g.dz > 0 ? HALF - 1.05 : -HALF + 0.25, gw, 0.8, 0.62);
    else stripes(g.dx > 0 ? HALF - 1.05 : -HALF + 0.25, -gw / 2, 0.8, gw, 0.62);
    // 게이트 이름은 카메라에서 똑바로 읽히게 모두 같은 방향으로 쓴다
    const lx = g.dx * 16.6;
    const lz = g.dz * 16.7;
    text(g.name, lx, lz, 1.9, 'rgba(206,214,224,0.5)');
    // 안쪽을 가리키는 화살표
    const ax = g.dx * 13.6;
    const az = g.dz * 13.7;
    if (Math.abs(g.dx) > 0) {
      paint.fillStyle = 'rgba(206,214,224,0.34)';
      for (let i = 0; i < 2; i += 1) {
        const cx = ax - g.dx * i * 0.95;
        paint.beginPath();
        paint.moveTo(cx + g.dx * 0.42, az - 0.72);
        paint.lineTo(cx - g.dx * 0.3, az);
        paint.lineTo(cx + g.dx * 0.42, az + 0.72);
        paint.lineTo(cx + g.dx * 0.8, az + 0.72);
        paint.lineTo(cx + g.dx * 0.08, az);
        paint.lineTo(cx + g.dx * 0.8, az - 0.72);
        paint.fill();
      }
    }
  }

  // 반응로 구역 경고 띠와 글자
  paint.save();
  paint.lineWidth = 0.42;
  const seg = 40;
  for (let i = 0; i < seg; i += 1) {
    paint.strokeStyle = i % 2 === 0 ? '#c99a24' : '#17191c';
    paint.beginPath();
    paint.arc(0, 0, 3.78, (i / seg) * Math.PI * 2, ((i + 1) / seg) * Math.PI * 2 + 0.004);
    paint.stroke();
  }
  paint.restore();
  text('반응로 구역', 0, 6.35, 0.82, 'rgba(206,214,224,0.55)');

  // 화물 자리 표시
  CRATES.forEach((c, i) => {
    paint.save();
    paint.translate(c.x, c.z);
    paint.rotate(-c.rot);
    paint.strokeStyle = 'rgba(214,170,52,0.75)';
    paint.lineWidth = 0.1;
    const w = c.hw + 0.42;
    const d = c.hd + 0.42;
    const l = 0.62;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        paint.beginPath();
        paint.moveTo(sx * w, sz * (d - l));
        paint.lineTo(sx * w, sz * d);
        paint.lineTo(sx * (w - l), sz * d);
        paint.stroke();
      }
    }
    paint.restore();
    const below = Math.abs(Math.sin(c.rot)) * c.hw + Math.cos(c.rot) * c.hd + 0.95;
    text(`화물 ${i + 1}`, c.x, c.z + below, 0.5, 'rgba(214,170,52,0.6)');
  });

  // 가장자리 안전선
  paint.strokeStyle = 'rgba(200,60,60,0.5)';
  paint.lineWidth = 0.12;
  const e = HALF - 1.3;
  paint.beginPath();
  for (const g of GATES) {
    const c = gw / 2 + 0.3;
    if (g.dx === 0) {
      paint.moveTo(-e, g.dz * e);
      paint.lineTo(-c, g.dz * e);
      paint.moveTo(c, g.dz * e);
      paint.lineTo(e, g.dz * e);
    } else {
      paint.moveTo(g.dx * e, -e);
      paint.lineTo(g.dx * e, -c);
      paint.moveTo(g.dx * e, c);
      paint.lineTo(g.dx * e, e);
    }
  }
  paint.stroke();

  // 칠 벗겨짐
  paint.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2600; i += 1) {
    const x = (rng() - 0.5) * 40;
    const z = (rng() - 0.5) * 40;
    const r = 0.02 + rng() * rng() * 0.16;
    paint.fillStyle = `rgba(0,0,0,${0.35 + rng() * 0.6})`;
    paint.beginPath();
    paint.ellipse(x, z, r, r * (0.3 + rng() * 0.7), rng() * 3, 0, 7);
    paint.fill();
  }
  paint.lineCap = 'round';
  for (let i = 0; i < 520; i += 1) {
    const x = (rng() - 0.5) * 40;
    const z = (rng() - 0.5) * 40;
    const a = rng() * Math.PI;
    const l = 0.2 + rng() * 1.1;
    paint.strokeStyle = `rgba(0,0,0,${0.3 + rng() * 0.6})`;
    paint.lineWidth = 0.012 + rng() * 0.035;
    paint.beginPath();
    paint.moveTo(x, z);
    paint.lineTo(x + Math.cos(a) * l, z + Math.sin(a) * l);
    paint.stroke();
  }

  color.save();
  color.setTransform(1, 0, 0, 1, 0, 0);
  color.globalAlpha = 0.82;
  color.drawImage(paint.canvas, 0, 0);
  color.restore();

  // ── 긁힘 · 기름 · 그을음 ──
  color.lineCap = 'round';
  orm.lineCap = 'round';
  for (let i = 0; i < 900; i += 1) {
    const x = (rng() - 0.5) * 40;
    const z = (rng() - 0.5) * 40;
    const a = rng() * Math.PI * 2;
    const l = 0.15 + rng() * rng() * 1.8;
    const light = rng() < 0.6;
    color.strokeStyle = light ? `rgba(168,176,188,${0.03 + rng() * 0.07})` : `rgba(8,10,12,${0.08 + rng() * 0.2})`;
    color.lineWidth = 0.01 + rng() * 0.02;
    color.beginPath();
    color.moveTo(x, z);
    color.lineTo(x + Math.cos(a) * l, z + Math.sin(a) * l);
    color.stroke();
    if (light) {
      orm.strokeStyle = rough(0.42, 0.6);
      orm.lineWidth = 0.014;
      orm.beginPath();
      orm.moveTo(x, z);
      orm.lineTo(x + Math.cos(a) * l, z + Math.sin(a) * l);
      orm.stroke();
    }
  }
  // 기름 얼룩: 작은 방울 여러 개가 겹쳐 번진 모양. 살짝만 매끈해서 빛을 받아도 흰 점처럼 튀지 않는다
  for (let i = 0; i < 34; i += 1) {
    const cx = (rng() - 0.5) * 38;
    const cz = (rng() - 0.5) * 38;
    const size0 = 0.25 + rng() * 0.75;
    const lean = rng() * Math.PI;
    for (let j = 0; j < 9; j += 1) {
      const along = (rng() - 0.5) * 2.4 * size0;
      const across = (rng() - 0.5) * 1.1 * size0;
      const x = cx + Math.cos(lean) * along - Math.sin(lean) * across;
      const z = cz + Math.sin(lean) * along + Math.cos(lean) * across;
      const r = size0 * (0.25 + rng() * 0.6);
      const g = color.createRadialGradient(x, z, 0, x, z, r);
      g.addColorStop(0, `rgba(9,10,12,${0.1 + rng() * 0.1})`);
      g.addColorStop(0.7, 'rgba(9,10,12,0.07)');
      g.addColorStop(1, 'rgba(9,10,12,0)');
      color.fillStyle = g;
      color.fillRect(x - r, z - r, r * 2, r * 2);
      const o = orm.createRadialGradient(x, z, 0, x, z, r * 0.8);
      o.addColorStop(0, 'rgba(255,104,84,0.3)');
      o.addColorStop(1, 'rgba(255,104,84,0)');
      orm.fillStyle = o;
      orm.fillRect(x - r, z - r, r * 2, r * 2);
    }
  }

  // ── 물체 밑 그늘(접지감) ──
  const shade = (path: () => void, blur: number, alpha: number): void => {
    color.save();
    color.shadowColor = `rgba(0,0,0,${alpha})`;
    color.shadowBlur = blur * k;
    color.fillStyle = `rgba(4,6,8,${alpha})`;
    path();
    color.fill();
    color.restore();
  };
  for (const c of CRATES) {
    color.save();
    color.translate(c.x, c.z);
    color.rotate(-c.rot);
    shade(() => {
      color.beginPath();
      color.rect(-c.hw - 0.05, -c.hd - 0.05, c.hw * 2 + 0.1, c.hd * 2 + 0.1);
    }, 0.7, 0.85);
    color.restore();
  }
  shade(() => {
    color.beginPath();
    color.arc(0, 0, CFG.arena.reactorRadius + 0.1, 0, 7);
  }, 0.9, 0.8);
  const rim = color.createLinearGradient(0, 0, 0, 1);
  rim.addColorStop(0, 'rgba(0,0,0,0.55)');
  rim.addColorStop(1, 'rgba(0,0,0,0)');
  for (let i = 0; i < 4; i += 1) {
    color.save();
    color.rotate((i * Math.PI) / 2);
    color.translate(-HALF, -HALF);
    color.scale(1, 1.5);
    color.fillStyle = rim;
    color.fillRect(0, 0, HALF * 2, 1);
    color.restore();
  }

  // 큰 얼룩으로 타일 반복감을 지운다
  color.save();
  color.setTransform(1, 0, 0, 1, 0, 0);
  color.globalCompositeOperation = 'multiply';
  color.imageSmoothingEnabled = true;
  color.drawImage(noiseCanvas(192, 77, 120, 255, 9), 0, 0, size, size);
  color.globalCompositeOperation = 'overlay';
  color.globalAlpha = 0.18;
  color.drawImage(noiseCanvas(256, 31, 40, 215, 64), 0, 0, size, size);
  color.restore();

  const map = new THREE.CanvasTexture(color.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const ormTex = dataTexture(orm, size, anisotropy);
  const normal = normalFromHeight(height, size, 2.2, anisotropy);
  // 색 캔버스는 WebGL 컨텍스트가 복구될 때 다시 올려야 하므로 남기고, 나머지는 바로 비운다
  for (const ctx of [orm, height, paint]) {
    ctx.canvas.width = 1;
    ctx.canvas.height = 1;
  }
  return { map, orm: ormTex, normal };
}

function configure(tex: THREE.Texture, anisotropy: number): void {
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
}

/** 캔버스를 위아래로 뒤집어 데이터 텍스처로 옮긴다(DataTexture에는 flipY가 없다) */
function dataTexture(ctx: CanvasRenderingContext2D, size: number, anisotropy: number): THREE.DataTexture {
  const src = ctx.getImageData(0, 0, size, size).data;
  const out = new Uint8Array(size * size * 4);
  const row = size * 4;
  for (let y = 0; y < size; y += 1) out.set(src.subarray((size - 1 - y) * row, (size - y) * row), y * row);
  const tex = new THREE.DataTexture(out, size, size, THREE.RGBAFormat);
  configure(tex, anisotropy);
  return tex;
}

function normalFromHeight(
  ctx: CanvasRenderingContext2D,
  size: number,
  strength: number,
  anisotropy: number,
): THREE.DataTexture {
  const src = ctx.getImageData(0, 0, size, size).data;
  const h = new Uint8Array(size * size);
  for (let i = 0; i < h.length; i += 1) h[i] = src[i * 4];
  const out = new Uint8Array(size * size * 4);
  const s = strength / 255;
  for (let y = 0; y < size; y += 1) {
    const yu = Math.max(0, y - 1) * size;
    const yd = Math.min(size - 1, y + 1) * size;
    const target = (size - 1 - y) * size;
    for (let x = 0; x < size; x += 1) {
      const xl = Math.max(0, x - 1);
      const xr = Math.min(size - 1, x + 1);
      const row = y * size;
      const dx = (h[row + xr] - h[row + xl]) * s;
      const dy = (h[yd + x] - h[yu + x]) * s;
      const nx = -dx;
      const ny = dy;
      const l = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const o = (target + x) * 4;
      out[o] = (nx * l * 0.5 + 0.5) * 255;
      out[o + 1] = (ny * l * 0.5 + 0.5) * 255;
      out[o + 2] = (l * 0.5 + 0.5) * 255;
      out[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(out, size, size, THREE.RGBAFormat);
  configure(tex, anisotropy);
  return tex;
}
