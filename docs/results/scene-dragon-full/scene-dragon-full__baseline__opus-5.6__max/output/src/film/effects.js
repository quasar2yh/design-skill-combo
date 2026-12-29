// 입자가 태어날 자리 정하기: 그 순간의 용 자세를 실제로 풀어, 빠르게 움직인 비늘과 날개막에서 서리가 떨어지게 한다
import * as THREE from 'three';
import { BONE, HEAD_Z, sampleBody } from '../dragon/rig.js';
import { spineWeights } from '../dragon/keratin.js';
import { mix, sstep } from './ease.js';

const V = () => new THREE.Vector3();
// 숏마다 입자 시계를 따로 둔다(숏 4는 0.4배속)
export const clock = { 1: (t) => t, 3: (t) => t, 4: (t) => 100 + (t - 12) * 0.4, 5: (t) => 200 + t };

export function seedParticles(film, P) {
  const d = film.s.dragon, rig = d.rig; let s = 991; const R = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rr = (a, b) => a + (b - a) * R(), tb = new Float64Array(4), a = V(), out = V();
  // 몸통 표면의 점 하나(휴식 자세에서 고른 뒤 뼈를 따라 옮긴다)
  const spot = (z0, z1, spread) => { const z = rr(z0, z1), g = rr(-spread, spread); sampleBody(z, tb); return { x: Math.sin(g) * tb[1], y: tb[0] + Math.cos(g) * (Math.cos(g) > 0 ? tb[2] : tb[3]), z, w: spineWeights(z) }; };
  const where = (p, o) => { o.set(0, 0, 0); for (const [b, w] of p.w) o.addScaledVector(rig.point(b, p.x, p.y, p.z, a), w); return o; };
  const nose = (o, x = 0.16, y = 0.12, z = 3.15) => rig.point(BONE.head, x, y, HEAD_Z + z, o);

  // 움직인 만큼 떨어뜨리기: at(시각)이 자세를 풀고, 점들의 속도에 비례해 태어난다
  const shed = (t0, t1, dt, at, clk, get, n, rate, cap, size, life) => {
    const prev = Array.from({ length: n }, V), dtc = clk(t0 + dt) - clk(t0);
    for (let t = t0, k = 0; t <= t1; t += dt, k++) {
      at(t);
      for (let i = 0; i < n; i++) {
        get(i, out); const p = prev[i], vx = (out.x - p.x) / dtc, vy = (out.y - p.y) / dtc, vz = (out.z - p.z) / dtc, sp = Math.hypot(vx, vy, vz); p.copy(out);
        if (k && R() < Math.min(sp, cap) * rate) { const j = 0.35; P.frost([out.x + rr(-0.06, 0.06), out.y + rr(-0.06, 0.06), out.z + rr(-0.06, 0.06)], clk(t) - R() * dtc, [vx * 0.55 + rr(-j, j), vy * 0.4 + rr(-j, j), vz * 0.55 + rr(-j, j)], rr(...life), size[0] + (size[1] - size[0]) * R() ** 2, R(), rr(0.6, 1.6)); }
      }
    }
  };

  // 숏 1: 콧김. 숨을 내쉬는 2.1초부터 옅게
  film.pose1(0); for (let t = 2.15; t < 4.2; t += 0.09) for (const sd of [1, -1]) { nose(out, 0.17 * sd); const k = Math.sin(((t - 2.15) / 2.05) * Math.PI); P.mist([out.x, out.y, out.z], t, [rr(0.9, 1.5) * (0.5 + k), rr(-0.15, 0.15), rr(0.1, 0.5)], rr(1.1, 1.7), 0.08, rr(0.5, 0.95), 0.10 + 0.13 * k, R()); }

  // 숏 3: 고개를 드는 동안 목과 등에서 서리가 흘러내린다
  { const S = Array.from({ length: 420 }, () => spot(1.5, 13.2, 2.3)); shed(8.05, 11.5, 0.05, (t) => film.pose3(t, false), clock[3], (i, o) => where(S[i], o), S.length, 0.032, 2.4, [0.014, 0.036], [0.9, 2.4]); }
  // 해를 보며 내쉬는 숨
  for (let t = 10.45; t < 11.95; t += 0.05) { film.pose3(t, false); const k = Math.sin(Math.min((t - 10.45) / 1.6, 1) * Math.PI); nose(out, rr(-0.2, 0.2), rr(-0.35, 0), 3.0); nose(a, 0, -0.25, 5.0).sub(out).normalize(); P.mist([out.x, out.y, out.z], t, [a.x * rr(3.5, 6) * (0.4 + k), a.y * 4 * k + rr(-0.3, 0.3), a.z * rr(3.5, 6) * (0.4 + k)], rr(1.0, 1.7), 0.14, rr(0.9, 1.7), 0.10 + 0.16 * k, R()); }

  // 숏 4: 날개를 펴는 순간 막과 팔에서 서리가 흩날린다
  { const n = 460, id = Array.from({ length: n }, () => Math.floor(R() * (d.wings.mPos.length / 3))), M = d.wings.mPos; shed(12.0, 15.6, 0.06, (t) => film.pose4(t), clock[4], (i, o) => o.set(M[id[i] * 3], M[id[i] * 3 + 1], M[id[i] * 3 + 2]), n, 0.0052, 14, [0.014, 0.058], [0.7, 1.9]); }
  { const S = Array.from({ length: 200 }, () => spot(-3, 13, 2.2)); shed(12.0, 14.6, 0.10, (t) => film.pose4(t, false), clock[4], (i, o) => where(S[i], o), S.length, 0.014, 5, [0.010, 0.046], [0.7, 1.7]); }

  // 숏 5: 박차고 오르며 정상의 눈가루가 사방으로 터진다
  const c5 = clock[5];
  for (let i = 0; i < 1500; i++) { const g = R() * 6.283, r = 0.8 + 6.4 * Math.sqrt(R()), t = rr(16.46, 16.86) + r * 0.012, v = rr(5, 19) * (1 - 0.3 * R()); P.frost([Math.cos(g) * r, 0.25 + R() * 0.4 - Math.max(r - 6.3, 0) * 0.6, Math.sin(g) * r * 0.9 + 0.4], c5(t), [Math.cos(g) * v, rr(1.0, 7.5), Math.sin(g) * v], rr(0.9, 2.5), rr(0.03, 0.10), R(), rr(0.6, 1.7)); }
  for (let i = 0; i < 110; i++) { const g = (i / 110) * 6.283 + rr(-0.1, 0.1), r = rr(1.5, 7.2), v = rr(7, 26), t = rr(16.46, 16.92) + r * 0.012; P.mist([Math.cos(g) * r, rr(0.3, 1.0) - Math.max(r - 6, 0) * 0.8, Math.sin(g) * r * 0.9 + 0.4], c5(t), [Math.cos(g) * v, rr(-1.5, 7.5) * (1 - r / 12), Math.sin(g) * v * 0.9], rr(0.9, 2.1), rr(0.5, 1.1), rr(2.2, 5.6), rr(0.10, 0.30), R()); }
  { const S = Array.from({ length: 260 }, () => spot(-14, 13, 2.6)); shed(16.3, 17.4, 0.05, (t) => film.pose5(t, false), c5, (i, o) => where(S[i], o), S.length, 0.012, 16, [0.04, 0.10], [0.6, 1.6]); }
  // 날개 끝: 기울여 돌 때 아래쪽 끝이 구름을 갈라 물보라처럼 일으키고, 크게 내려칠 때 양 끝에 소용돌이 실이 남는다
  const tip = (sd, o) => o.copy(d.wings.F[sd][0][30]);
  for (let t = 17.14; t < 17.92; t += 0.011) { film.pose5(t); tip(1, out); const k = sstep(17.12, 17.32, t) * (1 - sstep(17.74, 17.92, t)); P.mist([out.x + rr(-0.5, 0.5), Math.min(out.y, -6.5) + rr(-1.0, 0.6), out.z + rr(-0.6, 0.6)], c5(t), [rr(-5, 1), rr(3, 9) * k, rr(-3, 4)], rr(1.0, 1.9), rr(0.5, 0.9), rr(2.4, 4.4), 0.42 * k, R()); }
  for (let t = 18.03; t < 18.42; t += 0.0055) { film.pose5(t); const k = Math.sin(((t - 18.03) / 0.39) * Math.PI); for (const sd of [0, 1]) { tip(sd, out); P.mist([out.x, out.y, out.z], c5(t), [rr(-0.5, 0.5), rr(-1.5, 0.2), rr(-0.5, 0.5)], rr(0.7, 1.1), 0.45, rr(0.9, 1.5), 0.13 * k, R()); } }
  P.build();
}
