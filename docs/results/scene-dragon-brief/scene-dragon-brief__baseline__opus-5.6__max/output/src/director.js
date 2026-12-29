// 연출: 샷 구성, 카메라, 해돋이의 빛, 노출과 심도. 모두 시간 t 의 함수.
import { Vector3 } from 'three';
import { D2R, clamp, mix, pulse, smooth, track } from './util.js';
import { U } from './gfx/common.js';
import { LAUNCH } from './dragon/acting.js';

export const DURATION = 20;
export const CUTS = [0, 4.4, 7.55, 10.5, 13.2, 16.3, 20];

// ---------------------------------------------------------------- 빛
const L = {
  el: track([[0, -4.6], [2.6, -2.1], [3.4, -0.85], [4.4, 0.65], [5.5, 1.5], [7.5, 2.6], [10.5, 4.0], [14, 5.4], [16.3, 6.4], [20, 8.8]]),
  sun: track([[3.2, [0, 0, 0]], [4.4, [1.7, 0.46, 0.11]], [5.4, [4.2, 1.55, 0.46]], [7.5, [5.7, 2.75, 1.10]], [10.5, [6.5, 3.8, 2.0]], [14, [6.8, 4.5, 2.75]], [20, [7.2, 5.3, 3.6]]]),
  zen: track([[0, [0.0045, 0.0095, 0.030]], [3, [0.010, 0.020, 0.058]], [4.6, [0.020, 0.042, 0.115]], [7.5, [0.035, 0.075, 0.19]], [12, [0.055, 0.120, 0.29]], [20, [0.085, 0.19, 0.42]]]),
  midS: track([[0, [0.030, 0.040, 0.095]], [3, [0.11, 0.085, 0.15]], [4.6, [0.30, 0.19, 0.23]], [7.5, [0.42, 0.33, 0.37]], [12, [0.42, 0.42, 0.53]], [20, [0.44, 0.55, 0.76]]]),
  midA: track([[0, [0.012, 0.020, 0.055]], [3, [0.028, 0.038, 0.090]], [4.6, [0.060, 0.068, 0.15]], [7.5, [0.11, 0.125, 0.24]], [12, [0.17, 0.21, 0.36]], [20, [0.23, 0.31, 0.50]]]),
  horS: track([[0, [0.34, 0.115, 0.045]], [3, [0.95, 0.34, 0.10]], [4.6, [1.9, 0.80, 0.24]], [7.5, [2.3, 1.18, 0.46]], [12, [2.2, 1.26, 0.56]], [20, [1.75, 1.10, 0.58]]]),
  horA: track([[0, [0.022, 0.026, 0.060]], [3, [0.060, 0.050, 0.095]], [4.6, [0.15, 0.105, 0.17]], [7.5, [0.26, 0.20, 0.28]], [12, [0.44, 0.32, 0.37]], [16.2, [0.52, 0.38, 0.40]], [20, [0.50, 0.44, 0.50]]]),
  glow: track([[0, [0.25, 0.07, 0.02]], [3, [1.2, 0.38, 0.09]], [4.6, [3.4, 1.3, 0.36]], [7.5, [4.2, 2.0, 0.72]], [12, [4.0, 2.05, 0.80]], [20, [3.6, 1.90, 0.76]]]),
  belt: track([[0, [0.02, 0.012, 0.03]], [3, [0.09, 0.04, 0.07]], [4.6, [0.18, 0.085, 0.11]], [7.5, [0.20, 0.10, 0.12]], [12, [0.24, 0.12, 0.12]], [16.2, [0.26, 0.13, 0.12]], [20, [0.10, 0.05, 0.05]]]),
  bounce: track([[0, [0.010, 0.014, 0.032]], [3, [0.035, 0.032, 0.058]], [4.6, [0.10, 0.075, 0.10]], [7.5, [0.24, 0.17, 0.17]], [12, [0.36, 0.29, 0.28]], [20, [0.44, 0.40, 0.42]]]),
  cirrus: track([[0, [0.10, 0.035, 0.035]], [3, [0.75, 0.22, 0.14]], [4.6, [1.5, 0.55, 0.28]], [7.5, [1.7, 0.85, 0.50]], [12, [1.6, 1.05, 0.75]], [20, [1.4, 1.15, 1.0]]]),
  stars: track([[0, 0.9], [2, 0.6], [4.4, 0.10], [6, 0]]),
  disc: track([[3, 26], [5, 52], [12, 80]]),
  // 이 높이보다 위에만 햇빛이 닿는다: 첫 빛이 봉우리 끝에서 아래로 흘러내린다
  line: track([[3.3, 9], [4.4, 2.6], [5.35, 1.15], [6.0, 0.2], [7.0, -2], [8.6, -30], [10.4, -140]]),
};

// ---------------------------------------------------------------- 카메라
const V = (x, y, z) => new Vector3(x, y, z);
const CAM5 = track([[15.5, [-6.5, 1, 23, 60]], [16.3, [-7, 8.5, 19, 56]], [17.2, [-8.5, 22, 10, 47]], [18.2, [-6, 38.5, -8, 37]], [19.2, [-2, 47.5, -22, 27]], [20, [-1, 50.5, -30, 24]], [21.5, [0, 53, -40, 22]]]); // 양 끝 열쇠는 화면 밖: 컷에서 이미 움직이고 있고, 끝에서도 멈추지 않는다
const nz = (t, k) => Math.sin(t * 1.31 + k) * 0.55 + Math.sin(t * 2.73 + k * 2.1) * 0.30 + Math.sin(t * 5.1 + k * 3.7) * 0.15;
const tmp = V(0, 0, 0);

// 샷마다 노출을 따로 잡는다 (컷 경계는 계단)
const EXPOSURE = track([[0, 2.5], [3.0, 1.55], [4.39, 0.92], [4.4, 1.25], [5.6, 0.86], [7.54, 0.72], [7.55, 0.70], [10.49, 0.62], [10.5, 0.58], [13.19, 0.50], [13.2, 0.62], [16.29, 0.56], [16.3, 0.45], [18.0, 0.40], [19.2, 0.30], [20, 0.27]]);

export class Director {
  constructor() { this.pos = V(0, 0, 0); this.tgt = V(0, 0, 0); this.sunDir = V(0, 0, -1); }

  shot(t) { let i = 0; while (i < CUTS.length - 2 && t >= CUTS[i + 1]) i++; return i; }

  camera(t, dragon) {
    const i = this.shot(t), u = clamp((t - CUTS[i]) / (CUTS[i + 1] - CUTS[i])), p = this.pos, g = this.tgt;
    const c = { fov: 36, roll: 0, near: 0.5, far: 30000, focus: 60, aperture: 0, maxBlur: 10, shake: 0, hand: 0.10 };
    const H = dragon.headPos;
    if (i === 0) { // 구름 위 봉우리로 다가가며 솟아오른다: 능선인 줄 알았던 것이 용이다
      const e = 0.30 * u + 0.70 * smooth(-0.12, 1.12, u);
      p.set(mix(3, -18, e), mix(2.2, 11.5, e * e * 0.4 + e * 0.6), mix(104, 35, e)); g.set(mix(5, -0.5, e), mix(2.6, 1.4, e), mix(-5, -4, e)); c.fov = mix(27, 37, e); c.near = 2; c.hand = 0.05;
    } else if (i === 1) { // 눈
      const E = dragon.eyePos, e = smooth(0, 1, u) * 0.6 + u * 0.4, yaw = (298 + mix(4, -9, e)) * D2R, hx = Math.sin(yaw), hz = Math.cos(yaw), rx = -Math.cos(yaw), rz = Math.sin(yaw), d = mix(3.5, 2.0, e);
      p.set(E.x + rx * d + hx * d * 0.46, E.y + mix(0.62, 0.30, e), E.z + rz * d + hz * d * 0.46); g.set(E.x + hx * mix(0.30, 0.08, e), E.y - 0.03, E.z + hz * mix(0.30, 0.08, e)); c.fov = 27; c.near = 0.2; c.far = 20000; c.focus = p.distanceTo(E) - 0.12; c.aperture = 46; c.maxBlur = 20; c.hand = 0.10; c.roll = mix(-1.5, 0.5, e);
    } else if (i === 2) { // 벼랑 끝 바위 너머로, 고개를 들고 일어선다
      const e = smooth(-0.1, 1, u), k = smooth(2.0, 13.0, H.y); p.set(mix(-20, -27, e), mix(1.9, 3.2, e), mix(-13.5, -11, e));
      g.set(mix(-1.5, 0.5, k), mix(2.7, 7.5, k), mix(-2.5, -1.5, k)); c.fov = mix(38, 48, k); c.focus = p.distanceTo(H); c.aperture = 2.5; c.maxBlur = 4; c.near = 0.4;
    } else if (i === 3) { // 역광 속에서 날개가 열린다
      const e = smooth(0, 1, u) * 0.5 + u * 0.5;
      p.set(mix(-14.5, -18, e), mix(3.2, 5.6, e), mix(29, 36, e)); g.set(1, mix(8.0, 11.2, smooth(0.05, 0.85, u)), -4); c.fov = mix(45, 50, e); c.near = 0.6;
    } else if (i === 4) { // 벼랑 아래에서 포효와 도약을 올려다본다
      const e = smooth(-0.1, 1, u), k = smooth(LAUNCH - 0.05, 16.3, t), B = dragon.chestPos;
      p.set(mix(-20.5, -18.5, e), mix(-1.6, -2.6, e), mix(-29.5, -31.5, e)); g.set(1.0, 8.8, -3.0).lerp(tmp.set(0, 7.4, -4), smooth(13.9, 14.75, t)).lerp(tmp.set(B.x, B.y + 1.5, B.z - 3), smooth(0.0, 0.42, k));
      c.fov = mix(mix(55, 47, smooth(13.6, 14.8, t)), 60, smooth(0.0, 0.75, k)); c.shake = 0.45 * pulse(13.2, 13.35, 13.85, 14.2, t) + 1.0 * pulse(LAUNCH, LAUNCH + 0.12, 15.5, 16.3, t); c.near = 0.5; c.roll = -2.5 * k;
    } else { // 함께 떠올라 해를 가로지르는 활공까지
      const q = CAM5(t), B = dragon.chestPos, k = smooth(18.45, 19.35, t); p.set(q[0], q[1], q[2]);
      tmp.copy(p).addScaledVector(U.uSunDir.value, 105); g.copy(B); g.y -= mix(5, 1.0, smooth(16.3, 18.0, t)); g.lerp(tmp, k * 0.72); c.fov = q[3]; c.near = 1; c.shake = 0.22 * (1 - smooth(0, 0.3, u)); c.hand = 0.06;
    }
    // 손으로 든 듯한 미세한 흔들림과 충격
    const s = c.shake, hh = c.hand; const f = t * 22;
    g.x += (nz(t * 0.8, i) * hh + s * 0.35 * Math.sin(f * 1.1 + 1)) * p.distanceTo(g) * 0.012; g.y += (nz(t * 0.9, i + 5) * hh + s * 0.45 * Math.sin(f * 1.37)) * p.distanceTo(g) * 0.012; c.roll += nz(t * 0.6, i + 9) * hh * 1.2 + s * 0.5 * Math.sin(f * 0.9 + 2);
    c.shot = i; c.pos = p; c.target = g; return c;
  }

  light(t) {
    const el = L.el(t) * D2R; this.sunDir.set(0, Math.sin(el), -Math.cos(el)); U.uSunDir.value.copy(this.sunDir);
    const set = (u, tr) => { const v = tr(t); U[u].value.setRGB(Math.max(v[0], 0), Math.max(v[1], 0), Math.max(v[2], 0)); };
    set('uSunCol', L.sun); set('uZen', L.zen); set('uMidS', L.midS); set('uMidA', L.midA); set('uHorS', L.horS); set('uHorA', L.horA); set('uGlow', L.glow); set('uBelt', L.belt); set('uBounce', L.bounce); set('uCirrus', L.cirrus);
    U.uStars.value = L.stars(t); U.uSunDisc.value = L.disc(t); U.uSunLine.value.set(L.line(t), 0.28); U.uSunR.value = mix(0.0165, 0.034, smooth(17.2, 19.2, t)); // 망원으로 당길수록 해가 커진다
  }

  look(t, cam) {
    const i = cam.shot;
    const base = EXPOSURE(t);
    return {
      exposure: base, bloom: 0.085, bloomSpread: 0.62, vignette: i === 1 ? 0.55 : 0.42, sat: 1.10, contrast: 0.20, grain: 0.030,
      rays: [0.50, 0, 0, 0.55, 0, 0.50][i] * smooth(3.0, 4.4, t), streak: [0.35, 0, 0, 0.22, 0, 0.22][i] * smooth(3.2, 4.4, t),
      rayCol: U.uGlow.value, glitter: [0.8, 0.5, 0.55, 1, 0.12, 0][i], aperture: cam.aperture, focus: cam.focus, maxBlur: cam.maxBlur,
      fade: smooth(0, 0.9, t) * (1 - smooth(19.45, 19.96, t)),
    };
  }

  // 그림자 지도를 맞출 영역
  shadowBox(t, dragon, i) {
    const B = dragon.chestPos;
    if (i === 1) return { c: dragon.headPos.clone().add(V(1.5, 0, 1.0)), r: 9 };
    if (i === 0) return { c: V(3, -10, 0), r: 46 };
    if (i === 2) return { c: V(0, 4, 0), r: 22 };
    if (i === 3) return { c: V(0, 7, 2), r: 33 };
    return { c: V(mix(0, B.x, smooth(15, 15.6, t)), mix(4, B.y, smooth(15, 15.6, t)), mix(0, B.z, smooth(15, 15.6, t))), r: 34 };
  }
}
