// 용 리그. 모든 뼈의 "기본 자세 → 현재 자세" 변환(D)을 직접 계산한다.
// 척추·목·꼬리는 회전 사슬(FK) + 지면 드리움, 다리는 2관절 IK, 날개는 평면 접힘 + 어깨 회전.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { BONES, BONE, REST, NECK_BONES, TAIL_BONES } from './skeleton.js';
import { D2R, clamp, mix } from '../util.js';

const V = (a) => new Vector3(a[0], a[1], a[2]);
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
const _q = new Quaternion(), _q2 = new Quaternion(), _v = new Vector3(), _m = new Matrix4(), _m2 = new Matrix4();

const S = REST.spine.map(V);
const NJ = Array.from({ length: NECK_BONES + 1 }, (_, i) => S[4].clone().lerp(V(REST.headBase), i / NECK_BONES));
const TJ = Array.from({ length: TAIL_BONES + 1 }, (_, i) => V(REST.tailRoot).lerp(V(REST.tailTip), i / TAIL_BONES));
const JAW = V(REST.jawPivot);
const mirrorV = (v, s) => new Vector3(v.x * s, v.y, v.z);

// 기본 자세의 단면 반지름(지면에 얹을 때 사용)
const neckR = (i) => mix(1.35, 0.66, i / NECK_BONES);
const tailR = (i) => mix(1.05, 0.06, Math.pow(i / TAIL_BONES, 0.75));

function frame(out, pos, dir, side) {
  const z = _fz.copy(dir).normalize();
  const x = _fx.copy(side).addScaledVector(z, -side.dot(z)).normalize();
  const y = _fy.crossVectors(z, x);
  out.makeBasis(x, y, z); out.setPosition(pos);
  return out;
}
const _fx = new Vector3(), _fy = new Vector3(), _fz = new Vector3();

// 세 값(뿌리, 중간, 끝)을 사슬 위치 s(0..1)로 부드럽게 보간
const tri = (a, s) => (s < 0.5 ? mix(a[0], a[1], smoothT(s * 2)) : mix(a[1], a[2], smoothT(s * 2 - 1)));
const smoothT = (t) => t * t * (3 - 2 * t);
// 모서리 없는 max(y, 땅): 땅에서 떨어지는 순간이 툭 끊기지 않는다
const lift = (y, g) => {
  const d = y - g, k = 0.22, far = smoothT(clamp((d - k * 2) / (k * 2)));
  return g + mix((d + Math.sqrt(d * d + k * k)) * 0.5, d, far);
};

export class Rig {
  constructor(ground = () => 0) {
    this.ground = ground;
    this.D = BONES.map(() => new Matrix4());
    this.data = new Float32Array(BONES.length * 16);
    this.restLegs = {};
    for (const side of ['L', 'R']) {
      const s = side === 'L' ? 1 : -1;
      for (const [kind, src] of [['arm', REST.arm], ['leg', REST.leg]]) {
        const J = src.joints.map((j) => mirrorV(V(j), s));
        const inv = [];
        for (let i = 0; i < 4; i++) inv.push(frame(new Matrix4(), J[i], _v.subVectors(J[i + 1], J[i]).clone(), X).invert());
        this.restLegs[kind + side] = { J, inv, L: [0, 1, 2, 3].map((i) => J[i].distanceTo(J[i + 1])) };
      }
    }
    this.headQ = new Quaternion();
  }

  // 부모 변환 parent 에서, 기본자세 좌표의 pivot 을 중심으로 q 만큼 회전
  joint(out, parent, pivot, q) {
    _m.makeRotationFromQuaternion(q);
    _v.copy(pivot).applyQuaternion(q);
    _m.setPosition(pivot.x - _v.x, pivot.y - _v.y, pivot.z - _v.z);
    return out.multiplyMatrices(parent, _m);
  }

  solve(p) {
    const D = this.D, B = BONE;
    // --- 몸 중심
    const C = S[2];
    _q.setFromAxisAngle(Y, p.root.yaw * D2R).multiply(_q2.setFromAxisAngle(X, -p.root.pitch * D2R)).multiply(_q2.setFromAxisAngle(Z, p.root.roll * D2R));
    const root = this._root || (this._root = new Matrix4());
    root.makeRotationFromQuaternion(_q);
    _v.copy(C).applyQuaternion(_q);
    root.setPosition(p.root.x - _v.x, p.root.y - _v.y, p.root.z - _v.z);
    const bend = (k, sgn = 1) => {
      const q = new Quaternion().setFromAxisAngle(Y, sgn * p.spine.yaw * k * D2R);
      q.multiply(_q2.setFromAxisAngle(X, -sgn * p.spine.pitch * k * D2R));
      return q.multiply(_q2.setFromAxisAngle(Z, sgn * p.spine.roll * k * D2R));
    };
    this.joint(D[B.spine2], root, S[2], bend(0.25));
    this.joint(D[B.chest], D[B.spine2], S[3], bend(0.30));
    this.joint(D[B.spine1], root, S[2], bend(0.20, -1));
    this.joint(D[B.pelvis], D[B.spine1], S[1], bend(0.25, -1));
    if (p.breath) { // 숨쉬기: 흉곽이 옆과 아래로 부푼다
      const s = 1 + p.breath * 0.035;
      _m.makeScale(s, 1 + p.breath * 0.02, 1); _m2.makeTranslation(-S[3].x, -S[3].y, -S[3].z);
      _m.premultiply(new Matrix4().makeTranslation(S[3].x, S[3].y, S[3].z)).multiply(_m2);
      D[B.spine2].multiply(_m);
    }

    // --- 목
    this.rise(D[B.chest], NJ, 'neck', NECK_BONES, p.neckDown, p.neck, p.neckUp, 1, neckR);
    // --- 머리
    const last = D[B[`neck${NECK_BONES - 1}`]];
    const parentQ = _q.setFromRotationMatrix(last).clone();
    const abs = new Quaternion().setFromAxisAngle(Y, p.head.yaw * D2R).multiply(_q2.setFromAxisAngle(X, -p.head.pitch * D2R)).multiply(_q2.setFromAxisAngle(Z, p.head.roll * D2R));
    const local = parentQ.invert().multiply(abs);
    this.joint(D[B.head], last, NJ[NECK_BONES], local);
    // 목 끝 두 마디가 머리 회전의 일부를 나눠 가진다 (목덜미가 꺾여 보이지 않게)
    this.joint(D[B.jaw], D[B.head], JAW, _q.setFromAxisAngle(X, p.jaw * D2R));

    // --- 꼬리
    this.chain(D[B.pelvis], TJ, 'tail', TAIL_BONES, p.tail, -1, tailR);

    // --- 다리
    for (const side of ['L', 'R']) {
      this.limb('arm', side, D[B.chest], p.arms[side], -1);
      this.limb('leg', side, D[B.pelvis], p.legs[side], 1);
      this.wing(side, D[B.chest], p.wings[side]);
    }
    for (let i = 0; i < D.length; i++) D[i].toArray(this.data, i * 16);
  }

  // 목/꼬리: 마디마다 yaw/pitch 를 더하고, drape 만큼 지면 위에 눕힌다
  chain(parent, J, name, n, c, dirSign, radius) {
    let prev = parent;
    const lay = typeof c.drape === 'function' ? c.drape : () => c.drape || 0;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) / n;
      const yaw = tri(c.yaw, s) + (c.wave ? c.wave(i, n, 0) : 0);
      const pit = tri(c.pitch, s) + (c.wave ? c.wave(i, n, 1) : 0);
      const rol = c.roll ? c.roll / n : 0;
      const q = new Quaternion().setFromAxisAngle(Y, yaw * D2R * dirSign).multiply(_q2.setFromAxisAngle(X, -pit * D2R * dirSign)).multiply(_q2.setFromAxisAngle(Z, rol * D2R));
      const M = this.D[BONE[`${name}${i}`]];
      this.joint(M, prev, J[i], q);
      this.rest(M, J, i, radius(i + 1) * (c.sink || 0.86), clamp(lay(s)));
      prev = M;
    }
  }

  // 누운 자세에서 선 자세로: 두 사슬을 따로 풀고 마디의 방향을 w(s) 로 섞는다. 무거운 것이 일정한 속도로 들린다.
  rise(parent, J, name, n, lying, standing, w, dirSign, radius) {
    if (w(0) >= 1 && w(1) >= 1) return this.chain(parent, J, name, n, standing, dirSign, radius);
    this.chain(parent, J, name, n, lying, dirSign, radius);
    if (w(0) <= 0 && w(1) <= 0) return;
    const from = Array.from({ length: n }, (_, i) => new Quaternion().setFromRotationMatrix(this.D[BONE[`${name}${i}`]]));
    this.chain(parent, J, name, n, standing, dirSign, radius);
    let prev = parent;
    for (let i = 0; i < n; i++) {
      const M = this.D[BONE[`${name}${i}`]], at = J[i].clone().applyMatrix4(prev);
      _q.setFromRotationMatrix(M); from[i].slerp(_q, clamp(w((i + 0.5) / n)));
      M.makeRotationFromQuaternion(from[i]); _v.copy(J[i]).applyQuaternion(from[i]);
      M.setPosition(at.x - _v.x, at.y - _v.y, at.z - _v.z);
      this.rest(M, J, i, radius(i + 1) * 0.86, -1);
      prev = M;
    }
  }

  // 마디 끝을 땅 위에 얹는다. 목표 높이로 서서히 내려가되 땅은 뚫지 않는다 (놓아주는 순간에도 튀지 않게 늘 검사)
  // drape < 0 이면 이미 섞인 자세라 뚫은 만큼만 바로잡는다
  rest(M, J, i, r, drape) {
    const a = _a.copy(J[i]).applyMatrix4(M), b = _b.copy(J[i + 1]).applyMatrix4(M);
    const L = a.distanceTo(b), g = this.ground(b.x, b.z) + r;
    const y = drape < 0 ? Math.max(b.y, g) : lift(drape > 0 ? mix(b.y, lift(a.y - L * 0.62, g), drape) : b.y, g);
    if (Math.abs(y - b.y) < 1e-5) return;
    const d = _c.subVectors(b, a), h = Math.hypot(d.x, d.z) || 1e-4;
    const dy = clamp(y - a.y, -L * 0.9, L * 0.9), nh = Math.sqrt(L * L - dy * dy);
    const nd = _d.set(d.x / h * nh, dy, d.z / h * nh).normalize();
    _q.setFromUnitVectors(d.normalize(), nd);
    // 월드 회전을 관절 위치를 중심으로 적용
    _m.makeRotationFromQuaternion(_q);
    const rp = _e.copy(a).applyQuaternion(_q);
    _m.setPosition(a.x - rp.x, a.y - rp.y, a.z - rp.z);
    M.premultiply(_m);
  }

  // foot: { x,y,z(발볼 위치, 월드), yaw, pitch(발끝 들림), meta(발등 기울기, 도), pole:[x,z] }
  limb(kind, side, body, f, poleSign) {
    const R = this.restLegs[kind + side], D = this.D;
    const hip = _a.copy(R.J[0]).applyMatrix4(body);
    const ball = _b.set(f.x, f.y, f.z);
    if (f.air > 0) { // 비행: 몸에 붙은 목표점으로 옮겨 간다 (기본자세 좌표)
      _v.set(f.local[0] * (side === 'L' ? 1 : -1), f.local[1], f.local[2]).applyMatrix4(body);
      ball.lerp(_v, f.air);
    }
    const cy = Math.cos(f.yaw * D2R), sy = Math.sin(f.yaw * D2R);
    const fwd = _c.set(sy, 0, cy);
    // 발등: 발볼에서 뒤쪽 위로
    const m = f.meta * D2R;
    const ankle = _d.copy(ball).addScaledVector(fwd, -Math.cos(m) * R.L[2]); ankle.y += Math.sin(m) * R.L[2];
    // 엉덩이-발목 2관절 IK
    const L1 = R.L[0], L2 = R.L[1];
    const to = _e.subVectors(ankle, hip); let dist = to.length();
    const maxD = (L1 + L2) * 0.995;
    if (dist > maxD) { ankle.copy(hip).addScaledVector(to, maxD / dist); to.subVectors(ankle, hip); dist = maxD; }
    const u = to.clone().multiplyScalar(1 / dist);
    // 무릎(앞) / 팔꿈치(뒤) 방향: 몸의 앞 방향을 기준으로 살짝 바깥으로 벌린다
    const pole = new Vector3((side === 'L' ? 1 : -1) * (f.splay ?? 0.25), 0.0, poleSign).transformDirection(body);
    pole.addScaledVector(u, -pole.dot(u)).normalize();
    const cosA = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    const knee = hip.clone().addScaledVector(u, L1 * cosA).addScaledVector(pole, L1 * sinA);
    // 관절 축(옆 방향): 기본 자세의 +X 와 대응
    const sideV = new Vector3().crossVectors(pole, u).multiplyScalar(-poleSign * -1).normalize();
    if (sideV.dot(_v.set(1, 0, 0).transformDirection(body)) < 0) sideV.negate();
    const dirToe = fwd.clone().multiplyScalar(Math.cos((f.pitch || 0) * D2R)); dirToe.y += Math.sin((f.pitch || 0) * D2R) - 0.19;
    const footSide = new Vector3(cy, 0, -sy);
    const set = (i, pos, dir, sd) => { frame(_m2, pos, dir, sd); D[BONE[`${kind}${side}${i}`]].multiplyMatrices(_m2, R.inv[i]); };
    set(0, hip, _v.subVectors(knee, hip).clone(), sideV);
    set(1, knee, _v.subVectors(ankle, knee).clone(), sideV);
    set(2, ankle, _v.subVectors(ball, ankle).clone(), footSide);
    set(3, ball, dirToe, footSide);
  }

  // w: { elev, sweep, twist, elbow(0..1), wrist(0..1), curl, flex, droop, roll }
  wing(side, body, w) {
    const D = this.D, s = side === 'L' ? 1 : -1, W = REST.wing;
    const rot = (axis, deg) => { // 오른쪽 날개는 거울 대칭 회전
      const q = new Quaternion().setFromAxisAngle(axis, deg * D2R);
      if (s < 0) { q.y = -q.y; q.z = -q.z; }
      return q;
    };
    const m = (a) => new Vector3(a[0] * s, a[1], a[2]);
    const sweep = w.sweep + 48 * w.elbow, elbow = -91 * w.elbow;
    const qs = rot(Z, w.elev).multiply(rot(X, -w.twist)).multiply(rot(Y, sweep));
    const hum = D[BONE[`wing${side}0`]], fore = D[BONE[`wing${side}1`]];
    this.joint(hum, body, m(W.shoulder), qs);
    const foreAxis = new Vector3(Math.cos(-27 * D2R), 0, -Math.sin(-27 * D2R));
    this.joint(fore, hum, m(W.elbow), rot(Y, elbow).multiply(rot(foreAxis, w.pron || 0)));
    W.fingers.forEach((f, k) => {
      const folded = 153 - f.aft + (k - 1.5) * 1.6 + (w.fan || 0) * (k - 1.5);
      const open = (w.open || 0) * (k - 1.2);
      let a = f.aft;
      let prev = fore;
      let pivot = W.wrist;
      for (let j = 0; j < 3; j++) {
        const inPlane = j === 0 ? mix(open, folded, w.wrist) : (w.flex || 0) - f.bend * w.wrist;
        const c = j === 0 ? (w.droop || 0) + w.curl * 0.6 : w.curl * (j === 1 ? 1.0 : 1.35);
        const ar = a * D2R, ax = new Vector3(Math.sin(ar), 0, Math.cos(ar));
        const q = rot(Y, inPlane).multiply(rot(ax, c));
        const M = D[BONE[`wing${side}f${k}${j}`]];
        this.joint(M, prev, m(pivot), q);
        prev = M;
        const b = BONES[BONE[`wingLf${k}${j}`]];
        pivot = b.tail;
        a += f.bend;
      }
    });
  }
}
const _a = new Vector3(), _b = new Vector3(), _c = new Vector3(), _d = new Vector3(), _e = new Vector3();
