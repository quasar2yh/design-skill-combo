// 절차적 텍스처: 사암(블록/바위), 흙, 나무껍질, 잎, 부조 높이맵, 벽화
import * as THREE from "three";
import { rng, pfbm, smoothstep, clamp, mix } from "./noise.js";

function blurWrap(src, N, rad) {
  const tmp = new Float32Array(N * N);
  const out = new Float32Array(N * N);
  const w = 2 * rad + 1;
  for (let y = 0; y < N; y++) {
    let s = 0;
    for (let k = -rad; k <= rad; k++) s += src[y * N + ((k + N) % N)];
    for (let x = 0; x < N; x++) {
      tmp[y * N + x] = s / w;
      s += src[y * N + ((x + rad + 1) % N)] - src[y * N + ((x - rad + N) % N)];
    }
  }
  for (let x = 0; x < N; x++) {
    let s = 0;
    for (let k = -rad; k <= rad; k++) s += tmp[((k + N) % N) * N + x];
    for (let y = 0; y < N; y++) {
      out[y * N + x] = s / w;
      s += tmp[((y + rad + 1) % N) * N + x] - tmp[((y - rad + N) % N) * N + x];
    }
  }
  return out;
}

function makeCracks(r, count, lenRange = [6, 14]) {
  const segs = [];
  for (let c = 0; c < count; c++) {
    let x = r(), y = r();
    let a = r() * Math.PI * 2;
    const n = lenRange[0] + Math.floor(r() * (lenRange[1] - lenRange[0]));
    const w = 0.002 + r() * 0.004;
    for (let i = 0; i < n; i++) {
      a += (r() - 0.5) * 1.1;
      const l = 0.012 + r() * 0.03;
      const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l;
      segs.push([x, y, nx, ny, w * (1 - (i / n) * 0.6)]);
      if (r() < 0.12) {
        // 가지 균열
        const ba = a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.6);
        const bl = 0.015 + r() * 0.025;
        segs.push([nx, ny, nx + Math.cos(ba) * bl, ny + Math.sin(ba) * bl, w * 0.5]);
      }
      x = nx; y = ny;
    }
  }
  return segs;
}

function crackDist(u, v, segs) {
  // 반환: 최소 (거리 - 폭) 비율 → 0 이하면 균열 내부
  let best = 1e9;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    // 타일링을 위해 가장 가까운 래핑 오프셋 사용
    let ax = s[0], ay = s[1], bx = s[2], by = s[3];
    let du = u - (ax + bx) * 0.5, dv = v - (ay + by) * 0.5;
    const ou = Math.round(du), ov = Math.round(dv);
    const px = u - ou, py = v - ov;
    const ex = bx - ax, ey = by - ay;
    const len2 = ex * ex + ey * ey + 1e-12;
    let t = ((px - ax) * ex + (py - ay) * ey) / len2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const qx = ax + ex * t - px, qy = ay + ey * t - py;
    const d = Math.sqrt(qx * qx + qy * qy) / s[4];
    if (d < best) best = d;
  }
  return best;
}

/**
 * 타일링 되는 돌 텍스처 세트 생성.
 * albedo: RGB(sRGB) + A=거칠기, normal: RGB(탄젠트 노멀) + A=캐비티
 */
export function makeStoneSet(opts) {
  const {
    size = 512,
    seed = 1,
    blocks = false,
    rows = 4,
    meters = 2,
    palette,
    cracks = 10,
    pits = 0.5,
    normalStrength = 6,
    roughBase = 0.88,
    litter = false,
    jointWidth = 0.05,
    jointDark = 0.6,
    crackDark = 0.75,
  } = opts;
  const N = size;
  const r = rng(seed);
  const H = new Float32Array(N * N);
  const COL = new Float32Array(N * N * 3);
  const ROUGH = new Float32Array(N * N);
  const JOINT = new Float32Array(N * N);

  // 블록 배치
  const rowCuts = [];
  const rowInfo = [];
  for (let i = 0; i < rows; i++) {
    const k = 2 + Math.floor(r() * 2);
    const cuts = [];
    const off = r();
    for (let j = 0; j < k; j++) cuts.push((off + (j + 0.25 + r() * 0.5) / k) % 1);
    cuts.sort((a, b) => a - b);
    rowCuts.push(cuts);
    const info = [];
    for (let j = 0; j < k; j++) info.push({ dh: (r() - 0.5) * 0.24, tint: (r() - 0.5) * 0.24, hue: r() });
    rowInfo.push(info);
  }
  const crackSegs = makeCracks(r, cracks);
  const lit = [];
  if (litter) {
    for (let i = 0; i < 900; i++)
      lit.push({ x: r(), y: r(), a: r() * Math.PI, l: 0.006 + r() * 0.018, w: 0.003 + r() * 0.008, c: r() });
  }

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const u = (x + 0.5) / N, v = (y + 0.5) / N;
      const n1 = pfbm(u, v, 4, 5, seed);
      const n2 = pfbm(u, v, 16, 4, seed + 100);
      const n3 = pfbm(u, v, 64, 2, seed + 200);
      let h = 0.6 + (n1 - 0.5) * 0.4 + (n2 - 0.5) * 0.3 + (n3 - 0.5) * 0.16;
      let joint = 0;
      let tint = 0, hue = 0.5;
      if (blocks) {
        const row = Math.min(rows - 1, Math.floor(v * rows));
        const lv = v * rows - row;
        const cuts = rowCuts[row];
        let idx = cuts.length - 1;
        for (let j = 0; j < cuts.length; j++) if (u >= cuts[j]) idx = j;
        const c0 = cuts[idx];
        const c1 = cuts[(idx + 1) % cuts.length];
        let d0 = u - c0; if (d0 < 0) d0 += 1;
        let d1 = c1 - u; if (d1 < 0) d1 += 1;
        if (u < cuts[0]) { // 래핑 블록
          d0 = u + (1 - cuts[cuts.length - 1]);
          d1 = cuts[0] - u;
          idx = cuts.length - 1;
        }
        const dU = Math.min(d0, d1) * meters;
        const dV = Math.min(lv, 1 - lv) * (meters / rows);
        const ed = Math.min(dU, dV) + (n2 - 0.5) * 0.04 + (n3 - 0.5) * 0.012;
        const bev = smoothstep(0.0, jointWidth, ed);
        const inf = rowInfo[row][idx];
        tint = inf.tint; hue = inf.hue;
        h = mix(0.06 + n3 * 0.06, h + inf.dh, bev);
        joint = 1 - bev;
      }
      const cd = crackDist(u, v, crackSegs);
      const crack = 1 - smoothstep(0.5, 1.6, cd);
      const crackHalo = 1 - smoothstep(1.0, 4.0, cd);
      h -= crack * 0.55 + crackHalo * 0.05;
      const pn = pfbm(u, v, 32, 3, seed + 300);
      const pit = smoothstep(0.68, 0.8, pn) * pits;
      h -= pit * 0.18;
      H[i] = h;
      JOINT[i] = Math.max(joint, crack);

      // 색
      const P = palette;
      let cr = mix(P.a[0], P.b[0], n1), cg = mix(P.a[1], P.b[1], n1), cb = mix(P.a[2], P.b[2], n1);
      const t2 = smoothstep(0.52, 0.72, n2) * 0.7;
      cr = mix(cr, P.c[0], t2); cg = mix(cg, P.c[1], t2); cb = mix(cb, P.c[2], t2);
      // 블록마다 색 차이
      const ht = (hue - 0.5) * 0.25;
      cr *= 1 + tint + ht * 0.4; cg *= 1 + tint; cb *= 1 + tint - ht * 0.4;
      const g = 0.82 + 0.36 * n3;
      cr *= g; cg *= g; cb *= g;
      const lichen = smoothstep(0.7, 0.8, pfbm(u, v, 24, 3, seed + 400)) * 0.55;
      cr = mix(cr, P.d[0], lichen); cg = mix(cg, P.d[1], lichen); cb = mix(cb, P.d[2], lichen);
      const dark = (1 - jointDark * joint) * (1 - crackDark * crack) * (1 - 0.35 * pit);
      cr *= dark; cg *= dark; cb *= dark;
      let rough = roughBase + joint * 0.08 + (n3 - 0.5) * 0.08;

      COL[i * 3] = cr; COL[i * 3 + 1] = cg; COL[i * 3 + 2] = cb;
      ROUGH[i] = rough;
    }
  }
  // 낙엽 부스러기 (잎마다 경계 상자만 래스터화)
  for (let k = 0; k < lit.length; k++) {
    const L = lit[k];
    const ca = Math.cos(L.a), sa = Math.sin(L.a);
    const lc = L.c < 0.5 ? [0.42, 0.28, 0.14] : L.c < 0.8 ? [0.3, 0.22, 0.1] : [0.5, 0.42, 0.2];
    const rad = Math.ceil(L.l * N) + 1;
    const cx = Math.floor(L.x * N), cy = Math.floor(L.y * N);
    for (let yy = -rad; yy <= rad; yy++) {
      for (let xx = -rad; xx <= rad; xx++) {
        const dx = xx / N, dy = yy / N;
        const px = (dx * ca + dy * sa) / L.l, py = (-dx * sa + dy * ca) / L.w;
        if (px * px + py * py >= 1) continue;
        const X = (cx + xx + N) % N, Y = (cy + yy + N) % N;
        const i = Y * N + X;
        const sh = 0.85 + 0.3 * (1 - px * px);
        COL[i * 3] = lc[0] * sh; COL[i * 3 + 1] = lc[1] * sh; COL[i * 3 + 2] = lc[2] * sh;
        H[i] += 0.06;
        ROUGH[i] = 0.72;
      }
    }
  }

  const HB = blurWrap(blurWrap(H, N, 5), N, 5);
  const alb = new Uint8Array(N * N * 4);
  const nrm = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const xm = y * N + ((x - 1 + N) % N), xp = y * N + ((x + 1) % N);
      const ym = ((y - 1 + N) % N) * N + x, yp = ((y + 1) % N) * N + x;
      let nx = -(H[xp] - H[xm]) * normalStrength;
      let ny = -(H[yp] - H[ym]) * normalStrength;
      let nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      const cav = clamp(1.0 - Math.max(0, HB[i] - H[i]) * 3.5, 0.05, 1) * (1 - 0.5 * JOINT[i]);
      nrm[i * 4] = (nx * 0.5 + 0.5) * 255;
      nrm[i * 4 + 1] = (ny * 0.5 + 0.5) * 255;
      nrm[i * 4 + 2] = (nz * 0.5 + 0.5) * 255;
      nrm[i * 4 + 3] = cav * 255;
      alb[i * 4] = clamp(COL[i * 3], 0, 1) * 255;
      alb[i * 4 + 1] = clamp(COL[i * 3 + 1], 0, 1) * 255;
      alb[i * 4 + 2] = clamp(COL[i * 3 + 2], 0, 1) * 255;
      alb[i * 4 + 3] = clamp(ROUGH[i], 0, 1) * 255;
    }
  }
  const mk = (data, srgb) => {
    const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { albedo: mk(alb, true), normal: mk(nrm, false), meters };
}

// ---------- 잎 텍스처 ----------
export function makeLeafTexture() {
  const w = 256, h = 512;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const grd = g.createLinearGradient(0, 0, w, 0);
  grd.addColorStop(0, "#1a2e14");
  grd.addColorStop(0.5, "#3e6a2c");
  grd.addColorStop(1, "#1a2e14");
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  // 길이 방향 그라데이션 (끝은 약간 노랗게)
  const g2 = g.createLinearGradient(0, h, 0, 0);
  g2.addColorStop(0, "rgba(30,50,20,0.35)");
  g2.addColorStop(0.7, "rgba(0,0,0,0)");
  g2.addColorStop(1, "rgba(150,160,60,0.25)");
  g.fillStyle = g2;
  g.fillRect(0, 0, w, h);
  const r = rng(77);
  // 측맥
  g.strokeStyle = "rgba(170,200,110,0.35)";
  for (let i = 0; i < 26; i++) {
    const y = h - (i / 26) * h * 0.97 - 6;
    g.lineWidth = 2.2 - i * 0.05;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(w / 2, y);
      g.quadraticCurveTo(w / 2 + s * w * 0.25, y - 20, w / 2 + s * w * 0.5, y - 46);
      g.stroke();
    }
  }
  // 반점
  for (let i = 0; i < 260; i++) {
    const x = r() * w, y = r() * h;
    g.fillStyle = r() < 0.5 ? "rgba(20,35,10,0.18)" : "rgba(120,150,60,0.14)";
    g.beginPath();
    g.arc(x, y, 1 + r() * 5, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 10; i++) {
    const x = r() * w, y = r() * h;
    g.fillStyle = "rgba(110,80,30,0.45)";
    g.beginPath();
    g.arc(x, y, 2 + r() * 7, 0, Math.PI * 2);
    g.fill();
  }
  // 주맥
  g.fillStyle = "#b5cc85";
  g.fillRect(w / 2 - 4, 0, 8, h);
  g.fillStyle = "rgba(60,90,30,0.6)";
  g.fillRect(w / 2 - 1, 0, 2, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------- 부조 높이맵 ----------
function figure(g, x, y, s, dir, r) {
  // 측면 인물 (깃털 머리장식, 지팡이)
  g.save();
  g.translate(x, y);
  g.scale(s * dir, s);
  g.fillStyle = "#c0c0c0";
  // 깃털
  for (let i = 0; i < 7; i++) {
    const a = -2.4 + i * 0.28;
    g.beginPath();
    g.moveTo(0, -118);
    g.lineTo(Math.cos(a) * 80, -118 + Math.sin(a) * 80);
    g.lineTo(Math.cos(a + 0.16) * 74, -118 + Math.sin(a + 0.16) * 74);
    g.closePath();
    g.fill();
  }
  g.fillStyle = "#e8e8e8";
  g.beginPath(); g.arc(0, -105, 20, 0, Math.PI * 2); g.fill(); // 머리
  g.beginPath(); g.moveTo(16, -112); g.lineTo(32, -100); g.lineTo(16, -94); g.fill(); // 코
  g.fillStyle = "#d0d0d0";
  g.beginPath(); // 몸통
  g.moveTo(-18, -84); g.lineTo(20, -84); g.lineTo(26, -20); g.lineTo(-24, -20); g.closePath(); g.fill();
  g.fillStyle = "#ffffff";
  g.fillRect(-26, -28, 54, 10); // 허리띠
  g.fillStyle = "#c8c8c8";
  g.beginPath(); g.moveTo(-24, -20); g.lineTo(28, -20); g.lineTo(34, 18); g.lineTo(-30, 18); g.fill(); // 치마
  g.strokeStyle = "#d8d8d8"; g.lineCap = "round";
  g.lineWidth = 14;
  g.beginPath(); g.moveTo(-8, 18); g.lineTo(-14, 90); g.stroke();
  g.beginPath(); g.moveTo(12, 18); g.lineTo(26, 88); g.stroke();
  g.lineWidth = 12;
  g.beginPath(); g.moveTo(14, -76); g.lineTo(48, -60); g.lineTo(58, -96); g.stroke(); // 팔
  g.lineWidth = 6; g.strokeStyle = "#ffffff";
  g.beginPath(); g.moveTo(60, -140); g.lineTo(58, 90); g.stroke(); // 지팡이
  g.fillStyle = "#ffffff";
  g.beginPath(); g.arc(60, -146, 12, 0, Math.PI * 2); g.fill();
  // 음각 선
  g.strokeStyle = "#555"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-14, -60); g.lineTo(18, -60); g.stroke();
  g.beginPath(); g.moveTo(-16, -44); g.lineTo(20, -44); g.stroke();
  g.fillStyle = "#333"; g.beginPath(); g.arc(8, -108, 4, 0, Math.PI * 2); g.fill();
  g.restore();
}

function glyph(g, x, y, s, r) {
  g.save(); g.translate(x, y);
  g.fillStyle = "#bdbdbd";
  const R = (rx, ry, w, h, rad) => {
    g.beginPath(); g.roundRect(rx, ry, w, h, rad); g.fill();
  };
  R(-s / 2, -s / 2, s, s, s * 0.22);
  g.fillStyle = "#6a6a6a";
  R(-s * 0.38, -s * 0.38, s * 0.76, s * 0.76, s * 0.16);
  g.fillStyle = "#e6e6e6";
  const k = Math.floor(r() * 4);
  if (k === 0) { g.beginPath(); g.arc(0, 0, s * 0.24, 0, Math.PI * 2); g.fill(); }
  else if (k === 1) { for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * s * 0.2, 0, s * 0.08, 0, Math.PI * 2); g.fill(); } g.fillRect(-s * 0.3, s * 0.14, s * 0.6, s * 0.08); }
  else if (k === 2) { g.fillRect(-s * 0.28, -s * 0.2, s * 0.56, s * 0.1); g.fillRect(-s * 0.28, 0, s * 0.56, s * 0.1); g.beginPath(); g.arc(0, s * 0.2, s * 0.08, 0, Math.PI * 2); g.fill(); }
  else { g.beginPath(); g.moveTo(-s * 0.25, s * 0.25); g.lineTo(0, -s * 0.28); g.lineTo(s * 0.25, s * 0.25); g.fill(); }
  g.restore();
}

function serpent(g, x0, x1, y, amp, thick) {
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const yy = y + Math.sin(t * Math.PI * 3) * amp;
    const w = thick * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.5));
    g.fillStyle = i % 9 < 2 ? "#9a9a9a" : "#d4d4d4";
    g.beginPath(); g.arc(x, yy, w, 0, Math.PI * 2); g.fill();
  }
  // 머리
  const hx = x1, hy = y + Math.sin(Math.PI * 3) * amp;
  g.fillStyle = "#e8e8e8";
  g.beginPath(); g.ellipse(hx + thick * 0.8, hy, thick * 1.6, thick * 1.05, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#444";
  g.beginPath(); g.moveTo(hx + thick * 0.6, hy + 2); g.lineTo(hx + thick * 2.6, hy - thick * 0.5); g.lineTo(hx + thick * 2.6, hy + thick * 0.6); g.fill();
  g.beginPath(); g.arc(hx + thick * 0.9, hy - thick * 0.45, thick * 0.22, 0, Math.PI * 2); g.fill();
}

function sun(g, x, y, R, rays = 16) {
  g.fillStyle = "#bfbfbf";
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    g.beginPath();
    g.moveTo(x + Math.cos(a - 0.09) * R * 0.9, y + Math.sin(a - 0.09) * R * 0.9);
    g.lineTo(x + Math.cos(a) * R * 1.45, y + Math.sin(a) * R * 1.45);
    g.lineTo(x + Math.cos(a + 0.09) * R * 0.9, y + Math.sin(a + 0.09) * R * 0.9);
    g.fill();
  }
  g.fillStyle = "#e0e0e0"; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#7a7a7a"; g.beginPath(); g.arc(x, y, R * 0.86, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f4f4f4"; g.beginPath(); g.arc(x, y, R * 0.74, 0, Math.PI * 2); g.fill();
  // 얼굴
  g.fillStyle = "#555";
  g.beginPath(); g.ellipse(x - R * 0.28, y - R * 0.12, R * 0.14, R * 0.07, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(x + R * 0.28, y - R * 0.12, R * 0.14, R * 0.07, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(x - R * 0.25, y + R * 0.28, R * 0.5, R * 0.1);
  g.fillStyle = "#bdbdbd";
  g.beginPath(); g.moveTo(x, y - R * 0.05); g.lineTo(x - R * 0.1, y + R * 0.16); g.lineTo(x + R * 0.1, y + R * 0.16); g.fill();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    g.fillStyle = "#ffffff";
    g.beginPath(); g.arc(x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8, R * 0.035, 0, Math.PI * 2); g.fill();
  }
}

/** kind: 'procession' | 'serpent' | 'glyphs' | 'door' | 'frieze' */
export function makeReliefHeight(kind, W, H, seed) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  const r = rng(seed);
  const border = Math.round(H * 0.06);
  // 테두리
  g.fillStyle = "#9c9c9c";
  g.fillRect(0, 0, W, border); g.fillRect(0, H - border, W, border);
  g.fillRect(0, 0, border, H); g.fillRect(W - border, 0, border, H);
  g.fillStyle = "#cfcfcf";
  for (let x = border; x < W - border; x += border * 1.6) {
    g.fillRect(x, border * 0.25, border * 0.8, border * 0.5);
    g.fillRect(x + border * 0.4, H - border * 0.75, border * 0.8, border * 0.5);
  }
  g.fillStyle = "#1c1c1c";
  g.fillRect(border, border, W - border * 2, H - border * 2);
  if (kind === "procession") {
    const n = 3;
    for (let i = 0; i < n; i++) figure(g, W * (0.2 + i * 0.3), H * 0.62, H / 340, 1, r);
    for (let i = 0; i < 5; i++) glyph(g, W * (0.12 + i * 0.19), H * 0.16, H * 0.1, r);
  } else if (kind === "serpent") {
    serpent(g, W * 0.1, W * 0.8, H * 0.55, H * 0.16, H * 0.07);
    for (let i = 0; i < 6; i++) glyph(g, W * (0.1 + i * 0.16), H * 0.18, H * 0.11, r);
    for (let i = 0; i < 6; i++) glyph(g, W * (0.1 + i * 0.16), H * 0.86, H * 0.08, r);
  } else if (kind === "glyphs") {
    sun(g, W * 0.5, H * 0.5, H * 0.23, 12);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      glyph(g, W * (0.1 + i * 0.1), H * (0.24 + j * 0.26), H * 0.18, r);
      glyph(g, W * (0.7 + i * 0.1), H * (0.24 + j * 0.26), H * 0.18, r);
    }
  } else if (kind === "door") {
    sun(g, W * 0.5, H * 0.42, W * 0.22, 20);
    for (let j = 0; j < 4; j++) {
      glyph(g, W * 0.15, H * (0.72 + j * 0.06), W * 0.1, r);
      glyph(g, W * 0.85, H * (0.72 + j * 0.06), W * 0.1, r);
    }
    g.fillStyle = "#a8a8a8";
    g.fillRect(W * 0.3, H * 0.74, W * 0.4, H * 0.03);
    g.fillRect(W * 0.3, H * 0.8, W * 0.4, H * 0.03);
    g.fillRect(W * 0.3, H * 0.86, W * 0.4, H * 0.03);
    // 문 가운데 이음선 없음: 일체형 석판
  } else if (kind === "frieze") {
    for (let i = 0; i < 12; i++) glyph(g, W * (0.05 + i * 0.082), H * 0.5, H * 0.62, r);
  }
  // 풍화: 깨진 자국
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.35})`;
    g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * H * 0.03, 0, Math.PI * 2); g.fill();
  }
  // 블러 → 깎인 모서리
  const c2 = document.createElement("canvas");
  c2.width = W; c2.height = H;
  const g2 = c2.getContext("2d");
  g2.filter = `blur(${Math.max(1, Math.round(H / 220))}px)`;
  g2.drawImage(c, 0, 0);
  const img = g2.getImageData(0, 0, W, H).data;
  const data = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) data[i] = img[i * 4] / 255;
  return { data, W, H };
}

export function sampleHeight(hm, u, v) {
  const x = clamp(u, 0, 1) * (hm.W - 1), y = clamp(1 - v, 0, 1) * (hm.H - 1);
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const x1 = Math.min(hm.W - 1, x0 + 1), y1 = Math.min(hm.H - 1, y0 + 1);
  const fx = x - x0, fy = y - y0;
  const d = hm.data;
  const a = d[y0 * hm.W + x0], b = d[y0 * hm.W + x1], c = d[y1 * hm.W + x0], e = d[y1 * hm.W + x1];
  return mix(mix(a, b, fx), mix(c, e, fx), fy);
}

// ---------- 벽화 ----------
export function makeMuralTexture() {
  const W = 2048, H = 1024;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const r = rng(4242);
  g.fillStyle = "#b08452";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(90,55,25,${r() * 0.08})` : `rgba(230,200,150,${r() * 0.07})`;
    g.beginPath(); g.arc(r() * W, r() * H, 6 + r() * 60, 0, Math.PI * 2); g.fill();
  }
  const RED = "#8e2f1f", TURQ = "#2f8a80", BLACK = "#1b130d", GOLD = "#d9a43a", CREAM = "#e6cf9f";
  // 상하 띠
  const band = (y, h) => {
    g.fillStyle = RED; g.fillRect(0, y, W, h);
    g.fillStyle = BLACK;
    for (let x = 0; x < W; x += h * 1.4) {
      g.beginPath();
      g.moveTo(x, y + h * 0.85); g.lineTo(x + h * 0.35, y + h * 0.85); g.lineTo(x + h * 0.35, y + h * 0.4);
      g.lineTo(x + h * 0.85, y + h * 0.4); g.lineTo(x + h * 0.85, y + h * 0.6); g.lineTo(x + h * 0.6, y + h * 0.6);
      g.lineWidth = h * 0.12; g.strokeStyle = BLACK; g.stroke();
    }
    g.fillStyle = CREAM; g.fillRect(0, y, W, h * 0.08); g.fillRect(0, y + h * 0.92, W, h * 0.08);
  };
  band(0, 90); band(H - 90, 90);
  // 중앙 태양
  const cx = W / 2, cy = H * 0.5, R = 230;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    g.fillStyle = i % 2 ? RED : TURQ;
    g.beginPath();
    g.moveTo(cx + Math.cos(a - 0.12) * R, cy + Math.sin(a - 0.12) * R);
    g.lineTo(cx + Math.cos(a) * R * 1.55, cy + Math.sin(a) * R * 1.55);
    g.lineTo(cx + Math.cos(a + 0.12) * R, cy + Math.sin(a + 0.12) * R);
    g.fill();
  }
  g.fillStyle = BLACK; g.beginPath(); g.arc(cx, cy, R + 10, 0, Math.PI * 2); g.fill();
  g.fillStyle = GOLD; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.fillStyle = RED; g.beginPath(); g.arc(cx, cy, R * 0.8, 0, Math.PI * 2); g.fill();
  g.fillStyle = GOLD; g.beginPath(); g.arc(cx, cy, R * 0.7, 0, Math.PI * 2); g.fill();
  g.fillStyle = BLACK;
  g.beginPath(); g.ellipse(cx - 60, cy - 30, 34, 16, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(cx + 60, cy - 30, 34, 16, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = TURQ; g.fillRect(cx - 70, cy + 60, 140, 26);
  g.fillStyle = BLACK; g.fillRect(cx - 8, cy - 10, 16, 52);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    g.fillStyle = CREAM;
    g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.75, cy + Math.sin(a) * R * 0.75, 7, 0, Math.PI * 2); g.fill();
  }
  // 행렬 인물 (양쪽에서 태양을 향해)
  const person = (x, y, s, dir, robe) => {
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    g.fillStyle = TURQ;
    for (let i = 0; i < 6; i++) {
      const a = -2.3 + i * 0.3;
      g.beginPath(); g.moveTo(0, -120); g.lineTo(Math.cos(a) * 90, -120 + Math.sin(a) * 90);
      g.lineTo(Math.cos(a + 0.18) * 82, -120 + Math.sin(a + 0.18) * 82); g.fill();
    }
    g.fillStyle = "#9a5a34"; g.beginPath(); g.arc(0, -104, 22, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(18, -110); g.lineTo(34, -98); g.lineTo(18, -92); g.fill();
    g.fillStyle = robe;
    g.beginPath(); g.moveTo(-22, -84); g.lineTo(22, -84); g.lineTo(40, 40); g.lineTo(-36, 40); g.fill();
    g.fillStyle = GOLD; g.fillRect(-28, -30, 60, 12);
    g.strokeStyle = "#9a5a34"; g.lineWidth = 14; g.lineCap = "round";
    g.beginPath(); g.moveTo(-6, 40); g.lineTo(-12, 110); g.stroke();
    g.beginPath(); g.moveTo(14, 40); g.lineTo(26, 108); g.stroke();
    g.beginPath(); g.moveTo(14, -74); g.lineTo(50, -86); g.lineTo(70, -110); g.stroke();
    // 바치는 그릇
    g.fillStyle = GOLD; g.beginPath(); g.ellipse(78, -122, 26, 12, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = BLACK; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-22, -84); g.lineTo(22, -84); g.lineTo(40, 40); g.lineTo(-36, 40); g.closePath(); g.stroke();
    g.restore();
  };
  for (let i = 0; i < 3; i++) {
    person(W * (0.08 + i * 0.105), H * 0.62, 1.25, 1, i % 2 ? RED : TURQ);
    person(W * (0.92 - i * 0.105), H * 0.62, 1.25, -1, i % 2 ? TURQ : RED);
  }
  // 글리프 열
  for (let j = 0; j < 4; j++) {
    for (const x of [W * 0.36, W * 0.64]) {
      g.fillStyle = BLACK; g.fillRect(x - 32, 150 + j * 75, 64, 60);
      g.fillStyle = j % 2 ? GOLD : CREAM; g.fillRect(x - 24, 158 + j * 75, 48, 44);
      g.fillStyle = RED; g.beginPath(); g.arc(x, 180 + j * 75, 12, 0, Math.PI * 2); g.fill();
    }
  }
  // 풍화: 벗겨짐, 균열, 얼룩
  for (let i = 0; i < 260; i++) {
    const x = r() * W, y = r() * H, s = 4 + r() * 40;
    g.fillStyle = r() < 0.7 ? `rgba(200,170,120,${0.5 + r() * 0.5})` : `rgba(70,45,25,${0.3 + r() * 0.4})`;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) g.lineTo(x + (r() - 0.5) * s * 2, y + (r() - 0.5) * s * 2);
    g.fill();
  }
  g.strokeStyle = "rgba(30,18,10,0.7)";
  for (let i = 0; i < 26; i++) {
    let x = r() * W, y = r() * H;
    g.lineWidth = 1 + r() * 2.5;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 14; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); }
    g.stroke();
  }
  const grime = g.createLinearGradient(0, 0, 0, H);
  grime.addColorStop(0, "rgba(20,12,6,0.25)");
  grime.addColorStop(0.5, "rgba(0,0,0,0)");
  grime.addColorStop(1, "rgba(20,12,6,0.45)");
  g.fillStyle = grime; g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}
