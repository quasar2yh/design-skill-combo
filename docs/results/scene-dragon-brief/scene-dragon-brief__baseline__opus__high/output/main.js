// 천 년의 잠 — 구름 위 봉우리에서 깨어나는 용 (20초 루프, three.js r170)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const V3 = THREE.Vector3;
const DUR = 20;
const QS = new URLSearchParams(location.search);
const FIXED_T = QS.has('t') ? parseFloat(QS.get('t')) : null;
const DEBUG_CAM = QS.has('cam') ? QS.get('cam').split(',').map(Number) : null; // 개발용: ?t=초&cam=px,py,pz,tx,ty,tz,fov

// ---------------------------------------------------------------- math
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 2.2);
const bell = (x, a, b, c, d) => smooth(a, b, x) * (1 - smooth(c, d, x));
const mix3 = (out, a, b, t) => out.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));

function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return h - Math.floor(h); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, o = 5) { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); n += a; const nx = x * 1.6 - y * 1.2, ny = x * 1.2 + y * 1.6; x = nx + 5.3; y = ny + 1.7; a *= 0.5; } return s / n; }
function ridged(x, y, o = 5) { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { const r = 1 - Math.abs(vnoise(x, y) * 2 - 1); s += a * r * r; n += a; const nx = x * 1.7 - y * 1.1, ny = x * 1.1 + y * 1.7; x = nx + 2.1; y = ny + 7.7; a *= 0.5; } return s / n; }
let seedR = 1234567;
const rand = () => { seedR = (seedR * 16807) % 2147483647; return (seedR - 1) / 2147483646; };
const rr = (a, b) => a + (b - a) * Math.random();

// ---------------------------------------------------------------- world constants
const O = new V3(0, 40, 0);                  // 봉우리 정상(용의 로컬 원점)
const UP = new V3(0, 1, 0);
const F = new V3(-0.35, 0, -1).normalize();  // 해가 뜨는 방향(수평)
const S = new V3().crossVectors(F, UP).normalize();
const sunDir = new V3();
const sunElev = (t) => -4 + 1.25 * t;        // 도(degree)
function sunDirAt(t, out) { const e = THREE.MathUtils.degToRad(sunElev(t)); return out.set(F.x * Math.cos(e), Math.sin(e), F.z * Math.cos(e)); }

// ---------------------------------------------------------------- renderer
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
renderer.setPixelRatio(pixelRatio);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0021);
const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.06, 7000);

// ---------------------------------------------------------------- GLSL noise
const NOISE_GLSL = /* glsl */`
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  float a = hash12(i), b = hash12(i+vec2(1.0,0.0)), c = hash12(i+vec2(0.0,1.0)), d = hash12(i+vec2(1.0,1.0));
  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y); }
const mat2 ROTN = mat2(1.6, 1.2, -1.2, 1.6);
float fbm4(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a*vnoise(p); p = ROTN*p + 3.1; a *= 0.5; } return s/0.9375; }
`;

// ---------------------------------------------------------------- sky
const skyU = {
  uSunDir: { value: new V3() }, uSunCol: { value: new V3() }, uZen: { value: new V3() }, uHor: { value: new V3() },
  uGlow: { value: new V3() }, uGlowAmt: { value: 1 }, uStars: { value: 1 }, uTime: { value: 0 }, uSunInt: { value: 0 },
};
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(4500, 64, 32),
  new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: /* glsl */`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSunDir, uSunCol, uZen, uHor, uGlow; uniform float uGlowAmt, uStars, uTime, uSunInt;
      varying vec3 vDir;
      ${NOISE_GLSL}
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y, hh = max(h, 0.0);
        vec3 col = mix(uHor, uZen, pow(smoothstep(-0.02, 0.6, h), 0.6));
        vec2 hd = normalize(d.xz + 1e-5), sd = normalize(uSunDir.xz);
        float az = max(dot(hd, sd), 0.0);
        col = mix(col, uGlow, clamp(pow(az, 3.0) * exp(-hh * 8.0) * uGlowAmt, 0.0, 1.0));
        col += uGlow * pow(az, 12.0) * exp(-hh * 14.0) * uGlowAmt * 0.8;
        float mu = dot(d, uSunDir);
        // 수평선 근처의 얇은 층운
        vec2 uv = d.xz / (hh + 0.07);
        float n = fbm4(uv * vec2(0.55, 1.9) + vec2(uTime * 0.012, 0.0));
        float band = smoothstep(0.55, 0.8, n) * smoothstep(0.004, 0.04, h) * smoothstep(0.42, 0.06, h);
        vec3 bandCol = mix(uHor * 0.55 + uZen * 0.2, uGlow * 1.7, pow(max(mu, 0.0), 2.5));
        bandCol += uSunCol * pow(max(mu, 0.0), 30.0) * uSunInt * 0.5;
        col = mix(col, bandCol, band * 0.6);
        // 태양
        float above = smoothstep(-0.012, 0.004, h);
        float disc = smoothstep(0.99955, 0.99972, mu);
        col += uSunCol * disc * 18.0 * above;
        col += uSunCol * (pow(max(mu, 0.0), 900.0) * 5.0 + pow(max(mu, 0.0), 60.0) * 0.4 + pow(max(mu, 0.0), 9.0) * 0.08) * uGlowAmt;
        // 별
        if (uStars > 0.001) {
          vec3 q = d * 380.0; vec3 cell = floor(q); vec3 f = fract(q) - 0.5;
          float s = hash13(cell);
          float st = step(0.9965, s) * smoothstep(0.42, 0.0, length(f)) * smoothstep(0.02, 0.25, h);
          float tw = 0.55 + 0.45 * sin(uTime * 2.7 + s * 900.0);
          col += vec3(0.85, 0.9, 1.0) * st * tw * uStars * 2.2;
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
);
sky.renderOrder = -10;
sky.frustumCulled = false;
scene.add(sky);

// ---------------------------------------------------------------- sea of clouds (raymarched height field)
const cloudU = {
  uCam: { value: new V3() }, uSunDir: { value: new V3() }, uSunCol: { value: new V3() }, uAmb: { value: new V3() },
  uHor: { value: new V3() }, uGlow: { value: new V3() }, uTime: { value: 0 }, uSunInt: { value: 0 }, uVP: { value: new THREE.Matrix4() },
};
const CLOUD_TOP = 6.0;
const clouds = new THREE.Mesh(
  new THREE.PlaneGeometry(12000, 12000).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    uniforms: cloudU, fog: false,
    vertexShader: /* glsl */`varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCam, uSunDir, uSunCol, uAmb, uHor, uGlow; uniform float uTime, uSunInt; uniform mat4 uVP;
      varying vec3 vW;
      ${NOISE_GLSL}
      float cloudH(vec2 xz){
        vec2 p = xz * 0.0105 + vec2(uTime * 0.012, uTime * 0.004);
        float w = vnoise(p * 0.55 + 3.1);
        p += vec2(w, -w) * 0.9;
        float n = fbm4(p);
        float base = smoothstep(0.28, 0.82, n);
        float puff = fbm4(xz * 0.052 + p * 2.0 + vec2(uTime * 0.02, 0.0));
        return -8.0 + 14.0 * (base * 0.64 + puff * 0.36);
      }
      void main(){
        vec3 rd = normalize(vW - uCam);
        if (rd.y > -0.0004) discard;
        float maxL = min(14.0 / -rd.y, 1100.0);
        const int N = 24;
        float dt = maxL / float(N);
        vec3 p = vW;
        for (int i = 0; i < N; i++){
          vec3 q = p + rd * dt;
          if (q.y - cloudH(q.xz) < 0.0){
            float lo = 0.0, hi = 1.0;
            for (int k = 0; k < 4; k++){ float m = 0.5*(lo+hi); vec3 r = p + rd*dt*m; if (r.y - cloudH(r.xz) < 0.0) hi = m; else lo = m; }
            p = p + rd * dt * hi; break;
          }
          p = q;
        }
        float dist = length(p - uCam);
        float e = 0.7 + dist * 0.004;
        vec3 n = normalize(vec3(cloudH(p.xz - vec2(e, 0.0)) - cloudH(p.xz + vec2(e, 0.0)), 2.0 * e,
                                cloudH(p.xz - vec2(0.0, e)) - cloudH(p.xz + vec2(0.0, e))));
        float hgt = clamp((p.y + 8.0) / 14.0, 0.0, 1.0);
        float sh = 1.0;
        for (int k = 1; k <= 3; k++){ float dd = float(k*k) * 4.5; vec3 sp = p + uSunDir * dd; sh -= 0.3 * smoothstep(-0.6, 0.9, cloudH(sp.xz) - sp.y); }
        sh = clamp(sh, 0.0, 1.0);
        float ndl = clamp(dot(n, uSunDir) * 0.65 + 0.35, 0.0, 1.0);
        float fwd = pow(max(dot(rd, uSunDir), 0.0), 6.0);
        vec3 col = uAmb * (0.30 + 0.7 * hgt) * (0.8 + 0.2 * n.y);
        col += uSunCol * uSunInt * (ndl * sh * 0.42 + fwd * 0.55 * (0.35 + 0.65 * sh)) * (0.35 + 0.65 * hgt);
        float fog = 1.0 - exp(-dist * 0.00105);
        vec2 hd = normalize(rd.xz), sdir = normalize(uSunDir.xz);
        float az = pow(max(dot(hd, sdir), 0.0), 3.0);
        vec3 fogCol = mix(uHor, uGlow, az * 0.85);
        col = mix(col, fogCol, fog);
        vec4 clip = uVP * vec4(p, 1.0);
        gl_FragDepth = clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
);
clouds.position.y = CLOUD_TOP;
clouds.frustumCulled = false;
clouds.renderOrder = -5;
scene.add(clouds);

// ---------------------------------------------------------------- mountains
const MAIN_PEAK = { top: 5.8, seed: 0, drop: 58, span: 56, rim: 1 };
function mountainHeight(x, z, o) {
  const sd = o.seed;
  const r = Math.hypot(x, z), th = Math.atan2(z, x);
  const warp = 1 + 0.5 * (fbm(Math.cos(th) * 1.4 + sd + 3, Math.sin(th) * 1.4 + sd * 1.7 + 3, 3) - 0.5) * 2 * smooth(4, 18, r);
  const R = r / warp;
  // 평탄한 정상 → 가파른 어깨 → 완만해지는 기슭
  const e0 = R - o.top;
  const dd = e0 > 0 ? Math.sqrt(e0 * e0 + 0.6) - Math.sqrt(0.6) : 0;
  let h = -0.014 * Math.min(R, o.top) * Math.min(R, o.top) - o.drop * (1 - Math.exp(-dd / 20)) / (1 - Math.exp(-o.span / 20));
  // 방사형 능선(스퍼)
  const spur = Math.pow(ridged(Math.cos(th) * 2.2 + sd, Math.sin(th) * 2.2 - sd, 3), 1.5);
  h += (spur - 0.45) * dd * 0.28;
  const det = smooth(o.top - 0.5, o.top + 4, R);
  h += (ridged(x * 0.085 + sd, z * 0.085 - sd, 5) - 0.55) * 10 * det * (0.4 + (R / o.span) * 0.8);
  h += (ridged(x * 0.3 + sd, z * 0.3, 4) - 0.5) * 2.6 * det;
  h += (fbm(x * 0.9, z * 0.9 + sd, 3) - 0.5) * 0.22;
  const rim = Math.exp(-Math.pow((R - (o.top + 0.9)) / 1.0, 2));
  const rimMask = smooth(0.35, 0.75, fbm(Math.cos(th) * 2.5 + 11 + sd, Math.sin(th) * 2.5 + 4, 2));
  h += Math.pow(ridged(x * 0.4 + sd * 3, z * 0.4, 3), 1.6) * 2.6 * rim * o.rim * (0.3 + rimMask);
  return h;
}
function buildMountain(o, KR, SEG, RMAX) {
  const pos = [], idx = [];
  for (let k = 0; k <= KR; k++) {
    const r = RMAX * Math.pow(k / KR, 1.7);
    for (let j = 0; j < SEG; j++) {
      const th = (j / SEG) * Math.PI * 2;
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      pos.push(x, mountainHeight(x, z, o), z);
    }
  }
  for (let k = 0; k < KR; k++) for (let j = 0; j < SEG; j++) {
    const a = k * SEG + j, b = (k + 1) * SEG + j, c = (k + 1) * SEG + ((j + 1) % SEG), d = k * SEG + ((j + 1) % SEG);
    idx.push(a, d, b, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const nrm = g.attributes.normal, col = new Float32Array(pos.length);
  for (let i = 0; i < nrm.count; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const ny = nrm.getY(i);
    const strata = fbm(x * 0.05 + y * 0.35, z * 0.05, 3);
    const n2 = fbm(x * 0.32 + 9, z * 0.32, 3);
    const rock = [lerp(0.028, 0.09, strata), lerp(0.025, 0.078, strata), lerp(0.024, 0.07, strata)];
    let snow = smooth(0.58, 0.78, ny + (n2 - 0.5) * 0.45);
    if (Math.hypot(x, z) < o.top - 0.4) snow = Math.max(snow, smooth(0.25, 0.7, n2 + 0.25));
    snow *= smooth(-50, -20, y) * 0.95;
    col[i * 3] = lerp(rock[0], 0.72, snow);
    col[i * 3 + 1] = lerp(rock[1], 0.75, snow);
    col[i * 3 + 2] = lerp(rock[2], 0.82, snow);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
const mistU = { uMistCol: { value: new V3() } };
function makeRockMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0.0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uMistCol = mistU.uMistCol;
    sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWPos; uniform vec3 uMistCol;\n' + sh.fragmentShader.replace('#include <fog_fragment>',
      '#include <fog_fragment>\n { float mist = smoothstep(16.0, 1.0, vWPos.y); gl_FragColor.rgb = mix(gl_FragColor.rgb, uMistCol, mist * 0.9); }');
  };
  m.customProgramCacheKey = () => 'rock';
  return m;
}
const rockMat = makeRockMat();
const mainPeak = new THREE.Mesh(buildMountain(MAIN_PEAK, 120, 200, 64), rockMat);
mainPeak.position.copy(O);
mainPeak.castShadow = true; mainPeak.receiveShadow = true;
scene.add(mainPeak);

const farDefs = [
  { x: -250, z: -700, top: 36, sc: 3.2, seed: 11 }, { x: 140, z: -560, top: 22, sc: 2.4, seed: 23 },
  { x: -620, z: -330, top: 28, sc: 3.6, seed: 37 }, { x: 640, z: -420, top: 30, sc: 3.6, seed: 41 },
  { x: -380, z: 180, top: 14, sc: 2.6, seed: 53 }, { x: 330, z: 300, top: 20, sc: 2.8, seed: 67 },
  { x: 900, z: -900, top: 60, sc: 6.0, seed: 83 },
  { x: -1100, z: -700, top: 50, sc: 6.5, seed: 97 },
];
for (const d of farDefs) {
  const geo = buildMountain({ top: 1.2, seed: d.seed, drop: 58, span: 56, rim: 0.3 }, d.near ? 90 : 50, d.near ? 150 : 90, 64);
  const m = new THREE.Mesh(geo, rockMat);
  m.scale.set(d.sc, d.sc * 0.9, d.sc);
  m.position.set(d.x, d.top, d.z);
  m.rotation.y = d.seed;
  scene.add(m);
}

// ---------------------------------------------------------------- lights
const sunLight = new THREE.DirectionalLight(0xffffff, 0);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
Object.assign(sunLight.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 200 });
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.035;
scene.add(sunLight, sunLight.target);
const hemi = new THREE.HemisphereLight(0x223355, 0x332211, 1.0);
scene.add(hemi);

// ---------------------------------------------------------------- procedural textures
function makeScaleTextures(noBelly = false) {
  const W = 1024, H = 512, cols = 22, rows = 10;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const hc = document.createElement('canvas'); hc.width = W; hc.height = H; const hg = hc.getContext('2d');
  g.fillStyle = '#0d0403'; g.fillRect(0, 0, W, H);
  hg.fillStyle = '#000'; hg.fillRect(0, 0, W, H);
  const cw = W / cols, rh = H / rows;
  // 배 비늘판
  for (let r = -1; r <= (noBelly ? -2 : rows * 2 + 1); r++) {
    const y = r * rh * 0.5, x0 = W * 0.39, x1 = W * 0.61;
    const gr = g.createLinearGradient(0, y - rh * 0.55, 0, y);
    gr.addColorStop(0, '#7e5a38'); gr.addColorStop(0.75, '#5a3c24'); gr.addColorStop(1, '#2e1c10');
    g.fillStyle = gr; g.beginPath(); g.roundRect(x0, y - rh * 0.55, x1 - x0, rh * 0.55, rh * 0.18); g.fill();
    const hgr = hg.createLinearGradient(0, y - rh * 0.55, 0, y);
    hgr.addColorStop(0, '#fff'); hgr.addColorStop(0.8, '#999'); hgr.addColorStop(1, '#000');
    hg.fillStyle = hgr; hg.beginPath(); hg.roundRect(x0, y - rh * 0.55, x1 - x0, rh * 0.52, rh * 0.18); hg.fill();
  }
  for (let r = -1; r <= rows + 1; r++) {
    for (let ci = -1; ci <= cols; ci++) {
      const off = (((r % 2) + 2) % 2) * 0.5;
      const cx = (ci + off + 0.5) * cw, cy = r * rh;
      const u = cx / W;
      if (!noBelly && u > 0.39 && u < 0.61) continue;
      const back = Math.min(Math.abs(u), Math.abs(1 - u)); // 0 = 등, 0.5 = 배
      const sideK = smooth(0.08, 0.33, back);
      const hv = hash2(((ci % cols) + cols) % cols, ((r % rows) + rows) % rows);
      const base = [lerp(38, 92, sideK) + hv * 18, lerp(10, 22, sideK) + hv * 6, lerp(9, 16, sideK) + hv * 4];
      const hi = [base[0] * 2.1 + 30, base[1] * 2.0 + 18, base[2] * 1.6 + 6];
      // 기와처럼 겹친 방패형 비늘: 자유단(꼬리쪽 = 캔버스 위)이 밝고 볼록
      const sw = cw * 0.56, top = cy - rh * 1.08, bot = cy + rh * 0.1;
      const shield = (ctx) => {
        ctx.beginPath();
        ctx.moveTo(cx - sw, bot);
        ctx.lineTo(cx - sw, top + rh * 0.45);
        ctx.quadraticCurveTo(cx - sw, top, cx, top - rh * 0.05);
        ctx.quadraticCurveTo(cx + sw, top, cx + sw, top + rh * 0.45);
        ctx.lineTo(cx + sw, bot); ctx.closePath();
      };
      const gr = g.createLinearGradient(0, bot, 0, top);
      gr.addColorStop(0, '#060202');
      gr.addColorStop(0.45, `rgb(${base.map(Math.round).join(',')})`);
      gr.addColorStop(0.88, `rgb(${hi.map(Math.round).join(',')})`);
      gr.addColorStop(1, `rgb(${base.map(Math.round).join(',')})`);
      g.fillStyle = gr; shield(g); g.fill();
      g.strokeStyle = 'rgba(8,2,2,0.9)'; g.lineWidth = 2; shield(g); g.stroke();
      const hgr = hg.createLinearGradient(0, bot, 0, top);
      hgr.addColorStop(0, '#202020'); hgr.addColorStop(0.75, '#e0e0e0'); hgr.addColorStop(0.95, '#ffffff'); hgr.addColorStop(1, '#808080');
      hg.fillStyle = hgr; shield(hg); hg.fill();
      hg.strokeStyle = '#000'; hg.lineWidth = 2.5; shield(hg); hg.stroke();
    }
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(hc); bump.colorSpace = THREE.NoColorSpace;
  for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  return { map, bump };
}
function makeWingTextures() {
  const W = 1024, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const tc = document.createElement('canvas'); tc.width = W; tc.height = H; const tg = tc.getContext('2d');
  const gr = g.createLinearGradient(0, H, 0, 0);
  gr.addColorStop(0, '#2a0a08'); gr.addColorStop(0.6, '#4e140e'); gr.addColorStop(1, '#6a2014');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const tgr = tg.createLinearGradient(0, H, 0, 0);
  tgr.addColorStop(0, '#333'); tgr.addColorStop(0.5, '#cfcfcf'); tgr.addColorStop(1, '#fff');
  tg.fillStyle = tgr; tg.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { // 얼룩
    const x = rand() * W, y = rand() * H, r = 4 + rand() * 30;
    g.fillStyle = `rgba(${rand() < 0.5 ? '20,4,3' : '120,40,22'},${0.05 + rand() * 0.08})`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 70; i++) { // 혈관
    let x = rand() * W, y = H;
    const lw = 0.8 + rand() * 2.4;
    g.strokeStyle = `rgba(24,5,4,${0.35 + rand() * 0.4})`; g.lineWidth = lw;
    tg.strokeStyle = 'rgba(40,40,40,0.8)'; tg.lineWidth = lw * 1.6;
    g.beginPath(); g.moveTo(x, y); tg.beginPath(); tg.moveTo(x, y);
    while (y > 0) { x += (rand() - 0.5) * 14; y -= 6 + rand() * 10; g.lineTo(x, y); tg.lineTo(x, y); }
    g.stroke(); tg.stroke();
  }
  for (let k = 0; k <= 6; k++) { // 뼈대 경계
    const x = (k / 6) * W;
    const bg = tg.createLinearGradient(x - 26, 0, x + 26, 0);
    bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(0.5, 'rgba(0,0,0,0.95)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
    tg.fillStyle = bg; tg.fillRect(x - 26, 0, 52, H);
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const thin = new THREE.CanvasTexture(tc); thin.colorSpace = THREE.NoColorSpace;
  return { map, thin };
}
const scaleTex = makeScaleTextures();
const wingTex = makeWingTextures();

// ---------------------------------------------------------------- materials
const SKIN_U = { uAwake: { value: 0 }, uEmber: { value: 0 } };
const SKIN_GLSL_MAP = /* glsl */`#include <map_fragment>
  { float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
    vec3 stone = vec3(0.075, 0.075, 0.08) + vec3(l) * 1.1;
    diffuseColor.rgb = mix(stone, diffuseColor.rgb, uAwake); }`;
const SKIN_GLSL_FROST = /* glsl */`#include <normal_fragment_maps>
  { vec3 wN = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
    float fr = (1.0 - uAwake) * smoothstep(0.2, 0.75, wN.y);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.78, 0.86), fr * 0.92); }`;
function makeSkinMat(map, bump, key) {
  const m = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 2.2, roughness: 0.48, metalness: 0.25 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAwake = SKIN_U.uAwake; sh.uniforms.uEmber = SKIN_U.uEmber;
    sh.fragmentShader = 'uniform float uAwake; uniform float uEmber;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', SKIN_GLSL_MAP)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor *= uAwake; roughnessFactor = mix(0.85, roughnessFactor, uAwake);')
      .replace('#include <normal_fragment_maps>', SKIN_GLSL_FROST)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float hg = texture2D(bumpMap, vBumpMapUv).r;
          float flow = 0.6 + 0.4 * sin(vBumpMapUv.y * 2.3 - uEmber * 9.0);
          totalEmissiveRadiance += vec3(1.0, 0.26, 0.03) * uEmber * flow * smoothstep(0.16, 0.0, hg) * 2.2; }`);
  };
  m.customProgramCacheKey = () => 'skin-' + key;
  return m;
}
const bodyMat = makeSkinMat(scaleTex.map, scaleTex.bump, 'body');
const headTex = makeScaleTextures(true);
const headMap = headTex.map; headMap.repeat.set(2, 1);
const headBump = headTex.bump; headBump.repeat.set(2, 1);
const lidMat = new THREE.MeshStandardMaterial({ color: 0x2c2224, roughness: 0.78, metalness: 0.0 });
const headMat = makeSkinMat(headMap, headBump, 'head');
const hornMat = new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 0.42, metalness: 0.1 });
const hornTipMat = new THREE.MeshStandardMaterial({ color: 0x2a201a, roughness: 0.35, metalness: 0.15 });
const toothMat = new THREE.MeshStandardMaterial({ color: 0xd9ccb0, roughness: 0.35 });
const mouthMat = new THREE.MeshStandardMaterial({ color: 0x2a0604, roughness: 0.6, emissive: 0x000000 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x050202, roughness: 0.7 });

const WING_U = { uSunDirV: { value: new V3() }, uSunCol: { value: new V3() } };
const wingMat = new THREE.MeshStandardMaterial({ map: wingTex.map, emissiveMap: wingTex.thin, emissive: 0x000000, side: THREE.DoubleSide, roughness: 0.72, metalness: 0.0 });
wingMat.onBeforeCompile = (sh) => {
  sh.uniforms.uAwake = SKIN_U.uAwake; sh.uniforms.uSunDirV = WING_U.uSunDirV; sh.uniforms.uSunCol = WING_U.uSunCol;
  sh.fragmentShader = 'uniform float uAwake; uniform vec3 uSunDirV; uniform vec3 uSunCol;\n' + sh.fragmentShader
    .replace('#include <map_fragment>', SKIN_GLSL_MAP)
    .replace('#include <normal_fragment_maps>', SKIN_GLSL_FROST)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 vdir = normalize(vViewPosition);
        float back = pow(max(dot(-vdir, uSunDirV), 0.0), 2.2);
        totalEmissiveRadiance += uSunCol * vec3(1.0, 0.34, 0.14) * (back * 1.1 + 0.03) * emissiveColor.r * smoothstep(0.3, 1.0, uAwake); }`);
};
wingMat.customProgramCacheKey = () => 'wing';

const EYE_U = { uPupil: { value: 0.3 }, uGlow: { value: 2.0 } };
const eyeMat = new THREE.ShaderMaterial({
  uniforms: EYE_U,
  vertexShader: /* glsl */`varying vec3 vP; varying vec3 vN; varying vec3 vV;
    void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: /* glsl */`uniform float uPupil, uGlow; varying vec3 vP; varying vec3 vN; varying vec3 vV;
    void main(){
      vec3 p = normalize(vP); float r = length(p.xy);
      float ang = atan(p.y, p.x);
      float streak = 0.6 + 0.4 * sin(ang * 37.0 + sin(ang * 11.0) * 3.0) * sin(ang * 17.0 + 1.0);
      vec3 iris = mix(vec3(1.0, 0.66, 0.16), vec3(0.85, 0.2, 0.02), smoothstep(0.05, 0.85, r)) * streak;
      iris *= smoothstep(-0.35, 0.55, p.z);
      float w = uPupil * sqrt(max(1.0 - p.y * p.y / 0.8, 0.0));
      float slit = (1.0 - smoothstep(w * 0.7, w + 0.01, abs(p.x))) * step(0.0, p.z);
      vec3 col = iris * uGlow * (1.0 - slit);
      col += vec3(1.0, 0.55, 0.1) * uGlow * 0.5 * (1.0 - smoothstep(0.0, w * 3.0 + 0.05, abs(p.x))) * (1.0 - slit) * smoothstep(0.2, 0.9, p.z);
      vec3 n = normalize(vN); vec3 v = normalize(vV);
      float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      vec3 h = normalize(v + normalize(vec3(0.35, 0.65, 0.7)));
      col += vec3(1.0, 0.95, 0.85) * pow(max(dot(n, h), 0.0), 220.0) * 1.5 + fres * vec3(0.12, 0.07, 0.04);
      gl_FragColor = vec4(col, 1.0);
    }`,
});

// ---------------------------------------------------------------- dragon: spine & poses
const NR = 120, M = 18;
const sArr = Array.from({ length: NR }, (_, i) => i / (NR - 1));
const RAD_K = [[0, 0.52], [0.08, 0.58], [0.17, 0.74], [0.26, 0.95], [0.36, 1.0], [0.46, 0.84], [0.56, 0.64], [0.7, 0.42], [0.85, 0.22], [1.0, 0.03]];
function radiusAt(s) {
  for (let k = 1; k < RAD_K.length; k++) if (s <= RAD_K[k][0]) {
    const [s0, r0] = RAD_K[k - 1], [s1, r1] = RAD_K[k]; const u = (s - s0) / (s1 - s0);
    return lerp(r0, r1, lerp(u, u * u * (3 - 2 * u), 0.5));
  }
  return 0.03;
}
const radArr = sArr.map(radiusAt);
const groundY = (x, z) => mountainHeight(x, z, MAIN_PEAK);

function resample(pts, n) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = cum[cum.length - 1], out = []; let k = 0;
  for (let i = 0; i < n; i++) {
    const tg = (i / (n - 1)) * L;
    while (k < pts.length - 2 && cum[k + 1] < tg) k++;
    const u = (tg - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]);
    out.push(new V3().lerpVectors(pts[k], pts[k + 1], clamp(u, 0, 1)));
  }
  return { pts: out, L };
}
const K_TURN = Math.PI * 2 * 1.3;
const aBack = Math.atan2(-F.z, -F.x);
const COIL_DIR = -1;
function coilRaw(s) {
  const a = aBack + COIL_DIR * (0.5 - s) * K_TURN;
  const r = 2.05 + 2.2 * s;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  return new V3(x, groundY(x, z) + radiusAt(s) * 0.88, z);
}
const coil = resample(Array.from({ length: 800 }, (_, i) => coilRaw(i / 799)), NR);
// 일어선 자세: 머리→가슴→허리는 곡선, 나머지는 똬리
const rearCtrl = [
  F.clone().multiplyScalar(2.45).addScaledVector(UP, 6.7),
  F.clone().multiplyScalar(1.55).addScaledVector(UP, 7.0),
  F.clone().multiplyScalar(0.85).addScaledVector(UP, 6.5),
  F.clone().multiplyScalar(0.45).addScaledVector(UP, 5.4),
  F.clone().multiplyScalar(0.1).addScaledVector(UP, 4.1),
  F.clone().multiplyScalar(-0.6).addScaledVector(UP, 2.6),
  F.clone().multiplyScalar(-1.6).addScaledVector(UP, 1.3),
  coilRaw(0.44), coilRaw(0.5),
];
const rearCurve = new THREE.CatmullRomCurve3(rearCtrl, false, 'centripetal');
const restDense = [...rearCurve.getSpacedPoints(400)];
for (let i = 1; i <= 400; i++) restDense.push(coilRaw(0.5 + 0.5 * (i / 400)));
const rest = resample(restDense, NR);
// 이륙 비행 경로 (머리 위치에서 시작)
const h0 = rest.pts[0].clone();
const dir0 = h0.clone().sub(rest.pts[3]).normalize();
const C5 = F.clone().multiplyScalar(2.2).addScaledVector(S, -9.2).addScaledVector(UP, 0.0);
const sun19 = sunDirAt(19.0, new V3());
const pathCurve = new THREE.CatmullRomCurve3([
  h0.clone(),
  h0.clone().addScaledVector(dir0, 3.0),
  h0.clone().addScaledVector(F, 6.5).addScaledVector(UP, 8).addScaledVector(S, -0.6),
  h0.clone().addScaledVector(F, 13).addScaledVector(UP, 17).addScaledVector(S, 0.8),
  C5.clone().addScaledVector(sun19, 48).addScaledVector(UP, 6),
  C5.clone().addScaledVector(sun19, 150).addScaledVector(UP, 4),
  C5.clone().addScaledVector(sun19, 320),
], false, 'centripetal');
const pathLen = pathCurve.getLength();
const T0 = 15.3; // 이륙
const flyDist = (tau) => tau <= 0 ? 0 : 3.0 * tau * tau + 4.0 * tau;
const _tp = new V3(), _tq = new V3();
function trackPoint(x, t, out) {
  if (x <= 0) {
    const f = clamp(-x / rest.L, 0, 1) * (NR - 1);
    const i = Math.min(NR - 2, Math.floor(f));
    return out.lerpVectors(rest.pts[i], rest.pts[i + 1], f - i);
  }
  if (x <= pathLen) pathCurve.getPointAt(x / pathLen, out);
  else { pathCurve.getPointAt(1, out); pathCurve.getTangentAt(1, _tq); out.addScaledVector(_tq, x - pathLen); }
  const A = 0.55 * smooth(0, 10, x) * (1 - smooth(60, 120, x) * 0.5);
  const ph = x * 0.34 + t * 4.2;
  out.addScaledVector(S, A * Math.sin(ph)).addScaledVector(UP, A * 0.6 * Math.sin(ph + 1.3));
  return out;
}

// spine state
const P = Array.from({ length: NR }, () => new V3());
const TT = Array.from({ length: NR }, () => new V3());
const FW = Array.from({ length: NR }, () => new V3());
const NN = Array.from({ length: NR }, () => new V3());
const RR = Array.from({ length: NR }, () => new V3());
const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _e = new V3();
const BACK = F.clone().negate();

function computeSpine(t) {
  if (t < T0) {
    const p = smooth(9.0, 12.6, t);
    const stir = bell(t, 6.3, 6.6, 7.0, 7.5);
    const sway = smooth(10, 12, t) * (1 - smooth(14.0, 15.0, t));
    for (let i = 0; i < NR; i++) {
      const s = sArr[i];
      const w = ease((p - s * 0.4) / 0.6);
      P[i].lerpVectors(coil.pts[i], rest.pts[i], w);
      if (s < 0.12) P[i].y += stir * 0.08 * (1 - s / 0.12);
      if (s > 0.75) { const k = (s - 0.75) / 0.25; P[i].addScaledVector(S, Math.sin(t * 1.6 - s * 6) * 0.25 * k * k * sway); }
    }
  } else {
    const d = flyDist(t - T0);
    for (let i = 0; i < NR; i++) trackPoint(d - sArr[i] * rest.L, t, P[i]);
  }
  for (let i = 0; i < NR; i++) {
    TT[i].subVectors(P[Math.min(i + 1, NR - 1)], P[Math.max(i - 1, 0)]).normalize();
    FW[i].copy(TT[i]).negate();
    const k = smooth(0.5, 0.95, Math.abs(TT[i].y));
    _a.copy(UP).multiplyScalar(1 - k).addScaledVector(BACK, k);
    NN[i].copy(_a).addScaledVector(TT[i], -TT[i].dot(_a)).normalize();
  }
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 1; i < NR - 1; i++) {
      _a.copy(NN[i - 1]).add(NN[i + 1]).addScaledVector(NN[i], 2);
      NN[i].copy(_a).addScaledVector(TT[i], -TT[i].dot(_a)).normalize();
    }
  }
  for (let i = 0; i < NR; i++) RR[i].crossVectors(FW[i], NN[i]).normalize();
}
function spineIndex(s) { return Math.round(clamp(s, 0, 1) * (NR - 1)); }

// ---------------------------------------------------------------- dragon: meshes
const dragon = new THREE.Group();
dragon.position.copy(O);
scene.add(dragon);

// body tube
const bodyGeo = new THREE.BufferGeometry();
{
  const pos = new Float32Array(NR * (M + 1) * 3), uv = new Float32Array(NR * (M + 1) * 2), idx = [];
  for (let i = 0; i < NR; i++) for (let j = 0; j <= M; j++) { const v = i * (M + 1) + j; uv[v * 2] = j / M; uv[v * 2 + 1] = sArr[i] * 17; }
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * (M + 1) + j, b = a + M + 1, c = b + 1, d = a + 1;
    idx.push(a, b, d, b, c, d);
  }
  bodyGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  bodyGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  bodyGeo.setIndex(idx);
}
const body = new THREE.Mesh(bodyGeo, bodyMat);
body.castShadow = body.receiveShadow = true; body.frustumCulled = false;
dragon.add(body);

function updateBody(t) {
  const pos = bodyGeo.attributes.position.array;
  const breathe = Math.sin(t * 1.25) * (1 - smooth(9, 11, t)) * 0.045 + Math.sin(t * 2.2) * smooth(9, 11, t) * 0.02;
  for (let i = 0; i < NR; i++) {
    const s = sArr[i];
    const r = radArr[i] * (1 + breathe * Math.exp(-Math.pow((s - 0.38) / 0.12, 2)));
    const p = P[i], n = NN[i], rt = RR[i];
    for (let j = 0; j <= M; j++) {
      const ph = (j / M) * Math.PI * 2, c = Math.cos(ph), sn = Math.sin(ph);
      const rf = r * (1 - 0.1 * Math.max(0, -c)) * (1 + 0.05 * Math.max(0, c));
      const v = (i * (M + 1) + j) * 3;
      pos[v] = p.x + (n.x * c + rt.x * sn) * rf;
      pos[v + 1] = p.y + (n.y * c + rt.y * sn) * rf;
      pos[v + 2] = p.z + (n.z * c + rt.z * sn) * rf;
    }
  }
  bodyGeo.attributes.position.needsUpdate = true;
  bodyGeo.computeVertexNormals();
  const nr = bodyGeo.attributes.normal.array;
  for (let i = 0; i < NR; i++) {
    const a = i * (M + 1) * 3, b = (i * (M + 1) + M) * 3;
    for (let k = 0; k < 3; k++) { const m = (nr[a + k] + nr[b + k]) * 0.5; nr[a + k] = nr[b + k] = m; }
  }
}

// dorsal spikes
const NSP = 48;
const spikeGeo = new THREE.ConeGeometry(0.12, 0.6, 5).translate(0, 0.3, 0);
const spikes = new THREE.InstancedMesh(spikeGeo, hornMat, NSP);
spikes.castShadow = true; spikes.frustumCulled = false;
dragon.add(spikes);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _sc = new V3();
function updateSpikes() {
  for (let k = 0; k < NSP; k++) {
    const s = 0.035 + (k / (NSP - 1)) * 0.93;
    const i = spineIndex(s), r = radArr[i];
    _a.copy(NN[i]).addScaledVector(TT[i], 0.6).normalize();
    _q.setFromUnitVectors(UP, _a);
    _b.copy(P[i]).addScaledVector(NN[i], r * 0.86);
    const big = 1 + 0.5 * Math.exp(-Math.pow((s - 0.3) / 0.12, 2));
    const sz = (0.35 + r * 0.75) * big * (k % 2 ? 0.8 : 1.0);
    _sc.set(sz, sz, sz);
    _m4.compose(_b, _q, _sc);
    spikes.setMatrixAt(k, _m4);
  }
  spikes.instanceMatrix.needsUpdate = true;
}

// tail blade
const tailBlade = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), hornMat);
tailBlade.castShadow = true;
dragon.add(tailBlade);
function updateTail() {
  const i = NR - 3;
  _a.copy(TT[i]); // 꼬리 쪽
  const m = new THREE.Matrix4().makeBasis(RR[i], NN[i], _a);
  tailBlade.quaternion.setFromRotationMatrix(m);
  tailBlade.position.copy(P[NR - 1]).addScaledVector(_a, 0.25);
  tailBlade.scale.set(0.3, 0.04, 0.55);
}

// tapered tube helper
function taperTube(points, r0, r1, segs = 24, radial = 8) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, p = curve.getPointAt(u), r = lerp(r0, r1, Math.pow(u, 0.85));
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
      pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// head
const sphereGeo = new THREE.SphereGeometry(1, 32, 20);
const head = new THREE.Group();
dragon.add(head);
const headInner = new THREE.Group();
const HS = 1.32;
headInner.scale.setScalar(HS);
head.add(headInner);
function ell(parent, mat, sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(sphereGeo, mat);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
// 머리: 단면(초타원)을 z축을 따라 이어 붙인 로프트 메쉬
function keyInterp(keys, z) {
  if (z <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) if (z <= keys[k][0]) {
    const u = (z - keys[k - 1][0]) / (keys[k][0] - keys[k - 1][0]);
    return lerp(keys[k - 1][1], keys[k][1], u * u * (3 - 2 * u));
  }
  return keys[keys.length - 1][1];
}
const gauss = (x, c, w) => Math.exp(-((x - c) / w) * ((x - c) / w));
const HEAD_PROF = {
  W: [[-0.35, 0.3], [-0.1, 0.46], [0.25, 0.52], [0.6, 0.48], [0.95, 0.41], [1.3, 0.32], [1.7, 0.28], [2.0, 0.29], [2.18, 0.2], [2.3, 0.03]],
  Ht: [[-0.35, 0.3], [-0.1, 0.44], [0.3, 0.5], [0.7, 0.42], [1.0, 0.35], [1.4, 0.26], [1.8, 0.21], [2.05, 0.21], [2.2, 0.14], [2.3, 0.03]],
  Hb: [[-0.35, 0.3], [0.0, 0.32], [0.4, 0.24], [1.0, 0.13], [1.6, 0.11], [2.0, 0.11], [2.2, 0.07], [2.3, 0.02]],
  Y: [[-0.35, 0.05], [0.5, 0.05], [1.5, 0.0], [2.3, 0.0]],
  bump(z, a) {
    let b = 0.1 * gauss(z, 0.92, 0.22) * gauss(a, 0.8, 0.28);
    b -= 0.055 * gauss(z, 1.02, 0.12) * gauss(a, 1.3, 0.22);
    b += 0.07 * gauss(z, 0.35, 0.25) * gauss(a, 1.95, 0.35);
    b += 0.045 * gauss(z, 1.98, 0.1) * gauss(a, 0.55, 0.25);
    b += 0.03 * gauss(a, 0, 0.12) * smooth(0.6, 1.0, z) * (1 - smooth(1.7, 2.0, z));
    return b + 0.02 * (vnoise(z * 9, a * 6) - 0.5);
  },
};
const JAW_PROF = {
  W: [[-0.05, 0.4], [0.5, 0.37], [1.2, 0.29], [1.8, 0.24], [2.0, 0.17], [2.1, 0.02]],
  Ht: [[-0.05, 0.06], [2.1, 0.04]],
  Hb: [[-0.05, 0.2], [0.6, 0.2], [1.2, 0.15], [1.8, 0.12], [2.0, 0.08], [2.1, 0.02]],
  Y: [[-0.05, -0.06], [2.1, -0.06]],
  bump(z, a) { return 0.03 * gauss(z, 1.85, 0.15) * gauss(a, Math.PI, 0.5) + 0.015 * (vnoise(z * 8, a * 5) - 0.5); },
};
function loftPoint(prof, z, ph, out) {
  const s = Math.sin(ph), c = Math.cos(ph), n = 2.5;
  const sx = Math.sign(s) * Math.pow(Math.abs(s), 2 / n), cy = Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
  const Y = keyInterp(prof.Y, z);
  let x = keyInterp(prof.W, z) * sx, y = (c >= 0 ? keyInterp(prof.Ht, z) : keyInterp(prof.Hb, z)) * cy;
  let a = ph % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2;
  const b = prof.bump(z, Math.abs(a)), len = Math.hypot(x, y) || 1;
  x += (x / len) * b; y += (y / len) * b;
  return out.set(x, y + Y, z);
}
function loftGeo(prof, z0, z1, NZ, NPH, vScale) {
  const pos = [], uv = [], idx = [], p = new V3();
  for (let i = 0; i <= NZ; i++) {
    const z = lerp(z0, z1, Math.pow(i / NZ, 0.9));
    for (let j = 0; j <= NPH; j++) {
      loftPoint(prof, z, (j / NPH) * Math.PI * 2, p);
      pos.push(p.x, p.y, p.z); uv.push(j / NPH, z * vScale);
    }
  }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NPH; j++) {
    const a = i * (NPH + 1) + j, b = a + NPH + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const skull = new THREE.Mesh(loftGeo(HEAD_PROF, -0.35, 2.3, 70, 48, 4.4), headMat);
skull.castShadow = skull.receiveShadow = true;
headInner.add(skull);
ell(headInner, mouthMat, 0.26, 0.05, 0.85, 0, -0.1, 1.05);
for (const sx of [1, -1]) {
  const np = loftPoint(HEAD_PROF, 2.04, sx * 0.62, new V3());
  ell(headInner, darkMat, 0.05, 0.03, 0.065, np.x * 0.96, np.y * 0.96, np.z, 0, sx * 0.3, 0);
  // 뿔
  const sgn = sx;
  const horn = new THREE.Mesh(taperTube([
    new V3(sgn * 0.27, 0.36, 0.15), new V3(sgn * 0.42, 0.6, -0.35), new V3(sgn * 0.56, 0.76, -1.05),
    new V3(sgn * 0.62, 0.64, -1.75), new V3(sgn * 0.57, 0.86, -2.35)], 0.15, 0.008, 30, 10), hornMat);
  horn.castShadow = true; headInner.add(horn);
  const horn2 = new THREE.Mesh(taperTube([
    new V3(sgn * 0.45, 0.04, 0.05), new V3(sgn * 0.7, -0.02, -0.42), new V3(sgn * 0.88, -0.1, -0.98)], 0.085, 0.006, 16, 8), hornTipMat);
  horn2.castShadow = true; headInner.add(horn2);
  for (let k = 0; k < 3; k++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.32 - k * 0.06, 5).translate(0, 0.16, 0), hornTipMat);
    sp.position.set(sgn * (0.5 - k * 0.02), -0.18 - k * 0.04, 0.25 - k * 0.22);
    sp.rotation.set(-1.9, 0, sgn * 0.6);
    headInner.add(sp);
  }
  // 윗니
  for (let k = 0; k < 8; k++) {
    const z = 0.62 + k * 0.17, fang = k === 6;
    const th = fang ? 0.2 : 0.08;
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(fang ? 0.034 : 0.02, th, 5).translate(0, th / 2, 0), toothMat);
    tooth.position.set(sgn * keyInterp(HEAD_PROF.W, z) * 0.8, keyInterp(HEAD_PROF.Y, z) - keyInterp(HEAD_PROF.Hb, z) * 0.6, z); tooth.rotation.x = Math.PI;
    headInner.add(tooth);
  }
}
// 머리 뒤 볏
for (let k = 0; k < 3; k++) {
  const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5 - k * 0.08, 5).translate(0, 0.25, 0), hornMat);
  sp.position.set(0, 0.42 - k * 0.04, -0.05 - k * 0.3); sp.rotation.x = -1.15;
  headInner.add(sp);
}
// 아래턱
const jaw = new THREE.Group();
jaw.position.set(0, -0.1, 0.1);
headInner.add(jaw);
{
  const jm = new THREE.Mesh(loftGeo(JAW_PROF, -0.05, 2.1, 50, 36, 4.4), headMat);
  jm.castShadow = jm.receiveShadow = true; jaw.add(jm);
}
ell(jaw, mouthMat, 0.27, 0.04, 0.85, 0, -0.01, 1.0);
for (const sx of [1, -1]) for (let k = 0; k < 6; k++) {
  const z = 0.6 + k * 0.2;
  const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.1, 5).translate(0, 0.05, 0), toothMat);
  tooth.position.set(sx * keyInterp(JAW_PROF.W, z) * 0.8, -0.02, z);
  jaw.add(tooth);
}
// 눈 + 눈꺼풀
const EYE_R = 0.115;
const eyes = [];
for (const sx of [1, -1]) {
  const g = new THREE.Group();
  loftPoint(HEAD_PROF, 1.02, sx * 1.3, g.position);
  g.position.x *= 0.86; g.position.y -= 0.015;
  const z = new V3(sx * 0.85, 0.2, 0.45).normalize();
  const x = new V3().crossVectors(UP, z).normalize();
  const y = new V3().crossVectors(z, x);
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  g.position.addScaledVector(z, -0.03);
  g.scale.set(1, 1, 0.72);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(EYE_R, 32, 20), eyeMat);
  g.add(eye);
  const upper = new THREE.Mesh(new THREE.SphereGeometry(EYE_R * 1.1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidMat);
  const lower = new THREE.Mesh(new THREE.SphereGeometry(EYE_R * 1.08, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidMat);
  g.add(upper, lower);
  headInner.add(g);
  eyes.push({ g, upper, lower, side: sx });
}

// legs
const legs = [];
function makeLeg(s, side, front) {
  const ru = front ? 0.19 : 0.26, rl = front ? 0.13 : 0.17;
  const Lu = front ? 0.9 : 1.2, Ll = front ? 0.8 : 0.95;
  const up = new THREE.Mesh(new THREE.CapsuleGeometry(ru, Lu - ru, 4, 10), bodyMat);
  const lo = new THREE.Mesh(new THREE.CapsuleGeometry(rl, Ll - rl, 4, 10), bodyMat);
  const foot = new THREE.Group();
  ell(foot, bodyMat, rl * 1.25, rl * 1.4, rl * 0.75, 0, rl * 0.5, 0);
  for (let k = -1; k <= 1; k++) {
    const cl = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.32, 5).translate(0, 0.16, 0), hornTipMat);
    cl.position.set(k * 0.09, 0, 0); cl.rotation.set(0, 0, -k * 0.35);
    foot.add(cl);
  }
  for (const m of [up, lo]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; dragon.add(m); }
  dragon.add(foot);
  legs.push({ s, side, front, up, lo, foot, Lu, Ll });
}
makeLeg(0.25, 1, true); makeLeg(0.25, -1, true); makeLeg(0.47, 1, false); makeLeg(0.47, -1, false);
function placeSeg(mesh, a, b) {
  _e.subVectors(b, a); const len = _e.length();
  mesh.position.copy(a).addScaledVector(_e, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, _e.multiplyScalar(1 / len));
}
const _k1 = new V3(), _k2 = new V3(), _k3 = new V3();
function legDir(out, i, side, a, b, c) { return out.copy(NN[i]).multiplyScalar(a).addScaledVector(FW[i], b).addScaledVector(RR[i], c * side).normalize(); }
function updateLegs(t) {
  const wRear = smooth(9.5, 12.5, t), wFly = smooth(T0, T0 + 1.3, t);
  for (const L of legs) {
    const i = spineIndex(L.s), r = radArr[i];
    const root = _a.copy(P[i]).addScaledVector(RR[i], L.side * r * 0.72).addScaledVector(NN[i], -r * 0.3);
    legDir(_k1, i, L.side, -0.95, 0.2, 0.3); legDir(_k2, i, L.side, -0.45, 0.88, 0.05);
    if (L.front) {
      legDir(_k3, i, L.side, -0.75, -0.25, 0.55); _k1.lerp(_k3, wRear).normalize();
      legDir(_k3, i, L.side, -0.85, 0.45, 0.1); _k2.lerp(_k3, wRear).normalize();
    }
    legDir(_k3, i, L.side, -0.45, -0.9, 0.2); _k1.lerp(_k3, wFly).normalize();
    legDir(_k3, i, L.side, -0.15, -1.0, 0.05); _k2.lerp(_k3, wFly).normalize();
    const knee = _b.copy(root).addScaledVector(_k1, L.Lu);
    const ankle = _c.copy(knee).addScaledVector(_k2, L.Ll);
    placeSeg(L.up, root, knee); placeSeg(L.lo, knee, ankle);
    L.foot.position.copy(ankle);
    L.foot.quaternion.setFromUnitVectors(UP, _k2);
  }
}

// wings
const WS = { E: [2.6, 0.5, 0.7], W: [5.6, 0.9, 0.0], F: [[4.8, 0.6, -1.2], [3.6, 0.0, -3.4], [1.9, -0.2, -5.0], [0.2, -0.3, -5.6]], B: [0.7, 0.0, -4.6] };
const WF = { E: [0.5, 0.9, -1.2], W: [0.7, 1.1, 0.7], F: [[0.3, 0.1, -4.2], [0.45, -0.15, -3.8], [0.4, -0.4, -3.4], [0.25, -0.6, -3.0]], B: [0.3, 0.1, -3.0] };
const NU = 9, NV = 7, NPANEL = 6;
const wingGeo = new THREE.BufferGeometry();
{
  const cnt = NPANEL * NU * NV;
  const uv = new Float32Array(cnt * 2), idx = [];
  for (let p = 0; p < NPANEL; p++) for (let a = 0; a < NU; a++) for (let b = 0; b < NV; b++) {
    const v = (p * NU + a) * NV + b;
    uv[v * 2] = (p + a / (NU - 1)) / NPANEL; uv[v * 2 + 1] = b / (NV - 1);
  }
  for (let p = 0; p < NPANEL; p++) for (let a = 0; a < NU - 1; a++) for (let b = 0; b < NV - 1; b++) {
    const v0 = (p * NU + a) * NV + b, v1 = v0 + NV;
    idx.push(v0, v1, v0 + 1, v1, v1 + 1, v0 + 1);
  }
  wingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cnt * 3), 3));
  wingGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  wingGeo.setIndex(idx);
}
const wings = [];
const boneRadii = [[0.17, 0.12], [0.12, 0.08], [0.075, 0.018], [0.06, 0.016], [0.055, 0.014], [0.05, 0.012]];
for (const side of [1, -1]) {
  const g = new THREE.Group(); g.matrixAutoUpdate = false;
  const mem = new THREE.Mesh(wingGeo, wingMat);
  mem.castShadow = mem.receiveShadow = true; mem.frustumCulled = false;
  g.add(mem);
  const bones = boneRadii.map(([a, b]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(b, a, 1, 8, 1), bodyMat);
    m.castShadow = true; m.frustumCulled = false; g.add(m); return m;
  });
  const claw = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 5).translate(0, 0.2, 0), hornTipMat);
  g.add(claw);
  const joint = new THREE.Mesh(sphereGeo, bodyMat); joint.scale.setScalar(0.085); g.add(joint);
  dragon.add(g);
  wings.push({ side, g, bones, claw, joint });
}
const WJ = { S: new V3(), E: new V3(), W: new V3(), F: [new V3(), new V3(), new V3(), new V3()], B: new V3() };
function lerpArr(out, a, b, t) { return out.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)); }
function rotWing(v, sweep, flap) {
  const cs = Math.cos(-sweep), ss = Math.sin(-sweep);
  let x = v.x * cs + v.z * ss, z = -v.x * ss + v.z * cs, y = v.y;
  const cf = Math.cos(flap), sf = Math.sin(flap);
  const x2 = x * cf - y * sf, y2 = x * sf + y * cf;
  return v.set(x2, y2, z);
}
function wingState(t) {
  const f0 = ease(smooth(12.2, 14.3, t));
  let fold = f0, sweep = lerp(0, 0.55, f0), flap = lerp(-0.08, 0.22, f0), bil = 0.1 * f0;
  flap += 0.035 * Math.sin(t * 9) * bell(t, 13.7, 14.1, 14.4, 14.8);
  const prep = ease(smooth(14.45, 15.3, t));
  sweep += prep * 0.5; flap += prep * 0.38;
  if (t > T0) {
    const tau = t - T0, ph = tau * 1.15 * Math.PI * 2;
    const amp = lerp(0.5, 0.85, smooth(0, 1.2, tau));
    flap = 0.1 + amp * Math.cos(ph);
    sweep = lerp(1.05, 0.12, smooth(0, 1.6, tau));
    fold = 1 - 0.28 * Math.max(0, -Math.sin(ph));
    bil = 0.28 * Math.sin(ph);
  }
  return { fold, sweep, flap, bil };
}
function computeWingJoints(ws) {
  const f = ws.fold;
  WJ.S.set(0, 0, 0);
  lerpArr(WJ.E, WF.E, WS.E, f); lerpArr(WJ.W, WF.W, WS.W, f);
  for (let k = 0; k < 4; k++) {
    lerpArr(_a, WF.F[k], WS.F[k], f);
    const la = Math.hypot(...WF.F[k]), lb = Math.hypot(...WS.F[k]);
    _a.setLength(lerp(la, lb, f));
    WJ.F[k].copy(WJ.W).add(_a);
  }
  lerpArr(WJ.B, WF.B, WS.B, f);
  rotWing(WJ.E, ws.sweep, ws.flap); rotWing(WJ.W, ws.sweep, ws.flap);
  for (const v of WJ.F) rotWing(v, ws.sweep, ws.flap);
}
function updateWingGeometry(ws) {
  const pos = wingGeo.attributes.position.array;
  const nrm = new V3(-Math.sin(ws.flap), Math.cos(ws.flap), 0);
  const panels = [
    [WJ.F[0], WJ.F[1], 0.24], [WJ.F[1], WJ.F[2], 0.24], [WJ.F[2], WJ.F[3], 0.22],
    [WJ.F[3], WJ.B, 0.26], [WJ.B, WJ.S, 0.0], [WJ.S, WJ.E, 0.06],
  ];
  const W = WJ.W;
  for (let p = 0; p < NPANEL; p++) {
    const [A, B, sag] = panels[p];
    for (let a = 0; a < NU; a++) {
      const u = a / (NU - 1), su = Math.sin(Math.PI * u);
      _b.lerpVectors(A, B, u);
      _b.lerp(W, sag * su);
      const span = _b.distanceTo(W);
      for (let b = 0; b < NV; b++) {
        const v = b / (NV - 1);
        _c.lerpVectors(W, _b, v).addScaledVector(nrm, ws.bil * su * Math.sin(Math.PI * v) * span * 0.12);
        const k = ((p * NU + a) * NV + b) * 3;
        pos[k] = _c.x; pos[k + 1] = _c.y; pos[k + 2] = _c.z;
      }
    }
  }
  wingGeo.attributes.position.needsUpdate = true;
  wingGeo.computeVertexNormals();
}
const _wx = new V3(), _wm = new THREE.Matrix4();
function updateWings(t) {
  const ws = wingState(t);
  computeWingJoints(ws);
  updateWingGeometry(ws);
  const i = spineIndex(0.2), r = radArr[i];
  for (const w of wings) {
    _wx.copy(RR[i]).multiplyScalar(w.side);
    _a.copy(P[i]).addScaledVector(NN[i], r * 0.5).addScaledVector(RR[i], w.side * r * 0.45);
    w.g.matrix.makeBasis(_wx, NN[i], FW[i]).setPosition(_a);
    w.g.matrixWorldNeedsUpdate = true;
    const segs = [[WJ.S, WJ.E], [WJ.E, WJ.W], [WJ.W, WJ.F[0]], [WJ.W, WJ.F[1]], [WJ.W, WJ.F[2]], [WJ.W, WJ.F[3]]];
    segs.forEach(([a, b], k) => { placeSeg(w.bones[k], a, b); w.bones[k].scale.set(1, a.distanceTo(b), 1); });
    w.joint.position.copy(WJ.W);
    w.claw.position.copy(WJ.W);
    _b.subVectors(WJ.W, WJ.E).normalize().add(_c.set(0, 0.5, 0)).normalize();
    w.claw.quaternion.setFromUnitVectors(UP, _b);
  }
  return ws;
}

// head pose
const _hf = new V3(), _hu = new V3(), _hx = new V3(), _look = new V3(), _hm = new THREE.Matrix4();
let roarAmt = 0;
function updateHead(t) {
  const wH = smooth(9.0, 11.0, t) * (1 - smooth(T0, T0 + 0.9, t));
  const yaw = 0.32 * Math.sin((t - 10.0) * 1.3) * bell(t, 10.0, 10.6, 12.0, 12.8);
  roarAmt = bell(t, 13.3, 13.75, 14.6, 15.05);
  _look.copy(F).addScaledVector(S, yaw).addScaledVector(UP, 0.06 + roarAmt * 0.55 - bell(t, 9.0, 9.8, 10.2, 11.0) * 0.15).normalize();
  _hf.copy(FW[0]).lerp(_look, wH).normalize();
  const stir = bell(t, 6.3, 6.6, 7.0, 7.5);
  _hf.applyAxisAngle(UP, stir * 0.07);
  _hu.copy(NN[0]).lerp(UP, wH);
  _hu.addScaledVector(_hf, -_hu.dot(_hf)).normalize();
  _hx.crossVectors(_hu, _hf).normalize();
  _hm.makeBasis(_hx, _hu, _hf);
  head.quaternion.setFromRotationMatrix(_hm);
  head.position.copy(P[0]).addScaledVector(FW[0], -0.05);
  jaw.rotation.x = roarAmt * 0.62 + bell(t, 10.3, 10.5, 10.8, 11.1) * 0.12;
  mouthMat.emissive.setRGB(1.0, 0.22, 0.03).multiplyScalar(roarAmt * 0.35);
  // eyes
  let eo = 0.15 * smooth(6.85, 7.05, t) + 0.85 * ease(smooth(7.3, 7.9, t));
  eo *= 1 - bell(t, 10.85, 10.93, 11.0, 11.1);
  const al = THREE.MathUtils.degToRad(lerp(52, -42, eo)), be = THREE.MathUtils.degToRad(lerp(52, -24, eo));
  for (const e of eyes) { e.upper.rotation.x = al; e.lower.rotation.x = -be; }
  EYE_U.uPupil.value = lerp(0.34, 0.075, smooth(7.9, 8.7, t));
  EYE_U.uGlow.value = 0.85 + 0.9 * bell(t, 7.4, 7.9, 8.2, 9.4) + 0.5 * roarAmt;
}

function updateDragon(t) {
  computeSpine(t);
  updateBody(t);
  updateSpikes();
  updateTail();
  updateHead(t);
  updateLegs(t);
  const ws = updateWings(t);
  SKIN_U.uAwake.value = smooth(5.6, 10.8, t);
  SKIN_U.uEmber.value = bell(t, 5.9, 7.2, 8.4, 10.5) * 0.22 + roarAmt * 0.2;
  return ws;
}

// ---------------------------------------------------------------- particles
const PT_VS = /* glsl */`attribute float aSize; attribute float aAlpha; varying float vA; uniform float uScale;
  void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
    gl_PointSize = aAlpha > 0.001 ? clamp(aSize * uScale / -mv.z, 0.0, 512.0) : 0.0; vA = aAlpha; }`;
const PT_FS = /* glsl */`uniform vec3 uColor; uniform float uSoft; varying float vA;
  void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(clamp(1.0 - d, 0.0, 1.0), uSoft);
    if (a * vA < 0.002) discard; gl_FragColor = vec4(uColor, a * vA); }`;
class Particles {
  constructor(max, { soft = 1.0, additive = false, gravity = -1.0, drag = 0.5 } = {}) {
    this.max = max; this.gravity = gravity; this.drag = drag;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3);
    this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    this.age = new Float32Array(max); this.life = new Float32Array(max);
    this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.a0 = new Float32Array(max);
    this.next = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1));
    this.uniforms = { uColor: { value: new V3(1, 1, 1) }, uSoft: { value: soft }, uScale: { value: 500 } };
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.uniforms, vertexShader: PT_VS, fragmentShader: PT_FS, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    }));
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }
  spawn(p, v, life, s0, s1, a0) {
    const i = this.next; this.next = (this.next + 1) % this.max;
    this.pos.set([p.x, p.y, p.z], i * 3); this.vel.set([v.x, v.y, v.z], i * 3);
    this.age[i] = 0; this.life[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.a0[i] = a0; this.size[i] = s0; this.alpha[i] = 0;
  }
  clear() { this.life.fill(0); this.alpha.fill(0); }
  update(dt) {
    const dr = Math.exp(-this.drag * dt);
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) continue;
      this.age[i] += dt;
      const u = this.age[i] / this.life[i];
      if (u >= 1) { this.life[i] = 0; this.alpha[i] = 0; continue; }
      const k = i * 3;
      this.vel[k + 1] += this.gravity * dt;
      this.vel[k] *= dr; this.vel[k + 1] *= dr; this.vel[k + 2] *= dr;
      this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
      this.size[i] = lerp(this.s0[i], this.s1[i], Math.sqrt(u));
      this.alpha[i] = this.a0[i] * smooth(0, 0.08, u) * (1 - smooth(0.55, 1, u));
    }
    const at = this.mesh.geometry.attributes;
    at.position.needsUpdate = at.aSize.needsUpdate = at.aAlpha.needsUpdate = true;
  }
}
const dust = new Particles(1600, { soft: 1.2, gravity: -1.6, drag: 0.9 });
const puffs = new Particles(500, { soft: 1.8, gravity: 0.05, drag: 1.4 });
// 공기 중 얼음 결정 (카메라 주변에 결정론적으로 배치)
const NSPARK = 700;
const sparkBase = new Float32Array(NSPARK * 4);
for (let i = 0; i < NSPARK; i++) sparkBase.set([rand(), rand(), rand(), rand()], i * 4);
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NSPARK * 3), 3));
sparkGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(NSPARK).fill(0.05), 1));
sparkGeo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(NSPARK), 1));
const sparkU = { uColor: { value: new V3(1, 0.9, 0.7) }, uSoft: { value: 2.0 }, uScale: { value: 500 } };
const sparks = new THREE.Points(sparkGeo, new THREE.ShaderMaterial({
  uniforms: sparkU, vertexShader: PT_VS, fragmentShader: PT_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
}));
sparks.frustumCulled = false;
scene.add(sparks);
function updateSparks(t, camPos, sunInt) {
  const pos = sparkGeo.attributes.position.array, al = sparkGeo.attributes.aAlpha.array, sz = sparkGeo.attributes.aSize.array;
  const B = 26;
  for (let i = 0; i < NSPARK; i++) {
    const a = sparkBase[i * 4], b = sparkBase[i * 4 + 1], c = sparkBase[i * 4 + 2], d = sparkBase[i * 4 + 3];
    let x = a * B + t * 0.6 + Math.sin(t * 0.7 + d * 30) * 0.4, y = b * B - t * 0.25, z = c * B + t * 0.25;
    x = ((x - camPos.x) % B + B * 1.5) % B - B / 2 + camPos.x;
    y = ((y - camPos.y) % B + B * 1.5) % B - B / 2 + camPos.y;
    z = ((z - camPos.z) % B + B * 1.5) % B - B / 2 + camPos.z;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (2 + d * 5) + d * 60), 6);
    al[i] = (0.25 + 0.75 * tw) * smooth(0.0, 2.0, sunInt) * 0.9;
    sz[i] = 0.025 + d * 0.05;
  }
  sparkGeo.attributes.position.needsUpdate = sparkGeo.attributes.aAlpha.needsUpdate = sparkGeo.attributes.aSize.needsUpdate = true;
}

const _wp = new V3(), _wv = new V3(), _nos = new V3();
const acc = { breath: 0, shed: 0, shedPuff: 0, wing: 0, burst: 0, burstPuff: 0, flight: 0 };
function emitCount(key, rate, dt) { acc[key] += rate * dt; const n = Math.floor(acc[key]); acc[key] -= n; return n; }
function randomSurface(sMin, sMax, out) {
  const i = spineIndex(rr(sMin, sMax)), r = radArr[i], ph = rr(-1.3, 1.3);
  return out.copy(P[i]).addScaledVector(NN[i], Math.cos(ph) * r).addScaledVector(RR[i], Math.sin(ph) * r).add(O);
}
function emitParticles(t, dt) {
  if (dt <= 0) return;
  // 콧김
  const breathOn = bell(t, 5.25, 5.45, 5.9, 6.3) + bell(t, 7.85, 8.05, 8.5, 8.9) + bell(t, 9.9, 10.0, 10.25, 10.5) * 1.5;
  if (breathOn > 0.01) {
    const n = emitCount('breath', 45 * breathOn, dt);
    for (let k = 0; k < n; k++) {
      const sx = Math.random() < 0.5 ? 1 : -1;
      _nos.set(sx * 0.13, 0.11, 2.1); headInner.localToWorld(_nos);
      _hf.set(0, 0, 1).applyQuaternion(head.quaternion);
      _wv.copy(_hf).multiplyScalar(rr(0.35, 0.8)).add(_wp.set(rr(-0.12, 0.12), rr(-0.25, 0.02), rr(-0.12, 0.12)));
      puffs.spawn(_nos, _wv, rr(1.6, 2.4), 0.05, rr(0.55, 0.9), 0.2);
    }
  }
  // 몸에서 떨어지는 눈과 돌가루
  const shed = bell(t, 9.0, 9.4, 12.4, 13.0);
  if (shed > 0) {
    let n = emitCount('shed', 240 * shed, dt);
    for (let k = 0; k < n; k++) {
      randomSurface(0, 0.55, _wp);
      dust.spawn(_wp, _wv.set(rr(-0.3, 0.3), rr(-0.1, 0.4), rr(-0.3, 0.3)), rr(1.8, 3.0), rr(0.03, 0.08), 0.04, 0.9);
    }
    n = emitCount('shedPuff', 22 * shed, dt);
    for (let k = 0; k < n; k++) {
      randomSurface(0, 0.5, _wp);
      puffs.spawn(_wp, _wv.set(rr(-0.2, 0.2), rr(-0.4, 0.1), rr(-0.2, 0.2)), rr(2, 3), 0.2, rr(1.0, 1.8), 0.13);
    }
  }
  // 날개를 펼 때 털려나가는 눈
  const wingShed = bell(t, 12.3, 12.6, 14.0, 14.6) + bell(t, 15.2, 15.3, 15.9, 16.4) * 0.6;
  if (wingShed > 0) {
    const n = emitCount('wing', 380 * wingShed, dt);
    const wp = wingGeo.attributes.position.array, cnt = wingGeo.attributes.position.count;
    for (let k = 0; k < n; k++) {
      const w = wings[k & 1], vi = Math.floor(Math.random() * cnt);
      _wp.set(wp[vi * 3], wp[vi * 3 + 1], wp[vi * 3 + 2]).applyMatrix4(w.g.matrixWorld);
      dust.spawn(_wp, _wv.set(rr(-0.6, 0.6), rr(-0.5, 0.6), rr(-0.6, 0.6)), rr(1.5, 2.6), rr(0.03, 0.08), 0.03, 0.95);
    }
  }
  // 이륙 순간의 눈보라
  const burst = bell(t, T0 - 0.05, T0 + 0.05, T0 + 0.5, T0 + 0.9);
  if (burst > 0) {
    let n = emitCount('burstPuff', 260 * burst, dt);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, r = rr(0.5, 5.5);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      _wp.set(x, groundY(x, z) + rr(0.2, 1.2), z).add(O);
      const sp = rr(5, 12);
      puffs.spawn(_wp, _wv.set(Math.cos(a) * sp, rr(0.8, 3.5), Math.sin(a) * sp), rr(1.8, 2.8), rr(0.6, 1.2), rr(3.0, 5.5), 0.17);
    }
    n = emitCount('burst', 520 * burst, dt);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, r = rr(0.5, 6);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      _wp.set(x, groundY(x, z) + rr(0.1, 1.5), z).add(O);
      const sp = rr(6, 16);
      dust.spawn(_wp, _wv.set(Math.cos(a) * sp, rr(1, 6), Math.sin(a) * sp), rr(1.5, 2.6), rr(0.04, 0.1), 0.05, 1.0);
    }
  }
}

// ---------------------------------------------------------------- post-processing
const GodRayShader = {
  uniforms: { tDiffuse: { value: null }, uSun: { value: new THREE.Vector2(0.5, 0.5) }, uAmt: { value: 0 }, uTint: { value: new V3(1, 0.8, 0.6) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uAmt; uniform vec3 uTint; varying vec2 vUv;
    void main(){
      vec4 base = texture2D(tDiffuse, vUv);
      if (uAmt <= 0.001) { gl_FragColor = base; return; }
      const int N = 56;
      vec2 delta = (vUv - uSun) / float(N) * 0.92;
      vec2 uv = vUv; float w = 1.0; vec3 acc = vec3(0.0);
      float j = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
      uv -= delta * j;
      for (int i = 0; i < N; i++){
        uv -= delta;
        vec3 c = texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).rgb;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        acc += c * (smoothstep(1.4, 6.0, l) / max(l, 1e-3)) * w;
        w *= 0.965;
      }
      acc /= float(N);
      gl_FragColor = vec4(base.rgb + acc * uTint * uAmt * 3.0, base.a);
    }`,
};
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uFade: { value: 1 }, uFlash: { value: 0 }, uTime: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform float uFade, uFlash, uTime; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      vec2 q = (vUv - 0.5) * vec2(1.0, 0.78);
      float vig = smoothstep(0.85, 0.2, length(q));
      c *= mix(0.42, 1.0, vig);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(c, c * vec3(0.92, 0.98, 1.08), smoothstep(0.25, 0.0, l) * 0.6);   // 그늘은 차갑게
      c = mix(c, c * vec3(1.06, 1.0, 0.92), smoothstep(0.4, 1.5, l) * 0.6);     // 빛은 따뜻하게
      c += vec3(1.0, 0.82, 0.55) * uFlash;
      float g = fract(sin(dot(vUv * (uTime + 1.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      c *= 1.0 + g * 0.05;
      gl_FragColor = vec4(c * uFade, 1.0);
    }`,
};
const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const godPass = new ShaderPass(GodRayShader); composer.addPass(godPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.6, 1.1); composer.addPass(bloom);
const gradePass = new ShaderPass(GradeShader); composer.addPass(gradePass);
composer.addPass(new OutputPass());

function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const w = Math.max(2, Math.floor(Math.min(vw, vh * 16 / 9))), h = Math.max(2, Math.floor(w * 9 / 16));
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  stage.style.fontSize = (w / 100) + 'px';
  renderer.setSize(w, h, false);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------- atmosphere state
const AT = { zen: new V3(), hor: new V3(), glow: new V3(), sunCol: new V3(), amb: new V3(), sunInt: 0, glowAmt: 0, stars: 0 };
function updateAtmosphere(t) {
  const e = sunElev(t);
  sunDirAt(t, sunDir);
  mix3(AT.zen, [0.008, 0.013, 0.045], [0.05, 0.12, 0.32], smooth(-5, 14, e));
  mix3(AT.hor, [0.09, 0.065, 0.13], [0.62, 0.4, 0.33], smooth(-5, 4, e));
  mix3(_a, [0, 0, 0], [0.42, 0.52, 0.7], 1); AT.hor.lerp(_a, smooth(8, 26, e));
  mix3(AT.glow, [0.85, 0.26, 0.09], [1.2, 0.74, 0.44], smooth(-1, 16, e));
  AT.glowAmt = smooth(-7, -1.5, e) * (1 - 0.6 * smooth(8, 24, e));
  mix3(AT.sunCol, [1.0, 0.4, 0.15], [1.0, 0.8, 0.6], smooth(0, 20, e));
  AT.sunInt = smooth(-1.2, 3.5, e) * (2.3 + 1.3 * smooth(0, 20, e));
  mix3(AT.amb, [0.03, 0.035, 0.075], [0.26, 0.3, 0.42], smooth(-5, 15, e));
  AT.stars = 1 - smooth(-3.6, -0.5, e);

  skyU.uSunDir.value.copy(sunDir); skyU.uSunCol.value.copy(AT.sunCol); skyU.uZen.value.copy(AT.zen);
  skyU.uHor.value.copy(AT.hor); skyU.uGlow.value.copy(AT.glow); skyU.uGlowAmt.value = AT.glowAmt;
  skyU.uStars.value = AT.stars; skyU.uTime.value = t; skyU.uSunInt.value = AT.sunInt;

  cloudU.uSunDir.value.copy(sunDir); cloudU.uSunCol.value.copy(AT.sunCol); cloudU.uAmb.value.copy(AT.amb);
  cloudU.uHor.value.copy(AT.hor); cloudU.uGlow.value.copy(AT.glow).multiplyScalar(0.4 + 0.6 * AT.glowAmt).lerp(AT.hor, 0.35);
  cloudU.uTime.value = t; cloudU.uSunInt.value = AT.sunInt;

  mistU.uMistCol.value.copy(AT.amb).multiplyScalar(0.9).addScaledVector(AT.sunCol, AT.sunInt * 0.22);

  sunLight.color.setRGB(AT.sunCol.x, AT.sunCol.y, AT.sunCol.z);
  sunLight.intensity = AT.sunInt;
  hemi.color.setRGB(AT.amb.x * 1.5, AT.amb.y * 1.5, AT.amb.z * 1.5);
  hemi.groundColor.setRGB(AT.amb.x * 0.7 + AT.sunCol.x * AT.sunInt * 0.035, AT.amb.y * 0.7 + AT.sunCol.y * AT.sunInt * 0.03, AT.amb.z * 0.7 + AT.sunCol.z * AT.sunInt * 0.025);
  hemi.intensity = 1.0;
  scene.fog.color.setRGB(AT.hor.x, AT.hor.y, AT.hor.z).lerp(new THREE.Color(AT.glow.x, AT.glow.y, AT.glow.z), 0.15 * AT.glowAmt);

  WING_U.uSunCol.value.copy(AT.sunCol).multiplyScalar(AT.sunInt);
  const dc = new V3(), pc = new V3(0.95, 0.95, 1.0);
  dc.copy(AT.amb).multiplyScalar(1.2).addScaledVector(AT.sunCol, AT.sunInt * 0.32);
  dust.uniforms.uColor.value.copy(dc).multiply(pc);
  puffs.uniforms.uColor.value.copy(dc).multiplyScalar(1.05);
  sparkU.uColor.value.copy(AT.sunCol).multiplyScalar(1.6);
}

// ---------------------------------------------------------------- camera direction
const camPos = new V3(), camTgt = new V3(), _cp = new V3(), _ct = new V3();
let eyePick = 0;
let shotGod = 1;
const L2W = (v) => v.add(O);
function shake(t, amp, out) {
  return out.set(Math.sin(t * 1.7) * 0.6 + Math.sin(t * 3.1 + 1) * 0.4, Math.sin(t * 2.3 + 2) * 0.6 + Math.sin(t * 4.1) * 0.4, Math.sin(t * 1.9 + 4) * 0.5).multiplyScalar(amp);
}
function updateCamera(t) {
  let fov = 35;
  if (t < 5) {                                  // 1. 원경: 구름바다 위 봉우리, 해가 떠오름
    const u = ease(t / 5);
    camPos.set(lerp(30, 19, u), lerp(31.5, 35.5, u), lerp(118, 80, u));
    camTgt.set(lerp(-6, -1, u), lerp(38.5, 41.8, u), lerp(-4, 0, u));
    fov = 32; camPos.add(shake(t, 0.05, _cp)); shotGod = 0.9;
  } else if (t < 8.6) {                         // 2. 클로즈업: 잠든 눈, 숨결, 눈을 뜸
    const u = easeOut((t - 5) / 3.6);
    const e = eyes[eyePick];
    const E = e.g.getWorldPosition(_ct);
    _hx.set(e.side, 0, 0).applyQuaternion(head.quaternion);   // 눈이 있는 쪽 바깥
    _hf.set(0, 0, 1).applyQuaternion(head.quaternion);
    _hu.set(0, 1, 0).applyQuaternion(head.quaternion);
    camPos.copy(E).addScaledVector(_hx, lerp(3.4, 0.95, u) * HS).addScaledVector(_hf, lerp(2.2, 0.3, u) * HS).addScaledVector(_hu, lerp(0.7, 0.1, u) * HS);
    camTgt.copy(E).addScaledVector(_hf, lerp(0.9, 0.02, u) * HS).addScaledVector(_hu, lerp(-0.15, 0.0, u) * HS);
    fov = lerp(30, 25, u); camPos.add(shake(t, 0.004, _cp)); shotGod = 0.5;
  } else if (t < 12) {                          // 3. 미디엄: 고개를 들어올림
    const u = ease((t - 8.6) / 3.4);
    L2W(camPos.copy(F).multiplyScalar(lerp(10.0, 9.4, u)).addScaledVector(S, lerp(7.2, 4.2, u)).addScaledVector(UP, lerp(3.9, 4.6, u)));
    _ct.copy(P[0]).multiplyScalar(0.8).addScaledVector(UP, 0.4); L2W(_ct);
    camTgt.copy(_ct);
    fov = lerp(42, 40, u); camPos.add(shake(t, 0.03, _cp)); shotGod = 0.8;
  } else if (t < T0) {                          // 4. 역광 와이드: 날개를 펼치고 포효
    const u = ease((t - 12) / (T0 - 12));
    L2W(camPos.copy(F).multiplyScalar(-lerp(16.5, 14, u)).addScaledVector(S, -lerp(7.5, 4.8, u)).addScaledVector(UP, lerp(-1.6, -0.9, u)));
    L2W(camTgt.copy(UP).multiplyScalar(lerp(5.0, 6.6, u)).addScaledVector(F, 1.5));
    fov = 44; camPos.add(shake(t, 0.04 + roarAmt * 0.06, _cp)); shotGod = 1.0;
  } else {                                      // 5. 이륙과 비상, 태양 속으로
    const u = (t - T0) / (DUR - T0);
    L2W(camPos.copy(F).multiplyScalar(lerp(0.5, -1.0, ease(u))).addScaledVector(S, -lerp(16.5, 17.5, ease(u))).addScaledVector(UP, lerp(1.6, 0.4, ease(u))));
    const tl = t - 0.18;
    const d = flyDist(tl - T0);
    trackPoint(d, tl, _ct); trackPoint(d - 0.3 * rest.L, tl, _cp);
    _ct.lerp(_cp, 0.45); L2W(_ct);
    // 후반에는 시선을 태양 쪽으로 끌어와 용이 해 속으로 날아드는 구도를 만든다
    _cp.copy(camPos).addScaledVector(sunDir, _ct.distanceTo(camPos));
    camTgt.copy(_ct).lerp(_cp, smooth(16.4, 18.6, t) * 0.55);
    fov = lerp(50, 36, ease(u));
    const kick = Math.exp(-Math.max(0, t - T0) * 2.5) * smooth(T0, T0 + 0.1, t);
    camPos.add(shake(t * 3.0, 0.03 + kick * 0.18, _cp)); shotGod = 0.6;
  }
  if (DEBUG_CAM) { camPos.set(DEBUG_CAM[0], DEBUG_CAM[1], DEBUG_CAM[2]); camTgt.set(DEBUG_CAM[3], DEBUG_CAM[4], DEBUG_CAM[5]); fov = DEBUG_CAM[6] || 40; }
  camera.fov = fov; camera.updateProjectionMatrix();
  camera.position.copy(camPos);
  camera.lookAt(camTgt);
  camera.updateMatrixWorld();
}

// ---------------------------------------------------------------- text
const titleEl = document.getElementById('title'), endEl = document.getElementById('ending');
const titleSub = titleEl.querySelector('.sub');
function updateText(t) {
  const a = bell(t, 0.9, 2.0, 3.8, 4.7);
  titleEl.style.opacity = a.toFixed(3);
  titleEl.style.transform = `translateY(${(1 - a) * 0.4}em) scale(${1 + t * 0.006})`;
  titleSub.style.opacity = bell(t, 1.5, 2.6, 3.8, 4.6).toFixed(3);
  const b = bell(t, 16.9, 17.9, 19.0, 19.6);
  endEl.style.opacity = b.toFixed(3);
  endEl.querySelector('.main').style.letterSpacing = (0.7 + (t - 16.9) * 0.05) + 'em';
}

// ---------------------------------------------------------------- loop
const _sunNdc = new V3();
function render(t, dt) {
  updateAtmosphere(t);
  updateDragon(t);
  updateCamera(t);
  sky.position.copy(camera.position);
  clouds.position.x = camera.position.x; clouds.position.z = camera.position.z;
  cloudU.uCam.value.copy(camera.position);
  cloudU.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  sunLight.position.copy(O).addScaledVector(sunDir, 80);
  sunLight.target.position.copy(O).addScaledVector(UP, 3);
  WING_U.uSunDirV.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);

  const pxH = renderer.domElement.height;
  const sc = pxH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  dust.uniforms.uScale.value = puffs.uniforms.uScale.value = sparkU.uScale.value = sc;
  emitParticles(t, dt);
  dust.update(dt); puffs.update(dt);
  updateSparks(t, camera.position, AT.sunInt);

  // 빛내림
  _sunNdc.copy(camera.position).addScaledVector(sunDir, 1000).project(camera);
  const inFront = _a.copy(sunDir).dot(_b.set(0, 0, -1).applyQuaternion(camera.quaternion)) > 0;
  const off = Math.max(Math.abs(_sunNdc.x), Math.abs(_sunNdc.y)) - 1;
  const vis = inFront ? 1 - smooth(0.0, 0.6, off) : 0;
  godPass.uniforms.uSun.value.set(_sunNdc.x * 0.5 + 0.5, _sunNdc.y * 0.5 + 0.5);
  godPass.uniforms.uAmt.value = vis * shotGod * smooth(-1.0, 2.0, sunElev(t)) * (0.55 + 0.45 * smooth(0, 3, AT.sunInt));
  godPass.uniforms.uTint.value.copy(AT.sunCol);

  gradePass.uniforms.uFade.value = smooth(0, 1.1, t) * (1 - smooth(19.15, 19.95, t));
  gradePass.uniforms.uFlash.value = bell(t, 18.4, 19.0, 19.1, 19.8) * 0.12;
  gradePass.uniforms.uTime.value = t % 7.0;
  updateText(t);
  composer.render();
}

// 2번 샷에서 비출 눈(똬리 안쪽을 향한 눈)을 미리 고른다
updateDragon(6.0);
head.updateMatrixWorld(true);
{
  const d = eyes.map((e) => { const p = e.g.getWorldPosition(new V3()).sub(O); return Math.hypot(p.x, p.z); });
  eyePick = d[0] < d[1] ? 0 : 1;
}

let start = performance.now(), last = start, prevT = 0;
const perf = { n: -30, sum: 0 };
document.getElementById('loading').style.opacity = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  let t;
  if (FIXED_T !== null) t = FIXED_T;
  else t = ((now - start) / 1000) % DUR;
  if (t < prevT) { dust.clear(); puffs.clear(); for (const k in acc) acc[k] = 0; }
  prevT = t;
  // 느린 GPU에서는 해상도를 단계적으로 낮춰 프레임을 지킨다
  perf.n++; if (perf.n > 0) perf.sum += dt;
  if (perf.n >= 45) {
    const avg = perf.sum / perf.n; perf.n = 0; perf.sum = 0;
    if (avg > 1 / 38 && pixelRatio > 0.55) { pixelRatio = Math.max(0.55, pixelRatio * 0.85); renderer.setPixelRatio(pixelRatio); resize(); }
  }
  render(t, FIXED_T !== null ? 0 : dt);
}
// 고정 시점 미리보기(?t=초)에서는 파티클 상태를 만들기 위해 직전 2초를 미리 시뮬레이션
if (FIXED_T !== null) {
  for (let tt = Math.max(0, FIXED_T - 2.5); tt < FIXED_T; tt += 1 / 30) {
    updateDragon(tt); head.updateMatrixWorld(true); dragon.updateMatrixWorld(true);
    emitParticles(tt, 1 / 30); dust.update(1 / 30); puffs.update(1 / 30);
  }
}
requestAnimationFrame(frame);
