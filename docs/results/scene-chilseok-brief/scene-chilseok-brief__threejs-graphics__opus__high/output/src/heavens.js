// 밤하늘, 별, 반달, 견우성·직녀성, 은하수 강, 구름 둑
import * as THREE from 'three';
import { mulberry32, gaussFrom, GLSL_NOISE } from './util.js';

// 은하수 가운데를 흐르는 어두운 먼지띠(암흑대) 중심선. JS 와 GLSL 이 같은 식을 쓴다.
export const riftZ = (x) => 1.1 * Math.sin(x * 0.045 + 0.7) + 0.55 * Math.sin(x * 0.11 + 2.1);
const GLSL_RIFT = /* glsl */ `float riftZ(float x){ return 1.1*sin(x*0.045+0.7) + 0.55*sin(x*0.11+2.1); }`;

// 하늘 방향 (카메라 기준, 동쪽 +x 가 은하수 하류 방향)
export const MOON_DIR = new THREE.Vector3(1, 0.088, -0.21).normalize();
export const ALTAIR_DIR = new THREE.Vector3(1, 0.068, -0.38).normalize(); // 견우성 — 견우 쪽(−z)
export const VEGA_DIR = new THREE.Vector3(1, 0.075, 0.38).normalize(); // 직녀성 — 직녀 쪽(+z)

/* ------------------------------------------------------------------ 하늘 돔 */
export function makeSkyDome(P) {
  const geo = new THREE.SphereGeometry(400, 48, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color(P.sky.zenith) },
      uHorizon: { value: new THREE.Color(P.sky.horizon) },
      uGlow: { value: new THREE.Color(P.sky.riverGlow) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith, uHorizon, uGlow;
      varying vec3 vDir;
      ${GLSL_NOISE}
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(uHorizon, uZenith, smoothstep(-0.02, 0.55, h));
        col = mix(col, uHorizon * 0.35, smoothstep(0.0, -0.2, h));
        // 강이 지평선과 만나는 곳의 빛무리 (은하수가 하늘로 이어지는 소실점)
        float ax = abs(d.x);
        float g = exp(-pow(h / 0.06, 2.)) * exp(-pow(d.z / 0.16, 2.)) * smoothstep(0.75, 1.0, ax);
        float g2 = exp(-pow(max(h, 0.) / 0.18, 2.)) * exp(-pow(d.z / 0.5, 2.)) * smoothstep(0.5, 1.0, ax);
        col += uGlow * (g * 0.55 + g2 * 0.12);
        // 아주 옅은 대기광 얼룩
        col *= 0.9 + 0.2 * fbm(d.xz / (abs(d.y) + 0.6) * 3.0);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

/* ------------------------------------------------------------------ 하늘의 별 */
export function makeSkyStars(P) {
  const rng = mulberry32(P.seed ^ 0x51a7);
  const N = P.sky.stars;
  const pos = new Float32Array(N * 3);
  const dat = new Float32Array(N * 4);
  const col = new Float32Array(N * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    do {
      v.set(gaussFrom(rng), gaussFrom(rng), gaussFrom(rng)).normalize();
    } while (v.y < -0.04);
    v.multiplyScalar(330);
    pos.set([v.x, v.y, v.z], i * 3);
    const r = rng();
    const b = 0.18 + 2.6 * Math.pow(r, 9);
    dat.set([1.0 + 1.8 * Math.pow(rng(), 3), b, rng(), rng()], i * 4);
    const temp = rng();
    const c = temp < 0.18 ? [1.0, 0.82, 0.66] : temp < 0.55 ? [0.95, 0.96, 1.0] : [0.72, 0.82, 1.0];
    col.set(c, i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aData', new THREE.BufferAttribute(dat, 4));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: 1 }, uGain: { value: P.sky.starGain } },
    vertexShader: /* glsl */ `
      attribute vec4 aData; attribute vec3 aColor;
      uniform float uTime, uPx, uGain;
      varying vec3 vC;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mv;
        gl_Position.z = gl_Position.w * 0.9999;
        float s = aData.x * uPx;
        float sc = max(s, 1.5);
        float energy = (s * s) / (sc * sc);
        float tw = 0.72 + 0.28 * sin(uTime * (1.3 + aData.w * 2.6) + aData.z * 60.0);
        float horizon = smoothstep(-0.02, 0.12, normalize(position).y);
        vC = aColor * aData.y * energy * tw * horizon * uGain;
        gl_PointSize = sc;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vC;
      void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c,c) * 14.0); gl_FragColor = vec4(vC * a, 1.); }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = -9;
  return pts;
}

/* -------------------------------------------- 견우성·직녀성 (십자 빛살 별) */
export function makeBrightStar(dir, color, size) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uI: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * 0.9998; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uI; varying vec2 vUv;
      void main(){
        vec2 p = (vUv - .5) * 2.; float r = length(p);
        float core = exp(-r * r * 260.) * 9.0;
        float glow = exp(-r * 7.0) * 0.32;
        float sp = exp(-abs(p.x) * 60.) * exp(-abs(p.y) * 4.2) + exp(-abs(p.y) * 60.) * exp(-abs(p.x) * 4.2);
        float fade = smoothstep(1.0, 0.7, r);
        gl_FragColor = vec4(uColor * (core + glow + sp * 0.5) * uI * fade, 1.);
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.position.copy(dir).multiplyScalar(300);
  m.frustumCulled = false;
  m.renderOrder = -8;
  return m;
}

/* ------------------------------------------------- 반달 (푸른 하늘 은하수 하얀 쪽배) */
export function makeMoon(P) {
  const group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uI: { value: P.moon.intensity } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * 0.9997; }`,
    fragmentShader: /* glsl */ `
      uniform float uI; varying vec2 vUv;
      ${GLSL_NOISE}
      void main(){
        vec2 p = (vUv - .5) * 2.; float r = length(p);
        if (r > 1.0) discard;
        vec3 n = vec3(p, sqrt(1. - r * r));
        vec3 sunDir = normalize(vec3(1.0, 0.18, 0.04));   // 상현달: 오른쪽 반이 밝다
        float lit = smoothstep(-0.04, 0.08, dot(n, sunDir));
        float maria = fbm(p * 2.4 + 3.0);
        float albedo = 0.62 + 0.38 * smoothstep(0.35, 0.7, maria);
        float limb = 0.75 + 0.25 * n.z;
        vec3 col = vec3(1.0, 0.95, 0.84) * albedo * limb * lit * uI + vec3(0.03, 0.04, 0.08) * (1. - lit);
        float edge = smoothstep(1.0, 0.97, r);
        gl_FragColor = vec4(col, edge);
      }`,
  });
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(P.moon.size, P.moon.size), mat);
  disc.renderOrder = -7;
  const haloMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uI: { value: P.moon.halo } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * 0.9997; }`,
    fragmentShader: /* glsl */ `
      uniform float uI; varying vec2 vUv;
      void main(){ vec2 p = (vUv - .5) * 2.; float r = length(p) * 7.0;
        float h = exp(-max(r - 1.0, 0.) * 1.6) * smoothstep(7.0, 3.0, r);
        gl_FragColor = vec4(vec3(0.55, 0.62, 0.95) * h * uI * smoothstep(0.9, 1.15, r), 1.); }`,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(P.moon.size * 7, P.moon.size * 7), haloMat);
  halo.renderOrder = -8;
  group.add(halo, disc);
  group.position.copy(MOON_DIR).multiplyScalar(300);
  group.frustumCulled = false;
  disc.frustumCulled = halo.frustumCulled = false;
  return group;
}

/* ---------------------------------------------------------- 은하수 강 (별 입자) */
export function makeRiver(P) {
  const R = P.river;
  const rng = mulberry32(P.seed ^ 0x9e37);
  const N = R.count;
  const pos = new Float32Array(N * 3);
  const dat = new Float32Array(N * 4);
  const col = new Float32Array(N * 3);
  let i = 0;
  const cWarm = [1.0, 0.8, 0.6], cWhite = [0.92, 0.94, 1.0], cBlue = [0.5, 0.64, 1.0], cPink = [1.0, 0.52, 0.68];
  while (i < N) {
    const x = (rng() - 0.5) * R.length;
    const core = rng() < 0.5;
    const z = gaussFrom(rng) * (core ? 1.5 : 3.3);
    if (Math.abs(z) > R.halfWidth) continue;
    const dr = (z - riftZ(x)) / 0.55;
    if (rng() < 0.85 * Math.exp(-dr * dr)) continue;
    const clump = 0.5 + 0.5 * Math.sin(x * 0.21 + z * 0.7) * Math.sin(x * 0.07 - z * 0.4 + 1.3);
    if (rng() > 0.4 + 0.6 * clump) continue;
    const y = gaussFrom(rng) * 0.16 - 0.05;
    const b = 0.22 + 0.5 * rng() + 3.2 * Math.pow(rng(), 14);
    const size = 0.016 + 0.026 * rng() + (b > 1.4 ? 0.02 : 0);
    const speed = 1 + 0.3 * (rng() - 0.5);
    pos.set([x, y, z], i * 3);
    dat.set([size, speed, b, rng()], i * 4);
    const t = Math.abs(z) / R.halfWidth;
    let c;
    if (rng() < 0.06) c = cPink;
    else if (t < 0.25) c = mixArr(cWarm, cWhite, t / 0.25);
    else c = mixArr(cWhite, cBlue, Math.min(1, (t - 0.25) / 0.5));
    col.set(c, i * 3);
    i++;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aData', new THREE.BufferAttribute(dat, 4));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uLen: { value: R.length },
      uFlow: { value: R.flow },
      uScale: { value: 800 },
      uGain: { value: R.gain },
      uMaxPx: { value: 9 },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aData; attribute vec3 aColor;
      uniform float uTime, uLen, uFlow, uScale, uGain, uMaxPx;
      varying vec3 vC;
      void main(){
        float x = mod(position.x + uTime * uFlow * aData.y + uLen * .5, uLen) - uLen * .5;
        vec3 p = vec3(x, position.y + 0.1 * sin(x * 0.35 + uTime * 0.9 + position.z * 0.6), position.z);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        float d = max(-mv.z, 0.01);
        float s = aData.x * uScale / d;
        float sc = clamp(s, 1.5, uMaxPx);
        float energy = s < 1.5 ? (s * s) / 2.25 : 1.0;
        float tw = 0.78 + 0.22 * sin(uTime * (1.4 + aData.w * 3.0) + aData.w * 40.0);
        float endFade = 1.0 - smoothstep(uLen * .5 - 45., uLen * .5 - 4., abs(x));
        float near = smoothstep(0.25, 1.2, d);
        vC = aColor * aData.z * energy * tw * endFade * near * exp(-d * 0.0035) * uGain;
        gl_PointSize = sc;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vC;
      void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c,c) * 13.0); gl_FragColor = vec4(vC * a, 1.); }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

function mixArr(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/* --------------------------------------------- 은하수 빛안개 (입자 아래 확산광) */
export function makeRiverHaze(P) {
  const R = P.river;
  const geo = new THREE.PlaneGeometry(R.length, 30, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uFlow: { value: R.flow }, uGain: { value: R.hazeGain }, uLen: { value: R.length } },
    vertexShader: /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uFlow, uGain, uLen; varying vec3 vW;
      ${GLSL_NOISE}
      ${GLSL_RIFT}
      void main(){
        float xs = vW.x - uTime * uFlow;
        float z = vW.z;
        float n = fbm(vec2(xs * 0.07, z * 0.28));
        float n2 = fbm(vec2(xs * 0.25 + 4., z * 0.9));
        float band = exp(-pow(z / 3.4, 2.));
        float wide = exp(-pow(z / 6.2, 2.));
        float rd = (z - riftZ(xs)) / (0.55 + 0.5 * n);
        float rift = 1.0 - 0.8 * exp(-rd * rd);
        vec3 warm = vec3(1.0, 0.78, 0.58), cool = vec3(0.32, 0.44, 1.0);
        vec3 col = mix(cool, warm, band * band) * (band * (0.35 + 0.95 * n) + wide * 0.22 * n2);
        col *= rift;
        float endFade = 1.0 - smoothstep(uLen * .5 - 50., uLen * .5 - 5., abs(vW.x));
        float d = length(vW - cameraPosition);
        gl_FragColor = vec4(col * uGain * endFade * exp(-d * 0.004), 1.);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = -0.3;
  m.frustumCulled = false;
  return m;
}

/* ------------------------------------------------------------------ 구름 둑 */
export function makeCloudBanks(P, bridgeHalf) {
  const rng = mulberry32(P.seed ^ 0xc10d);
  const puffs = [];
  const add = (x, y, z, sx, sy, sz) => puffs.push([x, y, z, sx, sy, sz]);
  for (const side of [-1, 1]) {
    // 다리 머리를 감싸는 구름과 두 사람이 서 있는 구름 단
    add(0, 0.52, side * 8.25, 2.3, 0.44, 1.7);
    add(-1.6, 0.42, side * 8.9, 1.5, 0.5, 1.3);
    add(1.7, 0.4, side * 8.7, 1.4, 0.48, 1.25);
    for (let k = 0; k < 7; k++) {
      const x = (rng() - 0.5) * 3.2;
      add(x, 0.45 + rng() * 0.25, side * (bridgeHalf + 0.15 + rng() * 0.6), 0.55 + rng() * 0.35, 0.4 + rng() * 0.2, 0.5 + rng() * 0.3);
    }
    // 강을 따라 지평선까지 이어지는 둑
    for (let k = 0; k < P.clouds.perSide; k++) {
      const u = rng() * 2 - 1;
      const x = Math.sign(u) * Math.pow(Math.abs(u), 1.25) * 125;
      if (Math.abs(x) < 3.5 && rng() < 0.7) continue;
      const far = Math.min(1, Math.abs(x) / 110);
      const z = side * (8.0 + Math.pow(rng(), 1.6) * (9 + far * 10) + Math.max(0, Math.sin(x * 0.05 + side) * 1.5));
      const r = 0.7 + rng() * 1.3 + far * 1.8;
      const y = -0.35 + rng() * 0.7 - r * 0.3 + far * 0.4;
      add(x, y, z, r * (1.3 + rng() * 0.6), r * (0.55 + rng() * 0.25), r * (0.9 + rng() * 0.4));
    }
  }
  const geo = new THREE.SphereGeometry(1, 28, 18);
  const uniforms = {
    uTop: { value: new THREE.Color(P.clouds.top) },
    uBottom: { value: new THREE.Color(P.clouds.under) },
    uRim: { value: new THREE.Color(P.clouds.rim) },
    uWarm: { value: new THREE.Color(P.clouds.warm) },
    uMoon: { value: MOON_DIR.clone() },
    uFog: { value: new THREE.Color(P.fog.color) },
    uFogD: { value: P.fog.density },
    uShell: { value: 0 },
    uTime: { value: 0 },
  };
  const vs = /* glsl */ `
    varying vec3 vN; varying vec3 vW; varying vec3 vL;
    uniform float uShell, uTime;
    void main(){
      vec3 p = position;
      float seed = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z;
      // 몽글몽글한 덩어리: 매끈한 타원체 윤곽을 깨뜨린다
      float lump = sin(p.x * 4.1 + seed) * sin(p.y * 3.3 + seed * 0.7) * sin(p.z * 3.7 + seed * 1.3);
      lump += 0.5 * sin(p.x * 7.3 - seed) * sin(p.z * 6.1 + seed * 0.4);
      p *= 1.0 + 0.13 * lump;
      // 바깥 껍질은 천천히 숨 쉬듯 일렁인다
      p *= 1.0 + uShell * (0.22 + 0.04 * sin(uTime * 0.8 + position.x * 3.0 + position.y * 2.0 + seed));
      vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.);
      vW = w.xyz; vL = position;
      vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const fs = /* glsl */ `
    uniform vec3 uTop, uBottom, uRim, uMoon, uFog, uWarm; uniform float uFogD, uShell;
    varying vec3 vN; varying vec3 vW; varying vec3 vL;
    ${GLSL_NOISE}
    void main(){
      vec3 N = normalize(vN);
      vec3 V = normalize(cameraPosition - vW);
      float ndv = abs(dot(N, V));
      float under = smoothstep(0.35, -0.9, N.y);
      float face = clamp(-sign(vW.z) * N.z * 0.5 + 0.5, 0., 1.);
      float nearRiver = exp(-pow(max(abs(vW.z) - 7.0, 0.) / 6.0, 2.));
      float k = clamp(under * 0.75 + face * nearRiver * 0.55, 0., 1.);
      // 운문(雲紋) 같은 부드러운 결
      float swirl = fbm(vL.xz * 2.2 + vL.y * 1.5 + vW.xz * 0.05);
      vec3 col = mix(uTop, uBottom, k) * (0.82 + 0.35 * swirl);
      col += uRim * pow(1. - ndv, 3.0) * (0.25 + 0.75 * nearRiver);
      // 은하수 금빛 심이 강을 향한 아랫면을 따뜻하게 물들인다
      col += uWarm * face * under * nearRiver * (0.6 + 0.4 * swirl);
      col += vec3(0.6, 0.66, 0.9) * max(dot(N, uMoon), 0.) * 0.05;
      float d = length(vW - cameraPosition);
      float f = 1. - exp(-pow(d * uFogD, 2.));
      col = mix(col, uFog, f);
      float a = uShell > 0.5 ? smoothstep(0.05, 0.95, ndv) * 0.42 * (0.6 + 0.6 * swirl) : 1.0;
      gl_FragColor = vec4(col, a);
    }`;
  const coreMat = new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs });
  const shellUniforms = THREE.UniformsUtils.clone(uniforms);
  shellUniforms.uShell.value = 1;
  const shellMat = new THREE.ShaderMaterial({ uniforms: shellUniforms, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false });
  const core = new THREE.InstancedMesh(geo, coreMat, puffs.length);
  const shell = new THREE.InstancedMesh(geo, shellMat, puffs.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const e = new THREE.Euler();
  puffs.forEach((c, i) => {
    p.set(c[0], c[1], c[2]);
    s.set(c[3], c[4], c[5]);
    q.setFromEuler(e.set(0, (rng() - 0.5) * 0.6, 0));
    m.compose(p, q, s);
    core.setMatrixAt(i, m);
    shell.setMatrixAt(i, m);
  });
  core.frustumCulled = shell.frustumCulled = false;
  shell.renderOrder = 2;
  const group = new THREE.Group();
  group.add(core, shell);
  group.userData.uniforms = [uniforms, shellUniforms];
  return group;
}

/* --------------------------------------------- 반사용 환경광 (은하수가 아래에서 비춤) */
export function makeEnvScene(P) {
  const scene = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uZenith: { value: new THREE.Color(P.sky.zenith) }, uHorizon: { value: new THREE.Color(P.sky.horizon) } },
    vertexShader: /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith, uHorizon; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir);
        vec3 col = mix(uHorizon, uZenith, smoothstep(0.0, 0.6, d.y)) * 1.6;
        float band = exp(-pow(d.z / 0.35, 2.)) * smoothstep(0.05, -0.5, d.y);
        col += mix(vec3(0.35, 0.45, 1.0), vec3(1.0, 0.85, 0.7), band) * band * 1.4;
        col += vec3(0.4, 0.5, 1.0) * smoothstep(0.0, -0.4, d.y) * 0.12;
        gl_FragColor = vec4(col, 1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), mat));
  return scene;
}
