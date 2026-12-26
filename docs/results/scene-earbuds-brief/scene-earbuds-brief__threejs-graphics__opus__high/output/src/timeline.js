// 결 버즈 2 — 20 s analytic timeline. evaluate(t) is a pure function of time: any frame is reproducible
// (?t=12.5 freezes a frame). Shots:
//   S1 0.0–5.2   macro: single bud, light sweep across grille and ceramic, slow pull-back
//   S2 5.2–10.6  pair floating, counter-rotating; camera cranes down to reveal the case (lid opens)
//   S3 10.6–15.0 buds descend and seat in the open case, LED breathes
//   S4 15.0–20.0 hero turntable on pedestal, title + tagline, fade to black → seamless loop
import * as THREE from 'three';
import { CASE } from './geometry.js';

export const DURATION = 20;
export const SHOTS = [
  { name: 'S1 매크로', start: 0 }, { name: 'S2 페어 플로팅', start: 5.2 },
  { name: 'S3 케이스 안착', start: 10.6 }, { name: 'S4 히어로', start: 15.0 },
];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (t, a, b) => clamp((t - a) / (b - a));
const sstep = (x) => x * x * (3 - 2 * x);
const sstep5 = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
const bump = (t, a, b, c, d) => sstep(range(t, a, b)) * (1 - sstep(range(t, c, d)));

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function sph(target, r, az, el) {
  return V(target.x + r * Math.cos(el) * Math.sin(az), target.y + r * Math.sin(el), target.z + r * Math.cos(el) * Math.cos(az));
}
const E = new THREE.Euler(); const Q = (x, y, z) => new THREE.Quaternion().setFromEuler(E.set(x, y, z, 'YXZ'));

const P1 = V(0, 9.0, 0);       // S1 hover point
const C2 = V(0, 8.4, 0);       // S2 pair hover centre
const SEAT = [V(-CASE.budX, CASE.seatY, 0), V(CASE.budX, CASE.seatY, 0)];
const SEAT_Q = [new THREE.Quaternion(), new THREE.Quaternion()];
const T_DESCEND = [10.55, 13.55];

function floatPose(i, t) { // S2 floating pose for bud i (0 = A left, unmirrored; 1 = B right, mirrored)
  const s = i === 0 ? -1 : 1;
  const k = t - 5.2;
  const pos = V(C2.x + s * 1.35, C2.y + 0.14 * Math.sin(0.9 * t + i * 2.0), C2.z - s * 0.3);
  const q = Q(0.10 * Math.sin(0.6 * t + i), s * (0.55 + 0.18 * k), s * 0.12);
  return { pos, q };
}

function camS1(t) {
  const e = easeSine(range(t, 0, 5.2));
  const target = V(P1.x - 0.1, P1.y + lerp(0.10, -0.75, e), P1.z);
  return { pos: sph(target, lerp(3.3, 6.4, e), lerp(0.45, -0.05, e), lerp(0.26, 0.06, e)), target, fov: 28 };
}
function camS2(t) {
  const e = easeSine(range(t, 5.2, 10.6));
  const target = V(C2.x, C2.y - 0.75, C2.z);
  return { pos: sph(target, lerp(9.6, 8.9, e), lerp(-0.32, 0.12, e), lerp(0.10, 0.06, e)), target, fov: 30 };
}
function camS3(t) {
  const e = easeIO(range(t, 9.3, 15.0));
  const centre = V(0, lerp(4.4, 2.8, e), 0);
  const pos = sph(centre, lerp(16.5, 14.6, e), lerp(0.34, 0.18, e), lerp(0.40, 0.30, e));
  const fwd = centre.clone().sub(pos).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, V(0, 1, 0)).normalize();
  const shift = 2.1 * sstep(range(t, 10.6, 13.2)); // slide product right to open a copy column
  return { pos, target: centre.clone().addScaledVector(right, -shift), fov: 30 };
}
function camS4(t) {
  const e = easeSine(range(t, 15.0, 20.0));
  const centre = V(0, 2.1, 0);
  const pos = sph(centre, lerp(18.0, 16.4, e), lerp(0.62, 0.42, e), lerp(0.10, 0.145, e));
  const fwd = centre.clone().sub(pos).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, V(0, 1, 0)).normalize();
  return { pos, target: centre.clone().addScaledVector(right, -2.6), fov: 28 };
}
function blendCam(a, b, w) {
  return { pos: a.pos.clone().lerp(b.pos, w), target: a.target.clone().lerp(b.target, w), fov: lerp(a.fov, b.fov, w) };
}

export function evaluate(t) {
  const out = { t, shot: 0 };
  out.shot = t < 5.2 ? 0 : t < 10.6 ? 1 : t < 15 ? 2 : 3;

  // ── camera
  if (t < 5.2) out.cam = camS1(t);
  else if (t < 15) out.cam = blendCam(camS2(t), camS3(t), sstep5(range(t, 9.3, 11.8)));
  else out.cam = camS4(t);

  // ── buds
  const buds = [];
  for (let i = 0; i < 2; i++) {
    let pos, q, visible = true;
    if (t < 5.2) {
      if (i === 0) { visible = false; pos = V(0, -50, 0); q = new THREE.Quaternion(); }
      else { pos = V(P1.x, P1.y + 0.06 * Math.sin(t * 1.1), P1.z); q = Q(0.10, -1.39 + 0.18 * t, 0.06); }
    } else if (t < T_DESCEND[0]) {
      ({ pos, q } = floatPose(i, t));
    } else if (t < T_DESCEND[1] + 0.001 && t < 15) {
      const p0 = floatPose(i, T_DESCEND[0]);
      const u = sstep5(range(t, T_DESCEND[0] + i * 0.18, T_DESCEND[1] - (1 - i) * 0.12));
      const c1 = p0.pos.clone().add(V(0, -0.4, 0));
      const c2 = SEAT[i].clone().add(V(0, 2.6, 0));
      pos = new THREE.Vector3()
        .addScaledVector(p0.pos, (1 - u) ** 3).addScaledVector(c1, 3 * (1 - u) ** 2 * u)
        .addScaledVector(c2, 3 * (1 - u) * u * u).addScaledVector(SEAT[i], u ** 3);
      q = p0.q.clone().slerp(SEAT_Q[i], sstep(clamp(u * 1.15)));
    } else { pos = SEAT[i].clone(); q = SEAT_Q[i].clone(); }
    buds.push({ pos, q, visible });
  }
  out.buds = buds;

  // ── case / turntable
  out.lid = t < 15 ? easeIO(range(t, 9.6, 11.3)) * 1.95 : 1.95;
  out.turntable = t < 15 ? 0 : -0.55 + 0.12 * (t - 15);
  out.led = t < 15 ? bump(t, 13.6, 13.9, 14.3, 14.9) * 6.0 : 1.2 * (1 - range(t, 18.8, 19.6));

  // ── lighting rig focus & sweeps
  const fS3 = V(0, 3.0, 0), fS4 = V(0, 2.1, 0);
  if (t < 5.2) out.focus = P1.clone();
  else if (t < 15) out.focus = C2.clone().lerp(fS3, sstep5(range(t, 9.3, 11.8)));
  else out.focus = fS4;
  out.sweepX = t < 5.2 ? lerp(-7, 7, easeIO(range(t, 0.4, 4.4)))
    : t < 15 ? lerp(-8, 8, easeIO(range(t, 11.8, 14.8)))
    : lerp(-9, 9, easeIO(range(t, 15.6, 18.8)));
  out.sweepI = t < 5.2 ? bump(t, 0.3, 1.0, 3.8, 4.8) : t < 15 ? bump(t, 11.6, 12.2, 14.2, 14.9) : bump(t, 15.4, 16.0, 18.4, 19.2);
  out.envRot = -0.8 + 0.22 * t;
  out.envInt = [0.42, 0.5, 0.58, 0.62][out.shot];

  // ── black dip: loop in/out and two soft cuts
  const dip = (c, w) => 1 - sstep(range(Math.abs(t - c), 0, w));
  out.fade = Math.max(1 - sstep(range(t, 0, 1.3)), sstep(range(t, 19.0, 19.85)), dip(5.2, 0.32), dip(15.0, 0.36));
  return out;
}

// On-screen copy (Korean). in/out in seconds; class picks the typographic role.
export const COPY = [
  { id: 's1', cls: 'line serif', pos: 'lowleft', in: 1.4, out: 4.75, text: '소리에도, 결이 있다.' },
  { id: 's2e', cls: 'eyebrow', pos: 'right', in: 6.0, out: 9.6, text: '적응형 노이즈 캔슬링' },
  { id: 's2', cls: 'line serif', pos: 'right2', in: 6.35, out: 9.6, text: '더 깊은 고요,<br>더 섬세한 소리.' },
  { id: 's3', cls: 'line serif', pos: 's3a', in: 12.1, out: 14.75, text: '여는 순간, 바로 연결.' },
  { id: 's3s', cls: 'eyebrow', pos: 's3b', in: 12.45, out: 14.75, text: '최대 36시간 재생 · 무선 충전' },
  { id: 'title', cls: 'title', pos: 'heroTitle', in: 15.75, out: 19.4, text: '결 버즈 2' },
  { id: 'rule', cls: 'rule', pos: 'heroRule', in: 16.2, out: 19.4, text: '' },
  { id: 'tag', cls: 'line serif', pos: 'heroTag', in: 16.6, out: 19.4, text: '소리의 결을 입다.' },
  { id: 'foot', cls: 'eyebrow', pos: 'heroFoot', in: 17.3, out: 19.4, text: '새로운 결 버즈 2 · 지금 만나보세요' },
];
