// 골목 밖의 도시: 안개에 잠긴 고층 건물, 꺼지지 않는 기업 광고, 하늘길을 오가는 차량 불빛, 구름.
import * as THREE from 'three';
import { Builder, v3 } from '../core/geom.js';
import { rng } from '../core/rng.js';
import { LOOP } from './layout.js';

export const AD = { x: 2.2, y: 50.5, z: -112, w: 14, h: 54 };

const CLOUD = /* glsl */ `
uniform sampler2D uNoise;
uniform float uTime;
// 도시 불빛을 머금은 낮은 구름의 색
vec3 cloudCol(vec3 d) {
  float e = max(d.y, 0.);
  vec2 q = d.xz / (e + .22);
  float t = uTime * .0022;
  float a = texture(uNoise, q * .11 + vec2(t, 0.)).r, b = texture(uNoise, q * .27 - vec2(0., t * 1.7) + .4).g;
  float n = smoothstep(.3, .75, a * .62 + b * .42);
  vec3 low = vec3(.030, .050, .060), warm = vec3(.066, .040, .034);
  float side = smoothstep(-.9, .9, d.x * .7 + (a - .5) * 1.4);
  vec3 c = mix(low, warm, side * .62) * (.2 + 1.15 * n) * .72;
  // 광고탑이 물들인 구름
  float ad = max(0., dot(normalize(vec3(d.x, d.y * .55, d.z)), normalize(vec3(.04, .22, -1.))));
  c += vec3(.030, .060, .066) * pow(ad, 9.) * (.45 + .8 * n);
  c *= mix(1.25, .42, smoothstep(.02, .85, e));
  return c;
}
`;

export function buildCity(U, M, tex, adTexture) {
  const g = new THREE.Group();
  const meshes = [];
  const out = { group: g, all: meshes };

  // ───────── 하늘
  const sky = M.make('sky', /* glsl */ `
out vec3 vP;
void main() {
  vP = position;
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
  gl_Position = p.xyww;
}`, /* glsl */ `
in vec3 vP;
${CLOUD}
void main() {
  vec3 d = normalize(vP);
  d.y = abs(d.y);
  vec3 c = cloudCol(d);
  // 가까운 안개가 하늘에도 낀다
  float tr; vec3 f = fogIn(cameraPosition, cameraPosition + d * 46., ign(gl_FragCoord.xy, uFrame), tr);
  oCol = vec4(c + f * .8, 1.);
}`, { uNoise: { value: tex.noise } }, { side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), sky);
  dome.renderOrder = 10; // 가려지지 않은 곳만 칠하도록 불투명한 것들 가운데 마지막에
  meshes.push(dome);

  // ───────── 고층 건물
  const B = new Builder(1 << 14);
  const R = rng(9191);
  const tower = (x, z, w, d, h, o = {}) => {
    const seed = R();
    const col = o.c || R.pick([[1, 0.72, 0.42], [0.62, 0.86, 1], [0.9, 0.95, 1], [1, 0.55, 0.3]]);
    const lit = o.lit === undefined ? R.range(0.06, 0.34) : o.lit;
    const P = (x0, y0, z0, x1, y1, z1) => B.box(x0, y0, z0, x1, y1, z1, { m: 0, c: col, metal: seed, glow: lit, rough: 0 });
    P(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2);
    // 덧붙은 덩어리들
    const n = o.n === undefined ? R.int(1, 3) : o.n;
    for (let i = 0; i < n; i++) {
      const s = R.sign(), q = R.sign();
      const ww = w * R.range(0.3, 0.55), dd = d * R.range(0.3, 0.6), hh = h * R.range(0.45, 0.9);
      const cx = x + s * (w / 2), cz = z + (q * d) / 2;
      P(cx - ww / 2, R.range(0, h * 0.2), cz - dd / 2, cx + ww / 2, hh, cz + dd / 2);
    }
    // 옥상 구조물과 첨탑
    P(x - w * 0.3, h, z - d * 0.3, x + w * 0.3, h + R.range(4, 12), z + d * 0.3);
    const mh = h + R.range(14, 34);
    B.tube([[x + w * 0.1, h, z], [x + w * 0.1, mh, z]], 0.35, 5, { m: 1, c: [0.05, 0.05, 0.06] });
    B.cbox([x + w * 0.1, mh, z], [0.3, 0.3, 0.3], { m: 3, c: [1, 0.05, 0.03], metal: R(), glow: 1 });
    // 설비층 띠
    for (let y = h * 0.25; y < h; y += R.range(18, 40)) if (R.chance(0.5)) B.box(x - w / 2 - 0.5, y, z - d / 2 - 0.5, x + w / 2 + 0.5, y + 2.2, z + d / 2 + 0.5, { m: 1, c: [0.05, 0.05, 0.055] });
  };
  // 광고탑
  tower(AD.x, AD.z - 13, AD.w + 9, 22, 138, { n: 2, lit: 0.05, c: [0.6, 0.85, 1] });
  // 골목 위로 보이는 이웃들
  const list = [
    [-27, -64, 22, 24, 150], [24, -58, 20, 20, 120], [-46, -38, 24, 26, 128], [31, -26, 18, 22, 104], [-31, -14, 20, 20, 112],
    [44, -92, 26, 24, 190], [-52, -104, 30, 26, 210], [-16, -152, 24, 24, 165], [27, -168, 28, 22, 230], [62, -140, 30, 30, 160],
    [-82, -72, 30, 30, 170], [78, -60, 28, 30, 150], [-96, -150, 34, 30, 240], [98, -118, 34, 30, 215], [-40, -205, 40, 30, 250], [52, -222, 40, 34, 260],
    [-10, -235, 30, 30, 200], [46, -8, 20, 20, 98], [-58, 4, 24, 24, 120], [130, -190, 40, 40, 230], [-140, -200, 44, 40, 260],
  ];
  list.forEach((a) => tower(...a));
  // 골목 끝 큰길 맞은편의 중간 높이 건물
  for (let i = 0; i < 9; i++) {
    const x = -44 + i * 11 + R.range(-2, 2);
    if (Math.abs(x - AD.x) < 12) continue;
    tower(x, -84 - R.range(0, 10), R.range(8, 12), 10, R.range(14, 34), { n: 1, lit: 0.3 });
  }
  tower(-6.5, -79, 9, 8, 15, { n: 1, lit: 0.35 });
  tower(14.5, -80, 9, 8, 19, { n: 1, lit: 0.3 });

  const towerMat = M.make('tower', M.surfVS(), /* glsl */ `
in vec3 vP;
in vec3 vN;
in vec2 vT;
in vec4 vC;
flat in vec4 vD;
${CLOUD}
void main() {
  vec3 N = normalize(vN);
  float kind = floor(vD.x + .5), seed = vD.y / 255.;
  vec3 c = vec3(0.);
  float body = .012 + .01 * N.z;
  if (kind < .5) {
    float h = (abs(N.x) > .5 ? vP.z : vP.x) + seed * 37.;
    vec2 g = vec2(h / 1.05, vP.y / 2.9), id = floor(g), f = fract(g);
    vec2 w = fwidth(g);
    float fl = hash12(vec2(id.y, seed * 91.));
    float thr = vC.a * (fl > .88 ? 3. : fl < .25 ? .15 : 1.);
    float on = step(1. - thr, hash12(id + seed * 57.)) * (.35 + .65 * hash12(id * 1.7 + seed));
    float rect = smoothstep(.1, .2, f.x) * smoothstep(.9, .8, f.x) * smoothstep(.22, .3, f.y) * smoothstep(.86, .78, f.y);
    float far = smoothstep(.35, 1.1, max(w.x, w.y));
    // 블라인드와 천장등: 창마다 위쪽이 밝다
    on *= mix(.45, 1.15, smoothstep(.25, .8, f.y)) * mix(1., .6 + .4 * step(.5, fract(f.y * 7.)), step(.5, hash12(id + 9.)));
    float win = mix(on * rect, thr * .2, far) * step(abs(N.y), .5);
    vec3 tint = mix(vC.rgb, hash32(id + seed), .22);
    // 골조 기둥의 어둠
    float fin = smoothstep(.1, .0, abs(fract(h / 9.5) - .5));
    c = vec3(body) * vec3(.8, 1., 1.15) * (1. - .5 * fin) + tint * win * .8 * (1. - fin);
  } else if (kind < 1.5) c = vec3(.008, .01, .012);
  else c = vC.rgb * 9. * pow(.5 + .5 * sin(6.2831853 * (uTime * .5 + seed)), 6.);
  // 거리와 높이에 따라 안개와 구름에 잠긴다
  vec3 v = vP - cameraPosition; float len = length(v); vec3 d = v / len; d.y = abs(d.y);
  float tr; vec3 f = fogIn(cameraPosition, cameraPosition + d * min(len, 46.), ign(gl_FragCoord.xy, uFrame), tr);
  float ext = exp(-len * .0074) * (1. - .9 * smoothstep(55., 165., vP.y));
  oCol = vec4(mix(cloudCol(d), c, ext) + f * .8, 1.);
}`, { uNoise: { value: tex.noise } });
  const r = B.result();
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(r.position, 3));
  tg.setAttribute('normal', new THREE.BufferAttribute(r.normal, 4, true));
  tg.setAttribute('uv', new THREE.BufferAttribute(r.uv, 2));
  tg.setAttribute('aCol', new THREE.BufferAttribute(r.color, 4, true));
  tg.setAttribute('aProp', new THREE.BufferAttribute(r.props, 4, true));
  tg.setIndex(new THREE.BufferAttribute(r.index, 1));
  meshes.push(new THREE.Mesh(tg, towerMat));

  // ───────── 광고 화면
  const adMat = M.make('ad', /* glsl */ `
out vec3 vP; out vec2 vT;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vT = uv; gl_Position = projectionMatrix * viewMatrix * w; }`, /* glsl */ `
in vec3 vP; in vec2 vT;
uniform sampler2D uAd;
uniform float uTime;
uniform float uAdK;
uniform float uAdFog;
void main() {
  // 화면 갱신선과 가끔 어긋나는 줄
  float row = floor(vT.y * 90.);
  float gl = step(.93, hash12(vec2(row, floor(uTime * 7.)))) * step(.9, hash11(floor(uTime * 2.3) + 4.));
  vec2 q = vT + vec2(gl * (hash11(row) - .5) * .12, 0.);
  vec3 a = texture(uAd, q).rgb;
  float scan = .9 + .1 * sin((vT.y * 40. + uTime * 1.5) * 6.2831);
  float sweep = smoothstep(.04, .0, abs(fract(vT.y + uTime * .1) - .5) ) * .16;
  vec3 c = a * (1. + sweep) * scan * 3.1 * uAdK;
  c += vec3(.02, .05, .06) * uAdK;
  float len = distance(cameraPosition, vP);
  vec3 d = normalize(vP - cameraPosition); d.y = abs(d.y);
  float tr; vec3 f = fogIn(cameraPosition, cameraPosition + d * 46., ign(gl_FragCoord.xy, uFrame), tr);
  oCol = vec4(c * exp(-len * uAdFog) + f * .8 + vec3(.01, .018, .02), 1.);
}`, { uAd: { value: adTexture }, uAdK: { value: 1 }, uAdFog: { value: 0.0042 } });
  const ad = new THREE.Mesh(new THREE.PlaneGeometry(AD.w, AD.h), adMat);
  ad.position.set(AD.x, AD.y, AD.z);
  meshes.push(ad);
  out.ad = adMat;

  // ───────── 하늘길: 멀리 줄지어 지나가는 차량들
  const lanes = [
    // 시작점, 방향, 속도(m/s), 길이, 20초 동안 지나가는 대수
    { a: [-110, 24, -72], d: [1, 0, 0], v: 15, l: 220, n: 7 },
    { a: [110, 30, -78], d: [-1, 0, 0], v: 18, l: 220, n: 8 },
    { a: [-130, 50, -98], d: [1, 0.02, 0], v: 22, l: 260, n: 9 },
    { a: [140, 62, -138], d: [-1, 0, 0], v: 26, l: 280, n: 10 },
    { a: [-20, 42, 60], d: [0.02, 0, -1], v: 19, l: 240, n: 6 },
    { a: [17, 52, -200], d: [0, 0, 1], v: 23, l: 260, n: 7 },
    { a: [-60, 74, 30], d: [0.55, 0, -0.83], v: 24, l: 260, n: 6 },
  ];
  const A = [], Dr = [], S = [];
  lanes.forEach((L, li) => {
    const dir = v3.norm(L.d);
    const gap = (L.v * LOOP) / L.n; // 20초 뒤 정확히 한 칸씩 밀려 같은 그림이 된다
    const count = Math.floor(L.l / gap);
    for (let i = 0; i < count; i++) {
      A.push(...L.a);
      Dr.push(...dir, L.v);
      S.push((i + R.range(-0.28, 0.28)) * gap, count * gap, R(), li);
    }
  });
  const inst = (base) => {
    const q = new THREE.InstancedBufferGeometry();
    q.index = base.index;
    Object.keys(base.attributes).forEach((k) => q.setAttribute(k, base.attributes[k]));
    q.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 3));
    q.setAttribute('iD', new THREE.InstancedBufferAttribute(new Float32Array(Dr), 4));
    q.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(S), 4));
    q.instanceCount = A.length / 3;
    return q;
  };
  const MOVE = /* glsl */ `
in vec3 iA; in vec4 iD; in vec4 iS;
uniform float uTime;
vec3 carAt(out vec3 f) {
  f = iD.xyz;
  float s = mod(iS.x + uTime * iD.w, iS.y);
  vec3 p = iA + f * s;
  p.y += sin(uTime * .6283 + iS.z * 40.) * .5 + (iS.z - .5) * 3.;
  p += vec3(f.z, 0., -f.x) * (iS.z - .5) * 5.;
  return p;
}`;
  // 차체 실루엣
  const bodyG = (() => {
    const b = new Builder(256);
    b.box(-0.95, -0.35, -2.4, 0.95, 0.25, 2.4, { bevel: 0.2 });
    b.box(-0.75, 0.25, -1.1, 0.75, 0.75, 1.5, { bevel: 0.2 });
    const q = b.result();
    const e = new THREE.BufferGeometry();
    e.setAttribute('position', new THREE.BufferAttribute(q.position, 3));
    e.setAttribute('normal', new THREE.BufferAttribute(q.normal, 4, true));
    e.setIndex(new THREE.BufferAttribute(q.index, 1));
    return e;
  })();
  const bodyM = M.make('traffic', /* glsl */ `
${MOVE}
out vec3 vP; out vec3 vN;
void main() {
  vec3 f; vec3 c = carAt(f);
  vec3 r = normalize(cross(f, vec3(0., 1., 0.)));
  mat3 m = mat3(r, vec3(0., 1., 0.), -f);
  vP = c + m * position; vN = m * normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`, /* glsl */ `
in vec3 vP; in vec3 vN;
${CLOUD}
void main() {
  vec3 v = vP - cameraPosition; float len = length(v); vec3 d = v / len; d.y = abs(d.y);
  float tr; vec3 f = fogIn(cameraPosition, cameraPosition + d * min(len, 46.), .5, tr);
  vec3 c = vec3(.012, .016, .02) * (1. + max(0., -normalize(vN).y) * 1.5);
  oCol = vec4(mix(cloudCol(d), c, exp(-len * .0074)) + f * .8, 1.);
}`, { uNoise: { value: tex.noise } });
  meshes.push(new THREE.Mesh(inst(bodyG), bodyM));

  // 전조등/후미등 빛무리: 두 장의 빌보드
  const flare = new THREE.BufferGeometry();
  const fp = [], fi = [];
  for (let k = 0; k < 2; k++) {
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) fp.push(x, y, k);
    fi.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  }
  flare.setAttribute('position', new THREE.BufferAttribute(new Float32Array(fp), 3));
  flare.setIndex(fi);
  const flareM = M.make('flare', /* glsl */ `
${MOVE}
out vec2 vQ; out vec3 vCol; out vec3 vP;
void main() {
  vec3 f; vec3 c = carAt(f);
  float tail = position.z;
  vec3 p = c + f * (tail > .5 ? -2.5 : 2.5);
  vec3 toCam = normalize(cameraPosition - p);
  float face = dot(toCam, tail > .5 ? -f : f);
  float k = tail > .5 ? .55 + .45 * max(face, 0.) : .25 + 2.6 * pow(max(face, 0.), 3.);
  float dist = distance(cameraPosition, p);
  float size = (tail > .5 ? .5 : .62) * (1. + k * .5) + dist * .0016;
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vP = p; vQ = position.xy;
  vCol = (tail > .5 ? vec3(1., .035, .02) * 3.4 : vec3(.95, .97, 1.) * 4.) * k * exp(-dist * .0058) * (.6 + .6 * iS.z);
  gl_Position = projectionMatrix * viewMatrix * vec4(p + (R * position.x + Up * position.y) * size, 1.);
}`, /* glsl */ `
in vec2 vQ; in vec3 vCol; in vec3 vP;
void main() {
  float r = length(vQ);
  float a = exp(-r * r * 9.) * 1.1 + exp(-r * r * 60.) * 2.5;
  oCol = vec4(vCol * a * smoothstep(1., .7, r), 0.);
}`, {}, additive());
  const fm = new THREE.Mesh(inst(flare), flareM);
  fm.renderOrder = 20;
  meshes.push(fm);

  meshes.forEach((m) => {
    m.frustumCulled = false;
    m.layers.set(0);
    g.add(m);
  });
  return out;
}

// 빛을 더하기만 하고 알파(높이 기록)는 건드리지 않는 섞기
export function additive() {
  return {
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  };
}
