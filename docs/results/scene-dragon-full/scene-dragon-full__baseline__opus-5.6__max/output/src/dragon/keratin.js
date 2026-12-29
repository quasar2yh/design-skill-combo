// 뿔, 등가시, 발톱, 이빨. 곡선을 따라 단면을 훑어 만들고 뼈에 단단히 묶는다.
import * as THREE from 'three';
import { BONES, BONE, SPINE_CHAIN, LEGS, HEAD_Z, TAIL_N, WING, sampleBody } from './rig.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TOE = {
  front: { a: [-0.42, 0.02, 0.5], len: 0.78, r: 0.165 },
  hind: { a: [-0.38, 0.0, 0.4], len: 0.9, r: 0.185 },
};

// z 위치에 맞는 등뼈 가중치(굽기 도구와 같은 규칙)
const cuts = [];
{
  const z = (n) => BONES[BONE[n]].pos[2];
  let a = -1e3;
  for (let i = TAIL_N - 1; i >= 0; i--) { cuts.push([BONE['tail' + i], a, i ? z('tail' + i) : z('tail0')]); a = z('tail' + i); }
  // tail0 구간은 [tail1, tail0]
  cuts.length = 0; a = -1e3;
  for (let i = TAIL_N - 1; i > 0; i--) { cuts.push([BONE['tail' + i], a, z('tail' + i)]); a = z('tail' + i); }
  cuts.push([BONE.tail0, a, z('tail0')]); a = z('tail0');
  const s = SPINE_CHAIN.indexOf('pelvis');
  for (let i = s; i < SPINE_CHAIN.length; i++) { const e = i + 1 < SPINE_CHAIN.length ? z(SPINE_CHAIN[i + 1]) : 1e3; cuts.push([BONE[SPINE_CHAIN[i]], a, e]); a = e; }
}
const sst = (w, x) => { const t = Math.min(Math.max((x + w) / (2 * w), 0), 1); return t * t * (3 - 2 * t); };
export function spineWeights(z) {
  const out = [];
  for (const [b, a, e] of cuts) {
    const w = (a < -900 ? 1 : sst(0.62, z - a)) - (e > 900 ? 0 : sst(0.62, z - e));
    if (w > 1e-3) out.push([b, w]);
  }
  return out;
}

export function buildKeratin(light = false) {
  const P = [], N = [], SI = [], SW = [], K = [], I = [];
  const tmpT = V(), tmpN = V(), tmpB = V(), p = V(), q = V();

  // pts: 제어점, r0: 밑동 반지름, flat: [옆, 앞뒤] 단면 비율, ref: 단면 기준축, kind: 0 뿔 1 가시 2 발톱 3 이빨
  function horn({ pts, r0, tip = 0.012, pow = 0.85, flat = [1, 1], ref = [1, 0, 0], segs = 12, sides = 8, ring = 0, ringN = 14, weights, kind = 0, seed = 0, prof = null }) {
    if (light) { segs = Math.max(3, Math.round(segs * 0.5)); sides = Math.max(4, Math.round(sides * 0.6)); }
    const curve = new THREE.CatmullRomCurve3(pts.map((a) => V(...a)), false, 'centripetal');
    const base = P.length / 3;
    tmpN.set(...ref);
    let prevT = null;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, tt = 1 - Math.pow(1 - t, 1.15);
      curve.getPoint(tt, p); curve.getTangent(tt, tmpT);
      if (prevT) { const a = q.crossVectors(prevT, tmpT); const s = a.length(); if (s > 1e-6) tmpN.applyAxisAngle(a.divideScalar(s), Math.asin(Math.min(s, 1))); }
      prevT = tmpT.clone();
      tmpN.addScaledVector(tmpT, -tmpN.dot(tmpT)).normalize();
      tmpB.crossVectors(tmpT, tmpN);
      const env = Math.pow(1 - tt, pow);
      let r = prof ? r0 * prof(tt) : tip + (r0 - tip) * env;
      if (ring) r *= 1 + ring * Math.pow(Math.abs(Math.sin(tt * ringN * Math.PI)), 0.6) * (1 - tt * 0.7);
      const e = 1e-3, r2 = prof ? r0 * prof(Math.min(tt + e, 1)) : tip + (r0 - tip) * Math.pow(Math.max(1 - tt - e, 0), pow), slope = ((prof ? r0 * prof(tt) : env * (r0 - tip) + tip) - r2) / e / curve.getLength();
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r * flat[0], y = sa * r * flat[1];
        P.push(p.x + tmpN.x * x + tmpB.x * y, p.y + tmpN.y * x + tmpB.y * y, p.z + tmpN.z * x + tmpB.z * y);
        // 타원 단면의 법선 + 끝으로 좁아지는 기울기
        let nx = ca / flat[0], ny = sa / flat[1]; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
        const m = q.copy(tmpN).multiplyScalar(nx).addScaledVector(tmpB, ny).addScaledVector(tmpT, slope).normalize();
        N.push(m.x, m.y, m.z);
        K.push(tt, kind, seed);
        const w = weights, s = w.reduce((acc, v) => acc + v[1], 0);
        for (let c = 0; c < 4; c++) { SI.push(w[c] ? w[c][0] : 0); SW.push(w[c] ? w[c][1] / s : 0); }
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) {
      const a = base + i * sides + j, b = base + i * sides + ((j + 1) % sides), c = a + sides, d = b + sides;
      I.push(a, b, d, a, d, c);
    }
  }
  const mir = (pts) => pts.map(([x, y, z]) => [-x, y, z]);
  const H = [[BONE.head, 1]], J = [[BONE.jaw, 1]];
  const hz = (pts) => pts.map(([x, y, z]) => [x, y, z + HEAD_Z]);
  const pair = (o) => { horn(o); horn({ ...o, pts: mir(o.pts), weights: o.weightsR || o.weights, seed: (o.seed || 0) + 0.37 }); };

  // 주 뿔과 보조 뿔
  pair({ pts: hz([[0.43, 0.68, 0.2], [0.55, 1.02, -0.22], [0.82, 1.36, -0.95], [1.04, 1.52, -1.85], [1.06, 1.82, -2.75], [0.92, 2.2, -3.35]]), r0: 0.25, pow: 0.72, segs: 40, sides: 14, ring: 0.09, ringN: 17, weights: H, seed: 0.1 });
  pair({ pts: hz([[0.66, 0.42, 0.0], [0.92, 0.6, -0.42], [1.2, 0.68, -1.0], [1.34, 0.86, -1.62]]), r0: 0.155, segs: 22, sides: 10, ring: 0.08, ringN: 9, weights: H, seed: 0.2 });
  pair({ pts: hz([[0.78, 0.08, 0.0], [1.06, 0.08, -0.32], [1.26, 0.12, -0.72], [1.34, 0.24, -1.05]]), r0: 0.115, segs: 14, sides: 8, ring: 0.06, ringN: 6, weights: H, seed: 0.3 });
  pair({ pts: hz([[0.72, -0.2, 0.08], [0.95, -0.3, -0.18], [1.08, -0.36, -0.5]]), r0: 0.09, segs: 10, weights: H, seed: 0.4 });
  pair({ pts: hz([[0.6, -0.42, 0.18], [0.76, -0.62, 0.0], [0.84, -0.74, -0.24]]), r0: 0.07, segs: 8, weights: H, seed: 0.5 });
  // 눈썹 가시
  pair({ pts: hz([[0.62, 0.74, 1.02], [0.72, 0.9, 0.86], [0.77, 1.0, 0.62]]), r0: 0.07, segs: 8, weights: H, seed: 0.55 });
  pair({ pts: hz([[0.62, 0.84, 0.66], [0.74, 1.04, 0.42], [0.8, 1.16, 0.1]]), r0: 0.09, segs: 8, weights: H, seed: 0.6 });
  // 콧등 돌기
  for (const [z, h, r] of [[2.92, 0.24, 0.075], [2.55, 0.15, 0.06], [2.2, 0.12, 0.055], [1.85, 0.12, 0.055]]) {
    const y = z > 2.7 ? 0.46 : z > 2.3 ? 0.47 : z > 2.0 ? 0.52 : 0.56;
    horn({ pts: hz([[0, y - 0.05, z], [0, y + h * 0.6, z - h * 0.2], [0, y + h, z - h * 0.65]]), r0: r, flat: [0.75, 1.2], segs: 7, weights: H, seed: z });
  }
  // 턱 가시
  pair({ pts: hz([[0.2, -0.42, 2.86], [0.26, -0.6, 2.76], [0.29, -0.72, 2.54]]), r0: 0.06, segs: 8, weights: J, seed: 0.7 });
  pair({ pts: hz([[0.27, -0.42, 2.35], [0.35, -0.56, 2.22], [0.39, -0.65, 2.0]]), r0: 0.05, segs: 7, weights: J, seed: 0.75 });
  pair({ pts: hz([[0.36, -0.46, 1.75], [0.46, -0.6, 1.6], [0.5, -0.68, 1.36]]), r0: 0.05, segs: 7, weights: J, seed: 0.8 });
  horn({ pts: hz([[0, -0.46, 2.95], [0, -0.68, 2.88], [0, -0.82, 2.66]]), r0: 0.07, segs: 8, weights: J, seed: 0.85 });

  // 이빨
  const lipX = (z) => (z > 2.95 ? 0.33 - (z - 2.95) * 0.62 : z > 2.35 ? 0.385 - (z - 2.35) * 0.09 : 0.47 - (z - 1.6) * 0.113);
  for (const [z, l, r] of [[3.24, 0.13, 0.03], [3.06, 0.2, 0.042], [2.84, 0.27, 0.052], [2.62, 0.16, 0.04], [2.42, 0.13, 0.036], [2.2, 0.15, 0.038], [1.98, 0.12, 0.034], [1.76, 0.1, 0.03]]) {
    const x = lipX(z) + 0.02;
    pair({ pts: hz([[x - 0.03, -0.05, z], [x + 0.012, -0.08 - l * 0.55, z - 0.005], [x - 0.012, -0.08 - l, z - 0.035]]), r0: r, tip: 0.004, segs: 6, sides: 6, weights: H, kind: 3 });
  }
  for (const [z, l, r] of [[3.1, 0.12, 0.03], [2.94, 0.18, 0.038], [2.72, 0.13, 0.032], [2.52, 0.11, 0.03], [2.3, 0.11, 0.03], [2.08, 0.1, 0.028]]) {
    const x = lipX(z) - 0.1;
    pair({ pts: hz([[x, -0.12, z], [x + 0.012, -0.05 + l * 0.4, z], [x, -0.04 + l, z - 0.025]]), r0: r, tip: 0.004, segs: 6, sides: 6, weights: J, kind: 3 });
  }

  // 등가시: 목→등→꼬리. 어깨에서 가장 크고 꼬리로 갈수록 작다
  const prof = new Float64Array(5);
  let z = 11.75, n = 0;
  while (z > -20.3) {
    sampleBody(z, prof);
    const top = prof[2], k = z > 3 ? (11.75 - z) / 8.75 : 1;
    let h = z > 3 ? 0.42 + 0.5 * Math.pow(k, 1.2) : z > -5 ? 0.92 - 0.1 * ((3 - z) / 8) : 0.82 * Math.pow(Math.max((z + 21.6) / 16.6, 0), 0.85);
    h *= 0.9 + 0.2 * Math.abs(Math.sin(n * 2.4));
    const w = Math.max(0.05, h * 0.27), y0 = top * 0.93;
    horn({ pts: [[0, y0 - 0.06, z + w * 0.3], [0, y0 + h * 0.55, z - h * 0.12], [0, y0 + h * 0.98, z - h * 0.55]], r0: w, tip: 0.01, pow: 0.9, flat: [0.36, 1.15], segs: 8, sides: 8, weights: spineWeights(z), kind: 1, seed: n * 0.13 });
    // 가시 사이의 작은 옆 돌기
    if (z > -5.5) {
      const a = 0.42, hh = h * 0.42, x = Math.sin(a) * prof[1], y = Math.cos(a) * top;
      pair({ pts: [[x * 0.93, y * 0.93, z - 0.25], [x + hh * 0.35, y + hh * 0.5, z - 0.32], [x + hh * 0.5, y + hh * 0.85, z - 0.32 - hh * 0.6]], r0: hh * 0.3, flat: [0.6, 1], segs: 6, sides: 6, weights: spineWeights(z - 0.25), kind: 1, seed: n * 0.17 });
    }
    z -= Math.max(0.3, 0.62 * Math.pow(Math.max(h, 0.1) / 0.8, 0.45)); n++;
  }
  // 꼬리 끝 칼날
  const tw = [[BONE['tail' + (TAIL_N - 1)], 1]];
  const leaf = (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 1.15) + 0.03;
  horn({ pts: [[0, 0, -19.7], [0, 0.03, -21.2], [0, 0.0, -23.6]], r0: 0.82, prof: leaf, flat: [1, 0.12], segs: 22, sides: 10, weights: tw, kind: 1, seed: 0.4 });
  horn({ pts: [[0, 0, -19.7], [0, 0.03, -21.0], [0, 0.0, -23.0]], r0: 0.34, prof: leaf, flat: [0.2, 1], segs: 16, sides: 8, weights: tw, kind: 1, seed: 0.4 });

  // 발톱
  for (const [leg, bl, br] of [['front', 'lf_foot', 'rf_foot'], ['hind', 'lh_foot', 'rh_foot']]) {
    const T = TOE[leg], b = LEGS[leg].toe;
    for (const a of T.a) {
      const s = Math.sin(a), c = Math.cos(a), L = T.len, k = T.r / 0.165;
      const e = [b[0] + s * (L - 0.06), b[1] + 0.0, b[2] + c * (L - 0.06)];
      pair({ pts: [e, [e[0] + s * 0.24 * k, e[1] + 0.05 * k, e[2] + c * 0.24 * k], [e[0] + s * 0.44 * k, e[1] - 0.06 * k, e[2] + c * 0.44 * k], [e[0] + s * 0.54 * k, e[1] - 0.24 * k, e[2] + c * 0.54 * k]], r0: T.r * 0.72, segs: 9, sides: 8, weights: [[BONE[bl], 1]], weightsR: [[BONE[br], 1]], kind: 2 });
    }
    const e = [b[0] - 0.12, b[1] - 0.03, b[2] - T.len * 0.58];
    pair({ pts: [e, [e[0] - 0.03, e[1] + 0.02, e[2] - 0.2], [e[0] - 0.05, e[1] - 0.12, e[2] - 0.34]], r0: T.r * 0.55, segs: 7, sides: 7, weights: [[BONE[bl], 1]], weightsR: [[BONE[br], 1]], kind: 2 });
  }
  // 날개 엄지 발톱
  const w = WING.wrist;
  pair({ pts: [[w[0], w[1] + 0.05, w[2] + 0.1], [w[0] - 0.05, w[1] + 0.32, w[2] + 0.5], [w[0] + 0.12, w[1] + 0.32, w[2] + 0.98], [w[0] + 0.3, w[1] + 0.05, w[2] + 1.25]], r0: 0.15, segs: 12, weights: [[BONE.lw_hand, 1]], weightsR: [[BONE.rw_hand, 1]], kind: 2 });

  // 거울 복제본은 감김 방향이 뒤집히므로 법선 기준으로 삼각형 방향을 맞춘다
  const a = V(), b = V(), c = V(), n1 = V();
  for (let t = 0; t < I.length; t += 3) {
    a.fromArray(P, I[t] * 3); b.fromArray(P, I[t + 1] * 3); c.fromArray(P, I[t + 2] * 3);
    n1.crossVectors(b.sub(a), c.sub(a)); q.fromArray(N, I[t] * 3);
    if (n1.dot(q) < 0) { const s = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = s; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
  g.setAttribute('aHorn', new THREE.Float32BufferAttribute(K, 3));
  g.setIndex(I);
  return g;
}
