// 날개: 손가락뼈와 날개막. 매 프레임 CPU에서 뼈 위치를 따라 격자를 다시 깐다.
import * as THREE from 'three';
import { BONE, WING } from './rig.js';
import { spineWeights } from './keratin.js';
import { wingAt } from './pose.js';

const D = Math.PI / 180;
const FINGERS = [
  { len: 12.2, az: 2, fold: 3, bend: 5.5 },
  { len: 11.6, az: 27, fold: 5.5, bend: 5.0 },
  { len: 10.0, az: 54, fold: 8.5, bend: 3.0 },
  { len: 8.0, az: 83, fold: 12, bend: 0.5 },
];
const PH = [0.37, 0.34, 0.29];
const NV = 30; // 날개막 세로 분할
const NU = 16; // 패널 가로 분할
const PANELS = 5; // 0 앞막, 1~3 손가락 사이, 4 손가락4~몸통
const TS = 8, TR = 26; // 손가락 관 단면/세로 분할
// 몸통 옆구리에 막이 붙는 선(휴식 자세)
const FLANK = [[0.98, 0.95, 1.9], [1.12, 0.72, 0.6], [1.05, 0.55, -0.8], [0.98, 0.5, -2.2], [0.98, 0.45, -3.6], [0.88, 0.42, -4.9]].map((p) => ({ p, w: spineWeights(p[2]) }));

const V = () => new THREE.Vector3();
const a = V(), b = V(), c = V(), n = V(), t1 = V(), t2 = V(), q = new THREE.Quaternion();

function catmull(P, f, out) {
  const m = P.length - 1, x = Math.min(Math.max(f, 0), 1) * m, i = Math.min(Math.floor(x), m - 1), t = x - i;
  const p0 = P[Math.max(i - 1, 0)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(i + 2, m)], t2_ = t * t, t3 = t2_ * t;
  const f0 = -0.5 * t3 + t2_ - 0.5 * t, f1 = 1.5 * t3 - 2.5 * t2_ + 1, f2 = -1.5 * t3 + 2 * t2_ + 0.5 * t, f3 = 0.5 * t3 - 0.5 * t2_;
  return out.set(p0.x * f0 + p1.x * f1 + p2.x * f2 + p3.x * f3, p0.y * f0 + p1.y * f1 + p2.y * f2 + p3.y * f3, p0.z * f0 + p1.z * f1 + p2.z * f2 + p3.z * f3);
}

export class Wings {
  constructor() {
    const vm = 2 * PANELS * (NU + 1) * (NV + 1), im = 2 * PANELS * NU * NV * 6;
    this.mPos = new Float32Array(vm * 3); this.mNrm = new Float32Array(vm * 3);
    const uv = new Float32Array(vm * 4), idx = new Uint32Array(im);
    let k = 0, vi = 0;
    for (let s = 0; s < 2; s++) for (let p = 0; p < PANELS; p++) {
      const base = vi;
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { uv.set([i / NU, j / NV, p, s], vi * 4); vi++; }
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const o = base + j * (NU + 1) + i; idx.set([o, o + 1, o + NU + 2, o, o + NU + 2, o + NU + 1], k); k += 6; }
    }
    const g = (this.membrane = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(this.mPos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.mNrm, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aMem', new THREE.BufferAttribute(uv, 4));
    g.setIndex(new THREE.BufferAttribute(idx, 1));

    const fv = 2 * 4 * TS * (TR + 1), fi = 2 * 4 * TS * TR * 6;
    this.fPos = new Float32Array(fv * 3); this.fNrm = new Float32Array(fv * 3);
    const hornA = new Float32Array(fv * 3), fidx = new Uint32Array(fi); k = 0;
    for (let f = 0; f < 8; f++) {
      const base = f * TS * (TR + 1);
      for (let j = 0; j <= TR; j++) for (let i = 0; i < TS; i++) hornA.set([j / TR, 4, f * 0.13], (base + j * TS + i) * 3);
      for (let j = 0; j < TR; j++) for (let i = 0; i < TS; i++) { const A = base + j * TS + i, B = base + j * TS + ((i + 1) % TS), C = A + TS, E = B + TS; fidx.set([A, B, E, A, E, C], k); k += 6; }
    }
    const h = (this.fingers = new THREE.BufferGeometry());
    h.setAttribute('position', new THREE.BufferAttribute(this.fPos, 3).setUsage(THREE.DynamicDrawUsage));
    h.setAttribute('normal', new THREE.BufferAttribute(this.fNrm, 3).setUsage(THREE.DynamicDrawUsage));
    h.setAttribute('aHorn', new THREE.BufferAttribute(hornA, 3));
    h.setIndex(new THREE.BufferAttribute(fidx, 1));

    this.F = [0, 1].map(() => FINGERS.map(() => Array.from({ length: NV + 1 }, V)));
    this.joints = Array.from({ length: 4 }, V);
    this.inner = Array.from({ length: NV + 1 }, V);
    this.lead = Array.from({ length: NV + 1 }, V); this.armL = Array.from({ length: NV + 1 }, V);
    this.flank = FLANK.map(V);
    this.normal = [V(), V()];
    this.rest = null; // 펼쳤을 때 패널 폭
  }

  update(rig, pose, time = 0, flutter = 1) {
    for (let s = 0; s < 2; s++) this.side(rig, pose, s, time, flutter);
    for (const k of ['position', 'normal']) { this.membrane.attributes[k].needsUpdate = true; this.fingers.attributes[k].needsUpdate = true; }
  }

  side(rig, pose, s, time, flutter) {
    const S = s ? 'r' : 'l', sg = s ? -1 : 1, g = (k) => pose[wingAt(S + 'w', k)];
    const ff = g('ff'), curl = g('curl'), billow = g('billow'), wrap = g('wrap');
    const hand = BONE[S + 'w_hand'], fore = BONE[S + 'w_fore'], hum = BONE[S + 'w_hum'];
    const wrist = rig.x[hand], elbow = rig.x[fore], root = rig.x[hum], Q = rig.q[hand];
    const N = this.normal[s].set(0, 1, 0).applyQuaternion(Q);
    // 손가락 곡선
    FINGERS.forEach((f, k) => {
      let az = (f.az + (f.fold - f.az) * ff + wrap * 0.35) * D, el = -1.5 * D + curl * 0.35 * D;
      const len = f.len * (1 - 0.36 * Math.max(ff, 0)); // 접으면 겹쳐 짧아 보이게
      const J = this.joints; J[0].copy(wrist);
      for (let j = 0; j < 3; j++) {
        a.set(Math.cos(az) * Math.cos(el) * sg, Math.sin(el), -Math.sin(az) * Math.cos(el)).applyQuaternion(Q);
        J[j + 1].copy(J[j]).addScaledVector(a, len * PH[j]);
        az += (f.bend * (1 - 0.7 * ff) + wrap) * D; el += (curl * (0.55 + 0.3 * j) - 1.2 * (1 - ff)) * D;
      }
      for (let j = 0; j <= NV; j++) {
        const v = j / NV; // 관절 위치가 균등하지 않으므로 길이 비율로 다시 매긴다
        const u = v < PH[0] ? v / PH[0] / 3 : v < PH[0] + PH[1] ? (1 + (v - PH[0]) / PH[1]) / 3 : (2 + (v - PH[0] - PH[1]) / PH[2]) / 3;
        catmull(J, u, this.F[s][k][j]);
      }
    });
    // 옆구리 선
    FLANK.forEach((f, i) => { const o = this.flank[i].set(0, 0, 0); for (const [bn, w] of f.w) o.addScaledVector(rig.point(bn, f.p[0] * sg, f.p[1], f.p[2], a), w); });
    // 안쪽 경계: 손목 → 팔꿈치 → 겨드랑이 → 골반
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, o = this.inner[j];
      if (v < 0.36) o.lerpVectors(wrist, elbow, v / 0.36);
      else if (v < 0.55) o.lerpVectors(elbow, this.flank[0], (v - 0.36) / 0.19);
      else catmull(this.flank, (v - 0.55) / 0.45, o);
      o.addScaledVector(N, -0.05);
      // 앞막: 목 밑동~손목을 잇는 힘줄과 팔
      const lead = this.lead[j], arm = this.armL[j];
      if (v < 0.5) arm.lerpVectors(wrist, elbow, v / 0.5); else arm.lerpVectors(elbow, root, (v - 0.5) / 0.5);
      rig.point(BONE.neck0, 0.72 * sg, 0.72, 4.7, a);
      lead.lerpVectors(wrist, a, v);
      b.lerpVectors(wrist, elbow, 0.5).add(root).multiplyScalar(0.5);
      lead.lerp(arm, 0.3 * Math.sin(Math.PI * v));
    }
    if (!this.restW) this.restW = [];
    const F = this.F[s];
    for (let p = 0; p < PANELS; p++) {
      const L = p === 0 ? this.lead : F[p - 1], R = p === 0 ? this.armL : p === 4 ? this.inner : F[p];
      const base = (s * PANELS + p) * (NU + 1) * (NV + 1);
      const scal = p === 0 ? 0 : p === 4 ? 0.2 : 0.17;
      for (let j = 0; j <= NV; j++) {
        const v0 = j / NV;
        for (let i = 0; i <= NU; i++) {
          const u = i / NU, su = Math.sin(Math.PI * u);
          // 물결 모양 뒷전
          const v = v0 * (1 - scal * Math.pow(su, 0.75) * v0 * v0) * NV, jj = Math.min(Math.floor(v), NV - 1), fr = v - jj;
          a.lerpVectors(L[jj], L[jj + 1], fr); b.lerpVectors(R[jj], R[jj + 1], fr);
          const w = a.distanceTo(b); c.lerpVectors(a, b, u);
          // 막의 부풂(공기)과 접었을 때의 늘어짐
          const w0 = p === 0 ? w : (p === 4 ? 2.0 + 5.8 * v0 : 0.44 * FINGERS[p - 1].len * v0 * 1.02);
          const slack = Math.max(w0 - w, 0);
          const env = su * Math.min(1, v0 * 3.2) * (p === 0 ? 0.5 : 1);
          let up = billow * 0.13 * w * env * (0.65 + 0.35 * Math.sin(Math.PI * Math.min(v0, 0.85)));
          // 접힌 막은 손가락 사이로 주름져 늘어진다
          up -= Math.min(slack, 3) * 0.2 * env;
          up += Math.min(slack, 3) * 0.05 * Math.sin(u * Math.PI * 3) * Math.min(1, v0 * 2);
          // 뒷전 떨림
          const fl = flutter * 0.05 * v0 * v0 * su * w * 0.35;
          up += fl * (Math.sin(time * 9.0 + p * 1.7 + s * 0.9 + v0 * 5 + u * 4) + 0.5 * Math.sin(time * 15.3 + p * 2.9 + u * 7));
          c.addScaledVector(N, up);
          c.toArray(this.mPos, (base + j * (NU + 1) + i) * 3);
        }
      }
      // 법선
      const P = this.mPos, W = NU + 1;
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
        const o = base + j * W + i, l = base + j * W + Math.max(i - 1, 0), r = base + j * W + Math.min(i + 1, NU);
        const jd = Math.max(j - 1, 0), ju = Math.min(j + 1, NV); const dn = base + jd * W + i, uu = base + ju * W + i;
        t1.set(P[r * 3] - P[l * 3], P[r * 3 + 1] - P[l * 3 + 1], P[r * 3 + 2] - P[l * 3 + 2]);
        t2.set(P[uu * 3] - P[dn * 3], P[uu * 3 + 1] - P[dn * 3 + 1], P[uu * 3 + 2] - P[dn * 3 + 2]);
        n.crossVectors(t1, t2); const ln = n.length(); if (ln < 1e-7) n.copy(N); else n.divideScalar(ln);
        if (n.dot(N) < 0) n.negate();
        n.toArray(this.mNrm, o * 3);
      }
    }
    // 손가락 관
    for (let k = 0; k < 4; k++) {
      const C = F[k], base = (s * 4 + k) * TS * (TR + 1);
      for (let j = 0; j <= TR; j++) {
        const v = j / TR, x = v * NV, jj = Math.min(Math.floor(x), NV - 1);
        a.lerpVectors(C[jj], C[jj + 1], x - jj);
        t1.subVectors(C[jj + 1], C[jj]).normalize();
        t2.copy(N).addScaledVector(t1, -N.dot(t1)).normalize(); n.crossVectors(t1, t2);
        const kn = Math.exp(-Math.pow((v - PH[0]) / 0.025, 2)) + Math.exp(-Math.pow((v - PH[0] - PH[1]) / 0.022, 2)) * 0.8 + Math.exp(-Math.pow(v / 0.03, 2)) * 0.6;
        const r = (0.155 - 0.02 * k) * (1 - 0.78 * v) + 0.04 * kn;
        for (let i = 0; i < TS; i++) {
          const an = (i / TS) * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), o = (base + j * TS + i) * 3;
          b.copy(t2).multiplyScalar(ca).addScaledVector(n, sa);
          this.fNrm[o] = b.x; this.fNrm[o + 1] = b.y; this.fNrm[o + 2] = b.z;
          this.fPos[o] = a.x + b.x * r; this.fPos[o + 1] = a.y + b.y * r; this.fPos[o + 2] = a.z + b.z * r;
        }
      }
    }
  }
}
