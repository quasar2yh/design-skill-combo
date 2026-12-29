// 정상 지형과 먼 봉우리를 굽는다 → assets/peak.js
// 원뿔 + 방사 능선 + 지층 → 물방울 침식 → 열 침식 → 극좌표 메시(가운데가 촘촘) + AO/눈 마스크
import { writePack } from './pack.mjs';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { noise2, noise3, fbm, ridged, facet } from './noise.mjs';
import { clamp, mix, smooth, smin, meshHalf } from './sdf.mjs';

const t0 = Date.now(); const log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);

function erode(H, N, cell, { drops, seed, keep, erodeRate = 0.32, deposit = 0.28, cap = 4.2 }) {
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const flow = new Float32Array(N * N);
  const R = 2, br = [];
  { let w = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d <= R) { br.push([i, j, R - d + 0.2]); w += R - d + 0.2; } } br.forEach((b) => (b[2] /= w)); }
  const h = (x, y, g) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = H[j * N + i], b = H[j * N + i + 1], c = H[(j + 1) * N + i], d = H[(j + 1) * N + i + 1]; if (g) { g[0] = (b - a) * (1 - v) + (d - c) * v; g[1] = (c - a) * (1 - u) + (d - b) * u; } return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v; };
  const g = [0, 0];
  for (let k = 0; k < drops; k++) {
    let x = R + 1 + rnd() * (N - 2 * R - 4), y = R + 1 + rnd() * (N - 2 * R - 4), dx = 0, dy = 0, vel = 1, water = 1, sed = 0;
    for (let step = 0; step < 46; step++) {
      const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
      const hh = h(x, y, g);
      dx = dx * 0.12 - g[0] * 0.88; dy = dy * 0.12 - g[1] * 0.88;
      const l = Math.hypot(dx, dy); if (l < 1e-6) break; dx /= l; dy /= l;
      const nx = x + dx, ny = y + dy;
      if (nx < R + 1 || ny < R + 1 || nx > N - R - 3 || ny > N - R - 3) break;
      const dh = h(nx, ny) - hh;
      const c = Math.max(-dh / cell, 0.02) * vel * water * cap * 0.06 * cell;
      const kf = keep ? keep(i, j) : 1;
      flow[j * N + i] += water;
      if (sed > c || dh > 0) {
        const am = (dh > 0 ? Math.min(dh, sed) : (sed - c) * deposit); sed -= am;
        H[j * N + i] += am * (1 - u) * (1 - v); H[j * N + i + 1] += am * u * (1 - v); H[(j + 1) * N + i] += am * (1 - u) * v; H[(j + 1) * N + i + 1] += am * u * v;
      } else {
        const am = Math.min((c - sed) * erodeRate, -dh) * kf;
        for (const [a, b, w] of br) H[(j + b) * N + i + a] -= am * w; sed += am;
      }
      vel = Math.sqrt(Math.max(vel * vel - dh * 0.35 / cell, 0.05)); vel = Math.min(vel, 4); water *= 0.965; x = nx; y = ny;
    }
  }
  return flow;
}
function thermal(H, N, cell, talus, iters, keep) {
  for (let it = 0; it < iters; it++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const q = j * N + i; let md = 0, mk = -1;
    for (const o of [1, -1, N, -N]) { const d = H[q] - H[q + o]; if (d > md) { md = d; mk = q + o; } }
    if (md > talus * cell) { const m = (md - talus * cell) * 0.25 * (keep ? keep(i, j) : 1); H[q] -= m; H[mk] += m; }
  }
}
const sampler = (H, N, cell, half) => (x, z) => { const fx = clamp((x + half) / cell, 0, N - 1.001), fy = clamp((z + half) / cell, 0, N - 1.001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j; return (H[j * N + i] * (1 - u) + H[j * N + i + 1] * u) * (1 - v) + (H[(j + 1) * N + i] * (1 - u) + H[(j + 1) * N + i + 1] * u) * v; };

// ---------------------------------------------------------------- 주봉
const N = 1024, HALF = 170, CELL = (HALF * 2) / (N - 1);
const H = new Float32Array(N * N);
// 정상 평지의 반지름: 태양 쪽(-Z)은 돌출한 벼랑 끝, 뒤쪽은 조금 넓다
const angd = (a, b) => { let d = a - b; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2; return d; };
const lobe = (a, c, w) => Math.exp(-((angd(a, c) / w) ** 2));
const D2R = Math.PI / 180;
// 주 능선(아레트): 방위각(+X=0, +Z=90), 폭, 완만함, 톱니 높이. 태양은 -Z(=-90도) 쪽
const ARETES = [[52, 0.24, 0.95, 1.0], [158, 0.26, 0.90, 0.8], [-20, 0.20, 0.80, 1.1], [-134, 0.18, 0.62, 0.7], [104, 0.15, 0.55, 0.5]];
const rim = (a) => 11.4 + 5.2 * lobe(a, -84 * D2R, 0.30) + 4.0 * lobe(a, 62 * D2R, 0.36) + 2.4 * lobe(a, 160 * D2R, 0.25) + 1.6 * lobe(a, -28 * D2R, 0.22) + 1.6 * noise2(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 5) + 0.9 * noise2(Math.cos(a) * 9.3, Math.sin(a) * 9.3, 6);
function base(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x);
  const q = 1 + r * 0.02;
  const wx = x + 9 * noise2(x * 0.024, z * 0.024, 11) + 2.5 * noise2(x * 0.09, z * 0.09, 13), wz = z + 9 * noise2(x * 0.024, z * 0.024, 17) + 2.5 * noise2(x * 0.09, z * 0.09, 19);
  const wa = Math.atan2(wz, wx);
  const R = rim(a);
  let d = Math.max(r - R, 0);
  // 능선 위는 완만하게, 그 사이 벽은 가파르게 떨어진다
  let gentle = 0, crest = 0;
  for (const [c, w, g, j] of ARETES) { const l = lobe(wa, c * D2R, w * (1 + 10 / (r + 8))); gentle = Math.max(gentle, l * g); crest += l * l * j; }
  const k2 = ridged(Math.cos(wa) * 2.4 + 2.1, Math.sin(wa) * 2.4 + 0.7, d * 0.008, 4, 0.5);
  gentle = Math.max(gentle, 0.30 * smooth(0.45, 0.9, k2));
  const sunCliff = lobe(a, -90 * D2R, 0.55);
  const star = mix(1.12 + 0.42 * sunCliff, 0.30, clamp(gentle * 1.15, 0, 1));
  const dd = d * star;
  let h = -(36 + 16 * sunCliff) * (1 - Math.exp(-dd / 29)) - 0.84 * dd;
  const m = smooth(0.5, 15, d);
  h += m * 16 * (ridged(wx * 0.017, wz * 0.017, 1.7, 3, 0.42) - 0.45);
  h += m * 6.5 * (ridged(wx * 0.050, wz * 0.050, 4.7, 4, 0.45) - 0.42);
  // 능선의 톱니 바위
  h += crest * smooth(6, 20, d) * (1 - smooth(70, 130, d)) * (6.5 * Math.max(0, noise2(r * 0.085 + a * 2, a * 3.0, 31) + 0.10));
  // 정상부: 용이 누운 완만한 턱
  const flat = 0.80 * fbm(x * 0.075, z * 0.075, 3.1, 3) * smooth(3, 10, r) + 0.12 * fbm(x * 0.30, z * 0.30, 8.2, 2) + 0.028 * x;
  const back = smooth(-0.1, 0.8, Math.sin(a) * 0.72 + Math.cos(a) * 0.55);
  h += flat * (1 - m) - (1 - m) * smooth(R - 6, R, r) * 1.1 * (1 - back);
  return h;
}
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = base(-HALF + i * CELL, -HALF + j * CELL);
log('base');
const rAt = (i, j) => Math.hypot(-HALF + i * CELL, -HALF + j * CELL);
const keep = (i, j) => smooth(10, 21, rAt(i, j));
erode(H, N, CELL, { drops: 420000, seed: 7, keep, erodeRate: 0.30, deposit: 0.25, cap: 4.0 });
thermal(H, N, CELL, 3.4, 4, keep);
log('eroded');
const hAt = sampler(H, N, CELL, HALF);

// 하늘 가림(AO)
function skyAO(hf, x, z, scale) {
  const h0 = hf(x, z) + 0.25 * scale; let s = 0; const K = 16;
  for (let k = 0; k < K; k++) { const a = (k / K) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a); let mt = 0; for (let d = 0.6 * scale; d < 42 * scale; d *= 1.5) { const t = (hf(x + cx * d, z + cz * d) - h0) / d; if (t > mt) mt = t; } const sn = mt / Math.sqrt(1 + mt * mt); s += 1 - sn; }
  return s / K;
}

// 극좌표 메시 (먼 봉우리와 산 아래쪽)
function polar({ hf, rings, segs, rMin = 0, rMax, r0, pow, ao }) {
  const n = 1 + rings * segs, pos = new Float32Array(n * 3), m = new Uint8Array(n * 4);
  const put = (id, x, z) => {
    const h = hf(x, z), e = 0.45, gx = (hf(x + e, z) - hf(x - e, z)) / (2 * e), gz = (hf(x, z + e) - hf(x, z - e)) / (2 * e), ny = 1 / Math.hypot(gx, 1, gz);
    pos[id * 3] = x; pos[id * 3 + 1] = h; pos[id * 3 + 2] = z;
    m[id * 4] = clamp(Math.round(ao(x, z) * 255), 0, 255);
    m[id * 4 + 1] = clamp(Math.round(smooth(0.56, 0.74, ny + 0.12 * noise2(x * 0.03, z * 0.03, 77)) * 255), 0, 255);
    m[id * 4 + 2] = clamp(Math.round(ny * 255), 0, 255);
  };
  put(0, 0, 0);
  for (let k = 0; k < rings; k++) {
    const t = (k + 1) / rings, r = rMin + (r0 * t + (rMax - rMin - r0) * Math.pow(t, pow));
    for (let s = 0; s < segs; s++) { const a = ((s + (k % 2) * 0.5) / segs) * Math.PI * 2; put(1 + k * segs + s, Math.cos(a) * r, Math.sin(a) * r); }
  }
  return { n, pos, m, rings, segs };
}

// ---------------------------------------------------------------- 정상부 바위와 눈 (SDF)
// 눈 표면: 높이맵을 뭉개서 바위 사이를 메운다. 가파른 곳에서는 바위 밑으로 가라앉는다
const BL = new Float32Array(N * N), TH = new Float32Array(N * N);
{
  const blur = (src, r) => {
    const t = new Float32Array(N * N), o = new Float32Array(N * N), w = 1 / (2 * r + 1), c = (k) => clamp(k, 0, N - 1);
    for (let j = 0; j < N; j++) { let s = 0; for (let k = -r; k <= r; k++) s += src[j * N + c(k)]; for (let i = 0; i < N; i++) { t[j * N + i] = s * w; s += src[j * N + c(i + r + 1)] - src[j * N + c(i - r)]; } }
    for (let i = 0; i < N; i++) { let s = 0; for (let k = -r; k <= r; k++) s += t[c(k) * N + i]; for (let j = 0; j < N; j++) { o[j * N + i] = s * w; s += t[c(j + r + 1) * N + i] - t[c(j - r) * N + i]; } }
    return o;
  };
  const b1 = blur(blur(H, 4), 4);
  const W = b1; BL.set(W);
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const q = j * N + i, gx = (W[q + 1] - W[q - 1]) / (2 * CELL), gz = (W[q + N] - W[q - N]) / (2 * CELL), sl = Math.hypot(gx, gz);
    const x = -HALF + i * CELL, z = -HALF + j * CELL, r = Math.hypot(x, z);
    TH[q] = mix(1.0, -5.2, smooth(0.58, 1.35, sl + 0.40 * noise2(x * 0.06, z * 0.06, 41))) + 0.5 * noise2(x * 0.11, z * 0.11, 43) * smooth(9, 14, r);
    if (r < 13) TH[q] = mix(0.35, TH[q], smooth(9.5, 13, r));
  }
}
const bAt = sampler(BL, N, CELL, HALF), thAt = sampler(TH, N, CELL, HALF);
const slopeInv = (x, z) => { const e = 0.9, gx = (hAt(x + e, z) - hAt(x - e, z)) / (2 * e), gz = (hAt(x, z + e) - hAt(x, z - e)) / (2 * e); return 1 / Math.hypot(1, gx, gz); };
const SPIRE = [[17.6, 8.6, 17.4, 0.16, -0.05], [22.4, 3.2, 21.2, 0.10, 0.1], [13.0, 1.6, 20.5, 0.05, 0.1], [-15.6, 0.4, 6.0, -0.05, 0.02], [15.6, 1.9, 3.8, 0.12, 0.0], [-12.6, 0.6, 13.2, -0.1, 0.12], [2.5, 1.0, 17.8, 0, 0.12]];
// 바위 끝자락일수록 덜 깎는다: 얇은 끝이 버섯이나 굴뚝처럼 뭉개지지 않게
const tipAt = (x, y, z) => { let t = 0; for (const [sx, sy, sz, lx, lz] of SPIRE) { const yy = y - sy; if (yy < -8 || yy > 4) continue; t = Math.max(t, smooth(-8, -1, yy) * (1 - smooth(4, 7, Math.hypot(x - sx - lx * yy, z - sz - lz * yy)))); } return t; };
function bulk(x, y, z) {
  let d = (y - hAt(x, z)) * Math.max(slopeInv(x, z), 0.34);
  // 정상 둘레에 솟은 바위들: 기울어진 쐐기
  for (const [sx, sy, sz, lx, lz] of SPIRE) {
    const yy = y - sy, px = x - sx - lx * yy, pz = z - sz - lz * yy;
    const w = Math.max(0, -yy) * (sy > 4 ? 0.66 : 0.50), q = Math.max(Math.abs(px * 0.92 + pz * 0.39) * 1.25, Math.abs(pz * 0.92 - px * 0.39) * 0.8) * 0.6 + Math.hypot(px, pz) * 0.4;
    d = smin(d, Math.max(q - w - 0.15, yy + 0.35 * px) * 0.76, 1.2);
  }
  return d;
}
function rock(x, y, z) {
  const r = Math.hypot(x, z), d = bulk(x, y, z), far = smooth(9.8, 13.8, r);
  if (far <= 0) return d + 0.5;
  if (Math.abs(d) > 9) return d;
  // 표면으로 투영한 점에서 깨진 면을 읽어 법선 방향으로만 깎는다 (떠 있는 조각이 생기지 않는다)
  const e = 0.7, A = bulk(x + e, y - e, z - e), B = bulk(x - e, y - e, z + e), C = bulk(x - e, y + e, z - e), E = bulk(x + e, y + e, z + e);
  let nx = A - B - C + E, ny = -A - B + C + E, nz = -A + B - C + E; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
  const px = x - nx * d, py = y - ny * d, pz = z - nz * d;
  const yy = py + px * 0.24 + pz * 0.10, w = 1.8 * noise3(px * 0.06, py * 0.06, pz * 0.06);
  const a = facet((px + w) * 0.075, yy * 0.105, (pz - w) * 0.075, 11, 1.5), b = facet((px - w) * 0.19, yy * 0.27, (pz + w) * 0.19, 23, 1.5), c = facet(px * 0.50, yy * 0.70, pz * 0.50, 37, 1.3);
  const sc = (v, m) => m * Math.tanh(v / m);
  const tip = tipAt(px, py, pz), slim = 1 - 0.88 * tip, slimB = 1 - 0.55 * tip;
  return (d + (1 - far) * 0.5 - far * (sc(a, 0.62) * 3.0 * slim + sc(b, 0.62) * 1.25 * slimB + sc(c, 0.6) * 0.45 + 0.3 - 0.35 * tip)) * 0.85;
}
const snow = (x, y, z) => { const c = Math.max(slopeInv(x, z), 0.5); return (y - bAt(x, z) - thAt(x, z)) * c; };
const solid = (x, y, z) => smin(rock(x, y, z), snow(x, y, z), 0.32);
const asModel = (f) => { const prims = [{ d: f, k: 0, op: 'add' }]; return { prims, mirrored: false, eval: (x, y, z) => f(x, y, z), grad: (x, y, z, e) => { const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e); const g = [a - b - c + d, -a - b + c + d, -a + b - c + d], L = Math.hypot(...g) || 1; return g.map((v) => v / L); } }; };

// 두 해상도로 나눠 뽑는다: 용 주변은 촘촘히. 거친 면은 LAP 만큼 안으로 더 들어와 촘촘한 면 밑에 깔린다(이음매로 하늘이 비치지 않게)
const FINE = 21, YF = -13, LAP = 1.9, OUT = 78, YB = -92;
const depthIn = (x, y, z) => Math.min(FINE - Math.max(Math.abs(x), Math.abs(z)), y - YF); // 촘촘한 영역 안으로 들어온 깊이
const model = asModel(solid);
if (process.env.DBG) { for (const p of [[0, 5, 0], [0, 0, 0], [0, -5, 0], [20, 0, 0], [20, -30, 0], [40, -20, 0]]) console.log(p, 'h', hAt(p[0], p[2]).toFixed(2), 'rock', rock(...p).toFixed(2), 'snow', snow(...p).toFixed(2), 'solid', solid(...p)); }
// 거친 격자는 얇은 바위 끝을 놓치므로, 촘촘한 면은 경계에서 잘린 단면을 스스로 막는다(표면에서 1.1 m 안쪽까지만)
const capped = asModel((x, y, z) => Math.max(solid(x, y, z), -depthIn(x, y, z)));
const fine = meshHalf(capped, 0.40, { min: [-FINE - 0.8, YF - 0.8, -FINE - 0.8], max: [FINE + 0.8, 13, FINE + 0.8] }, { half: false, keep: (x, y, z) => solid(x, y, z) > -1.1, lip: 2.8 });
log('summit fine', fine.pos.length / 3);
const coarse = meshHalf(model, 0.95, { min: [-OUT, YB, -OUT], max: [OUT, 13, OUT] }, { half: false, keep: (x, y, z) => depthIn(x, y, z) < LAP, lip: 2.0 });
log('summit coarse', coarse.pos.length / 3);
// 떠 있는 파편 제거: 작고 닫힌 조각만 버린다. 열린 가장자리가 있으면 영역 경계에서 잘린 바위의 일부이므로 남긴다
function dropDebris(g, minTris) {
  const n = g.pos.length / 3, par = new Int32Array(n).map((_, i) => i), T = g.tris, edges = new Map(), cnt = new Map(), open = new Set();
  const find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
  for (let t = 0; t < T.length; t += 3) { const a = find(T[t]); par[find(T[t + 1])] = a; par[find(T[t + 2])] = a; }
  for (let t = 0; t < T.length; t += 3) {
    const r = find(T[t]); cnt.set(r, (cnt.get(r) || 0) + 1);
    for (let e = 0; e < 3; e++) { const a = T[t + e], b = T[t + (e + 1) % 3], k = Math.min(a, b) * n + Math.max(a, b); edges.set(k, (edges.get(k) || 0) + 1); }
  }
  for (const [k, c] of edges) if (c === 1) open.add(find(k % n));
  const keep = (i) => { const r = find(i); return cnt.get(r) >= minTris || open.has(r); };
  g.tris = T.filter((_, i) => keep(T[i - (i % 3)]));
  log('components', [...cnt].map(([r, c]) => c + (open.has(r) ? '(cut)' : '')).join(' '));
}
dropDebris(fine, 1500); dropDebris(coarse, 3000);
const summit = { pos: [], nor: [], m: [], tris: [] };
for (const g of [fine, coarse]) {
  const b = summit.pos.length / 3, n = g.pos.length / 3, fineG = g === fine;
  for (let i = 0; i < n; i++) {
    const x = g.pos[i * 3], y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2], nx = g.nor[i * 3], ny = g.nor[i * 3 + 1], nz = g.nor[i * 3 + 2];
    const dip = fineG ? 0 : 0.24 * smooth(-0.6, 1.2, depthIn(x, y, z));
    summit.pos.push(x - nx * dip, y - ny * dip, z - nz * dip); summit.nor.push(nx, ny, nz);
    let occ = 0, tot = 0;
    for (const [h, w] of [[0.5, 1], [1.2, 1], [2.8, 0.9], [6, 0.7]]) { const d = solid(x + nx * h, y + ny * h, z + nz * h); occ += clamp((h - d) / h, 0, 1) * w; tot += w; }
    const ao = clamp(1 - (occ / tot) * 1.05, 0, 1) * mix(0.55, 1, skyAO(hAt, x, z, 1));
    const sn = smooth(-0.55, 0.35, rock(x, y, z) - snow(x, y, z)) * smooth(0.30, 0.62, ny);
    // 바위 턱에 얇게 앉은 눈
    const dust = smooth(0.62, 0.86, ny + 0.10 * noise3(x * 0.5, y * 0.5, z * 0.5)) * 0.9;
    summit.m.push(Math.round(ao * 255), Math.round(Math.max(sn, dust) * 255), Math.round(clamp(ny, 0, 1) * 255), 0);
  }
  for (const t of g.tris) summit.tris.push(b + t);
}
const skirt = polar({ hf: (x, z) => hAt(x, z) - 1.5, rings: 34, segs: 200, rMin: 56, rMax: 166, r0: 60, pow: 1.3, ao: (x, z) => skyAO(hAt, x, z, 1) });

// ---------------------------------------------------------------- 먼 산군 3종: 등뼈 능선에서 갈라진 지능선, 그 사이의 침식 골짜기
const MASSIF = [
  { main: [[-0.86, 0.10, 0.10], [-0.52, -0.04, 0.44], [-0.22, 0.05, 0.62], [0.03, -0.03, 1.0], [0.27, 0.07, 0.60], [0.58, -0.06, 0.38], [0.88, 0.05, 0.08]], spur: [[1, 1.3, 0.55], [2, -1.75, 0.50], [3, 1.45, 0.72], [3, -1.35, 0.66], [4, 1.9, 0.50], [5, -1.2, 0.45]] },
  { main: [[-0.88, -0.16, 0.12], [-0.55, 0.02, 0.66], [-0.40, 0.10, 0.56], [-0.05, -0.02, 0.50], [0.26, 0.05, 0.90], [0.42, -0.02, 0.70], [0.86, 0.18, 0.10]], spur: [[1, -1.6, 0.52], [1, 1.2, 0.46], [3, 1.6, 0.42], [4, -1.5, 0.70], [4, 1.35, 0.64], [5, -0.7, 0.45]] },
  { main: [[-0.80, 0.22, 0.10], [-0.42, 0.10, 0.42], [-0.12, -0.05, 0.84], [0.10, 0.02, 0.72], [0.34, -0.10, 0.52], [0.84, -0.20, 0.10]], spur: [[1, 1.7, 0.40], [2, 1.25, 0.62], [2, -1.7, 0.66], [3, -0.9, 0.56], [4, 1.5, 0.46]] },
];
function farPeak(seed) {
  const n = 320, cell = 2 / (n - 1), S = 300, G = new Float32Array(n * n), M = MASSIF[seed - 1], ox = seed * 13.7, oz = seed * 5.3, segs = [];
  for (let k = 0; k < M.main.length - 1; k++) segs.push([...M.main[k], ...M.main[k + 1]]);
  for (const [k, ang, len] of M.spur) { const [x, z, h] = M.main[k], a = ang + 0.15 * noise2(k, seed, 2), x1 = x + Math.cos(a) * len * 0.55, z1 = z + Math.sin(a) * len * 0.55, x2 = x + Math.cos(a + 0.25) * len * 1.25, z2 = z + Math.sin(a + 0.25) * len * 1.25; segs.push([x, z, h * 0.97, x1, z1, h * 0.50], [x1, z1, h * 0.50, x2, z2, 0.02]); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -1 + i * cell, z = -1 + j * cell;
    const wx = x + 0.11 * noise2(x * 2.6 + ox, z * 2.6 + oz, 3) + 0.030 * noise2(x * 9 + ox, z * 9 + oz, 4), wz = z + 0.11 * noise2(x * 2.6 + ox, z * 2.6 + oz, 9) + 0.030 * noise2(x * 9 + ox, z * 9 + oz, 8);
    let h = -9;
    for (const [ax, az, ah, bx, bz, bh] of segs) {
      const dx = bx - ax, dz = bz - az, t = clamp(((wx - ax) * dx + (wz - az) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(wx - ax - dx * t, wz - az - dz * t);
      const jag = 0.10 * noise2(t * 5 + ax * 7, bz * 9, seed + 20) + 0.05 * noise2(t * 13 + ax * 7, bz * 9, seed + 21);
      const v = mix(ah, bh, t) * (1 + jag) - 1.42 * d + 0.42 * d * d; h = Math.max(h, v) + 0.035 * Math.max(0, 1 - Math.abs(h - v) / 0.12) ** 2;
    }
    h += (ridged(wx * 4.2 + ox, wz * 4.2 + oz, seed, 6) - 0.42) * 0.15 + (ridged(wx * 11 + ox, wz * 11 + oz, seed + 4, 4) - 0.42) * 0.05;
    const r = Math.hypot(x, z); G[j * n + i] = (Math.max(h, -0.25) * (1 - smooth(0.82, 1.0, r)) - 0.18 * smooth(0.82, 1, r)) * S;
  }
  const c = 2 * S / (n - 1);
  erode(G, n, c, { drops: 90000, seed: 100 + seed, erodeRate: 0.34, deposit: 0.26, cap: 4.4 });
  thermal(G, n, c, 2.4, 2);
  const hf = sampler(G, n, c, S);
  return polar({ hf, rings: 84, segs: 176, rMax: S * 0.98, r0: S * 0.86, pow: 1.2, ao: (x, z) => skyAO(hf, x, z, 6) });
}
const fars = [1, 2, 3].map(farPeak); log('far peaks', fars[0].n);

// ---------------------------------------------------------------- 저장
await MeshoptEncoder.ready;
const parts = {}, bins = []; let off = 0;
const pushBin = (b) => { const r = [off, b.length]; bins.push(Buffer.from(b)); off += b.length; return r; };
function pack(name, g) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < g.n; i++) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], g.pos[i * 3 + k]); mx[k] = Math.max(mx[k], g.pos[i * 3 + k]); }
  const buf = new ArrayBuffer(g.n * 12), dv = new DataView(buf);
  for (let i = 0; i < g.n; i++) { for (let k = 0; k < 3; k++) dv.setUint16(i * 12 + k * 2, Math.round(((g.pos[i * 3 + k] - mn[k]) / (mx[k] - mn[k])) * 65535), true); for (let k = 0; k < 4; k++) dv.setUint8(i * 12 + 8 + k, g.m[i * 4 + k]); }
  parts[name] = { n: g.n, rings: g.rings, segs: g.segs, min: mn, max: mx, v: pushBin(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(buf), g.n, 12)) };
}
pack('skirt', skirt); fars.forEach((f, i) => pack('far' + i, f));
{ // 정상부: 자유 메시라 인덱스와 법선도 저장
  let idx = new Uint32Array(summit.tris); const pos = new Float32Array(summit.pos), nor = new Float32Array(summit.nor), n0 = pos.length / 3;
  await MeshoptSimplifier.ready;
  const [o, err] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, nor, 3, [0.5, 0.5, 0.5], null, Math.floor(idx.length / 3 * Number(process.env.RATIO || 0.55)) * 3, 0.01, ['LockBorder']);
  log('summit simplify', idx.length / 3, '→', o.length / 3, err.toFixed(5)); idx = o;
  // 날카로운 바위 끝에서는 접힌 삼각형이 생긴다. 어느 쪽에서 보아도 빠지지 않게 그런 것만 양면으로 넣는다
  const both = [];
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3], u = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]), v = [0, 1, 2].map((k) => pos[c + k] - pos[a + k]);
    const g = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], n = [0, 1, 2].map((k) => nor[a + k] + nor[b + k] + nor[c + k]);
    if (g[0] * n[0] + g[1] * n[1] + g[2] * n[2] < 0.35 * Math.hypot(...g) * Math.hypot(...n)) both.push(idx[t], idx[t + 2], idx[t + 1]);
  }
  log('two-sided', both.length / 3); idx = new Uint32Array([...idx, ...both]);
  const [remap, n] = MeshoptEncoder.reorderMesh(idx, true, true);
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n0; i++) if (remap[i] !== 0xffffffff) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pos[i * 3 + k]); mx[k] = Math.max(mx[k], pos[i * 3 + k]); }
  const buf = new ArrayBuffer(n * 16), dv = new DataView(buf);
  for (let i = 0; i < n0; i++) { const r = remap[i]; if (r === 0xffffffff) continue; for (let k = 0; k < 3; k++) { dv.setUint16(r * 16 + k * 2, Math.round(((pos[i * 3 + k] - mn[k]) / (mx[k] - mn[k])) * 65535), true); dv.setInt8(r * 16 + 12 + k, Math.round(nor[i * 3 + k] * 127)); } for (let k = 0; k < 4; k++) dv.setUint8(r * 16 + 8 + k, summit.m[i * 4 + k]); }
  parts.summit = { n, indices: idx.length, min: mn, max: mx, v: pushBin(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(buf), n, 16)), i: pushBin(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(new Uint32Array(idx).buffer), idx.length, 4)) };
  log('summit verts', n, 'tris', idx.length / 3);
}
// 정상부 지면 높이(발 딛기용) ±24m, 0.5m 간격
const GN = 97, gr = new Int16Array(GN * GN);
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const x = -24 + i * 0.5, z = -24 + j * 0.5; let lo = -60, hi = 12; for (let q = 0; q < 26; q++) { const y = (lo + hi) / 2; if (solid(x, y, z) < 0) lo = y; else hi = y; } gr[j * GN + i] = Math.round(lo * 256); }
const ground = { n: GN, half: 24, v: pushBin(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(gr.buffer.slice(0, Math.floor(GN * GN / 2) * 4)), Math.floor(GN * GN / 2), 4)) };
log(writePack('peak', { parts, ground }, bins), JSON.stringify(Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, [p.min.map((v) => +v.toFixed(1)), p.max.map((v) => +v.toFixed(1))]]))));
