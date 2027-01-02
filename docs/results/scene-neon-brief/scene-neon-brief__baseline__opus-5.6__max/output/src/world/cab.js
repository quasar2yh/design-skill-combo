// 비행 택시. 앞은 -z. 배에는 아래에서 읽히도록 '빈차' 표시등이 붙어 있다.
import * as THREE from 'three';
import { Builder, M, fillet, xf } from '../core/geom.js';
import { lerp } from '../core/rng.js';
import { additive } from './city.js';

export const LAMP_FREE = 7; // 골목 전력과 상관없는 등
export const CAB_SIGN = 8;

export function buildCab(Mt, toGeometry) {
  const B = new Builder(1 << 13), L = new Builder(1 << 11);
  const paint = { m: M.METAL, c: [0.78, 0.24, 0.035], rough: 0.62, metal: 0.1, bump: 0.5 };
  const dark = { m: M.METAL, c: [0.07, 0.075, 0.085], rough: 0.8, metal: 0.4, bump: 0.6 };
  const gun = { m: M.METAL, c: [0.26, 0.27, 0.29], rough: 0.8, metal: 0.7 };
  const glass = { m: M.METAL, c: [0.012, 0.016, 0.02], rough: 0.14, metal: 0, bump: 0 };

  // ───────── 아래 차체
  const sec = (z, w, y0, y1) => {
    const h = y1 - y0;
    const half = [[w * 0.7, y0], [w * 0.92, y0 + h * 0.1], [w, y0 + h * 0.34], [w * 0.99, y0 + h * 0.72], [w * 0.95, y1 - h * 0.06], [w * 0.84, y1]];
    const r = half.map(([x, y]) => [x, y, z]);
    const l = half.slice().reverse().map(([x, y]) => [-x, y, z]);
    return [...r, ...l];
  };
  const S = [
    [-2.56, 0.5, 0.27, 0.4], [-2.53, 0.78, 0.2, 0.47], [-2.38, 0.9, 0.13, 0.55], [-1.9, 1.0, 0.04, 0.63], [-1.1, 1.05, 0, 0.71],
    [0, 1.07, 0, 0.75], [1.2, 1.07, 0, 0.77], [2.1, 1.02, 0.05, 0.79], [2.42, 0.95, 0.14, 0.77], [2.52, 0.86, 0.22, 0.7], [2.55, 0.6, 0.3, 0.6],
  ].map((a) => sec(...a));
  B.loft(S, paint);
  // 앞뒤 마감
  B.cbox([0, 0.335, -2.545], [0.5, 0.06, 0.02], dark);
  B.cbox([0, 0.45, 2.53], [0.62, 0.15, 0.03], dark);

  // ───────── 객실: 검은 유리
  const cab = (z, yt, wb, wt) => {
    const y0 = 0.68;
    return [[wb, y0, z], [lerp(wb, wt, 0.5) + 0.02, lerp(y0, yt, 0.55), z], [wt, yt - 0.03, z], [wt * 0.86, yt, z], [-wt * 0.86, yt, z], [-wt, yt - 0.03, z], [-lerp(wb, wt, 0.5) - 0.02, lerp(y0, yt, 0.55), z], [-wb, y0, z]];
  };
  B.loft([cab(-1.24, 0.72, 0.86, 0.84), cab(-0.42, 1.27, 0.94, 0.68), cab(0.1, 1.33, 0.96, 0.69), cab(0.95, 1.31, 0.95, 0.68), cab(1.72, 0.79, 0.9, 0.82)], glass);
  // 지붕판과 기둥
  B.cbox([0, 1.325, 0.27], [0.62, 0.02, 0.72], { ...paint, bevel: 0.015 });
  for (const s of [-1, 1]) {
    const o = { ...paint, c: [0.6, 0.18, 0.03] };
    B.tube([[s * 0.86, 0.72, -1.22], [s * 0.69, 1.27, -0.42]], 0.028, 6, o);
    B.tube([[s * 0.69, 1.27, -0.42], [s * 0.7, 1.31, 0.1], [s * 0.69, 1.29, 0.95]], 0.03, 6, o);
    B.tube([[s * 0.69, 1.29, 0.95], [s * 0.84, 0.78, 1.72]], 0.034, 6, o);
    B.tube([[s * 0.955, 0.72, 0.3], [s * 0.71, 1.3, 0.3]], 0.026, 6, o);
    // 문 틈, 손잡이, 옆구리 띠
    for (const z of [-0.62, 0.32, 1.2]) B.cbox([s * 1.063, 0.42, z], [0.008, 0.3, 0.008], dark);
    for (const z of [0.16, 1.05]) B.cbox([s * 1.075, 0.6, z], [0.014, 0.016, 0.07], gun);
    B.cbox([s * 1.066, 0.27, 0.15], [0.02, 0.045, 1.35], { ...dark, bevel: 0.01 });
    // 거울 대신 카메라 팔
    B.tube([[s * 0.92, 0.8, -0.95], [s * 1.16, 0.86, -0.98]], 0.014, 5, dark);
    B.cbox([s * 1.18, 0.87, -0.96], [0.04, 0.035, 0.06], { ...dark, bevel: 0.01 });
  }
  // 지붕 표시등
  B.cbox([0, 1.375, 0.25], [0.33, 0.03, 0.14], dark);
  B.cbox([0, 1.47, 0.25], [0.31, 0.075, 0.115], { ...paint, c: [0.7, 0.5, 0.2], rough: 0.5, bevel: 0.02 });
  const sign = (z, s) => {
    const w = 0.27, h = 0.06, y = 1.47;
    const p = s > 0 ? [[-w, y - h, z], [w, y - h, z], [w, y + h, z], [-w, y + h, z]] : [[w, y - h, z], [-w, y - h, z], [-w, y + h, z], [w, y + h, z]];
    L.quad(p[0], p[1], p[2], p[3], { c: [1, 0.05, 0.025], glow: 0.55, m: CAB_SIGN }, [[0.28, 0.22], [0.72, 0.22], [0.72, 0.78], [0.28, 0.78]]);
  };
  sign(0.25 + 0.118, 1);
  sign(0.25 - 0.118, -1);

  // ───────── 배면: 사람들이 올려다보는 쪽
  B.cbox([0, -0.03, 0], [0.36, 0.05, 2.15], { ...dark, bevel: 0.02 });
  for (let i = 0; i < 9; i++) {
    const z = -1.0 + i * 0.25;
    for (const s of [-1, 1]) B.cbox([s * 0.56, -0.012, z], [0.16, 0.022, 0.085], { ...gun, c: [0.16, 0.165, 0.175], bevel: 0.01 });
  }
  for (const s of [-1, 1]) {
    B.tube(fillet([[s * 0.42, -0.04, -1.9], [s * 0.42, -0.06, -0.9], [s * 0.78, -0.06, -0.55], [s * 0.78, -0.06, 0.6], [s * 0.42, -0.06, 0.95], [s * 0.42, -0.04, 1.9]], 0.12), 0.028, 6, gun);
    B.tube([[s * 0.9, -0.02, -0.9], [s * 0.9, -0.02, 0.9]], 0.04, 7, { ...dark, c: [0.1, 0.1, 0.11] });
    // 접이식 착륙 다리
    B.cbox([s * 0.6, -0.075, -0.05], [0.05, 0.03, 0.95], { ...gun, bevel: 0.015 });
    for (const z of [-0.8, 0.75]) B.cbox([s * 0.6, -0.04, z], [0.035, 0.05, 0.06], dark);
  }
  B.cbox([0, -0.06, 1.35], [0.3, 0.05, 0.36], { ...gun, c: [0.14, 0.14, 0.15], bevel: 0.02 });
  for (let i = 0; i < 6; i++) B.cbox([0, -0.115, 1.1 + i * 0.1], [0.26, 0.012, 0.018], dark);

  // 네 귀퉁이 추진기
  const pods = [];
  for (const s of [-1, 1]) for (const z of [-1.62, 1.62]) {
    const c = [s * 0.8, 0, z];
    pods.push(c);
    B.lathe([[0.3, -0.13], [0.4, -0.15], [0.45, -0.1], [0.46, 0.06], [0.42, 0.3]], 26, { ...dark, c: [0.12, 0.125, 0.135], xf: xf(c) });
    B.lathe([[0.3, 0.1], [0.3, -0.13]], 26, { ...gun, c: [0.2, 0.2, 0.21], xf: xf(c) });
    B.cyl([c[0], -0.02, c[2]], [c[0], -0.01, c[2]], 0.31, 0.31, 24, { ...dark, c: [0.03, 0.03, 0.035] });
    B.lathe([[0.0, -0.16], [0.05, -0.14], [0.09, -0.06], [0.1, 0.0]], 14, { ...gun, xf: xf(c) });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      B.cbox([0.2, -0.065, 0], [0.1, 0.045, 0.006], { ...gun, c: [0.12, 0.12, 0.13], xf: xf(c, a, 0.0, 0) });
    }
    // 빛나는 고리
    const ring = [];
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; ring.push([c[0] + Math.cos(a) * 0.35, -0.145, c[2] + Math.sin(a) * 0.35]); }
    L.tube(ring, 0.017, 5, { c: [0.4, 0.75, 1], glow: 0.75, m: LAMP_FREE, closed: true });
  }
  // '빈차' — 보는 사람 기준으로 위가 +z
  const tw = 0.5, th = 0.27, tz = -0.28, ty = -0.096;
  B.cbox([0, -0.075, tz], [tw + 0.05, 0.018, th + 0.05], { ...dark, c: [0.02, 0.02, 0.022] });
  L.quad([-tw, ty, tz - th], [tw, ty, tz - th], [tw, ty, tz + th], [-tw, ty, tz + th], { c: [1, 0.05, 0.022], glow: 1, m: CAB_SIGN }, [[0, 0], [1, 0], [1, 1], [0, 1]]);

  // ───────── 등
  const lamp = (c, h, col, k) => L.cbox(c, h, { c: col, glow: k, m: LAMP_FREE });
  lamp([0, 0.425, -2.565], [0.56, 0.01, 0.008], [0.85, 0.95, 1], 0.55);
  for (const s of [-1, 1]) {
    lamp([s * 0.66, 0.345, -2.53], [0.11, 0.032, 0.02], [0.92, 0.96, 1], 1);
    lamp([s * 0.72, 0.6, 2.5], [0.17, 0.028, 0.02], [1, 0.03, 0.015], 0.8);
    lamp([s * 0.88, 0.5, 2.44], [0.02, 0.12, 0.02], [1, 0.03, 0.015], 0.7);
    lamp([s * 1.07, 0.5, -1.75], [0.012, 0.02, 0.05], s < 0 ? [1, 0.05, 0.03] : [0.1, 1, 0.3], 0.5);
    // 뒤쪽 분사구
    B.cyl([s * 0.36, 0.34, 2.48], [s * 0.36, 0.34, 2.64], 0.12, 0.105, 16, { ...gun, caps: false });
    L.cyl([s * 0.36, 0.34, 2.5], [s * 0.36, 0.34, 2.52], 0.085, 0.085, 14, { c: [1, 0.42, 0.14], glow: 0.35, m: LAMP_FREE });
  }
  // 탐조등 포탑
  B.lathe([[0, -0.3], [0.09, -0.27], [0.13, -0.18], [0.12, -0.08], [0.16, -0.03]], 18, { ...dark, xf: xf([0, 0, -2.0]) });
  L.lathe([[0, -0.022], [0.075, -0.012], [0.08, 0]], 14, { c: [0.9, 0.96, 1], glow: 1, m: LAMP_FREE, xf: xf([0, -0.245, -2.06], 0, 0.9) });

  const group = new THREE.Group();
  const body = new THREE.Mesh(toGeometry(B), Mt.surf);
  const lights = new THREE.Mesh(toGeometry(L), Mt.win);
  group.add(body, lights);

  // ───────── 빛무리
  const F = [
    // 위치, 바라보는 방향, 색, 크기, 집중도
    [[-0.66, 0.345, -2.6], [0, 0, -1], [3.0, 3.1, 3.3], 0.7, 3], [[0.66, 0.345, -2.6], [0, 0, -1], [3.0, 3.1, 3.3], 0.7, 3],
    [[-0.74, 0.57, 2.56], [0, 0.1, 1], [2.6, 0.08, 0.04], 0.55, 1], [[0.74, 0.57, 2.56], [0, 0.1, 1], [2.6, 0.08, 0.04], 0.55, 1],
    [[-0.36, 0.34, 2.68], [0, 0, 1], [1.5, 0.6, 0.2], 0.32, 2], [[0.36, 0.34, 2.68], [0, 0, 1], [1.5, 0.6, 0.2], 0.32, 2],
    [[0, -0.1, -0.28], [0, -1, 0], [1.1, 0.04, 0.02], 1.5, 1],
    [[0, -0.3, -2.1], [0, -0.75, -0.66], [5, 5.3, 5.6], 0.8, 4],
    ...pods.map((c) => [[c[0], -0.2, c[2]], [0, -1, 0], [0.5, 0.95, 1.4], 0.85, 1.5]),
  ];
  const fg = new THREE.InstancedBufferGeometry();
  fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  fg.setIndex([0, 1, 2, 0, 2, 3]);
  const arr = (n, f) => new THREE.InstancedBufferAttribute(new Float32Array(F.flatMap(f)), n);
  fg.setAttribute('iP', arr(4, (q) => [...q[0], q[3]]));
  fg.setAttribute('iN', arr(4, (q) => [...q[1], q[4]]));
  fg.setAttribute('iC', arr(3, (q) => q[2]));
  fg.instanceCount = F.length;
  const fm = Mt.make('cabflare', /* glsl */ `
in vec4 iP; in vec4 iN; in vec3 iC;
out vec2 vQ; out vec3 vC;
void main() {
  vec3 p = (modelMatrix * vec4(iP.xyz, 1.)).xyz, n = normalize(mat3(modelMatrix) * iN.xyz);
  vec3 v = cameraPosition - p; float d = length(v); v /= d;
  float f = pow(max(dot(v, n) * .55 + .45, 0.), iN.w * 1.6) * smoothstep(-.35, .15, dot(v, n));
  float s = iP.w * (1. + d * .012);
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  p += v * .12;
  vQ = position.xy; vC = iC * f * exp(-d * .006);
  gl_Position = projectionMatrix * viewMatrix * vec4(p + (R * position.x + U * position.y) * s, 1.);
}`, /* glsl */ `
in vec2 vQ; in vec3 vC;
void main() {
  float r = length(vQ);
  float a = exp(-r * r * 11.) * .32 + exp(-r * r * 90.) * 1.1;
  oCol = vec4(vC * a * smoothstep(1., .6, r), 0.);
}`, {}, additive());
  const fl = new THREE.Mesh(fg, fm);
  fl.renderOrder = 21;
  group.add(fl);
  group.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.layers.set(0); } });
  return group;
}
