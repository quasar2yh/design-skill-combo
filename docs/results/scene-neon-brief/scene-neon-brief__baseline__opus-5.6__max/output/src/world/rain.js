// 비와 물: 빗줄기, 바닥 물튀김, 처마와 간판에서 떨어지는 물방울, 김.
// 모두 시간의 함수로만 움직이므로 20초마다 정확히 같은 그림으로 돌아온다.
import * as THREE from 'three';
import { PRECISION, NOISE, VOLUME, LAMPS } from '../gfx/glsl.js';
import { rng } from '../core/rng.js';
import { LOOP } from './layout.js';
import { additive } from './city.js';

const AIR_VS = PRECISION + NOISE + VOLUME + LAMPS + /* glsl */ `
uniform float uTime;
uniform float uPxW;     // 거리 1m 에서 한 픽셀의 크기
uniform vec2 uLens;     // 초점 거리, 흐림 세기
uniform vec4 uUmb;      // 우산 중심과 반지름
uniform vec3 uFocus;    // 비를 채울 중심
// 빗방울이 받는 빛: 시선 너머에서 오는 빛(역광)에 크게 반응한다
vec3 dropLight(vec3 p, vec3 vd) {
  Vol v = volAt(p);
  vec3 c = volIrr(v, vd) * .9 + v.L0 * .1;
  vec3 l = uSpPos - p; float d2 = dot(l, l); l *= inversesqrt(d2);
  float sc = spotCone(l);
  if (sc > .002) c += uSpCol * sc * spotShadow(p, .0001) * (.5 + 1.2 * pow(max(dot(l, vd), 0.), 2.)) / (d2 + 2.) * 1.6;
  for (int i = 0; i < 3; i++) { vec3 q = uPLp[i].xyz - p; c += uPLc[i] / (dot(q, q) + uPLp[i].w) * .5; }
  return c;
}
bool sheltered(vec3 p) {
  if (p.x < -2.85 && p.y < 2.7 && p.z < -4. && p.z > -8.9) return true;             // 국수집 안
  if (p.x < -1.72 && p.z < -4.2 && p.z > -8.7 && p.y < 2.62 + (p.x + 3.) * -.27) return true; // 차양 밑
  vec2 d = p.xz - uUmb.xz;
  return dot(d, d) < uUmb.w * uUmb.w && p.y < uUmb.y;
}
`;

const AIR_FS = PRECISION + NOISE + /* glsl */ `
uniform sampler2D uDepth;
uniform vec2 uNF;
uniform vec2 uInvRes;
float sceneZ() { float d = texture(uDepth, gl_FragCoord.xy * uInvRes).r; return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
`;

const quad = (n) => {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = n;
  return g;
};

export function buildRain(U, D, lens, tex, alley, signs, tips, layer) {
  const group = new THREE.Group();
  const shared = {
    ...U, uDepth: D.uDepth, uNF: D.uNF, uLens: lens.uLens,
    uInvRes: { value: new THREE.Vector2() }, uPxW: { value: 0.001 },
    uUmb: { value: new THREE.Vector4(0, -10, 0, 0.1) }, uFocus: { value: new THREE.Vector3() },
  };
  const mk = (vs, fs, u = {}, o = {}) => new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: AIR_VS + vs, fragmentShader: AIR_FS + fs, uniforms: { ...shared, ...u },
    depthTest: false, side: THREE.DoubleSide, ...additive(), ...o,
  });
  const put = (g, m, order) => {
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    o.layers.set(layer);
    o.renderOrder = order;
    group.add(o);
    return o;
  };
  const R = rng(31337);

  // ───────── 빗줄기. 상자 크기와 속도는 20초에 정수 번 순환하도록 맞춘다
  const RAIN_VS = /* glsl */ `
in vec4 iR;
in vec2 iL;
uniform vec3 uBox[3];
uniform vec3 uVel[3];
uniform float uRainK;
out vec2 vQ; out vec3 vCol; out float vZ;
void main() {
  int k = int(iL.x);
  vec3 S = uBox[k], vel = uVel[k] * vec3(1., mix(1., 1.0, iL.y), 1.);
  vec3 C = cameraPosition + uFocus * S.z * .5;
  vec3 p = iR.xyz * S + vel * uTime;
  p = mod(p - C + S * .5, S) - S * .5 + C;
  vec3 dir = normalize(vel);
  float len = mix(.10, .30, iR.w) * (k == 0 ? .8 : 1.);
  vec3 view = p - cameraPosition; float dist = length(view); vec3 vd = view / dist;
  float z = dot(view, -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));
  vec3 side = normalize(cross(dir, vd));
  float px = uPxW * max(z, .05);
  float w0 = mix(.0007, .0014, iR.w);
  float coc = abs((1. / uLens.x - 1. / max(z, .1)) * uLens.y) * .8 * px;
  float w = max(w0 + coc, px * .62);
  vec3 q = p + side * position.x * w - dir * (position.y - .5) * (len + coc * 2.);
  bool kill = p.y < .01 || z < .12 || sheltered(p);
  float a = w0 / w * (len / (len + coc * 2.));
  // 멀수록 안개에 묻히고, 층이 겹치는 경계에서는 서서히 바뀐다
  a *= exp(-dist * .02) * smoothstep(.35, 2.2, z) * smoothstep(0., .25, 1. - abs(p.y - C.y) / (S.y * .5));
  vCol = dropLight(p, vd) * a * uRainK * (.28 + 1.15 * iL.y * iL.y * iL.y);
  vQ = vec2(position.x, position.y); vZ = z;
  gl_Position = kill ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(q, 1.);
}`;
  const RAIN_FS = /* glsl */ `
in vec2 vQ; in vec3 vCol; in float vZ;
out vec4 o;
void main() {
  if (sceneZ() < vZ) discard;
  float a = (1. - vQ.x * vQ.x) * smoothstep(0., .25, vQ.y) * smoothstep(1., .55, vQ.y);
  o = vec4(vCol * a, 0.);
}`;
  // 떨어지는 방울은 길쭉한 물방울 모양. 초점이 나가면 둥근 빛망울이 된다
  const DROP_FS = /* glsl */ `
in vec2 vQ; in vec3 vCol; in float vZ;
out vec4 o;
void main() {
  if (sceneZ() < vZ) discard;
  vec2 q = vec2(vQ.x, vQ.y * 2. - 1.);
  float a = max(0., 1. - dot(q, q));
  o = vec4(vCol * a, 0.);
}`;
  const counts = [700, 5200, 8600];
  const boxes = [[4, 5, 4], [12, 13, 14], [20, 18, 44]];
  const cyc = [[2, -36, 1], [1, -14, 1], [1, -10, 0]];
  const N = counts.reduce((a, b) => a + b, 0);
  const rg = quad(N);
  const iR = new Float32Array(N * 4), iL = new Float32Array(N * 2);
  for (let i = 0, k = 0, c = 0; i < N; i++) {
    if (i - c >= counts[k]) { c += counts[k]; k++; }
    for (let j = 0; j < 4; j++) iR[i * 4 + j] = R();
    iL[i * 2] = k;
    iL[i * 2 + 1] = R();
  }
  // 섞어 두면 저사양에서 앞부분만 그려도 세 층이 고르게 남는다
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    for (let q = 0; q < 4; q++) [iR[i * 4 + q], iR[j * 4 + q]] = [iR[j * 4 + q], iR[i * 4 + q]];
    for (let q = 0; q < 2; q++) [iL[i * 2 + q], iL[j * 2 + q]] = [iL[j * 2 + q], iL[i * 2 + q]];
  }
  rg.setAttribute('iR', new THREE.InstancedBufferAttribute(iR, 4));
  rg.setAttribute('iL', new THREE.InstancedBufferAttribute(iL, 2));
  const rainM = mk(RAIN_VS, RAIN_FS, {
    uBox: { value: boxes.map((b) => new THREE.Vector3(...b)) },
    uVel: { value: boxes.map((b, i) => new THREE.Vector3(...b.map((s, a) => (s * cyc[i][a]) / LOOP))) },
    uRainK: { value: 0.8 },
  });
  put(rg, rainM, 3);

  // ───────── 바닥 물튀김: 왕관 모양으로 튀어 오르는 작은 방울들
  const SPLASH_FS = /* glsl */ `
in vec2 vQ; in vec3 vCol; in float vZ; flat in vec2 vS;
out vec4 o;
void main() {
  if (sceneZ() < vZ - .03) discard;
  float a = vS.x, s = 0.;
  for (int i = 0; i < 7; i++) {
    vec3 h = hash31(vS.y * 91. + float(i) * 7.3);
    float vx = (h.x - .5) * 1.7, vy = .9 + h.y * 1.5;
    vec2 p = vec2(vx * a, vy * a - 2.1 * a * a);
    float r = .032 + .03 * h.z;
    vec2 d = (vQ - p); d.y *= .7;
    s += smoothstep(r, r * .2, length(d)) * step(0., p.y);
  }
  s = s * (1. - a * .7) + smoothstep(.16, .0, length(vec2(vQ.x, vQ.y * 2.5))) * smoothstep(.3, .0, a);
  o = vec4(vCol * s, 0.);
}`;
  const SPLASH_VS = /* glsl */ `
in vec4 iR;
uniform float uSplashK;
out vec2 vQ; out vec3 vCol; out float vZ; flat out vec2 vS;
void main() {
  float rate = 3. + floor(iR.w * 3.);            // 초당 횟수 (정수라 20초에 맞아떨어진다)
  float cyc = uTime * rate + iR.z, n = floor(cyc), a = fract(cyc);
  vec2 S = vec2(6.4, 15.);
  vec2 C = cameraPosition.xz + uFocus.xz * S.y * .46;
  vec2 b = fract(iR.xy + hash22(vec2(mod(n, rate * 20.), iR.z * 77.))) * S;
  vec2 xz = mod(b - C + S * .5, S) - S * .5 + C;
  vec3 p = vec3(xz.x, .003, xz.y);
  vec3 view = p - cameraPosition; float dist = length(view); vec3 vd = view / dist;
  float z = dot(view, -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));
  float px = uPxW * max(z, .05);
  float size = mix(.022, .05, iR.w) ;
  float coc = abs((1. / uLens.x - 1. / max(z, .1)) * uLens.y) * .8 * px;
  float sz = max(size + coc * .7, px * 2.);
  vec3 Rv = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 q = p + Rv * position.x * sz + vec3(0., 1., 0.) * (position.y * 1.25 - .05) * sz;
  bool kill = abs(p.x) > 2.75 || z < .15 || sheltered(p + vec3(0., .02, 0.));
  float fade = smoothstep(0., .12, 1. - abs(xz.y - C.y) / (S.y * .5));
  vCol = dropLight(p + vec3(0., .1, 0.), vd) * uSplashK * fade * (size * size) / (sz * sz) * exp(-dist * .03);
  vQ = vec2(position.x, position.y * 1.25 - .05); vZ = z; vS = vec2(a, iR.w + n * .013);
  gl_Position = kill ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(q, 1.);
}`;
  const NS = 1500;
  const sg = quad(NS);
  const sR = new Float32Array(NS * 4).map(() => R());
  sg.setAttribute('iR', new THREE.InstancedBufferAttribute(sR, 4));
  const splashM = mk(SPLASH_VS, SPLASH_FS, { uSplashK: { value: 0.5 } });
  put(sg, splashM, 2);

  // ───────── 모서리에서 떨어지는 물방울
  const edges = [...alley.drips, ...signs.drips].filter((e) => e[2] > -34);
  const dp = [], dr = [];
  for (const e of edges) {
    const len = Math.hypot(e[3] - e[0], e[4] - e[2]);
    const n = Math.max(1, Math.round(len * (e[5] > 1 ? 7 : 1.6)));
    for (let i = 0; i < n; i++) {
      const t = R();
      dp.push(e[0] + (e[3] - e[0]) * t, e[1], e[2] + (e[4] - e[2]) * t);
      // 떨어지는 간격은 20초를 정수로 나눈 값
      dr.push(R.int(7, e[5] > 1 ? 22 : 14) / LOOP, R(), R());
    }
  }
  const DN = dr.length / 3;
  const dg = quad(DN);
  dg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(dp), 3));
  dg.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(dr), 3));
  const dripM = mk(/* glsl */ `
in vec3 iP; in vec3 iR;
uniform float uDripK;
out vec2 vQ; out vec3 vCol; out float vZ;
void main() {
  float tau = fract(uTime * iR.x + iR.y) / iR.x;     // 이번 방울이 맺힌 뒤 흐른 시간(초)
  float hang = .35, f = max(tau - hang, 0.);
  float y = iP.y - 4.9 * f * f, v = 9.8 * f;
  vec3 p = vec3(iP.x + (iR.z - .5) * .03, y, iP.z);
  vec3 view = p - cameraPosition; float dist = length(view); vec3 vd = view / dist;
  float z = dot(view, -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));
  float px = uPxW * max(z, .05);
  float w0 = .0032 * smoothstep(0., hang, tau), len = .012 + v * .018;
  float coc = abs((1. / uLens.x - 1. / max(z, .1)) * uLens.y) * .8 * px;
  float w = max(w0 + coc, px * .6);
  vec3 side = normalize(cross(vec3(0., 1., 0.), vd));
  vec3 q = p + side * position.x * w + vec3(0., (position.y - .3) * (len + coc * 2.), 0.);
  // 빨라질수록 한 프레임에 길게 번지므로 그만큼 옅어진다
  vCol = dropLight(p, vd) * uDripK * (.28 + .72 * .012 / len) * (w0 / w) * (len / (len + coc * 2.)) * exp(-dist * .02);
  vQ = position.xy; vZ = z;
  gl_Position = (y < .0 || z < .12) ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(q, 1.);
}`, DROP_FS, { uDripK: { value: 2.0 } });
  put(dg, dripM, 4);

  // ───────── 우산 살 끝에서 떨어지는 물방울
  const ug = quad(40);
  const uR = [];
  for (let i = 0; i < 40; i++) uR.push(i % 8, R.int(14, 34) / LOOP, R());
  ug.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(uR), 3));
  const umbM = mk(/* glsl */ `
in vec3 iR;
uniform vec3 uTips[8];
uniform float uDripK;
out vec2 vQ; out vec3 vCol; out float vZ;
void main() {
  float tau = fract(uTime * iR.y + iR.z) / iR.y, f = max(tau - .4, 0.);
  vec3 tip = uTips[int(iR.x + .5)];
  vec3 p = vec3(tip.x, tip.y - 4.9 * f * f, tip.z);
  vec3 view = p - cameraPosition; float dist = length(view); vec3 vd = view / dist;
  float z = dot(view, -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));
  float px = uPxW * max(z, .05), w0 = .0013 * smoothstep(0., .4, tau), len = .006 + 9.8 * f * .016;
  float coc = abs((1. / uLens.x - 1. / max(z, .1)) * uLens.y) * .8 * px, w = max(w0 + coc, px * .6);
  vec3 q = p + normalize(cross(vec3(0., 1., 0.), vd)) * position.x * w + vec3(0., (position.y - .3) * (len + coc * 2.), 0.);
  vCol = dropLight(p, vd) * uDripK * (.14 + .86 * .006 / len) * (w0 / w) * (len / (len + coc * 2.)) * exp(-dist * .02);
  vQ = position.xy; vZ = z;
  gl_Position = (p.y < .01 || z < .12) ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(q, 1.);
}`, DROP_FS, { uDripK: { value: 2.2 }, uTips: { value: tips } });
  put(ug, umbM, 4);

  // ───────── 김: 잡음으로 뜯긴 부드러운 덩어리들
  const sp = [], sd = [], sw = [];
  alley.steam.forEach((s) => {
    const n = s.w < 0.3 ? 4 : 9;
    for (let i = 0; i < n; i++) {
      sp.push(...s.p, s.w);
      sd.push(...s.drift, s.h);
      sw.push((i + R() * 0.5) / n, R(), s.k, s.w < 0.3 ? 5 : R.pick([3, 4, 4, 5]));
    }
  });
  const pg = quad(sw.length / 4);
  pg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(sp), 4));
  pg.setAttribute('iD', new THREE.InstancedBufferAttribute(new Float32Array(sd), 4));
  pg.setAttribute('iW', new THREE.InstancedBufferAttribute(new Float32Array(sw), 4));
  const steamM = mk(/* glsl */ `
in vec4 iP; in vec4 iD; in vec4 iW;
uniform float uSteamK;
out vec2 vQ; out vec3 vCol; out float vZ; flat out vec3 vS; out float vH;
void main() {
  float a = fract(uTime * iW.w / 20. + iW.x);
  float e = 1. - (1. - a) * (1. - a);
  vec3 p = iP.xyz + iD.xyz * a * iD.w * .5 + vec3(0., e * iD.w, 0.);
  p.x += sin(a * 5. + iW.y * 20.) * iP.w * .22;
  float size = iP.w * (.34 + 1.15 * a);
  vec3 view = p - cameraPosition; float dist = length(view);
  float z = dot(view, -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));
  vec3 Rv = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Uv = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float ro = iW.y * 6.28 + a * (iW.y - .5) * 2.;
  vec2 c = vec2(position.x, position.y * 2. - 1.);
  vec2 k = mat2(cos(ro), sin(ro), -sin(ro), cos(ro)) * c;
  vec3 q = p + (Rv * k.x + Uv * k.y) * size;
  Vol v = volAt(p);
  vec3 L = v.L0 * .16 + volIrr(v, view / dist) * .22 + uAdCol * .2;
  vec3 l = uSpPos - p; float d2 = dot(l, l); l *= inversesqrt(d2);
  L += uSpCol * spotCone(l) * spotShadow(p, .0003) / (d2 + 2.) * .8;
  float al = iW.z * uSteamK * smoothstep(0., .18, a) * pow(1. - a, 1.4) * smoothstep(.25, 1.4, z);
  vCol = L; vQ = c; vZ = z; vS = vec3(al, iW.y, a); vH = q.y;
  gl_Position = z < .1 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(q, 1.);
}`, /* glsl */ `
in vec2 vQ; in vec3 vCol; in float vZ; flat in vec3 vS; in float vH;
uniform sampler2D uNoise;
out vec4 o;
void main() {
  float r = length(vQ);
  if (r > 1.) discard;
  float n = texture(uNoise, vQ * .17 + vec2(vS.y, vS.y * 3.7) + vS.z * vec2(.03, -.14)).r;
  float m = texture(uNoise, vQ * .4 + vS.y * 9. - vS.z * vec2(.0, .25)).g;
  float a = smoothstep(.34, .82, n * .7 + m * .45 - r * .22) * smoothstep(1., .25, r);
  a *= vS.x * smoothstep(0., .5, sceneZ() - vZ) * smoothstep(0., .1, vH);
  a = clamp(a, 0., 1.);
  o = vec4(vCol * a, a * .5);
}`, { uNoise: { value: tex.noise }, uSteamK: { value: 0.44 } }, { blendDst: THREE.OneMinusSrcAlphaFactor });
  put(pg, steamM, 1);

  return {
    group, shared,
    // 저사양에서는 빗줄기 수를 줄이는 대신 조금 밝혀 비의 양감을 지킨다
    density(k) {
      rg.instanceCount = Math.round(N * k);
      sg.instanceCount = Math.round(NS * k);
      rainM.uniforms.uRainK.value = 0.8 * Math.pow(k, -0.35);
    },
    update(cam, h) {
      const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
      shared.uFocus.value.copy(f);
      shared.uPxW.value = (2 * Math.tan((cam.fov * Math.PI) / 360)) / h;
      shared.uInvRes.value.set(1 / ((h * 16) / 9), 1 / h);
    },
  };
}
