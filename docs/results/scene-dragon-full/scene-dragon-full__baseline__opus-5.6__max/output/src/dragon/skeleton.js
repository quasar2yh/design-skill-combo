// 순방향 운동학. 자세 벡터 → 뼈 월드 행렬
import * as THREE from 'three';
import { BONES, BONE, NECK_N, TAIL_N } from './rig.js';
import { LAYOUT, wingAt } from './pose.js';

const D = Math.PI / 180;
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const e = new THREE.Euler(), qa = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);

const T = new THREE.Vector3(), P = new THREE.Vector3(), K = new THREE.Vector3(), A = new THREE.Vector3(), F = new THREE.Vector3(), B1 = new THREE.Matrix4(), B2 = new THREE.Matrix4(), b0 = new THREE.Vector3(), b1 = new THREE.Vector3(), b2 = new THREE.Vector3();
const RX = new THREE.Vector3(-1, 0, 0), RXn = new THREE.Vector3(1, 0, 0);
// 방향 dir과 경첩 축으로 직교 기저를 만든다
function basis(dir, axis, out) { b0.copy(dir).normalize(); b1.copy(axis).addScaledVector(b0, -axis.dot(b0)).normalize(); b2.crossVectors(b0, b1); return out.makeBasis(b0, b1, b2); }

export class Rig {
  constructor() {
    this.bones = BONES.map((b) => { const o = new THREE.Bone(); o.name = b.name; o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; return o; });
    this.inverses = BONES.map((b) => new THREE.Matrix4().makeTranslation(-b.pos[0], -b.pos[1], -b.pos[2]));
    this.skeleton = new THREE.Skeleton(this.bones, this.inverses);
    this.q = BONES.map(() => new THREE.Quaternion());
    this.x = BONES.map(() => new THREE.Vector3());
    this.s = BONES.map(() => new THREE.Vector3(1, 1, 1));
    this.off = BONES.map((b) => new THREE.Vector3(...b.pos).sub(b.parent < 0 ? new THREE.Vector3(...b.pos) : new THREE.Vector3(...BONES[b.parent].pos)));
    this.lq = BONES.map(() => new THREE.Quaternion());
    // 숨에 따라 들리는 높이. 날개와 다리는 붙어 있는 몸통 뼈를 따라가고, 바닥에 놓인 목과 꼬리는 그대로 둔다
    this.lift = BONES.map(() => 0); this.rides = BONES.map((b) => b.name === 'jaw' || /^[lr](w|f|h)_/.test(b.name));
    this.offset = new THREE.Matrix4(); // 무대 배치(용 전체)
    this.offQ = new THREE.Quaternion(); this.offX = new THREE.Vector3();
  }

  // place: 무대 좌표에서의 위치와 방향(rad)
  setStage(x, y, z, yaw) { this.offX.set(x, y, z); this.offQ.setFromAxisAngle(Y, yaw); }

  pyr(name, P, Yw, R) { e.set(P * D, Yw * D, R * D, 'YXZ'); this.lq[BONE[name]].setFromEuler(e); }

  solve(p, breath = 0, lift = 0) {
    const L = LAYOUT;
    e.set(p[L.rot[0]] * D, p[L.rot[0] + 1] * D, p[L.rot[0] + 2] * D, 'YXZ');
    this.lq[0].setFromEuler(e);
    ['spine1', 'spine2', 'spine3', 'chest'].forEach((n, i) => this.pyr(n, p[L.spineP[0] + i], p[L.spineY[0] + i], p[L.spineR[0] + i]));
    for (let i = 0; i < NECK_N; i++) this.pyr('neck' + i, p[L.neckP[0] + i], p[L.neckY[0] + i], p[L.neckR[0] + i]);
    for (let i = 0; i < TAIL_N; i++) this.pyr('tail' + i, p[L.tailP[0] + i], p[L.tailY[0] + i], p[L.tailR[0] + i]);
    this.pyr('head', p[L.head[0]], p[L.head[0] + 1], p[L.head[0] + 2]);
    this.pyr('jaw', p[L.jaw[0]], 0, 0);
    for (const l of ['lf', 'rf', 'lh', 'rh']) {
      const o = L[l][0];
      ['_upper', '_lower', '_foot'].forEach((s, i) => { e.set(p[o + i * 3] * D, p[o + i * 3 + 1] * D, p[o + i * 3 + 2] * D, 'ZYX'); this.lq[BONE[l + s]].setFromEuler(e); });
    }
    for (const s of ['l', 'r']) {
      const g = (k) => p[wingAt(s + 'w', k)];
      const hum = this.lq[BONE[s + 'w_hum']], fore = this.lq[BONE[s + 'w_fore']], hand = this.lq[BONE[s + 'w_hand']];
      hum.setFromAxisAngle(Z, g('flap') * D);
      qa.setFromAxisAngle(Y, (g('sweep') + 50 * g('fs')) * D); hum.multiply(qa);
      qa.setFromAxisAngle(X, g('twist') * D); hum.multiply(qa);
      fore.setFromAxisAngle(Y, -92 * g('fe') * D); qa.setFromAxisAngle(Z, 6 * g('fe') * D); fore.multiply(qa);
      hand.setFromAxisAngle(Y, 121 * g('fw') * D); qa.setFromAxisAngle(Z, -7 * g('fw') * D); hand.multiply(qa);
      if (s === 'r') for (const q of [hum, fore, hand]) { q.y = -q.y; q.z = -q.z; }
    }
    // 뿌리
    v.set(p[L.pos[0]], p[L.pos[0] + 1], p[L.pos[0] + 2]).applyQuaternion(this.offQ).add(this.offX);
    this.x[0].copy(v); this.q[0].copy(this.offQ).multiply(this.lq[0]);
    // 숨: 갈비뼈 근처 뼈의 단면만 부풀리고(자식 뼈로 전파되지 않음), 배가 바닥에 닿은 채 등이 오르도록 그만큼 들어 올린다
    const b = (n, k) => { const s = 1 + breath * k; this.s[BONE[n]].set(s, s, 1); this.lift[BONE[n]] = breath * k * lift; };
    b('pelvis', 0.25); b('spine1', 0.65); b('spine2', 1); b('spine3', 1); b('chest', 0.75); b('neck0', 0.3);
    // 몸에 얹은 머리도 숨을 따라 조금 오르내린다
    [['neck6', 0.1], ['neck7', 0.2], ['neck8', 0.3], ['head', 0.38]].forEach(([n, k]) => { this.lift[BONE[n]] = breath * k * lift; });
    for (let i = 0; i < BONES.length; i++) {
      const pa = BONES[i].parent;
      if (pa >= 0) {
        this.q[i].copy(this.q[pa]).multiply(this.lq[i]);
        v.copy(this.off[i]);
        // 부푼 만큼 어깨·날개·다리 붙은 자리도 바깥으로
        v.x *= this.s[pa].x; v.y *= this.s[pa].y;
        this.x[i].copy(v).applyQuaternion(this.q[pa]).add(this.x[pa]);
        if (this.rides[i]) this.lift[i] = this.lift[pa];
        this.x[i].y += this.lift[i] - this.lift[pa];
      } else this.x[i].y += this.lift[i];
      this.bones[i].matrixWorld.compose(this.x[i], this.q[i], this.s[i]);
    }
  }

  // 발을 바닥에 붙인다: 엉덩이/어깨에서 발목까지 두 뼈 역운동학.
  // feet: { lf: { p: [x, y, z] 발목 위치(월드), yaw, w: 섞는 비율 }, ... }
  plant(feet) {
    for (const k in feet) {
      const f = feet[k]; if (!f || f.w <= 0.001) continue;
      const iu = BONE[k + '_upper'], il = BONE[k + '_lower'], iff = BONE[k + '_foot'], h = this.x[iu];
      const ru = this.off[il], rl = this.off[iff], a = ru.length(), b = rl.length();
      T.set(...f.p).sub(h); let d = T.length(); const m = (a + b) * 0.985; if (d > m) { T.multiplyScalar(m / d); d = m; } d = Math.max(d, Math.abs(a - b) + 0.05);
      T.normalize();
      // 무릎 방향: 앞다리는 뒤로, 뒷다리는 앞으로 꺾인다
      P.set(k[0] === 'l' ? 0.35 : -0.35, 0, k[1] === 'f' ? -1 : 1).applyQuaternion(this.q[BONES[iu].parent]); P.addScaledVector(T, -P.dot(T)).normalize();
      const c = (a * a + d * d - b * b) / (2 * a * d), s = Math.sqrt(Math.max(1 - c * c, 0));
      K.copy(T).multiplyScalar(c).addScaledVector(P, s); // 허벅지 방향
      A.crossVectors(T, P).normalize(); // 경첩 축
      basis(ru, k[1] === 'f' ? RXn : RX, B1); basis(K, A, B2); qa.setFromRotationMatrix(B2.multiply(B1.transpose())); this.q[iu].slerp(qa, f.w);
      v.copy(ru).applyQuaternion(this.q[iu]).add(h); this.x[il].copy(v);
      F.copy(T).multiplyScalar(d).add(h).sub(v).normalize(); basis(rl, k[1] === 'f' ? RXn : RX, B1); basis(F, A, B2); qa.setFromRotationMatrix(B2.multiply(B1.transpose())); this.q[il].slerp(qa, f.w);
      this.x[iff].copy(rl).applyQuaternion(this.q[il]).add(v);
      e.set((f.pitch || 0) * D, (f.yaw || 0) * D, 0, 'YXZ'); qa.setFromEuler(e); this.q[iff].slerp(qa, f.w);
      for (const i of [iu, il, iff]) this.bones[i].matrixWorld.compose(this.x[i], this.q[i], this.s[i]);
    }
  }

  // 휴식 자세의 점을 뼈 b에 묶어 월드로
  point(b, x, y, z, out) { const r = BONES[b].pos, s = this.s[b]; return out.set((x - r[0]) * s.x, (y - r[1]) * s.y, z - r[2]).applyQuaternion(this.q[b]).add(this.x[b]); }
}
