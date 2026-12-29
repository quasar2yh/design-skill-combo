// 날개막. 손가락/팔/옆구리 곡선 사이를 매 프레임 이어 붙이고 바람과 중력으로 부풀린다.
import { BufferGeometry, BufferAttribute, Vector3, DynamicDrawUsage } from 'three';
import { BONES, BONE, REST } from './skeleton.js';
import { clamp, smooth } from '../util.js';

const NU = 14, NV = 26; // 막 한 장의 격자
const PATCHES = 5;      // 손가락 사이 3 + 옆구리 1 + 팔 앞 1

const B3 = (a) => new Vector3(a[0], a[1], a[2]);
const F = REST.wing.fingers.map((_, k) => {
  const b = [0, 1, 2].map((j) => BONES[BONE[`wingLf${k}${j}`]]);
  return [b[0].head, b[0].tail, b[1].tail, b[2].tail].map(B3);
});
const S0 = REST.wing.split[0], S1 = S0 + REST.wing.split[1];
const fingerRest = (k, t, out) => (t < S0 ? out.lerpVectors(F[k][0], F[k][1], t / S0) : t < S1 ? out.lerpVectors(F[k][1], F[k][2], (t - S0) / (S1 - S0)) : out.lerpVectors(F[k][2], F[k][3], (t - S1) / (1 - S1)));

// 팔 뒤쪽 가장자리: 손목 → 팔꿈치 → 어깨 (뼈 가중치 포함)
const armLine = [
  { p: [12.1, 7.42, 3.05], w: [['wing1', 1]] },
  { p: [9.4, 7.42, 1.62], w: [['wing1', 1]] },
  { p: [6.6, 7.40, 0.05], w: [['wing1', 0.7], ['wing0', 0.3]] },
  { p: [5.6, 7.36, 0.02], w: [['wing0', 0.75], ['wing1', 0.25]] },
  { p: [3.4, 7.10, 0.75], w: [['wing0', 1]] },
  { p: [1.5, 6.82, 1.10], w: [['wing0', 0.35], ['chest', 0.65]] },
];
const bodyLine = [
  { p: [1.5, 6.82, 1.10], w: [['wing0', 0.35], ['chest', 0.65]] },
  { p: [1.34, 6.50, -0.4], w: [['spine2', 0.6], ['spine1', 0.4]] },
  { p: [1.26, 6.10, -2.2], w: [['pelvis', 0.7], ['spine1', 0.3]] },
  { p: [1.10, 5.80, -4.4], w: [['pelvis', 0.6], ['tail0', 0.4]] },
  { p: [0.86, 5.62, -6.8], w: [['tail1', 0.6], ['tail2', 0.4]] },
];
// 앞쪽 막: 목 옆 → 손목
const leadLine = [
  { p: [1.25, 7.02, 3.75], w: [['chest', 0.8], ['neck0', 0.2]] },
  { p: [4.2, 7.36, 3.10], w: [['wing0', 0.55], ['chest', 0.15], ['wing1', 0.3]] },
  { p: [8.2, 7.46, 2.75], w: [['wing1', 0.8], ['wing0', 0.2]] },
  { p: [12.2, 7.50, 3.62], w: [['wing1', 1]] },
];
const armFront = [
  { p: [1.3, 7.02, 2.9], w: [['chest', 0.6], ['wing0', 0.4]] },
  { p: [3.8, 7.30, 1.45], w: [['wing0', 1]] },
  { p: [6.3, 7.46, 0.50], w: [['wing0', 0.4], ['wing1', 0.6]] },
  { p: [9.2, 7.46, 2.05], w: [['wing1', 1]] },
  { p: [12.0, 7.46, 3.50], w: [['wing1', 1]] },
];

export class Membrane {
  constructor() {
    const per = (NU + 1) * (NV + 1), n = per * PATCHES * 2;
    this.per = per; this.n = n;
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3);
    const rest = new Float32Array(n * 3), uv = new Float32Array(n * 4);
    const idx = [];
    const g = new BufferGeometry();
    this.positionAttr = new BufferAttribute(this.pos, 3).setUsage(DynamicDrawUsage);
    this.normalAttr = new BufferAttribute(this.nor, 3).setUsage(DynamicDrawUsage);
    g.setAttribute('position', this.positionAttr);
    g.setAttribute('normal', this.normalAttr);
    for (let side = 0; side < 2; side++) for (let q = 0; q < PATCHES; q++) {
      const base = (side * PATCHES + q) * per;
      for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
        const id = base + i * (NV + 1) + j;
        uv.set([i / NU, j / NV, q, side], id * 4);
      }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
        const a = base + i * (NV + 1) + j, b = a + 1, c = a + NV + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    g.setIndex(new BufferAttribute(new Uint16Array(idx), 1));
    g.setAttribute('aRest', new BufferAttribute(rest, 3));
    g.setAttribute('aPatch', new BufferAttribute(uv, 4)); // u, v, 막 번호, 좌우
    this.geometry = g;
    // 기본 자세 좌표(무늬용)
    const id = BONES.map(() => null);
    this.compute(id, { billow: [0, 0], fold: [0, 0], time: 0, ground: null, droop: 0 }, rest);
    this._pt = new Vector3();
  }

  // D: 뼈 변환 배열 (null 이면 기본 자세)
  compute(D, o, target = null) {
    const out = target || this.pos, per = this.per;
    const A = new Vector3(), Bv = new Vector3(), P = new Vector3(), Q = new Vector3();
    const skin = (rest, w, side, res) => {
      res.set(0, 0, 0);
      const sx = side ? -1 : 1;
      for (const [name, k] of w) {
        const nm = name.startsWith('wing') ? `wing${side ? 'R' : 'L'}${name.slice(4)}` : name;
        P.set(rest.x * sx, rest.y, rest.z);
        const M = D[BONE[nm]];
        if (M) P.applyMatrix4(M);
        res.addScaledVector(P, k);
      }
      return res;
    };
    const lineAt = (L, t, side, res) => {
      const f = clamp(t) * (L.length - 1), i = Math.min(Math.floor(f), L.length - 2), u = f - i;
      // 캣멀-롬 보간
      const g = (k) => skin(Q.fromArray(L[clamp(k, 0, L.length - 1)].p), L[clamp(k, 0, L.length - 1)].w, side, new Vector3());
      const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      const u2 = u * u, u3 = u2 * u;
      return res.set(0, 0, 0)
        .addScaledVector(a, 0.5 * (-u + 2 * u2 - u3)).addScaledVector(b, 0.5 * (2 - 5 * u2 + 3 * u3))
        .addScaledVector(c, 0.5 * (u + 4 * u2 - 3 * u3)).addScaledVector(d, 0.5 * (-u2 + u3));
    };
    const fingerAt = (k, t, side, res) => {
      fingerRest(k, t, Q);
      const n = (j) => `wingf${k}${j}`, BB = 0.035;
      const w = t < S0 - BB ? [[n(0), 1]] : t < S0 + BB ? [[n(0), 1 - (t - S0 + BB) / (2 * BB)], [n(1), (t - S0 + BB) / (2 * BB)]]
        : t < S1 - BB ? [[n(1), 1]] : t < S1 + BB ? [[n(1), 1 - (t - S1 + BB) / (2 * BB)], [n(2), (t - S1 + BB) / (2 * BB)]] : [[n(2), 1]];
      return skin(Q.clone(), w, side, res);
    };
    const T = o.time;
    for (let side = 0; side < 2; side++) {
      const bil = o.billow[side], fold = o.fold[side];
      for (let q = 0; q < PATCHES; q++) {
        const base = (side * PATCHES + q) * per;
        const put = (i, j, v) => { const k = (base + i * (NV + 1) + j) * 3; out[k] = v.x; out[k + 1] = v.y; out[k + 2] = v.z; };
        if (q < 3) {
          // 가장자리 곡선을 한 번씩만 계산해 두고 보간
          const samples = [q, q + 1].map((k) => Array.from({ length: 65 }, (_, i) => fingerAt(k, (i / 64) * 0.985, side, new Vector3())));
          const pick = (c, t, res) => { const f = clamp(t) * 64, i = Math.min(Math.floor(f), 63); return res.lerpVectors(c[i], c[i + 1], f - i); };
          for (let i = 0; i <= NU; i++) {
            const u = i / NU, sc = 1 - 0.20 * Math.pow(4 * u * (1 - u), 0.72);
            for (let j = 0; j <= NV; j++) {
              const v = (j / NV) * sc;
              pick(samples[0], v, A); pick(samples[1], v, Bv);
              put(i, j, A.lerp(Bv, u));
            }
          }
        } else if (q === 3) {
          const left = Array.from({ length: NV + 1 }, (_, j) => fingerAt(3, (j / NV) * 0.985, side, new Vector3()));
          const right = Array.from({ length: NV + 1 }, (_, j) => lineAt(bodyLine, j / NV, side, new Vector3()));
          const top = Array.from({ length: NU + 1 }, (_, i) => lineAt(armLine, i / NU, side, new Vector3()));
          const c0 = left[0], c1 = right[0], c2 = left[NV], c3 = right[NV];
          for (let i = 0; i <= NU; i++) {
            const u = i / NU, sc = 0.24 * Math.pow(4 * u * (1 - u), 0.75);
            for (let j = 0; j <= NV; j++) {
              const vv = j / NV, v = vv * (1 - sc);
              // Coons 패치: 팔 곡선 + 손가락 + 옆구리
              const fj = v * NV, j0 = Math.min(Math.floor(fj), NV - 1), f = fj - j0;
              A.lerpVectors(left[j0], left[j0 + 1], f); Bv.lerpVectors(right[j0], right[j0 + 1], f);
              A.multiplyScalar(1 - u).addScaledVector(Bv, u);
              A.addScaledVector(top[i], 1 - v);
              A.addScaledVector(P.lerpVectors(c2, c3, u), v);
              A.addScaledVector(P.lerpVectors(c0, c1, u), -(1 - v)).addScaledVector(Q.lerpVectors(c2, c3, u), -v);
              put(i, j, A);
            }
          }
        } else {
          for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
            const u = i / NU, v = j / NV;
            lineAt(leadLine, v, side, A); lineAt(armFront, v, side, Bv);
            put(i, j, A.lerp(Bv, u));
          }
        }
        if (target) continue;
        // 부풂: 막의 법선 방향으로 밀어낸다
        this.normals(base, side);
        const N = this.nor;
        for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
          const id = base + i * (NV + 1) + j, k = id * 3;
          const u = i / NU, v = j / NV;
          const across = Math.sin(Math.PI * u);
          const along = q < 3 ? v * (1.35 - 0.55 * v) : q === 3 ? smooth(0, 0.35, v) * (1 - 0.25 * v) : Math.sin(Math.PI * v) * 0.45;
          const flut = Math.sin(v * 9 + u * 5 - T * 11 + q * 1.7 + side) * smooth(0.55, 1, v) * (0.05 + 0.10 * Math.abs(bil)) * (1 - fold);
          const pleat = fold * Math.sin(u * Math.PI * 3 + q) * 0.16 * v;
          const d = across * along * (bil * (q === 3 ? 1.35 : 1.0)) + across * flut * 2.0 + across * pleat;
          out[k] += N[k] * d; out[k + 1] += N[k + 1] * d - across * v * fold * 0.35; out[k + 2] += N[k + 2] * d;
          if (o.ground) {
            const g = o.ground(out[k], out[k + 2]) + 0.12;
            if (out[k + 1] < g) out[k + 1] = g + (out[k + 1] - g) * 0.04;
          }
        }
        this.normals(base, side);
      }
    }
    if (!target) { this.positionAttr.needsUpdate = true; this.normalAttr.needsUpdate = true; }
  }

  normals(base, side) {
    const p = this.pos, n = this.nor, W = NV + 1, f = side ? 1 : -1;
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
      const id = base + i * W + j;
      const a = (base + Math.min(i + 1, NU) * W + j) * 3, b = (base + Math.max(i - 1, 0) * W + j) * 3;
      let c = (base + i * W + Math.min(j + 1, NV)) * 3, d = (base + i * W + Math.max(j - 1, 0)) * 3;
      let ux = p[a] - p[b], uy = p[a + 1] - p[b + 1], uz = p[a + 2] - p[b + 2];
      if (ux * ux + uy * uy + uz * uz < 1e-8) { // 손목 꼭짓점: 한 칸 바깥 값을 쓴다
        const a2 = (base + Math.min(i + 1, NU) * W + Math.min(j + 1, NV)) * 3, b2 = (base + Math.max(i - 1, 0) * W + Math.min(j + 1, NV)) * 3;
        ux = p[a2] - p[b2]; uy = p[a2 + 1] - p[b2 + 1]; uz = p[a2 + 2] - p[b2 + 2];
      }
      const vx = p[c] - p[d], vy = p[c + 1] - p[d + 1], vz = p[c + 2] - p[d + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const L = (Math.hypot(nx, ny, nz) || 1) * f;
      const k = id * 3; n[k] = nx / L; n[k + 1] = ny / L; n[k + 2] = nz / L;
    }
  }
}
