// 무대에 그린 경로(점 목록)를 따라 등뼈·목·꼬리를 눕혀 관절 각도로 바꾼다.
import * as THREE from 'three';
import { BONES, BONE, NECK_N, TAIL_N, HEAD_Z } from './rig.js';
import { LAYOUT as L } from './pose.js';

const V = (p) => new THREE.Vector3(...p), DEG = 180 / Math.PI;
const FWD = ['pelvis', 'spine1', 'spine2', 'spine3', 'chest', ...Array.from({ length: NECK_N }, (_, i) => 'neck' + i), 'head'];
const BWD = Array.from({ length: TAIL_N }, (_, i) => 'tail' + i);

function look(dir, up) { const z = dir.clone().normalize(), x = new THREE.Vector3().crossVectors(up, z).normalize(), y = new THREE.Vector3().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }

// 곡선 위에서 직선 거리 d만큼 떨어진 다음 점을 찾는다(뼈 길이 유지)
function march(curve, n = 1500) { const P = curve.getPoints(n); let i = 0; return (from, d) => { while (i < P.length - 1 && P[i].distanceTo(from) < d) i++; const dir = P[i].clone().sub(from); return from.clone().addScaledVector(dir.normalize(), d); }; }

/** path: 골반에서 코끝까지, tail: 꼬리 뿌리 다음 점부터 꼬리 끝까지. ups: 구간별 위쪽 기울기 [[0~1, [x,y,z]], ...] */
export function fitSpine(pose, { path, tail, ups = [[0, [0, 1, 0]]], tailUp = [0, 1, 0] }) {
  const upAt = (u) => { let k = 0; while (k < ups.length - 2 && u > ups[k + 1][0]) k++; if (ups.length === 1) return V(ups[0][1]).normalize(); const a = ups[k], b = ups[k + 1], t = Math.min(Math.max((u - a[0]) / (b[0] - a[0]), 0), 1); return V(a[1]).lerp(V(b[1]), t).normalize(); };
  const z = (n) => BONES[BONE[n]].pos[2];
  const step = march(new THREE.CatmullRomCurve3(path.map(V), false, 'centripetal'));
  let p = V(path[0]); const Q = {}, e = new THREE.Euler();
  pose.set(path[0], L.pos[0]);
  FWD.forEach((n, i) => { const d = (i + 1 < FWD.length ? z(FWD[i + 1]) : HEAD_Z + 3.4) - z(n); const q = step(p, d); Q[n] = look(q.clone().sub(p), upAt(i / (FWD.length - 1))); p = q; });
  const put = (key, i, q) => { e.setFromQuaternion(q, 'YXZ'); pose[L[key + 'P'][0] + i] = e.x * DEG; pose[L[key + 'Y'][0] + i] = e.y * DEG; pose[L[key + 'R'][0] + i] = e.z * DEG; };
  e.setFromQuaternion(Q.pelvis, 'YXZ'); pose.set([e.x * DEG, e.y * DEG, e.z * DEG], L.rot[0]);
  const loc = (n, m) => Q[m].clone().invert().multiply(Q[n]);
  ['spine1', 'spine2', 'spine3', 'chest'].forEach((n, i) => put('spine', i, loc(n, FWD[i])));
  for (let i = 0; i < NECK_N; i++) put('neck', i, loc('neck' + i, FWD[4 + i]));
  e.setFromQuaternion(loc('head', 'neck' + (NECK_N - 1)), 'YXZ'); pose.set([e.x * DEG, e.y * DEG, e.z * DEG], L.head[0]);
  if (tail) {
    // 꼬리: 뼈의 -Z가 진행 방향
    p = V(path[0]).add(new THREE.Vector3(0, 0, z('tail0') - z('pelvis')).applyQuaternion(Q.pelvis));
    const st = march(new THREE.CatmullRomCurve3([p.clone(), ...tail.map(V)], false, 'centripetal'));
    let prev = Q.pelvis; const up = V(tailUp).normalize();
    BWD.forEach((n, i) => { const d = i + 1 < TAIL_N ? z(n) - z(BWD[i + 1]) : 1.2; const q = st(p, d); const w = look(p.clone().sub(q), up); put('tail', i, prev.clone().invert().multiply(w)); prev = w; p = q; });
  }
  return pose;
}

const mixPts = (A, B, t) => A.map((a, i) => a.map((x, k) => x + (B[i][k] - x) * t));
/**
 * 경로 자체를 섞어 만든 자세 띠. 관절 각도를 바로 섞으면 고개가 뒤집히는 큰 회전도 자연스럽게 지나간다.
 * keys: [{ u, path, ups }], base: (u) => 바탕 자세
 */
export function pathTrack(keys, base, n = 28) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n; let k = 0; while (k < keys.length - 2 && u > keys[k + 1].u) k++;
    const a = keys[k], b = keys[k + 1], t = (u - a.u) / (b.u - a.u);
    out.push(fitSpine(base(u), { path: mixPts(a.path, b.path, t), tail: a.tail, ups: a.ups.map((q, j) => [q[0], q[1].map((x, c) => x + (b.ups[j][1][c] - x) * t)]) }));
  }
  return out;
}
export function trackAt(track, u, out) { const f = Math.min(Math.max(u, 0), 1) * (track.length - 1), i = Math.min(Math.floor(f), track.length - 2), t = f - i, a = track[i], b = track[i + 1]; for (let k = 0; k < out.length; k++) out[k] = a[k] + (b[k] - a[k]) * t; return out; }
