// Magpies and crows: thousands of instanced birds. A boids simulation (separation / alignment / cohesion, led by a
// path) is baked once at boot at 30 Hz and sampled with Hermite interpolation, so every frame is a pure function of
// trailer time T. Birds are pulled into slots that form the bridge, hold it, and scatter at the end.
import * as THREE from 'three';
import { U, NOISE, LIGHT, OUTS, rng, deckY, BRIDGE_HALF, smooth, clamp } from './core.js';

export const N_BIRDS = 4400;
const HZ = 30, T0 = 2.0, T1 = 18.8;
const NF = Math.round((T1 - T0) * HZ) + 1;

// ---------- leader path of the flock ----------
const KEYS = [
  [2.0, [60, -26, -40]], [3.6, [52, -5, -30]], [5.0, [38, 8, -18]], [6.2, [22, 10, -6]],
  [7.2, [8, 7.5, 0]], [8.3, [-10, 7, 0]], [9.3, [-26, 8, 2]], [10.6, [-40, 13, 16]], [12.0, [-44, 16, 34]],
];
function hermiteKeys(keys, t, out, outD) {
  const n = keys.length;
  t = clamp(t, keys[0][0], keys[n - 1][0]);
  let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
  const [ta, pa] = keys[i], [tb, pb] = keys[i + 1];
  const h = tb - ta, u = (t - ta) / h;
  const tan = (k) => {
    const a = keys[Math.max(0, k - 1)], b = keys[Math.min(n - 1, k + 1)];
    return [0, 1, 2].map(j => (b[1][j] - a[1][j]) / (b[0] - a[0]));
  };
  const ma = tan(i), mb = tan(i + 1);
  const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
  const d00 = 6 * u * u - 6 * u, d10 = 3 * u * u - 4 * u + 1, d01 = -6 * u * u + 6 * u, d11 = 3 * u * u - 2 * u;
  for (let j = 0; j < 3; j++) {
    out[j] = h00 * pa[j] + h10 * h * ma[j] + h01 * pb[j] + h11 * h * mb[j];
    if (outD) outD[j] = (d00 * pa[j] + d10 * h * ma[j] + d01 * pb[j] + d11 * h * mb[j]) / h;
  }
}
export function flockLeader(t) { const o = [0, 0, 0]; hermiteKeys(KEYS, t, o); return o; }

// ---------- bridge slots ----------
function makeSlots(R) {
  const slots = [];
  const cols = 107;
  for (let c = 0; c < cols; c++) {
    const x = -BRIDGE_HALF + (c + 0.5) * (2 * BRIDGE_HALF / cols);
    const y0 = deckY(x);
    for (let layer = 0; layer < 3; layer++) {
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        const z = -1.4 + r * 0.4 + (layer % 2) * 0.1;
        const xx = x + (layer % 2 ? 0.2 : 0) + (R() - 0.5) * 0.08;
        slots.push({ p: [xx, deckY(xx) - 0.06 - layer * 0.27 + (R() - 0.5) * 0.04, z * (1 - layer * 0.06)], head: z >= 0 ? 1 : -1, yaw: (R() - 0.5) * 0.5, layer });
      }
    }
    for (const s of [-1, 1]) slots.push({ p: [x + 0.1, y0 - 0.42, s * 1.72], head: s, yaw: (R() - 0.5) * 0.4, layer: 3 });
    for (let k = -1; k <= 1; k++) slots.push({ p: [x + 0.15, y0 - 0.85, k * 0.45], head: k >= 0 ? 1 : -1, yaw: (R() - 0.5) * 0.6, layer: 4 });
    for (const k of [-1, 1]) slots.push({ p: [x - 0.1, y0 - 1.28, k * 0.3], head: k, yaw: (R() - 0.5) * 0.6, layer: 4 });
  }
  return slots;
}

// ---------- bake ----------
function bake() {
  const R = rng(1234);
  const slots = makeSlots(R);
  const N = N_BIRDS;
  const nAssigned = Math.min(slots.length, N - 900);
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3);
  const off = new Float32Array(N * 3), seed = new Float32Array(N);
  const rec = new Float32Array(NF * N * 3);
  const L = [0, 0, 0], LD = [0, 0, 0];
  hermiteKeys(KEYS, T0, L, LD);
  const gauss = () => { let u = 0; while (u === 0) u = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * R()); };
  for (let i = 0; i < N; i++) {
    off[i * 3] = gauss() * 9; off[i * 3 + 1] = gauss() * 3.2; off[i * 3 + 2] = gauss() * 6;
    seed[i] = R();
    for (let j = 0; j < 3; j++) {
      pos[i * 3 + j] = L[j] + off[i * 3 + j] * 0.8;
      vel[i * 3 + j] = LD[j] + gauss() * 1.5;
    }
  }
  // assignment state
  const slotOf = new Int32Array(N).fill(-1);
  const startT = new Float32Array(N).fill(1e9);
  // leader pass time per x (for the "laying" wave)
  const tPass = (x) => { for (let t = 5.0; t < 10.5; t += 0.02) { hermiteKeys(KEYS, t, L); if (L[0] <= x + 3) return t; } return 9.3; };
  const orbitA = new Float32Array(N), orbitR = new Float32Array(N), orbitH = new Float32Array(N);
  for (let i = 0; i < N; i++) { orbitA[i] = R() * Math.PI * 2; orbitR[i] = 20 + R() * 14; orbitH[i] = 7 + R() * 10; }

  const TBL = 16384, CELL = 2.0, NR = 2.0, SEP = 0.85;
  const cellCount = new Int32Array(TBL), cellStart = new Int32Array(TBL), order = new Int32Array(N), key = new Int32Array(N);
  const hashC = (ix, iy, iz) => (((ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791)) & (TBL - 1));
  const dt = 1 / HZ;
  let assigned = false;
  const cams = [
    { p: [-23.4, 1.2, 5.6], t0: 9.5, t1: 12.5 }, { p: [23.4, 1.2, 5.6], t0: 11.5, t1: 14.5 },
  ];
  for (let f = 0; f < NF; f++) {
    const t = T0 + f * dt;
    rec.set(pos, f * N * 3);
    if (f === NF - 1) break;
    if (!assigned && t >= 5.8) {
      assigned = true;
      const idx = [...Array(N).keys()];
      for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      const chosen = idx.slice(0, nAssigned).sort((a, b) => pos[a * 3] - pos[b * 3]);
      const sl = slots.map((s, k) => k).sort((a, b) => slots[a].p[0] - slots[b].p[0]);
      // within chunks match by height so upper birds take upper layers
      const CH = 60;
      for (let c = 0; c < chosen.length; c += CH) {
        const bs = chosen.slice(c, c + CH).sort((a, b) => pos[b * 3 + 1] - pos[a * 3 + 1]);
        const ss = sl.slice(c, c + CH).sort((a, b) => slots[b].p[1] - slots[a].p[1]);
        for (let k = 0; k < bs.length; k++) { slotOf[bs[k]] = ss[k]; startT[bs[k]] = tPass(slots[ss[k]].p[0]) - 0.55 + R() * 0.25; }
      }
    }
    hermiteKeys(KEYS, t, L, LD);
    // grid
    cellCount.fill(0);
    for (let i = 0; i < N; i++) {
      const k = hashC(Math.floor(pos[i * 3] / CELL), Math.floor(pos[i * 3 + 1] / CELL), Math.floor(pos[i * 3 + 2] / CELL));
      key[i] = k; cellCount[k]++;
    }
    let acc0 = 0; for (let k = 0; k < TBL; k++) { cellStart[k] = acc0; acc0 += cellCount[k]; cellCount[k] = 0; }
    for (let i = 0; i < N; i++) { const k = key[i]; order[cellStart[k] + cellCount[k]++] = i; }
    const freeB = smooth(8.2, 10.4, t);
    for (let i = 0; i < N; i++) {
      const s = slotOf[i];
      const w = s >= 0 ? smooth(startT[i], startT[i] + 1.0, t) : 0;
      if (s >= 0 && t > 10.0) { // locked: pinned to slot (render uses the analytic slot from here)
        const sp = slots[s].p; pos[i * 3] = sp[0]; pos[i * 3 + 1] = sp[1]; pos[i * 3 + 2] = sp[2];
        vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0; continue;
      }
      const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
      const vx = vel[i * 3], vy = vel[i * 3 + 1], vz = vel[i * 3 + 2];
      let sx = 0, sy = 0, sz = 0, ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, cnt = 0;
      const ix = Math.floor(px / CELL), iy = Math.floor(py / CELL), iz = Math.floor(pz / CELL);
      const sepR = SEP * (1 - 0.6 * w);
      outer:
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
        const k = hashC(ix + a, iy + b, iz + c);
        const st = cellStart[k], en = st + cellCount[k];
        for (let q = st; q < en; q++) {
          const j = order[q]; if (j === i) continue;
          const dx = px - pos[j * 3], dy = py - pos[j * 3 + 1], dz = pz - pos[j * 3 + 2];
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > NR * NR) continue;
          if (d2 < sepR * sepR) { const inv = 1 / Math.max(d2, 0.03); sx += dx * inv; sy += dy * inv; sz += dz * inv; }
          ax += vel[j * 3]; ay += vel[j * 3 + 1]; az += vel[j * 3 + 2];
          cx += pos[j * 3]; cy += pos[j * 3 + 1]; cz += pos[j * 3 + 2];
          if (++cnt >= 14) break outer;
        }
      }
      // flight target: leader (+ personal offset) or, for free birds later, an orbit around the bridge
      let tx = L[0] + off[i * 3], ty = L[1] + off[i * 3 + 1], tz = L[2] + off[i * 3 + 2];
      let lvx = LD[0], lvy = LD[1], lvz = LD[2];
      if (s < 0 && freeB > 0) {
        const om = -0.32, ang = orbitA[i] + om * t;
        const ox = Math.cos(ang) * orbitR[i], oz = Math.sin(ang) * orbitR[i] * 0.8, oy = orbitH[i] + Math.sin(t * 0.7 + seed[i] * 6) * 1.5;
        const ovx = -Math.sin(ang) * orbitR[i] * om, ovz = Math.cos(ang) * orbitR[i] * 0.8 * om;
        tx += (ox - tx) * freeB; ty += (oy - ty) * freeB; tz += (oz - tz) * freeB;
        lvx += (ovx - lvx) * freeB; lvy += (0 - lvy) * freeB; lvz += (ovz - lvz) * freeB;
      }
      let fx = (tx - px) * 0.45 + (lvx - vx) * 0.7;
      let fy = (ty - py) * 0.45 + (lvy - vy) * 0.7;
      let fz = (tz - pz) * 0.45 + (lvz - vz) * 0.7;
      fx += sx * 1.6; fy += sy * 1.6; fz += sz * 1.6;
      if (cnt > 0) {
        fx += (ax / cnt - vx) * 0.9 + (cx / cnt - px) * 0.35;
        fy += (ay / cnt - vy) * 0.9 + (cy / cnt - py) * 0.35;
        fz += (az / cnt - vz) * 0.9 + (cz / cnt - pz) * 0.35;
      }
      // murmuration waves
      const sd = seed[i] * 6.28;
      fx += 2.2 * Math.sin(0.9 * t + py * 0.16 + sd * 0.3);
      fy += 1.6 * Math.sin(1.1 * t + px * 0.12 + 1.3);
      fz += 2.2 * Math.cos(0.8 * t + px * 0.1 + pz * 0.13);
      // keep free birds out of the deck volume and away from the fixed cameras
      if (s < 0 && t > 8.0) {
        const dyk = deckY(clamp(px, -24, 24));
        if (Math.abs(px) < 30 && Math.abs(pz) < 6 && py < dyk + 5 && py > dyk - 6) {
          fz += Math.sign(pz || 1) * (6 - Math.abs(pz)) * 6;
          fy += (py > dyk ? 1 : -1) * 6;
        }
        for (const c of cams) {
          if (t < c.t0 || t > c.t1) continue;
          const dx = px - c.p[0], dy = py - c.p[1], dz = pz - c.p[2];
          const d = Math.hypot(dx, dy, dz);
          if (d < 7) { const k = (7 - d) * 8 / Math.max(d, 0.3); fx += dx * k; fy += dy * k; fz += dz * k; }
        }
      }
      if (w > 0) { // formation spring toward the slot
        const sp = slots[s].p;
        const ox = sp[0] - px, oy = sp[1] - py, oz = sp[2] - pz;
        const dist = Math.hypot(ox, oy, oz);
        const spd = Math.min(2.4 * dist, 17) / Math.max(dist, 1e-4);
        const gx = (ox * spd - vx) * 4.5, gy = (oy * spd - vy) * 4.5, gz = (oz * spd - vz) * 4.5;
        const sepK = 1.6 * (1 - w);
        fx = (fx - sx * 1.6) * (1 - w) + sx * sepK + gx * w;
        fy = (fy - sy * 1.6) * (1 - w) + sy * sepK + gy * w;
        fz = (fz - sz * 1.6) * (1 - w) + sz * sepK + gz * w;
      }
      const fa = Math.hypot(fx, fy, fz), fmax = 34;
      if (fa > fmax) { fx *= fmax / fa; fy *= fmax / fa; fz *= fmax / fa; }
      let nvx = vx + fx * dt, nvy = vy + fy * dt, nvz = vz + fz * dt;
      const sp2 = Math.hypot(nvx, nvy, nvz);
      const vmax = w > 0 ? 18 : 17, vmin = w > 0.3 ? 0 : 5;
      if (sp2 > vmax) { nvx *= vmax / sp2; nvy *= vmax / sp2; nvz *= vmax / sp2; }
      else if (sp2 < vmin && sp2 > 1e-4) { nvx *= vmin / sp2; nvy *= vmin / sp2; nvz *= vmin / sp2; }
      vel[i * 3] = nvx; vel[i * 3 + 1] = nvy; vel[i * 3 + 2] = nvz;
    }
    for (let i = 0; i < N * 3; i++) pos[i] += vel[i] * dt;
  }
  return { slots, slotOf, startT, rec, seed };
}

// Hermite sample of the baked track: position and velocity.
function sampleRec(rec, i, t, P, V) {
  const N = N_BIRDS;
  let f = (t - T0) * HZ;
  f = clamp(f, 0, NF - 1.0001);
  const k = Math.floor(f), u = f - k;
  const k0 = Math.max(0, k - 1), k2 = Math.min(NF - 1, k + 1), k3 = Math.min(NF - 1, k + 2);
  const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
  const d00 = 6 * u * u - 6 * u, d10 = 3 * u * u - 4 * u + 1, d01 = -6 * u * u + 6 * u, d11 = 3 * u * u - 2 * u;
  for (let j = 0; j < 3; j++) {
    const p0 = rec[(k0 * N + i) * 3 + j], p1 = rec[(k * N + i) * 3 + j], p2 = rec[(k2 * N + i) * 3 + j], p3 = rec[(k3 * N + i) * 3 + j];
    const m1 = (p2 - p0) * 0.5, m2 = (p3 - p1) * 0.5;
    P[j] = h00 * p1 + h10 * m1 + h01 * p2 + h11 * m2;
    V[j] = (d00 * p1 + d10 * m1 + d01 * p2 + d11 * m2) * HZ;
  }
}

// ---------- bird mesh ----------
function birdGeometry() {
  const pos = [], part = [];
  const tri = (a, b, c, region, seg, tail = 0) => {
    for (const v of [a, b, c]) { pos.push(...v); part.push(region, Math.min(1, Math.abs(v[0]) / 0.35), seg, tail); }
  };
  // body loft
  const rings = [[0.25, 0, 0, 0.0], [0.205, 0.012, 0.01, 0.006], [0.17, 0.036, 0.036, 0.014], [0.12, 0.03, 0.03, 0.002],
    [0.05, 0.056, 0.05, -0.004], [-0.04, 0.05, 0.045, 0.0], [-0.11, 0.028, 0.025, 0.01], [-0.145, 0, 0, 0.012]];
  const S = 6;
  const ringPt = (r, k) => { const a = (k / S) * Math.PI * 2; return [Math.cos(a) * r[1], r[3] + Math.sin(a) * r[2], r[0]]; };
  for (let i = 0; i < rings.length - 1; i++) {
    for (let k = 0; k < S; k++) {
      const a = ringPt(rings[i], k), b = ringPt(rings[i], k + 1), c = ringPt(rings[i + 1], k), d = ringPt(rings[i + 1], k + 1);
      const beak = rings[i][0] > 0.19;
      const below = Math.sin(((k + 0.5) / S) * Math.PI * 2) < -0.2;
      const region = beak ? 5 : (below && rings[i][0] < 0.1 ? 1 : 0);
      tri(a, c, b, region, 0); tri(b, c, d, region, 0);
    }
  }
  // tail (long magpie tail; crows shorten it in the shader)
  tri([-0.02, 0.012, -0.12], [0.02, 0.012, -0.12], [0.05, 0.0, -0.40], 4, 0, 1);
  tri([-0.02, 0.012, -0.12], [0.05, 0.0, -0.40], [-0.05, 0.0, -0.40], 4, 0, 1);
  // wings
  for (const sx of [-1, 1]) {
    const P = (x, y, z) => [x * sx, y, z];
    const rl = P(0.03, 0.012, 0.07), rt = P(0.03, 0.012, -0.05), el = P(0.17, 0.0, 0.075), et = P(0.17, 0.0, -0.075);
    const tip = P(0.35, 0.0, -0.02), f1 = P(0.335, 0.0, -0.075), f2 = P(0.295, 0.0, -0.105), f3 = P(0.24, 0.0, -0.105);
    const w = (a, b, c, reg, seg) => (sx > 0 ? tri(a, b, c, reg, seg) : tri(a, c, b, reg, seg));
    w(rl, el, rt, 2, 1); w(rt, el, et, 2, 1);
    w(el, tip, f1, 3, 2); w(el, f1, f2, 3, 2); w(el, f2, f3, 3, 2); w(el, f3, et, 2, 2);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 4));
  return g;
}

const BIRD_VERT = `
in vec4 aPart; in vec3 iPos; in vec3 iDir; in vec4 iData; in vec2 iSeed;
uniform float uFlap;
out vec3 vWP; out vec3 vLP; out vec4 vPart; out vec2 vSeed; out float vGlow;
mat2 rot2(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
void main(){
  vec3 p = position;
  float side = p.x >= 0.0 ? 1.0 : -1.0;
  float ph = 6.2831853 * (uFlap * (0.9 + 0.2*fract(iSeed.x*7.13)) + iSeed.x);
  float amp = iData.y;
  float a1 = 0.1 + amp * sin(ph);
  float a2 = amp * 0.75 * sin(ph - 0.9) - 0.06;
  if (aPart.z > 1.5){ vec2 e = vec2(0.17*side, 0.0); p.xy = e + rot2(side*a2) * (p.xy - e); }
  if (aPart.z > 0.5){ vec2 h = vec2(0.03*side, 0.012); p.xy = h + rot2(side*a1) * (p.xy - h); }
  if (aPart.w > 0.5) p.z = mix(p.z, -0.12 + (p.z + 0.12)*0.5, iSeed.y);
  vLP = p;
  p *= iData.z;
  vec3 f = normalize(iDir);
  vec3 r = cross(vec3(0.0, 1.0, 0.0), f); r = length(r) < 1e-3 ? vec3(1.0, 0.0, 0.0) : normalize(r);
  vec3 u = cross(f, r);
  float cb = cos(iData.x), sb = sin(iData.x);
  vec3 r2 = r*cb + u*sb, u2 = u*cb - r*sb;
  vec3 wp = iPos + r2*p.x + u2*p.y + f*p.z;
  vWP = wp; vPart = aPart; vSeed = iSeed; vGlow = iData.w;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`;
const BIRD_FRAG = `
uniform float uTipGlint;
in vec3 vWP; in vec3 vLP; in vec4 vPart; in vec2 vSeed; in float vGlow;
${NOISE}
${LIGHT}
${OUTS}
void main(){
  vec3 N = normalize(cross(dFdx(vWP), dFdy(vWP)));
  vec3 V = normalize(cameraPosition - vWP);
  if (dot(N, V) < 0.0) N = -N;
  float region = vPart.x; float span = vPart.y;
  bool crow = vSeed.y > 0.5;
  vec3 ink = vec3(0.03, 0.033, 0.045);
  vec3 base = ink;
  if (region < 0.5) base = crow ? vec3(0.035, 0.035, 0.05) : vec3(0.03, 0.035, 0.05);
  else if (region < 1.5) base = crow ? vec3(0.04, 0.04, 0.055) : vec3(0.86, 0.87, 0.86);
  else if (region < 2.5) base = crow ? vec3(0.05, 0.045, 0.08) : vec3(0.05, 0.1, 0.22);
  else if (region < 3.5) base = crow ? vec3(0.06, 0.055, 0.09) : mix(vec3(0.05, 0.1, 0.22), vec3(0.9), smoothstep(0.62, 0.7, span) * (1.0 - smoothstep(0.9, 0.97, span)));
  else if (region < 4.5) base = crow ? vec3(0.04, 0.04, 0.06) : vec3(0.04, 0.09, 0.12);
  else base = vec3(0.02);
  vec3 col = toonLight(base, N, vWP, V);
  // white glint on the wing tips (catches moon and stars on the down-stroke)
  float tip = smoothstep(0.8, 0.95, span) * step(2.5, region) * step(region, 3.5);
  float face = smoothstep(0.1, 0.5, dot(N, normalize(uMoonDir + vec3(0.0, 0.6, 0.0))));
  col += vec3(0.9, 0.93, 1.0) * tip * uTipGlint * (0.25 + 0.75*face);
  col = mix(col, vec3(1.3, 1.22, 1.05), vGlow * (0.5 + 0.5*span));
  col = applyHaze(col, vWP);
  outColor = vec4(col, 1.0);
  writeInfo(N, vWP, 0.5);
}`;

export function createBirds(scene) {
  const t0 = performance.now();
  const B = bake();
  const bakeMs = performance.now() - t0;
  const N = N_BIRDS;
  const g = birdGeometry();
  const iPos = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const iDir = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const iData = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage);
  const R = rng(99);
  const seeds = new Float32Array(N * 2);
  const scat = new Float32Array(N * 4); // scatter start, out dir
  for (let i = 0; i < N; i++) {
    seeds[i * 2] = R(); seeds[i * 2 + 1] = R() < 0.6 ? 0 : 1;
    const s = B.slotOf[i];
    const x = s >= 0 ? B.slots[s].p[0] : 0;
    scat[i * 4] = s >= 0 ? 18.04 + 0.42 * (1 - Math.abs(x) / BRIDGE_HALF) + R() * 0.12 : 18.0 + R() * 0.3;
    const zs = s >= 0 ? Math.sign(B.slots[s].p[2] || (R() - 0.5)) : (R() - 0.5);
    const ox = (R() - 0.5) * 1.0 + (s >= 0 ? x / 40 : 0), oy = 2.2 + R() * 1.8, oz = zs * (0.3 + R() * 0.6);
    const l = Math.hypot(ox, oy, oz);
    scat[i * 4 + 1] = ox / l; scat[i * 4 + 2] = oy / l; scat[i * 4 + 3] = oz / l;
  }
  g.setAttribute('iPos', iPos); g.setAttribute('iDir', iDir); g.setAttribute('iData', iData);
  g.setAttribute('iSeed', new THREE.InstancedBufferAttribute(seeds, 2));
  g.instanceCount = N;
  const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U }, vertexShader: BIRD_VERT, fragmentShader: BIRD_FRAG, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const P = [0, 0, 0], V = [0, 0, 0], P2 = [0, 0, 0], V2 = [0, 0, 0];
  // flap phase integral: fast in flight, gentle while holding the bridge, fast again when scattering
  const flapF = (t) => {
    const a = 5.2 * Math.min(t, 9.6);
    const b = 1.9 * clamp(t - 9.6, 0, 18.0 - 9.6);
    const c = 6.0 * Math.max(0, t - 18.0);
    return a + b + c;
  };

  function update(t) {
    U.uFlap.value = flapF(t);
    const pa = iPos.array, da = iDir.array, xa = iData.array;
    const hidden = t < T0 + 0.05;
    const lam = smooth(9.2, 9.95, t);
    for (let i = 0; i < N; i++) {
      const o3 = i * 3, o4 = i * 4;
      if (hidden) { xa[o4 + 2] = 0; continue; }
      const s = B.slotOf[i];
      const ts = scat[o4];
      let px, py, pz, dx, dy, dz, amp = 0.85, scale = 1, glow = 0, bank = 0;
      const hov = 0.03 * Math.sin(6.2831 * 0.7 * t + seeds[i * 2] * 40);
      if (t >= ts) {
        // scatter: burst outwards and upwards, shrink into light grains
        const tau = t - ts;
        let bx, by, bz, vx = 0, vy = 0, vz = 0;
        if (s >= 0) { const sp = B.slots[s].p; bx = sp[0]; by = sp[1]; bz = sp[2]; }
        else { sampleRec(B.rec, i, Math.min(ts, T1 - 0.05), P, V); bx = P[0]; by = P[1]; bz = P[2]; vx = V[0]; vy = V[1]; vz = V[2]; }
        const ox = scat[o4 + 1], oy = scat[o4 + 2], oz = scat[o4 + 3];
        const k1 = (4.0 * tau + 11.0 * tau * tau) * (0.45 + 1.1 * seeds[i * 2]);
        px = bx + vx * tau + ox * k1 + 0.4 * Math.sin(tau * 5 + i);
        py = by + vy * tau + oy * k1;
        pz = bz + vz * tau + oz * k1;
        dx = vx + ox * (2.5 + 13 * tau); dy = vy + oy * (2.5 + 13 * tau); dz = vz + oz * (2.5 + 13 * tau);
        amp = 0.95;
        scale = 1 - 0.78 * smooth(0.25, 1.1, tau);
        glow = smooth(0.1, 0.7, tau);
        scale *= 1 - smooth(1.35, 1.85, tau);
      } else if (s >= 0 && t >= 9.95) {
        const sp = B.slots[s].p;
        px = sp[0]; py = sp[1] + hov; pz = sp[2];
        const sl = B.slots[s];
        dx = Math.sin(sl.yaw) * sl.head; dy = 0.05; dz = Math.cos(sl.yaw) * sl.head;
        amp = 0.07 + 0.04 * sl.layer;
      } else {
        sampleRec(B.rec, i, t, P, V);
        px = P[0]; py = P[1]; pz = P[2];
        dx = V[0]; dy = V[1]; dz = V[2];
        const sp = Math.hypot(dx, dy, dz);
        // bank from lateral acceleration
        sampleRec(B.rec, i, t + 0.05, P2, V2);
        const axx = (V2[0] - V[0]) / 0.05, azz = (V2[2] - V[2]) / 0.05;
        const cr = dz * axx - dx * azz;
        bank = clamp(-Math.atan(cr / (Math.max(sp, 1) * 9.8)), -0.9, 0.9);
        if (s >= 0) {
          const sl = B.slots[s];
          const w = smooth(B.startT[i], B.startT[i] + 1.0, t);
          const k = Math.max(lam, w * clamp(1 - sp / 4, 0, 1));
          const hx = Math.sin(sl.yaw) * sl.head, hz = Math.cos(sl.yaw) * sl.head;
          const inv = 1 / Math.max(sp, 1e-3);
          dx = dx * inv * (1 - k) + hx * k; dy = dy * inv * (1 - k) + 0.05 * k; dz = dz * inv * (1 - k) + hz * k;
          amp = 0.85 * (1 - k) + (0.07 + 0.04 * sl.layer) * k;
          bank *= 1 - k;
          if (lam > 0) { px += (sl.p[0] - px) * lam; py += (sl.p[1] + hov - py) * lam; pz += (sl.p[2] - pz) * lam; }
        }
      }
      pa[o3] = px; pa[o3 + 1] = py; pa[o3 + 2] = pz;
      da[o3] = dx; da[o3 + 1] = dy; da[o3 + 2] = dz;
      xa[o4] = bank; xa[o4 + 1] = amp; xa[o4 + 2] = scale * (1.0 + 0.12 * (seeds[i * 2] - 0.5)); xa[o4 + 3] = glow;
    }
    iPos.needsUpdate = true; iDir.needsUpdate = true; iData.needsUpdate = true;
  }
  return { mesh, update, bakeMs, nSlots: B.slots.length };
}
