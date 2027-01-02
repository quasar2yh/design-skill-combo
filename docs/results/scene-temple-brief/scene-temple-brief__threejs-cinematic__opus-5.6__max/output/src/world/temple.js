// 석재 건축: 바깥 포장길, 회랑(목구멍), 보물실 돔, 섬과 제단. 전부 블록 하나하나가 실제 지오메트리다.
import { Builder, ID, yaw } from '../lib/geo.js';
import { rng, clamp, mix } from '../lib/rng.js';
import { L, floorY, levelAt, domeR } from '../layout.js';

let SEED = 1; const S = () => SEED++;

// ---------------------------------------------------------------- 바깥 포장길
export function buildPath() {
  SEED = 1000; const B = new Builder(), R = rng(11);
  let z = 4.1; // 혀처럼 나온 문턱 앞부터
  while (z < 15.5) {
    const d = R.range(0.62, 1.05); let x = -1.75 + R.range(-0.2, 0.2);
    while (x < 1.75) {
      const w = R.range(0.7, 1.35); const cx = x + w / 2, cz = z + d / 2;
      const far = Math.abs(cx) / 1.8; const drop = R() < 0.12 + far * 0.18 ? R.range(0.05, 0.13) : 0;
      if (!(R() < 0.05 + 0.13 * far)) B.block([cx, -0.17 - drop + R.range(-0.022, 0.018), cz], [w / 2 - 0.022, 0.17, d / 2 - 0.022], yaw(R.range(-0.035, 0.035), R.range(-0.022, 0.022), R.range(-0.03, 0.03)),
        { r: 0.05, amp: 0.022, seed: S(), skip: 8, chips: 2, skew: 0.035, cell: 0.3, wear: 0.8 });
      x += w;
    }
    z += d;
  }
  // 길가에 쓰러진 돌들과 무너진 난간
  const fall = [[-2.55, 0.12, 6.4, 0.5, 0.3, 0.38, 0.4], [-2.9, 0.1, 7.6, 0.36, 0.26, 0.3, 1.1], [2.5, 0.14, 5.3, 0.44, 0.34, 0.4, -0.5], [2.85, 0.1, 8.7, 0.55, 0.28, 0.34, 0.25], [-2.45, 0.06, 9.9, 0.34, 0.24, 0.3, 0.9], [2.55, 0.05, 10.9, 0.3, 0.22, 0.26, -0.8], [3.3, 0.2, 6.6, 0.42, 0.42, 0.42, 0.7], [-3.4, 0.2, 5.2, 0.5, 0.36, 0.42, -0.3]];
  for (const f of fall) B.block([f[0], f[1], f[2]], [f[3], f[4], f[5]], yaw(f[6], R.range(-0.25, 0.25), R.range(-0.25, 0.25)), { r: 0.07, amp: 0.035, seed: S(), chips: 3, skew: 0.05, cell: 0.24, wear: 1 });
  // 입구 양옆 석주 밑동
  for (const sx of [-1, 1]) for (let i = 0; i < (sx < 0 ? 4 : 2); i++) { const hy = 0.36 - i * 0.01;
    B.block([sx * 3.05 + R.range(-0.03, 0.03), 0.3 + i * 0.72, 4.9 + R.range(-0.03, 0.03)], [0.46 - 0.03 * i, hy, 0.46 - 0.03 * i], yaw(0.1 * sx + R.range(-0.06, 0.06), i * 0.012, sx * 0.012 * i), { r: 0.06, amp: 0.03, seed: S(), chips: 2, skew: 0.03, cell: 0.24, wear: 1 }); }
  return B;
}

// ---------------------------------------------------------------- 회랑
const NICHE = [[-8.25, 1], [-14.05, 1]]; // 수호상 벽감 중심 z
export const STATUES = []; export const PANELS = [];
export function buildCorridor() {
  SEED = 5000; const B = new Builder(1 << 17), R = rng(23); const W = L.halfW;
  const zs = [...L.ribs, L.doorZ];
  // 벽과 내쌓기 천장 (구간별 높이 단계가 다르다)
  for (let b = 0; b < zs.length - 1; b++) {
    const z0 = zs[b] + 0.12, z1 = zs[b + 1] + (b === zs.length - 2 ? 0.0 : -0.12); const yb = levelAt((zs[b] + zs[b + 1]) / 2); const top = levelAt(zs[b] - 0.01);
    const hole = L.shaft.z < zs[b] && L.shaft.z > zs[b + 1];
    for (const sx of [-1, 1]) {
      const niche = NICHE.find((n) => n[0] < zs[b] && n[0] > zs[b + 1]);
      for (let row = -3; row < 10; row++) {
        const vault = row >= 5; const h = vault ? 0.4 : 0.46;
        const y = vault ? yb + 2.3 + (row - 5) * 0.4 : yb + row * 0.46; if (y + h < floorY(z1) - 0.35) continue;
        const inset = vault ? (row - 4) * 0.236 : 0; let z = z0 + R.range(0, 0.3);
        while (z > z1) {
          const len = Math.min(R.range(0.5, 1.02), z - z1 < 0.45 ? 0.7 : 9); const zc = z - len / 2; z -= len;
          // 벽감
          if (!vault && niche && Math.abs(zc - niche[0]) < 0.72 + len * 0.28 && y + h * 0.5 > yb - 0.1 && y < yb + 2.25) continue;
          if (hole && row >= 8 && Math.abs(zc - L.shaft.z) < 0.55 && sx > 0) continue;
          const jx = R.range(-0.018, 0.026) + (R() < 0.06 ? R.range(0.02, 0.06) : 0);
          const dep = vault ? 0.42 : 0.26; const xc = sx * (W - inset + dep + jx);
          B.block([xc, y + h / 2 + R.range(-0.004, 0.004), zc], [dep, h / 2 - 0.005, len / 2 - 0.006], yaw(R.range(-0.014, 0.014), R.range(-0.008, 0.008), R.range(-0.01, 0.01)),
            { r: 0.032 + R() * 0.014, amp: 0.013 + R() * 0.008, seed: S(), skip: (sx > 0 ? 1 : 2) | (vault ? 4 : 0), chips: R() < 0.55 ? 1 : 2, skew: 0.012, cell: 0.34, wear: 0.5 });
        }
      }
      // 천장 덮개돌은 한 번만
      if (sx > 0) { let z = z0; while (z > z1) { const len = R.range(0.6, 0.95); const zc = z - len / 2; z -= len; if (hole && Math.abs(zc - L.shaft.z) < 0.62) continue;
        B.block([0, yb + 4.3 + 0.16, zc], [0.62, 0.17, len / 2 - 0.006], yaw(R.range(-0.02, 0.02)), { r: 0.03, amp: 0.016, seed: S(), skip: 4, chips: 1, cell: 0.34 }); } }
      // 벽감 안쪽 상자와 인방
      if (niche) { const zc = niche[0]; const yf = yb;
        for (let r = 0; r < 5; r++) { let q = zc + 0.95; while (q > zc - 0.95) { const l = R.range(0.5, 0.85); B.block([sx * (W + 0.72 + 0.2), yf + 0.23 + r * 0.46, q - l / 2], [0.2, 0.225, l / 2 - 0.006], yaw(R.range(-0.01, 0.01)), { r: 0.03, amp: 0.014, seed: S(), skip: sx > 0 ? 1 : 2, cell: 0.4 }); q -= l; }
          for (const e of [-1, 1]) B.block([sx * (W + 0.36), yf + 0.23 + r * 0.46, zc + e * 0.98], [0.38, 0.225, 0.2], yaw(R.range(-0.01, 0.01)), { r: 0.035, amp: 0.014, seed: S(), skip: 0, cell: 0.4 }); }
        B.block([sx * (W + 0.3), yf + 2.3 + 0.1, zc], [0.4, 0.12, 1.15], ID, { r: 0.04, amp: 0.02, seed: S(), cell: 0.3, chips: 2 });
        B.block([sx * (W + 0.25), yf + 0.07, zc], [0.62, 0.1, 0.8], ID, { r: 0.04, amp: 0.014, seed: S(), cell: 0.3, chips: 2 }); // 대좌
        STATUES.push({ x: sx * (W + 0.06), y: yf + 0.165, z: zc, ry: -sx * 0.62, s: 0.90 + 0.03 * ((b * 2 + (sx > 0 ? 1 : 0)) % 3), flip: sx });
      }
    }
    // 부조 패널은 벽감이 없는 구간의 양벽에
    if (!NICHE.find((n) => n[0] < zs[b] && n[0] > zs[b + 1]) && b < 5) { const zc = (zs[b] + zs[b + 1]) / 2; for (const sx of [-1, 1]) PANELS.push({ x: sx * (W - 0.005), y: yb + 1.36, z: zc, ry: -sx * Math.PI / 2, flip: (b + (sx > 0 ? 1 : 0)) % 2 ? -1 : 1 }); }
  }
  // 갈비뼈 아치
  L.ribs.forEach((zr, i) => {
    const yb = levelAt(zr + 0.01), yn = levelAt(zr - 0.01); const P = 0.27, D = 0.25;
    for (const sx of [-1, 1]) {
      const yLow = Math.min(yb, yn);
      B.block([sx * (W - 0.02), yLow + 0.20, zr], [0.40, 0.34, D + 0.07], yaw(R.range(-0.02, 0.02)), { r: 0.045, amp: 0.02, seed: S(), skip: sx > 0 ? 1 : 2, chips: 2, cell: 0.24, wear: 0.8 });
      let y = yLow + 0.54; const top = yb + 2.3; let k = 0;
      while (y < top - 0.02) { const h = Math.min(R.range(0.36, 0.5), top - y < 0.5 ? top - y : 9); B.block([sx * (W - P / 2 + 0.13), y + h / 2, zr], [0.27 + R.range(-0.008, 0.012), h / 2 - 0.004, D + R.range(-0.012, 0.012)], yaw(R.range(-0.025, 0.025), R.range(-0.008, 0.008), R.range(-0.01, 0.01)), { r: 0.036, amp: 0.015, seed: S(), skip: sx > 0 ? 1 : 2, chips: 2, cell: 0.25 }); y += h; k++; }
      // 주두 + 내쌓기
      B.block([sx * (W - 0.05), top + 0.10, zr], [0.42, 0.11, D + 0.08], yaw(R.range(-0.01, 0.01)), { r: 0.04, amp: 0.016, seed: S(), skip: sx > 0 ? 1 : 2, chips: 2, cell: 0.24 });
      for (let r = 0; r < 5; r++) { const inset = (r + 0.9) * 0.236; const broken = i === 2 && sx > 0 && r >= 3; if (broken) continue;
        B.block([sx * (W - inset - P * 0.6 + 0.42), top + 0.21 + r * 0.385 + 0.19, zr], [0.42, 0.188, D + R.range(-0.015, 0.015)], yaw(R.range(-0.02, 0.02)), { r: 0.036, amp: 0.016, seed: S(), skip: sx > 0 ? 1 : 2, chips: 2, cell: 0.25 }); }
    }
    if (i !== 2) B.block([R.range(-0.02, 0.02), yb + 2.3 + 0.21 + 5 * 0.385 + 0.0, zr], [0.5, 0.2, D + 0.02], yaw(0.01), { r: 0.04, amp: 0.02, seed: S(), skip: 4, chips: 2, cell: 0.24 });
  });
  // 바닥 판석
  { let z = -2.6; while (z > L.doorZ - 1.2) { const d = R.range(0.55, 0.92); let d2 = d; for (const s of [...L.stepA, ...L.stepB]) if (z > s + 0.02 && z - d2 < s + 0.18) d2 = Math.max(0.3, z - s); const fy = floorY(z - d2 * 0.5); let x = -1.62;
      const step = [...L.stepA, ...L.stepB].some((s) => Math.abs(z - d2 - s) < 0.03);
      while (x < 1.6) { const w = Math.min(R.range(0.6, 1.25), 1.66 - x < 0.5 ? 9 : 9); const ww = Math.min(w, 1.66 - x + 0.05); const cx = x + ww / 2; const worn = 0.03 * Math.exp(-cx * cx * 2.2);
        const plate = Math.abs(z - d2 / 2 + 7.9) < 0.3 && Math.abs(cx) < 0.6;
        B.block([cx, fy - 0.16 - worn + R.range(-0.012, 0.012), z - d2 / 2], [ww / 2 - 0.009, 0.16, d2 / 2 - 0.009], yaw(R.range(-0.012, 0.012), R.range(-0.012, 0.012), R.range(-0.012, 0.012)), { r: 0.034, amp: 0.016, seed: S(), skip: 8, chips: 2, skew: 0.02, cell: 0.28, wear: 1 }); x += ww; }
      z -= d2; } }
  // 천장이 무너진 자리의 잔해
  for (let i = 0; i < 26; i++) { const a = R() * 6.283, q = Math.pow(R(), 0.6) * 0.95; const s = R.range(0.05, 0.17) * (1.15 - q * 0.5); const x = 1.02 + Math.cos(a) * q * 0.55, z = L.shaft.z + Math.sin(a) * q * 1.1; if (x < 0.55) continue;
    B.block([x, floorY(z) + s * 0.55 + Math.max(0, 0.35 - q * 0.4) * R(), z], [s * R.range(0.8, 1.5), s * R.range(0.6, 1), s * R.range(0.8, 1.3)], yaw(R() * 6.28, R.range(-0.6, 0.6), R.range(-0.6, 0.6)), { r: s * 0.28, amp: 0.02, seed: S(), chips: 2, cell: 0.2, skew: 0.03, wear: 1 }); }
  // 곳곳의 작은 돌 부스러기
  for (let i = 0; i < 70; i++) { const z = R.range(-3, -19.5), sx = R.sign(); const x = sx * R.range(0.78, 1.25), s = R.range(0.018, 0.06); if (STATUES.some((q) => Math.abs(q.z - z) < 0.8)) continue; B.block([x, floorY(z) + s * 0.5, z], [s * 1.3, s * 0.8, s], yaw(R() * 6.28, R.range(-0.4, 0.4), R.range(-0.4, 0.4)), { r: s * 0.3, amp: 0.008, seed: S(), chips: 1, cell: 0.2, skew: 0.01, wear: 1 }); }
  // 문틀: 앞/뒤 두 겹, 사이로 석문이 지나간다
  const yd = L.lv[2];
  for (const [zc, dz] of [[L.doorZ - 0.13, 0.15], [L.slabZ - 0.48, 0.17]]) {
    for (const sx of [-1, 1]) { let y = yd; while (y < yd + L.doorH - 0.02) { const h = Math.min(R.range(0.42, 0.62), yd + L.doorH - y); B.block([sx * (L.doorW + 0.34), y + h / 2, zc], [0.34, h / 2 - 0.004, dz], yaw(R.range(-0.01, 0.01)), { r: 0.035, amp: 0.014, seed: S(), chips: 2, cell: 0.24, skip: 0 }); y += h; }
      // 바깥 벽
      let y2 = yd; while (y2 < yd + 5.6) { const h = 0.52; B.block([sx * (L.doorW + 0.68 + 0.6), y2 + h / 2, zc], [0.62, h / 2 - 0.004, dz - 0.03], ID, { r: 0.03, amp: 0.014, seed: S(), cell: 0.3, skip: 0 }); y2 += h; } }
    B.block([0, yd + L.doorH + 0.25, zc], [L.doorW + 0.72, 0.25, dz + 0.05], yaw(0.004), { r: 0.045, amp: 0.02, seed: S(), chips: 3, cell: 0.24, wear: 0.9 });
    let y = yd + L.doorH + 0.5; while (y < yd + 5.6) { let x = -1.9; while (x < 1.9) { const w = Math.min(R.range(0.55, 0.95), 1.95 - x); B.block([x + w / 2, y + 0.22, zc], [w / 2 - 0.005, 0.217, dz], yaw(R.range(-0.008, 0.008)), { r: 0.032, amp: 0.014, seed: S(), cell: 0.3 }); x += w; } y += 0.44; }
  }
  return B;
}

// ---------------------------------------------------------------- 보물실
const AXIS = Math.atan2(-8.5, 1.3), RIBS = 14; // 가면 뒤 벽을 아치 사이의 한가운데로 둔다
export const ribAngles = () => Array.from({ length: RIBS }, (_, i) => AXIS + ((i + 0.5) / RIBS) * Math.PI * 2);
export const COLOSSI = [-2, -1, 1, 2].map((i) => { const a = AXIS + (i / RIBS) * Math.PI * 2, r = L.cha.R - 0.72; const x = L.cha.x + Math.cos(a) * r, z = L.cha.z + Math.sin(a) * r; return { x, z, y: L.water + 0.18, ry: Math.atan2(0.1 - x, -29.2 - z), s: 1.34 + 0.05 * (i & 1), flip: i < 0 ? 1 : -1 }; });
export function buildChamber() {
  SEED = 20000; const B = new Builder(1 << 17), R = rng(37); const C = L.cha, yw = L.water;
  // 돔: 원형으로 쌓아 올린 내쌓기 고리. 위로 갈수록 돌이 길어져 안쪽으로 밀려 나온다
  let y = yw - 1.5, k = 0, Rp = null; const rows = [];
  while (true) {
    const h = y < yw + 5 ? 0.62 : 0.54; const yc = y + h / 2; const Rin = domeR(Math.max(yw, y + h * 0.3)); if (Rin < L.holeR + 0.02) break;
    const n = Math.max(10, Math.round((Math.PI * 2 * Rin) / 1.06)); const a0 = (k % 2) * (Math.PI / n) + R.range(0, 0.05);
    const dep = Math.max(y < yw + 5 ? 0.36 : 0.5, Rp === null ? 0 : (Rp - Rin) / 2 + 0.26); rows.push([y, h, Rin, dep]);
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2; const frieze = k === 7 || k === 8;
      const miss = R() < 0.02 && y > yw + 1 && !frieze; const Rb = Rin + R.range(-0.035, 0.035) + dep + (miss ? 0.42 : 0) - (frieze ? 0.07 : 0); const x = C.x + Math.cos(a) * Rb, z = C.z + Math.sin(a) * Rb;
      if (z > C.z + 5 && Math.abs(x) < 1.75 && y < L.lv[2] + L.doorH + 0.35 && y + h > L.lv[2] - 0.4) continue; // 문이 있는 자리
      const half = Math.PI * (Rb - dep + 0.02) / n;
      B.block([x, yc, z], [dep, h / 2 - 0.005, half - 0.004], yaw(-a + R.range(-0.012, 0.012), R.range(-0.01, 0.01), R.range(-0.008, 0.008)), { r: 0.045, amp: 0.022, seed: S(), skip: 1, chips: 2, skew: 0.02, cell: 0.42, taper: (2 * dep) / (Rb - dep), flag: frieze ? (k === 7 ? 0.3 : 0.4) : 0 });
    }
    Rp = Rin; y += h; k++;
  }
  const topY = y;
  // 물에서 솟아 천장 구멍으로 모여드는 갈비뼈 아치 14줄
  for (const a of ribAngles()) {
    const ca = Math.cos(a), sa = Math.sin(a); if (C.z + sa * 8.6 > -22.6 && Math.abs(C.x + ca * 8.6) < 2.4) continue;
    B.block([C.x + ca * (C.R - 0.30), yw - 0.05, C.z + sa * (C.R - 0.30)], [0.58, 0.42, 0.52], yaw(-a), { r: 0.06, amp: 0.03, seed: S(), skip: 1, chips: 3, cell: 0.24, wear: 1 });
    rows.forEach(([ry, rh, rin], i) => { if (ry + rh < yw) return; const prev = rows[i - 1] ? rows[i - 1][2] : rin; const w = mix(0.33, 0.20, clamp((ry - yw) / 9, 0, 1)); const d = Math.max(0.34, (prev - rin) / 2 + 0.28); const r0 = Math.max(L.holeR + 0.05, rin - 0.48);
      B.block([C.x + ca * (r0 + d), ry + rh / 2, C.z + sa * (r0 + d)], [d, rh / 2 - 0.004, w + R.range(-0.012, 0.012)], yaw(-a + R.range(-0.01, 0.01), 0, R.range(-0.008, 0.008)), { r: 0.04, amp: 0.018, seed: S(), skip: 1, chips: 2, cell: 0.28, wear: 0.7 }); });
  }
  // 아치 사이에 선 거대한 수호상과 물에 잠긴 대좌
  for (const c of COLOSSI) for (let i = 0; i < 2; i++) B.block([c.x - Math.sin(c.ry) * 0.05, yw - 0.42 + i * 0.42, c.z - Math.cos(c.ry) * 0.05], [1.10 - i * 0.16, 0.22, 0.86 - i * 0.14], yaw(c.ry + R.range(-0.02, 0.02)), { r: 0.07, amp: 0.03, seed: S(), skip: 8, chips: 3, cell: 0.26, wear: 1 });
  // 구멍 테두리 돌(쐐기꼴로 맞물려 틈이 없다)
  { const d = (Rp - L.holeR) / 2 + 0.35; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const Rb = L.holeR + d + R.range(-0.03, 0.03); B.block([C.x + Math.cos(a) * Rb, topY + 0.08, C.z + Math.sin(a) * Rb], [d, 0.13, Math.PI * (L.holeR + 0.03) / 12], yaw(-a + R.range(-0.01, 0.01)), { r: 0.05, amp: 0.03, seed: S(), chips: 2, cell: 0.25, taper: (2 * d) / L.holeR }); } }
  // 문 앞 선착장(물가로 내려가는 단)
  for (let s = 0; s < 3; s++) { const y0 = L.lv[2] - s * 0.22, z0 = -21.15 - (s === 0 ? 0 : 1.25 + (s - 1) * 0.42), d = s === 0 ? 1.25 : 0.42; let x = -2.1 - s * 0.2; while (x < 2.1 + s * 0.2) { const w = R.range(0.7, 1.2); B.block([x + w / 2, y0 - 0.3, z0 - d / 2], [w / 2 - 0.008, 0.3, d / 2 - 0.006], yaw(R.range(-0.012, 0.012), R.range(-0.01, 0.01), R.range(-0.01, 0.01)), { r: 0.045, amp: 0.02, seed: S(), skip: 8, chips: 2, cell: 0.28, wear: 1 }); x += w; } }
  // 징검돌
  for (const [x, z, r] of [[-1.05, -24.15, 0.46], [-1.55, -25.35, 0.42], [-1.20, -26.55, 0.48], [-1.62, -27.75, 0.40], [-1.10, -28.9, 0.44], [2.5, -26.9, 0.5]]) B.block([x, yw - 0.42, z], [r, 0.5, r * 0.9], yaw(R() * 3, R.range(-0.03, 0.03), R.range(-0.03, 0.03)), { r: 0.14, amp: 0.05, seed: S(), skip: 8, chips: 3, cell: 0.2, skew: 0.05, wear: 1 });
  // 섬: 동심원 단
  const I = L.isl; const rings = [[I.R, -1.34], [I.R - 0.55, -1.10], [I.R - 1.08, I.top]];
  for (const [rr, ty] of rings) { const n = Math.round(Math.PI * 2 * rr / 0.95); const o = R(); for (let i = 0; i < n; i++) { const a = o + (i / n) * Math.PI * 2; const dep = 0.42; B.block([I.x + Math.cos(a) * (rr - dep), ty - 0.45, I.z + Math.sin(a) * (rr - dep)], [dep, 0.45, Math.PI * rr / n - 0.006], yaw(-a + R.range(-0.01, 0.01), R.range(-0.008, 0.008), R.range(-0.008, 0.008)), { r: 0.045, amp: 0.018, seed: S(), skip: 8, chips: 2, cell: 0.26, wear: 1 }); } }
  for (let gx = -2; gx <= 2; gx++) for (let gz = -2; gz <= 2; gz++) { const x = I.x + gx * 0.66, z = I.z + gz * 0.66; if (Math.hypot(gx, gz) * 0.66 > I.R - 1.35) continue; B.block([x, I.top - 0.16, z], [0.325, 0.16, 0.325], yaw(R.range(-0.01, 0.01)), { r: 0.035, amp: 0.014, seed: S(), skip: 8, cell: 0.3, wear: 1 }); }
  // 제단
  const M = L.mask; const ax = M.x, az = M.z - 0.12; let ay = I.top;
  for (const [hx, hy, hz] of [[1.02, 0.14, 0.72], [0.84, 0.30, 0.54], [0.98, 0.11, 0.68]]) { const m = hx > 0.9 ? 3 : 2; for (let i = 0; i < m; i++) { const w = hx * 2 / m; B.block([ax - hx + w * (i + 0.5), ay + hy, az], [w / 2 - 0.004, hy, hz], ID, { r: 0.03, amp: 0.008, seed: S(), skip: 8, chips: 2, cell: 0.2, wear: 0.9, flag: hy < 0.12 ? 1 : 0.8 }); } ay += hy * 2; }
  // 물가에 떨어진 돔 파편
  for (let i = 0; i < 20; i++) { const a = R.range(2.9, 6.4), q = R.range(5.6, 8.0); const s = R.range(0.14, 0.5); const x = C.x + Math.cos(a) * q, z = C.z + Math.sin(a) * q; if (Math.hypot(x - I.x, z - I.z) < I.R + 0.5) continue; B.block([x, yw - 0.3 + R.range(-0.2, 0.25), z], [s * R.range(0.9, 1.5), s * 0.8, s], yaw(R() * 6.28, R.range(-0.5, 0.5), R.range(-0.5, 0.5)), { r: s * 0.2, amp: 0.04, seed: S(), chips: 3, cell: 0.25, skew: 0.05, wear: 1 }); }
  return { B, topY, altarTop: ay };
}
