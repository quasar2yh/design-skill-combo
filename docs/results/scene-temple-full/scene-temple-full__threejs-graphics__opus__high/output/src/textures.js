// 절차적 텍스처: 외부 이미지 에셋 없이 모두 런타임 생성 (높이 → 노멀/AO/거칠기/알베도가 같은 원인에서 파생)
import * as THREE from 'three';
import { rng, hashi, noise2p, fbm2p, worley2p, clamp, smoothstep, lerp } from './util.js';

let ANISO = 8;
export const setAniso = (a) => { ANISO = a; };

function dataTex(u8, w, h, srgb, wrap = true) {
  const t = new THREE.DataTexture(u8, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = ANISO;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

// 데이터 행 j=0 이 v=0(아래). n = (-dh/du, -dh/dv, 1)
function normalFromHeight(H, w, h, depth, mppx, mppy, wrap) {
  const out = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) {
    const jn = wrap ? (j + 1) % h : Math.min(j + 1, h - 1);
    const js = wrap ? (j - 1 + h) % h : Math.max(j - 1, 0);
    for (let i = 0; i < w; i++) {
      const ie = wrap ? (i + 1) % w : Math.min(i + 1, w - 1);
      const iw = wrap ? (i - 1 + w) % w : Math.max(i - 1, 0);
      const dx = (H[j * w + ie] - H[j * w + iw]) * depth / (2 * mppx);
      const dy = (H[jn * w + i] - H[js * w + i]) * depth / (2 * mppy);
      const l = Math.hypot(dx, dy, 1);
      const o = (j * w + i) * 4;
      out[o] = (-dx / l * 0.5 + 0.5) * 255;
      out[o + 1] = (-dy / l * 0.5 + 0.5) * 255;
      out[o + 2] = (1 / l * 0.5 + 0.5) * 255;
      out[o + 3] = 255;
    }
  }
  return out;
}

function boxBlur(H, w, h, r, wrap) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  const n = 2 * r + 1;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let s = 0;
      for (let k = -r; k <= r; k++) {
        let ii = i + k;
        ii = wrap ? (ii + w) % w : clamp(ii, 0, w - 1);
        s += H[j * w + ii];
      }
      tmp[j * w + i] = s / n;
    }
  }
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let s = 0;
      for (let k = -r; k <= r; k++) {
        let jj = j + k;
        jj = wrap ? (jj + h) % h : clamp(jj, 0, h - 1);
        s += tmp[jj * w + i];
      }
      out[j * w + i] = s / n;
    }
  }
  return out;
}

function makeSampler(H, w, h, wrap) {
  return (u, v) => {
    let x = u * w - 0.5, y = v * h - 0.5;
    if (wrap) { x = ((x % w) + w) % w; y = ((y % h) + h) % h; }
    else { x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1); }
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = wrap ? (x0 + 1) % w : Math.min(x0 + 1, w - 1);
    const y1 = wrap ? (y0 + 1) % h : Math.min(y0 + 1, h - 1);
    const fx = x - x0, fy = y - y0;
    const a = H[y0 * w + x0], b = H[y0 * w + x1], c = H[y1 * w + x0], d = H[y1 * w + x1];
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  };
}

const toU8 = (v) => clamp(Math.round(v * 255), 0, 255);

// ---------------------------------------------------------------------------
// 사암: ashlar(줄눈 블록) / voronoi(판석) / rough(통짜 블록 표면)
// ---------------------------------------------------------------------------
export function makeStoneSet(o) {
  const {
    size = 1024, tile = 2, mode = 'ashlar', rows = 4, lenMin = 0.55, lenMax = 1.25, cells = 3,
    joint = 0.014, bevel = 0.025, depth = 0.06, seed = 1, moss = 0.5, cracks = 1, palette,
  } = o;
  const N = size, H = new Float32Array(N * N);
  const alb = new Uint8Array(N * N * 4), orm = new Uint8Array(N * N * 4);
  const R = rng(seed);
  const pal = palette || [[0.66, 0.53, 0.38], [0.58, 0.45, 0.32], [0.70, 0.60, 0.45], [0.55, 0.44, 0.34], [0.63, 0.49, 0.33]];
  const mossC = [0.25, 0.31, 0.12], lichen = [0.70, 0.70, 0.58];
  const rowsData = [];
  if (mode === 'ashlar') {
    for (let r = 0; r < rows; r++) {
      const lens = []; let acc = 0;
      while (acc < 1) { const l = (lenMin + R() * (lenMax - lenMin)) / tile; lens.push(l); acc += l; }
      const b = [0]; let c = 0;
      for (const l of lens) { c += l / acc; b.push(c); }
      b[b.length - 1] = 1;
      rowsData.push({ b, off: R() });
    }
  }
  const colTmp = new Float32Array(N * N * 3);
  for (let j = 0; j < N; j++) {
    const v = (j + 0.5) / N;
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      let e = 1, bid = 0;
      if (mode === 'ashlar') {
        const r = Math.floor(v * rows), fv = v * rows - r;
        const rd = rowsData[r];
        const ru = (u + rd.off) % 1;
        let k = 0;
        while (k < rd.b.length - 2 && ru > rd.b[k + 1]) k++;
        const du = Math.min(ru - rd.b[k], rd.b[k + 1] - ru) * tile;
        const dv = Math.min(fv, 1 - fv) * tile / rows;
        e = Math.min(du, dv); bid = r * 16 + k + 1;
      } else if (mode === 'voronoi') {
        const w = worley2p(u * cells, v * cells, cells, seed);
        e = (w[1] - w[0]) * 0.5 * tile / cells; bid = w[2] + 1;
      }
      const bR = hashi(bid, 7, 3, seed);
      const nEdge = fbm2p(u * 24, v * 24, 3, 24, seed + 11);
      const ee = e - joint * 0.5 - (nEdge - 0.5) * bevel * 1.8;
      const prof = mode === 'rough' ? 1 : smoothstep(0, bevel, ee);
      const face = 0.80 + 0.13 * fbm2p(u * 3 + bR * 17, v * 3 + bR * 5, 3, 3, seed + 3);
      const grain = fbm2p(u * 48, v * 48, 3, 48, seed + 5);
      let h = prof * (face + (grain - 0.5) * 0.14);
      const pn = noise2p(u * 150, v * 150, 150, 150, seed + 7);
      if (pn > 0.78) h -= (pn - 0.78) * 1.4 * prof;
      const wx = fbm2p(u * 4, v * 4, 2, 4, seed + 9), wy = fbm2p(u * 4 + 5.2, v * 4 + 1.3, 2, 4, seed + 19);
      const cr = Math.abs(fbm2p(u * 5 + wx * 1.4, v * 5 + wy * 1.4, 4, 5, seed + 13) - 0.5);
      const cmask = smoothstep(0.5, 0.66, fbm2p(u * 3 + 7.1, v * 3 + 2.3, 2, 3, seed + 17)) * cracks;
      const crack = (1 - smoothstep(0.002, mode === 'rough' ? 0.014 : 0.011, cr)) * cmask * (0.55 + 0.45 * noise2p(u * 40, v * 40, 40, 40, seed + 41));
      // 큰 균열(깊은 틈) — rough 블록 표면 전용
      let deep = 0;
      if (mode === 'rough') {
        const cr2 = Math.abs(fbm2p(u * 2 + wy, v * 2 + wx, 3, 2, seed + 29) - 0.5);
        deep = (1 - smoothstep(0.003, 0.013, cr2)) * smoothstep(0.5, 0.62, fbm2p(u * 2, v * 2, 2, 2, seed + 31));
      }
      h = h * (1 - 0.85 * crack) * (1 - 0.95 * deep);
      H[j * N + i] = clamp(h, 0, 1);

      // 알베도
      const pc = pal[Math.floor(bR * pal.length) % pal.length];
      const jit = 0.92 + 0.16 * hashi(bid, 2, 9, seed);
      const strata = 0.92 + 0.08 * Math.sin(v * Math.PI * 2 * 9 + fbm2p(u * 2, v * 8, 2, 2, seed + 21) * 9);
      const mott = 0.78 + 0.4 * fbm2p(u * 8, v * 8, 4, 8, seed + 23);
      let cr_ = pc[0] * jit * strata * mott, cg = pc[1] * jit * strata * mott, cb = pc[2] * jit * strata * mott;
      const cav = 0.42 + 0.58 * smoothstep(0.03, 0.7, h);
      cr_ *= cav; cg *= cav; cb *= cav;
      const stain = fbm2p(u * 16, v * 2, 3, 2, seed + 25);
      const st = 1 - 0.32 * smoothstep(0.55, 0.78, stain);
      cr_ *= st; cg *= st; cb *= st * 0.97;
      const m = (1 - smoothstep(0.08, 0.5, h)) * smoothstep(0.3, 0.62, fbm2p(u * 6, v * 6, 3, 6, seed + 27)) * moss;
      const mg = 0.7 + 0.6 * grain;
      cr_ = lerp(cr_, mossC[0] * mg, m); cg = lerp(cg, mossC[1] * mg, m); cb = lerp(cb, mossC[2] * mg, m);
      const ln = noise2p(u * 34, v * 34, 34, 34, seed + 33);
      const lm = smoothstep(0.8, 0.9, ln) * smoothstep(0.5, 0.7, h) * 0.55;
      cr_ = lerp(cr_, lichen[0], lm); cg = lerp(cg, lichen[1], lm); cb = lerp(cb, lichen[2], lm);
      const o4 = (j * N + i) * 4;
      colTmp[(j * N + i) * 3] = cr_; colTmp[(j * N + i) * 3 + 1] = cg; colTmp[(j * N + i) * 3 + 2] = cb;
      alb[o4] = toU8(cr_); alb[o4 + 1] = toU8(cg); alb[o4 + 2] = toU8(cb); alb[o4 + 3] = 255;
      orm[o4] = toU8(0.25 + 0.75 * smoothstep(0.0, 0.75, h));
      orm[o4 + 1] = toU8(clamp(0.86 + 0.12 * (1 - grain) + 0.08 * m - 0.1 * lm, 0, 1));
      orm[o4 + 2] = 0; orm[o4 + 3] = 255;
    }
  }
  const nrm = normalFromHeight(H, N, N, depth, tile / N, tile / N, true);
  const Hd = boxBlur(boxBlur(H, N, N, 2, true), N, N, 2, true);
  return {
    map: dataTex(alb, N, N, true),
    normalMap: dataTex(nrm, N, N, false),
    orm: dataTex(orm, N, N, false),
    sampleH: makeSampler(Hd, N, N, true),
    tile, depth,
  };
}

// 밀림 바닥: 흙 + 낙엽 + 이끼
export function makeGround({ size = 1024, tile = 4, seed = 5 } = {}) {
  const N = size, H = new Float32Array(N * N), C = new Float32Array(N * N * 3);
  for (let j = 0; j < N; j++) {
    const v = (j + 0.5) / N;
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const d = fbm2p(u * 10, v * 10, 4, 10, seed);
      const mp = smoothstep(0.56, 0.7, fbm2p(u * 4, v * 4, 3, 4, seed + 3));
      const k = j * N + i;
      H[k] = 0.25 + 0.25 * d + 0.12 * mp;
      const t = 0.75 + 0.5 * fbm2p(u * 30, v * 30, 2, 30, seed + 5);
      C[k * 3] = lerp(0.17, 0.24, d) * t; C[k * 3 + 1] = lerp(0.12, 0.17, d) * t; C[k * 3 + 2] = lerp(0.08, 0.10, d) * t;
      C[k * 3] = lerp(C[k * 3], 0.17 * t, mp); C[k * 3 + 1] = lerp(C[k * 3 + 1], 0.25 * t, mp); C[k * 3 + 2] = lerp(C[k * 3 + 2], 0.07 * t, mp);
    }
  }
  const R = rng(seed + 9);
  const pal = [[0.38, 0.23, 0.10], [0.47, 0.31, 0.13], [0.26, 0.17, 0.08], [0.33, 0.29, 0.13], [0.52, 0.38, 0.17], [0.22, 0.20, 0.09]];
  for (let n = 0; n < 5200; n++) {
    const cx = R() * N, cy = R() * N, ang = R() * Math.PI, len = (6 + R() * 18) * N / 1024, wid = len * (0.3 + R() * 0.2);
    const col = pal[Math.floor(R() * pal.length)], br = 0.75 + R() * 0.45, top = 0.5 + R() * 0.35;
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.ceil(len) + 1;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const lx = (x * ca + y * sa) / len, ly = (-x * sa + y * ca) / wid;
        const q = lx * lx + ly * ly;
        if (q > 1) continue;
        const ii = ((Math.floor(cx + x) % N) + N) % N, jj = ((Math.floor(cy + y) % N) + N) % N;
        const k = jj * N + ii;
        const vein = Math.abs(ly) < 0.12 ? 0.8 : 1;
        C[k * 3] = col[0] * br * vein; C[k * 3 + 1] = col[1] * br * vein; C[k * 3 + 2] = col[2] * br * vein;
        H[k] = Math.max(H[k], top + 0.08 * (1 - q));
      }
    }
  }
  const alb = new Uint8Array(N * N * 4), orm = new Uint8Array(N * N * 4);
  for (let k = 0; k < N * N; k++) {
    alb[k * 4] = toU8(C[k * 3]); alb[k * 4 + 1] = toU8(C[k * 3 + 1]); alb[k * 4 + 2] = toU8(C[k * 3 + 2]); alb[k * 4 + 3] = 255;
    orm[k * 4] = toU8(0.4 + 0.6 * H[k]); orm[k * 4 + 1] = toU8(0.78 + 0.2 * (1 - H[k])); orm[k * 4 + 3] = 255;
  }
  return {
    map: dataTex(alb, N, N, true),
    normalMap: dataTex(normalFromHeight(H, N, N, 0.02, tile / N, tile / N, true), N, N, false),
    orm: dataTex(orm, N, N, false), tile,
  };
}

export function makeBark({ size = 512, seed = 41 } = {}) {
  const N = size, H = new Float32Array(N * N), alb = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) {
    const v = (j + 0.5) / N;
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const w = fbm2p(u * 4, v * 2, 2, 2, seed + 1);
      const f = fbm2p(u * 40 + w * 6, v * 4, 3, 4, seed);
      const ridge = 1 - Math.abs(f - 0.5) * 2;
      const m = smoothstep(0.55, 0.72, fbm2p(u * 5, v * 3, 3, 3, seed + 5));
      const k = j * N + i;
      H[k] = ridge * 0.8 + 0.2 * fbm2p(u * 60, v * 60, 2, 60, seed + 3);
      const t = 0.5 + 0.6 * H[k];
      alb[k * 4] = toU8(lerp(0.24 * t, 0.18 * t, m)); alb[k * 4 + 1] = toU8(lerp(0.19 * t, 0.25 * t, m));
      alb[k * 4 + 2] = toU8(lerp(0.15 * t, 0.08 * t, m)); alb[k * 4 + 3] = 255;
    }
  }
  return {
    map: dataTex(alb, N, N, true),
    normalMap: dataTex(normalFromHeight(H, N, N, 0.02, 1 / N, 2 / N, true), N, N, false),
  };
}

export function makeMossNoise({ size = 256, seed = 77 } = {}) {
  const N = size, d = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / N, v = j / N, k = (j * N + i) * 4;
    d[k] = toU8(fbm2p(u * 8, v * 8, 4, 8, seed));
    d[k + 1] = toU8(fbm2p(u * 5, v * 5, 4, 5, seed + 9));
    d[k + 2] = toU8(fbm2p(u * 16, v * 16, 3, 16, seed + 3)); d[k + 3] = 255;
  }
  return dataTex(d, N, N, false);
}

export function makeGoldRough({ size = 256, seed = 91 } = {}) {
  const N = size, d = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / N, v = j / N, k = (j * N + i) * 4;
    const n = fbm2p(u * 12, v * 12, 4, 12, seed), s = noise2p(u * 90, v * 90, 90, 90, seed + 2);
    const r = 0.13 + 0.2 * smoothstep(0.45, 0.8, n) + (s > 0.85 ? 0.15 : 0);
    d[k] = 255; d[k + 1] = toU8(r); d[k + 2] = 255; d[k + 3] = 255;
  }
  return dataTex(d, N, N, false);
}

// ---------------------------------------------------------------------------
// 나뭇잎 아틀라스 (캔버스): A 토란잎, B 바나나잎, C 덩굴 하트잎, D 고사리
// ---------------------------------------------------------------------------
export function makeLeafAtlas(seed = 3) {
  const S = 512, cv = document.createElement('canvas');
  cv.width = cv.height = S * 2;
  const ctx = cv.getContext('2d');
  const R = rng(seed);
  ctx.clearRect(0, 0, S * 2, S * 2);

  const heart = (ox, oy, wS, c0, c1, veins, lobe) => {
    const cx = ox + S / 2, ty = oy + S * 0.03, by = oy + S * 0.93;
    const p = new Path2D();
    p.moveTo(cx, ty);
    p.bezierCurveTo(cx + S * 0.26 * wS, oy + S * 0.2, cx + S * 0.47 * wS, oy + S * 0.56, cx + S * 0.38 * wS, oy + S * (0.86 + lobe));
    p.bezierCurveTo(cx + S * 0.28 * wS, oy + S * 0.99, cx + S * 0.07, oy + S * 0.97, cx, by);
    p.bezierCurveTo(cx - S * 0.07, oy + S * 0.97, cx - S * 0.28 * wS, oy + S * 0.99, cx - S * 0.38 * wS, oy + S * (0.86 + lobe));
    p.bezierCurveTo(cx - S * 0.47 * wS, oy + S * 0.56, cx - S * 0.26 * wS, oy + S * 0.2, cx, ty);
    const g = ctx.createRadialGradient(cx, by, S * 0.05, cx, oy + S * 0.45, S * 0.62);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.save();
    ctx.fillStyle = g; ctx.fill(p); ctx.clip(p);
    for (let k = 0; k < 900; k++) {
      ctx.fillStyle = `rgba(${R() < 0.5 ? '20,40,10' : '120,160,60'},${0.05 + R() * 0.08})`;
      ctx.beginPath(); ctx.arc(ox + R() * S, oy + R() * S, 2 + R() * 9, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(190,215,120,0.55)'; ctx.lineCap = 'round';
    ctx.lineWidth = S * 0.014;
    ctx.beginPath(); ctx.moveTo(cx, by); ctx.quadraticCurveTo(cx + S * 0.01, oy + S * 0.5, cx, ty + S * 0.02); ctx.stroke();
    ctx.lineWidth = S * 0.006;
    for (let k = 1; k <= veins; k++) {
      const t = k / (veins + 1), yv = by - (by - ty) * t;
      for (const sg of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(cx, yv);
        ctx.quadraticCurveTo(cx + sg * S * 0.18 * wS, yv - S * 0.02, cx + sg * S * 0.42 * wS * Math.sin(Math.PI * (0.25 + t * 0.6)), yv - S * 0.16);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(15,30,8,0.6)'; ctx.lineWidth = S * 0.02; ctx.stroke(p);
    ctx.restore();
  };

  // A: 토란잎 (0,0)
  heart(0, 0, 1.0, '#6a9a34', '#1c3d12', 7, 0.02);
  // C: 덩굴잎 (0,S)
  heart(0, S, 0.85, '#5f8f2c', '#244a14', 4, -0.04);

  // B: 바나나잎 (S,0) — 찢어진 가장자리
  {
    const ox = S, oy = 0, cx = ox + S / 2;
    const p = new Path2D();
    p.moveTo(cx, oy + S * 0.98);
    p.bezierCurveTo(cx + S * 0.25, oy + S * 0.85, cx + S * 0.24, oy + S * 0.25, cx, oy + S * 0.02);
    p.bezierCurveTo(cx - S * 0.24, oy + S * 0.25, cx - S * 0.25, oy + S * 0.85, cx, oy + S * 0.98);
    const g = ctx.createLinearGradient(ox, 0, ox + S, 0);
    g.addColorStop(0, '#2c5418'); g.addColorStop(0.5, '#7aa63c'); g.addColorStop(1, '#2c5418');
    ctx.save(); ctx.fillStyle = g; ctx.fill(p); ctx.clip(p);
    ctx.strokeStyle = 'rgba(30,60,15,0.35)'; ctx.lineWidth = 1.5;
    for (let y = oy + 20; y < oy + S - 10; y += 6) {
      ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx - S * 0.3, y - S * 0.12); ctx.moveTo(cx, y); ctx.lineTo(cx + S * 0.3, y - S * 0.12); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(140,110,40,0.5)';
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(cx + (R() < 0.5 ? -1 : 1) * S * 0.2, oy + S * (0.15 + R() * 0.7), 14, 40, 0.3, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(210,225,150,0.8)'; ctx.lineWidth = S * 0.018;
    ctx.beginPath(); ctx.moveTo(cx, oy + S * 0.98); ctx.lineTo(cx, oy + S * 0.04); ctx.stroke();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 3;
    for (let k = 0; k < 11; k++) {
      const sg = R() < 0.5 ? -1 : 1, y = oy + S * (0.12 + R() * 0.75);
      ctx.beginPath(); ctx.moveTo(cx + sg * S * 0.3, y - S * 0.12); ctx.lineTo(cx + sg * S * 0.025, y); ctx.stroke();
    }
    ctx.restore();
  }
  // D: 고사리 (S,S)
  {
    const ox = S, oy = S, cx = ox + S / 2;
    ctx.save();
    ctx.strokeStyle = '#3b5a1c'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, oy + S * 0.98); ctx.lineTo(cx, oy + S * 0.03); ctx.stroke();
    for (let k = 0; k < 22; k++) {
      const t = k / 22, y = oy + S * (0.93 - t * 0.88), len = S * 0.42 * (1 - t * 0.85) + 6;
      for (const sg of [-1, 1]) {
        ctx.fillStyle = `rgb(${50 + R() * 30},${95 + R() * 40},${25 + R() * 15})`;
        ctx.beginPath(); ctx.ellipse(cx + sg * len * 0.5, y - len * 0.12, len * 0.5, 7 + 6 * (1 - t), sg * -0.25, 0, 7); ctx.fill();
      }
    }
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

// ---------------------------------------------------------------------------
// 부조 (캔버스에 높이를 그리고 블러로 둥근 단면 → 침식/균열/이끼)
// ---------------------------------------------------------------------------
const gs = (v) => { const c = Math.round(clamp(v, 0, 1) * 255); return `rgb(${c},${c},${c})`; };

function stepFret(ctx, x, y, s, lw) {
  const p = [[0, 1], [0, 0], [1, 0], [1, 0.78], [0.26, 0.78], [0.26, 0.26], [0.74, 0.26], [0.74, 0.52], [0.5, 0.52]];
  ctx.beginPath();
  p.forEach(([a, b], i) => { const px = x + a * s, py = y + b * s; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
  ctx.lineWidth = lw; ctx.lineJoin = 'miter'; ctx.stroke();
}
function fretBand(ctx, x0, y0, w, h, v) {
  ctx.strokeStyle = gs(v);
  const n = Math.max(1, Math.round(w / h)), s = w / n;
  for (let k = 0; k < n; k++) stepFret(ctx, x0 + k * s + s * 0.12, y0 + h * 0.12, Math.min(s, h) * 0.76, Math.min(s, h) * 0.11);
}
function sunDisc(ctx, cx, cy, r) {
  ctx.fillStyle = gs(0.82);
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, a0 = a - 0.12, a1 = a + 0.12, rr = k % 2 ? 1.38 : 1.55;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a0) * r * 0.95, cy + Math.sin(a0) * r * 0.95);
    ctx.lineTo(cx + Math.cos(a) * r * rr, cy + Math.sin(a) * r * rr);
    ctx.lineTo(cx + Math.cos(a1) * r * 0.95, cy + Math.sin(a1) * r * 0.95);
    ctx.fill();
  }
  ctx.fillStyle = gs(0.92); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = gs(0.5); ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0, 7); ctx.stroke();
  ctx.fillStyle = gs(0.98);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.84, cy + Math.sin(a) * r * 0.84, r * 0.05, 0, 7); ctx.fill(); }
  ctx.fillStyle = gs(0.72); ctx.beginPath(); ctx.arc(cx, cy, r * 0.66, 0, 7); ctx.fill();
  ctx.fillStyle = gs(0.42);
  ctx.fillRect(cx - r * 0.38, cy - r * 0.2, r * 0.24, r * 0.12);
  ctx.fillRect(cx + r * 0.14, cy - r * 0.2, r * 0.24, r * 0.12);
  ctx.fillRect(cx - r * 0.22, cy + r * 0.26, r * 0.44, r * 0.1);
  ctx.fillStyle = gs(0.9); ctx.fillRect(cx - r * 0.05, cy - r * 0.25, r * 0.1, r * 0.4);
}
function serpent(ctx, x0, y0, x1, y1, amp, lw, waves) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const pts = [];
  for (let k = 0; k <= 80; k++) {
    const t = k / 80, o = Math.sin(t * Math.PI * 2 * waves) * amp * (0.4 + 0.6 * t);
    pts.push([x0 + dx * t + nx * o, y0 + dy * t + ny * o]);
  }
  const path = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
  ctx.lineCap = 'round';
  path(); ctx.strokeStyle = gs(0.9); ctx.lineWidth = lw; ctx.stroke();
  path(); ctx.strokeStyle = gs(0.68); ctx.lineWidth = lw * 0.42; ctx.stroke();
  ctx.fillStyle = gs(0.97);
  for (let k = 4; k < 78; k += 5) { ctx.beginPath(); ctx.arc(pts[k][0], pts[k][1], lw * 0.13, 0, 7); ctx.fill(); }
  const [hx, hy] = pts[80];
  ctx.fillStyle = gs(0.95); ctx.beginPath(); ctx.ellipse(hx, hy, lw * 1.1, lw * 0.75, Math.atan2(dy, dx), 0, 7); ctx.fill();
  ctx.fillStyle = gs(0.45); ctx.beginPath(); ctx.arc(hx + nx * lw * 0.2, hy + ny * lw * 0.2, lw * 0.22, 0, 7); ctx.fill();
}
function glyph(ctx, x, y, w, h, R) {
  const rr = Math.min(w, h) * 0.18;
  ctx.fillStyle = gs(0.86); ctx.beginPath(); ctx.roundRect(x, y, w, h, rr); ctx.fill();
  ctx.strokeStyle = gs(0.55); ctx.lineWidth = Math.min(w, h) * 0.06; ctx.beginPath(); ctx.roundRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8, rr * 0.7); ctx.stroke();
  const n = 1 + Math.floor(R() * 3);
  for (let k = 0; k < n; k++) {
    ctx.fillStyle = gs(R() < 0.5 ? 0.98 : 0.5);
    if (R() < 0.5) { ctx.beginPath(); ctx.arc(x + w * (0.3 + R() * 0.4), y + h * (0.3 + R() * 0.4), Math.min(w, h) * (0.08 + R() * 0.1), 0, 7); ctx.fill(); }
    else ctx.fillRect(x + w * 0.22, y + h * (0.25 + k * 0.2), w * 0.56, h * 0.08);
  }
}
function figure(ctx, x, y, s, dir) {
  ctx.fillStyle = gs(0.86); ctx.strokeStyle = gs(0.9); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - s * 0.78, s * 0.09, 0, 7); ctx.fill();
  ctx.lineWidth = s * 0.035;
  for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 - dir * (0.15 + k * 0.22); ctx.beginPath(); ctx.moveTo(x, y - s * 0.86); ctx.lineTo(x + Math.cos(a) * s * 0.3, y - s * 0.86 + Math.sin(a) * s * 0.3); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - s * 0.1, y - s * 0.66); ctx.lineTo(x + s * 0.12, y - s * 0.66); ctx.lineTo(x + s * 0.16, y - s * 0.25); ctx.lineTo(x - s * 0.14, y - s * 0.25); ctx.fill();
  ctx.lineWidth = s * 0.07;
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.58); ctx.lineTo(x + dir * s * 0.25, y - s * 0.5); ctx.lineTo(x + dir * s * 0.32, y - s * 0.66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.06, y - s * 0.26); ctx.lineTo(x - dir * s * 0.08, y); ctx.moveTo(x + s * 0.06, y - s * 0.26); ctx.lineTo(x + dir * s * 0.14, y); ctx.stroke();
  ctx.fillStyle = gs(0.97); ctx.beginPath(); ctx.ellipse(x + dir * s * 0.34, y - s * 0.7, s * 0.1, s * 0.05, 0, 0, 7); ctx.fill();
}

function blurCanvas(src, px) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.filter = `blur(${px}px)`; x.drawImage(src, 0, 0); x.filter = 'none';
  return x.getImageData(0, 0, c.width, c.height).data;
}

export function makeRelief(kind, seed = 1) {
  const R = rng(seed);
  let W, Hp, wm, hm;
  if (kind === 'frieze') { W = 2048; Hp = 392; wm = 4.2; hm = 0.8; }
  else if (kind === 'door') { W = 880; Hp = 1132; wm = 2.8; hm = 3.6; }
  else { W = 800; Hp = 1028; wm = 1.4; hm = 1.8; }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hp;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = gs(0); ctx.fillRect(0, 0, W, Hp);
  const fw = Math.round(Math.min(W, Hp) * (kind === 'frieze' ? 0.08 : 0.045));
  ctx.fillStyle = gs(0.85); ctx.fillRect(8, 8, W - 16, Hp - 16);
  ctx.fillStyle = gs(0.3); ctx.fillRect(8 + fw, 8 + fw, W - 16 - 2 * fw, Hp - 16 - 2 * fw);
  ctx.fillStyle = gs(0.08); ctx.fillRect(8 + fw, 8 + fw, W - 16 - 2 * fw, 5); ctx.fillRect(8 + fw, 8 + fw, 5, Hp - 16 - 2 * fw);
  const ix = 8 + fw + 12, iy = 8 + fw + 12, iw = W - 2 * ix, ih = Hp - 2 * iy;

  if (kind === 'panel' || kind === 'panelB') {
    fretBand(ctx, ix, iy, iw, ih * 0.09, 0.9);
    fretBand(ctx, ix, iy + ih * 0.91, iw, ih * 0.09, 0.9);
    if (kind === 'panel') {
      sunDisc(ctx, ix + iw * 0.5, iy + ih * 0.32, iw * 0.17);
      serpent(ctx, ix + iw * 0.06, iy + ih * 0.8, ix + iw * 0.86, iy + ih * 0.6, ih * 0.06, iw * 0.06, 1.5);
      glyph(ctx, ix + iw * 0.03, iy + ih * 0.13, iw * 0.17, ih * 0.11, R);
      glyph(ctx, ix + iw * 0.8, iy + ih * 0.13, iw * 0.17, ih * 0.11, R);
    } else {
      figure(ctx, ix + iw * 0.32, iy + ih * 0.78, ih * 0.6, 1);
      for (let k = 0; k < 4; k++) glyph(ctx, ix + iw * 0.66, iy + ih * (0.14 + k * 0.17), iw * 0.27, ih * 0.14, R);
      sunDisc(ctx, ix + iw * 0.5, iy + ih * 0.2, iw * 0.07);
    }
  } else if (kind === 'frieze') {
    const cx = W / 2;
    sunDisc(ctx, cx, Hp / 2, ih * 0.36);
    for (const sg of [-1, 1]) {
      let x = cx + sg * ih * 0.75;
      for (let k = 0; k < 6; k++) {
        const w = ih * 0.85;
        const x0 = sg > 0 ? x : x - w;
        if (k % 2 === 0) glyph(ctx, x0, iy + ih * 0.08, w, ih * 0.84, R);
        else { ctx.strokeStyle = gs(0.9); stepFret(ctx, x0 + w * 0.08, iy + ih * 0.12, w * 0.78, w * 0.1); }
        x += sg * w * 1.12;
      }
    }
  } else if (kind === 'door') {
    fretBand(ctx, ix, iy, iw, ih * 0.07, 0.9);
    fretBand(ctx, ix, iy + ih * 0.93, iw, ih * 0.07, 0.9);
    sunDisc(ctx, W / 2, iy + ih * 0.42, iw * 0.24);
    serpent(ctx, ix + iw * 0.12, iy + ih * 0.88, ix + iw * 0.12, iy + ih * 0.1, iw * 0.05, iw * 0.05, 2.5);
    serpent(ctx, ix + iw * 0.88, iy + ih * 0.88, ix + iw * 0.88, iy + ih * 0.1, iw * 0.05, iw * 0.05, 2.5);
    for (let k = 0; k < 3; k++) {
      glyph(ctx, ix + iw * 0.27, iy + ih * (0.68 + k * 0.075), iw * 0.18, ih * 0.06, R);
      glyph(ctx, ix + iw * 0.55, iy + ih * (0.68 + k * 0.075), iw * 0.18, ih * 0.06, R);
    }
    ctx.fillStyle = gs(0.05); ctx.fillRect(W / 2 - 3, 0, 6, Hp);
  }

  const d0 = ctx.getImageData(0, 0, W, Hp).data;
  const d1 = blurCanvas(cv, 2), d2 = blurCanvas(cv, 7);
  const Hh = new Float32Array(W * Hp), Hd = new Float32Array(W * Hp);
  const alb = new Uint8Array(W * Hp * 4), orm = new Uint8Array(W * Hp * 4);
  const asp = Hp / W;
  for (let y = 0; y < Hp; y++) {
    const j = Hp - 1 - y;
    for (let i = 0; i < W; i++) {
      const pi = (y * W + i) * 4, k = j * W + i;
      const u = i / W, v = j / Hp;
      let h = 0.25 * d0[pi] / 255 + 0.45 * d1[pi] / 255 + 0.3 * d2[pi] / 255;
      const n = fbm2p(u * 9, v * 9 * asp, 4, 64, seed + 3);
      h += (n - 0.5) * 0.09;
      const c = noise2p(u * 60, v * 60 * asp, 256, 256, seed + 5);
      if (c > 0.8) h -= (c - 0.8) * 1.2;
      const cr = Math.abs(fbm2p(u * 4 + n, v * 4 * asp, 3, 64, seed + 7) - 0.5);
      const crack = (1 - smoothstep(0.004, 0.018, cr)) * smoothstep(0.45, 0.6, fbm2p(u * 3, v * 3, 2, 64, seed + 9));
      h *= 1 - 0.8 * crack;
      const edge = Math.min(i, W - 1 - i, y, Hp - 1 - y);
      const ef = smoothstep(0, 7, edge);
      h = clamp(h * ef, 0, 1);
      Hh[k] = h;
      Hd[k] = clamp((0.5 * d1[pi] + 0.5 * d2[pi]) / 255 * ef + (n - 0.5) * 0.05, 0, 1);
      const mott = 0.8 + 0.35 * fbm2p(u * 12, v * 12 * asp, 3, 64, seed + 11);
      const cav = 0.3 + 0.7 * smoothstep(0.08, 0.75, h);
      let r = 0.64 * mott * cav, g = 0.52 * mott * cav, b = 0.38 * mott * cav;
      const m = (1 - smoothstep(0.15, 0.42, h)) * smoothstep(0.4, 0.62, fbm2p(u * 7, v * 7 * asp, 3, 64, seed + 13));
      r = lerp(r, 0.2, m); g = lerp(g, 0.28, m); b = lerp(b, 0.1, m);
      alb[k * 4] = toU8(r); alb[k * 4 + 1] = toU8(g); alb[k * 4 + 2] = toU8(b); alb[k * 4 + 3] = 255;
      orm[k * 4] = toU8(0.25 + 0.75 * smoothstep(0, 0.7, h)); orm[k * 4 + 1] = toU8(0.88 + 0.08 * m); orm[k * 4 + 3] = 255;
    }
  }
  const depth = kind === 'door' ? 0.05 : 0.045;
  return {
    map: dataTex(alb, W, Hp, true, false),
    normalMap: dataTex(normalFromHeight(Hh, W, Hp, depth, wm / W, hm / Hp, false), W, Hp, false, false),
    orm: dataTex(orm, W, Hp, false, false),
    sampleH: makeSampler(Hd, W, Hp, false), wm, hm, depth,
  };
}

// ---------------------------------------------------------------------------
// 벽화: 태양 원반과 공물을 든 행렬 (채색 후 노화 처리)
// ---------------------------------------------------------------------------
export function makeMural(seed = 12) {
  const W = 2048, Hp = 1024, R = rng(seed);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hp;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#c9ad82'; ctx.fillRect(0, 0, W, Hp);
  // 띠
  ctx.fillStyle = '#7a2a1a'; ctx.fillRect(0, 36, W, 80);
  ctx.fillStyle = '#2f6b63'; ctx.fillRect(0, 912, W, 76);
  ctx.strokeStyle = '#e4cf9f';
  for (let x = 10; x < W; x += 82) stepFret(ctx, x, 46, 60, 7);
  ctx.fillStyle = '#e4cf9f';
  for (let x = 20; x < W; x += 40) { ctx.beginPath(); ctx.arc(x, 950, 9, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#1b1410'; ctx.fillRect(0, 116, W, 6); ctx.fillRect(0, 906, W, 6);
  // 태양 원반 (보물 바로 뒤, 캔버스 y≈640)
  const cx = 1024, cy = 640, r = 205;
  for (let k = 0; k < 24; k++) {
    const a = k / 24 * Math.PI * 2, rr = k % 2 ? 1.5 : 1.75;
    ctx.fillStyle = k % 2 ? '#b8461f' : '#d99a32';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a - 0.11) * r, cy + Math.sin(a - 0.11) * r);
    ctx.lineTo(cx + Math.cos(a) * r * rr, cy + Math.sin(a) * r * rr);
    ctx.lineTo(cx + Math.cos(a + 0.11) * r, cy + Math.sin(a + 0.11) * r); ctx.fill();
    ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 4; ctx.stroke();
  }
  const g = ctx.createRadialGradient(cx, cy - 40, 20, cx, cy, r);
  g.addColorStop(0, '#f2c65a'); g.addColorStop(1, '#c0802a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = '#8c2d1a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, r * 0.82, 0, 7); ctx.stroke();
  ctx.fillStyle = '#2f6b63';
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82, 11, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#1b1410';
  ctx.fillRect(cx - 80, cy - 40, 50, 20); ctx.fillRect(cx + 30, cy - 40, 50, 20);
  ctx.fillRect(cx - 50, cy + 55, 100, 18);
  ctx.fillStyle = '#e8d4a6'; ctx.fillRect(cx - 70, cy - 36, 30, 12); ctx.fillRect(cx + 40, cy - 36, 30, 12);
  // 행렬
  const fig = (x, dir, k) => {
    const base = 900, s = 340 + R() * 30;
    ctx.save(); ctx.lineJoin = 'round';
    ctx.fillStyle = '#2f7a66'; ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 5;
    for (let f = 0; f < 7; f++) {
      const a = -Math.PI / 2 - dir * (0.1 + f * 0.2);
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * s * 0.2, base - s * 0.92 + Math.sin(a) * s * 0.2, s * 0.13, s * 0.03, a, 0, 7);
      ctx.fillStyle = f % 2 ? '#2f7a66' : '#3f9a7a'; ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#9c4a2c';
    ctx.beginPath(); ctx.arc(x, base - s * 0.82, s * 0.075, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.09, base - s * 0.72); ctx.lineTo(x + s * 0.1, base - s * 0.72);
    ctx.lineTo(x + s * 0.12, base - s * 0.36); ctx.lineTo(x - s * 0.11, base - s * 0.36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = k % 2 ? '#e8d4a6' : '#2f6b63';
    ctx.beginPath(); ctx.moveTo(x - s * 0.12, base - s * 0.4); ctx.lineTo(x + s * 0.13, base - s * 0.4); ctx.lineTo(x + s * 0.09, base - s * 0.22); ctx.lineTo(x - s * 0.08, base - s * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#9c4a2c'; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - s * 0.04, base - s * 0.24); ctx.lineTo(x - dir * s * 0.07, base - s * 0.02); ctx.moveTo(x + s * 0.05, base - s * 0.24); ctx.lineTo(x + dir * s * 0.12, base - s * 0.02); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dir * s * 0.04, base - s * 0.66); ctx.lineTo(x + dir * s * 0.22, base - s * 0.6); ctx.lineTo(x + dir * s * 0.28, base - s * 0.74); ctx.stroke();
    ctx.fillStyle = '#d99a32'; ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x + dir * s * 0.3, base - s * 0.77, s * 0.09, s * 0.04, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
    ctx.restore();
    glyph2(x - 40, base - s * 1.25, k);
  };
  const glyph2 = (x, y, k) => {
    ctx.fillStyle = '#e8d4a6'; ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x, y, 80, 64, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = k % 2 ? '#8c2d1a' : '#2f6b63'; ctx.beginPath(); ctx.arc(x + 40, y + 32, 14, 0, 7); ctx.fill();
  };
  [430, 640, 850].forEach((dx, k) => { fig(cx - dx, 1, k); fig(cx + dx, -1, k + 1); });

  // 노화: 바램, 박락(돌 노출), 균열, 흘러내린 얼룩, 바닥 쪽 때
  const img = ctx.getImageData(0, 0, W, Hp), d = img.data;
  const Hh = new Float32Array(W * Hp);
  for (let y = 0; y < Hp; y++) {
    const j = Hp - 1 - y, v = j / Hp;
    for (let i = 0; i < W; i++) {
      const u = i / W, p = (y * W + i) * 4;
      let r = d[p] / 255, gg = d[p + 1] / 255, b = d[p + 2] / 255;
      const fade = fbm2p(u * 6, v * 3, 4, 64, seed);
      const fm = 0.15 + 0.4 * smoothstep(0.35, 0.75, fade);
      r = lerp(r, 0.79, fm); gg = lerp(gg, 0.68, fm); b = lerp(b, 0.52, fm);
      const plaster = 0.88 + 0.2 * fbm2p(u * 90, v * 45, 2, 256, seed + 2);
      r *= plaster; gg *= plaster; b *= plaster;
      const fl = fbm2p(u * 7, v * 3.5, 5, 64, seed + 4);
      const flake = smoothstep(0.62, 0.635, fl);
      const rim = smoothstep(0.6, 0.62, fl) * (1 - flake);
      const sn = 0.75 + 0.3 * fbm2p(u * 40, v * 20, 3, 256, seed + 6);
      r = lerp(r, 0.42 * sn, flake); gg = lerp(gg, 0.34 * sn, flake); b = lerp(b, 0.25 * sn, flake);
      r = lerp(r, 0.92, rim * 0.5); gg = lerp(gg, 0.85, rim * 0.5); b = lerp(b, 0.72, rim * 0.5);
      const cr = Math.abs(fbm2p(u * 5 + fade, v * 2.5, 4, 64, seed + 8) - 0.5);
      const crack = 1 - smoothstep(0.002, 0.008, cr);
      const streak = smoothstep(0.55, 0.85, fbm2p(u * 40, v * 1.5, 3, 256, seed + 10)) * (0.4 + 0.6 * v);
      const dirt = 1 - 0.45 * (1 - smoothstep(0.0, 0.25, v));
      const k = 1 - 0.55 * crack - 0.25 * streak;
      d[p] = toU8(r * k * dirt); d[p + 1] = toU8(gg * k * dirt); d[p + 2] = toU8(b * k * dirt);
      Hh[j * W + i] = 1 - 0.6 * flake - 0.5 * crack;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = ANISO;
  return {
    map,
    normalMap: dataTex(normalFromHeight(Hh, W, Hp, 0.004, 8 / W, 3.1 / Hp, false), W, Hp, false, false),
  };
}
