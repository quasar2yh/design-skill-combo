// 칠석 — 오작교에서 만나다
// three.js r160 (CDN, version pinned). 모든 형상·텍스처는 코드로 절차 생성합니다.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DURATION = 20;
const params = new URLSearchParams(location.search);
const FIXED_T = params.has('t') ? parseFloat(params.get('t')) : null;

// ---------------------------------------------------------------- utilities
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(7707);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const gauss = () => { let u = 0, v = 0; while (u === 0) u = rand(); v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

// ---------------------------------------------------------------- renderer
const canvas = document.getElementById('c');
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0f2c, 0.0105);
const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 1500);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(960, 540), 0.85, 0.55, 0.62);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const finishPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 p = vUv - 0.5;
      float v = smoothstep(0.82, 0.22, length(p * vec2(1.0, 0.82)));
      c.rgb *= mix(0.5, 1.0, v);
      // 한지 같은 따뜻한 결
      c.rgb = mix(c.rgb, c.rgb * vec3(1.04, 1.0, 0.93), 0.6);
      float g = h(floor(vUv * vec2(1600.0, 900.0)) + fract(uTime * 7.0) * 91.0);
      c.rgb += (g - 0.5) * 0.028;
      gl_FragColor = c;
    }`
});
composer.addPass(finishPass);

function resize() {
  const w = Math.max(2, stage.clientWidth), h = Math.max(2, stage.clientHeight);
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();
const PR = renderer.getPixelRatio();
const pxScale = () => PR * stage.clientHeight / 720;

// ---------------------------------------------------------------- shared GLSL
const NOISE_GLSL = `
  float hash3(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float noise3(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(hash3(i+vec3(0,0,0)),hash3(i+vec3(1,0,0)),f.x), mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x), mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y), f.z);
  }
  float fbm3(vec3 p){ float v = 0.0, a = 0.5; for(int i=0;i<5;i++){ v += a*noise3(p); p = p*2.03 + 1.7; a *= 0.5; } return v; }
`;
// river centre-line (shared by river particles and nebula)
const RIVER_GLSL = `float riverX(float z){ return 9.0*sin(z*0.018)*smoothstep(0.0, 45.0, abs(z)); }`;

// ---------------------------------------------------------------- sky dome
const BAND_A = 0.38; // tilt of the sky milky way
const BAND_N = new THREE.Vector3(Math.cos(BAND_A), Math.sin(BAND_A), 0);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uTime: { value: 0 }, uN: { value: BAND_N } },
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position = p.xyww; }`,
  fragmentShader: `
    varying vec3 vDir; uniform float uTime; uniform vec3 uN;
    ${NOISE_GLSL}
    void main(){
      vec3 d = normalize(vDir);
      float h = d.y;
      vec3 zen = vec3(0.006, 0.009, 0.034);
      vec3 hor = vec3(0.040, 0.048, 0.125);
      vec3 col = mix(hor, zen, smoothstep(-0.05, 0.65, h));
      col += vec3(0.10, 0.045, 0.075) * exp(-abs(h - 0.02) * 14.0) * 0.55;   // 지평선의 보랏빛 노을 잔광
      float bd = dot(d, uN);
      float n1 = fbm3(d * 3.5);
      float n2 = fbm3(d * 9.0 + 4.0);
      float w = 0.016 * (0.55 + 0.9 * n1);
      float band = exp(-bd*bd / w);
      float core = exp(-bd*bd / (w*0.25));
      float dust = smoothstep(0.55, 0.8, n2) * exp(-bd*bd/0.002) * 0.6;
      vec3 bcol = mix(vec3(0.16, 0.20, 0.45), vec3(0.55, 0.45, 0.42), n1);
      col += bcol * band * (0.25 + 0.65*n2) * 0.55 * (1.0 - dust*0.75);
      col += vec3(0.55, 0.5, 0.45) * core * n2 * 0.18 * (1.0 - dust);
      col *= smoothstep(-0.25, 0.0, h) * 0.85 + 0.15;
      gl_FragColor = vec4(col, 1.0);
    }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 64, 32), skyMat);
sky.renderOrder = -10;
scene.add(sky);

// ---------------------------------------------------------------- stars
function makeStars() {
  const N = 7000;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), ph = new Float32Array(N);
  const e1 = new THREE.Vector3(0, 0, -1), e2 = new THREE.Vector3(-Math.sin(BAND_A), Math.cos(BAND_A), 0);
  const v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    if (i < N * 0.5) {
      const th = -0.25 + rand() * (Math.PI + 0.5);
      v.copy(e1).multiplyScalar(Math.cos(th)).addScaledVector(e2, Math.sin(th)).addScaledVector(BAND_N, gauss() * 0.11).normalize();
    } else {
      v.set(gauss(), Math.abs(gauss()) * 0.9 + 0.05, gauss()).normalize();
    }
    v.multiplyScalar(520);
    pos.set([v.x, v.y, v.z], i * 3);
    const k = rand();
    if (k < 0.55) c.setRGB(0.75, 0.82, 1.0); else if (k < 0.85) c.setRGB(1.0, 0.9, 0.7); else c.setRGB(1.0, 0.75, 0.7);
    const b = 0.35 + Math.pow(rand(), 4) * 1.6;
    col.set([c.r * b, c.g * b, c.b * b], i * 3);
    size[i] = 1.2 + Math.pow(rand(), 6) * 4.0;
    ph[i] = rand();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uTime: { value: 0 }, uPR: { value: 1 } },
    vertexShader: `
      attribute float aSize; attribute float aPhase; attribute vec3 color;
      uniform float uTime; uniform float uPR; varying vec3 vC;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.55 + 0.45 * sin(uTime * (0.9 + aPhase * 3.0) + aPhase * 60.0);
        gl_PointSize = aSize * uPR * (0.85 + 0.25 * tw);
        vC = color * tw;
      }`,
    fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a *= a; gl_FragColor = vec4(vC, a); }`
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false; p.renderOrder = -9;
  return p;
}
const stars = makeStars();
scene.add(stars);

// ---------------------------------------------------------------- half moon (상현달, 음력 7일)
const moonMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: false,
  uniforms: {},
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    varying vec2 vUv; ${NOISE_GLSL}
    void main(){
      vec2 p = vUv * 2.0 - 1.0; float r = length(p); float R = 0.26;
      vec2 q = p / R;
      float disc = smoothstep(1.0, 0.97, length(q));
      float lit = smoothstep(-0.06, 0.06, q.x - 0.05 * (1.0 - q.y*q.y));
      float mare = fbm3(vec3(q * 2.2, 1.0));
      vec3 litCol = vec3(1.0, 0.93, 0.76) * (1.0 + 0.5 * (mare - 0.5));
      vec3 darkCol = vec3(0.035, 0.04, 0.075);
      vec3 mc = mix(darkCol, litCol * 1.25, lit);
      float glow = exp(-max(r - R, 0.0) * 5.0) * 0.16 + exp(-max(r - R, 0.0) * 24.0) * 0.16;
      vec3 gc = vec3(0.95, 0.85, 0.65);
      vec3 col = mix(gc * glow, mc, disc);
      float a = max(disc, glow);
      gl_FragColor = vec4(col / max(a, 0.001), a);
    }`
});
const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), moonMat);
moon.position.set(95, 92, -330);
moon.scale.setScalar(70);
moon.renderOrder = -8;
scene.add(moon);

// ---------------------------------------------------------------- distant mountains (수묵 산수 실루엣)
function makeMountainTexture(seed, base, amp) {
  const W = 2048, Hh = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d');
  const r = mulberry32(seed);
  const waves = [[3, .32], [5, .22], [9, .16], [17, .1], [31, .06], [57, .03]].map(([f, a]) => [f, a, r() * Math.PI * 2]);
  g.beginPath(); g.moveTo(0, Hh);
  for (let x = 0; x <= W; x++) {
    const u = x / W;
    let hgt = 0;
    for (const [f, a, p] of waves) hgt += a * Math.sin(2 * Math.PI * f * u + p);
    hgt = Math.pow(clamp(0.5 + hgt * 0.8, 0, 1), 1.7);
    const valley = 0.25 + 0.75 * smooth(0.03, 0.14, Math.abs(u - 0.5));
    const y = Hh * (1 - (base + amp * hgt) * valley);
    g.lineTo(x, y);
  }
  g.lineTo(W, Hh); g.closePath();
  const grad = g.createLinearGradient(0, Hh * 0.15, 0, Hh);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  return t;
}
[[420, 0x1a2550, 11, 0.18, 0.62, 60], [360, 0x0d1430, 23, 0.1, 0.5, 46]].forEach(([R, color, seed, base, amp, hgt], i) => {
  const m = new THREE.MeshBasicMaterial({ map: makeMountainTexture(seed, base, amp), color, transparent: true, depthWrite: false, fog: false, side: THREE.BackSide });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, hgt, 160, 1, true), m);
  cyl.position.y = -hgt * 0.5 + 18 - i * 4;
  cyl.rotation.y = i * 0.3;
  cyl.renderOrder = -7 + i;
  scene.add(cyl);
});

// ---------------------------------------------------------------- 은하수 (river of stars)
function makeRiver() {
  const N = 52000;
  const off = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), ph = new Float32Array(N);
  const palette = [[0.75, 0.84, 1.0], [0.62, 0.72, 1.0], [1.0, 0.88, 0.66], [0.86, 0.72, 1.0], [1.0, 1.0, 1.0]];
  for (let i = 0; i < N; i++) {
    const halo = i > N * 0.72;
    const x = halo ? gauss() * 6.5 : gauss() * 2.6;
    const y = halo ? gauss() * 0.9 : gauss() * 0.32;
    const z = rand() * 210 - 150;
    off.set([x, y, z], i * 3);
    const p = palette[Math.floor(rand() * palette.length)];
    const b = (halo ? 0.22 : 0.38) * (0.5 + Math.pow(rand(), 3) * 2.2);
    col.set([p[0] * b, p[1] * b, p[2] * b], i * 3);
    size[i] = (halo ? 1.6 : 1.3) + Math.pow(rand(), 5) * 4.5;
    ph[i] = rand();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(off, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uTime: { value: 0 }, uPR: { value: 1 } },
    vertexShader: `
      attribute float aSize; attribute float aPhase; attribute vec3 color;
      uniform float uTime; uniform float uPR; varying vec3 vC; varying float vA;
      ${RIVER_GLSL}
      void main(){
        float z = mod(position.z - uTime * 1.1 + 150.0, 210.0) - 150.0;
        float spread = 1.0 + max(0.0, -z) * 0.013;
        float wave = 0.22 * sin(z * 0.17 + position.x * 0.6 + uTime * 0.9) + 0.12 * sin(z*0.05 - uTime*0.5 + position.x);
        vec3 p = vec3(riverX(z) + position.x * spread, -1.55 + position.y + wave, z);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = -mv.z;
        float tw = 0.6 + 0.4 * sin(uTime * (1.2 + aPhase * 4.0) + aPhase * 80.0);
        gl_PointSize = clamp(aSize * uPR * (22.0 / max(d, 0.1)), 0.9 * uPR, 9.0 * uPR);
        vC = color * tw;
        vA = smoothstep(58.0, 40.0, z) * smoothstep(-150.0, -115.0, z) * (0.35 + 0.65 * exp(-d * 0.006)) * smoothstep(0.5, 3.0, d);
      }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a *= a; gl_FragColor = vec4(vC, a * vA); }`
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}
const river = makeRiver();
scene.add(river);

const nebulaMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide,
  uniforms: { uTime: { value: 0 }, uLayer: { value: 0 } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    varying vec3 vW; uniform float uTime; uniform float uLayer;
    ${NOISE_GLSL}
    ${RIVER_GLSL}
    void main(){
      float z = vW.z;
      float spread = 1.0 + max(0.0, -z) * 0.013;
      float dx = (vW.x - riverX(z)) / spread;
      float n = fbm3(vec3(vW.x * 0.16, z * 0.07 + uTime * 0.09, uLayer * 3.0 + uTime*0.03));
      float n2 = fbm3(vec3(vW.x * 0.5, z * 0.22 + uTime * 0.2, 7.0 + uLayer));
      float band = exp(-dx*dx / (2.0 * pow(3.4 + 2.5 * n, 2.0)));
      float core = exp(-dx*dx / 6.0);
      vec3 c = mix(vec3(0.10, 0.13, 0.42), vec3(0.42, 0.22, 0.55), smoothstep(0.35, 0.7, n));
      c = mix(c, vec3(0.85, 0.7, 0.45), core * smoothstep(0.45, 0.8, n2) * 0.6);
      float a = band * (0.3 + 0.7 * n) * (0.55 + 0.45 * n2);
      a *= smoothstep(-160.0, -110.0, z) * smoothstep(60.0, 35.0, z);
      gl_FragColor = vec4(c, a * (uLayer < 0.5 ? 0.75 : 0.35));
    }`
});
for (let i = 0; i < 2; i++) {
  const m = nebulaMat.clone();
  m.uniforms.uLayer.value = i;
  const neb = new THREE.Mesh(new THREE.PlaneGeometry(90, 230), m);
  neb.rotation.x = -Math.PI / 2;
  neb.position.set(0, i === 0 ? -2.2 : -1.1, -50);
  neb.userData.isNebula = true;
  scene.add(neb);
}
const nebulas = scene.children.filter(o => o.userData.isNebula);

// ---------------------------------------------------------------- clouds (구름무늬)
function makeCloudTexture(variant) {
  const W = 512, Hh = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d');
  const r = mulberry32(300 + variant * 17);
  const n = 3 + Math.floor(r() * 2);
  const lobes = [];
  let x = 0;
  for (let i = 0; i < n; i++) {
    const rad = 34 + r() * 26 + (i > 0 && i < n - 1 ? 10 : 0);
    x += i === 0 ? rad : rad * 1.15;
    lobes.push({ x, y: 0, r: rad });
    x += rad * 0.2;
  }
  const total = x + lobes[n - 1].r;
  const sx = (W * 0.72) / total, ox = W * 0.2;
  lobes.forEach(l => { l.x = ox + l.x * sx; l.r *= sx; l.y = 170 - l.r * (0.55 + r() * 0.35); });
  const baseY = 178, x0 = lobes[0].x - lobes[0].r * 0.6, x1 = lobes[n - 1].x + lobes[n - 1].r * 0.7;
  const shapes = (ctx) => {
    lobes.forEach(l => { ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    ctx.beginPath();
    ctx.moveTo(x0, baseY);
    ctx.quadraticCurveTo(x0 + 10, baseY - 34, (x0 + x1) / 2, baseY - 36);
    ctx.quadraticCurveTo(x1 - 10, baseY - 34, x1, baseY);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // tail (꼬리구름)
    ctx.beginPath();
    ctx.moveTo(x0 + 8, baseY);
    ctx.bezierCurveTo(x0 - 40, baseY + 4, x0 - 70, baseY - 8, 22, baseY - 34 - r() * 10);
    ctx.bezierCurveTo(x0 - 60, baseY - 16, x0 - 30, baseY - 18, x0 + 12, baseY - 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  const fill = g.createLinearGradient(0, 60, 0, baseY);
  fill.addColorStop(0, '#fbf6ea'); fill.addColorStop(0.6, '#dcdff0'); fill.addColorStop(1, '#aab6da');
  // outline pass (thick gold) then fill pass — leaves a clean outer contour
  g.lineJoin = 'round';
  g.strokeStyle = '#d8b46a'; g.fillStyle = '#d8b46a'; g.lineWidth = 9; shapes(g);
  g.strokeStyle = 'rgba(0,0,0,0)'; g.fillStyle = fill; g.lineWidth = 0.01; shapes(g);
  // inner curls (소용돌이)
  g.strokeStyle = 'rgba(205,165,95,0.95)'; g.lineWidth = 3.2; g.lineCap = 'round';
  lobes.forEach((l, i) => {
    g.beginPath();
    const turns = 1.4 + r() * 0.5, dir = i % 2 ? 1 : -1, a0 = r() * Math.PI * 2;
    for (let s = 0; s <= 1.0001; s += 0.01) {
      const a = a0 + dir * s * turns * Math.PI * 2, rr = l.r * 0.62 * (1 - s * 0.9);
      const px = l.x + Math.cos(a) * rr, py = l.y + Math.sin(a) * rr * 0.92;
      s === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
    }
    g.stroke();
  });
  g.beginPath(); g.moveTo(x0 + 20, baseY - 12); g.quadraticCurveTo((x0 + x1) / 2, baseY - 22, x1 - 20, baseY - 10); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const cloudTex = [0, 1, 2, 3, 4, 5].map(makeCloudTexture);
const clouds = [];
function addCloud(x, y, z, w, tint, opacity, drift = 0) {
  const m = new THREE.SpriteMaterial({ map: cloudTex[Math.floor(rand() * cloudTex.length)], color: tint, transparent: true, opacity, depthWrite: false, fog: true });
  const s = new THREE.Sprite(m);
  s.scale.set(w * (rand() < 0.5 ? -1 : 1), w * 0.5, 1);
  s.position.set(x, y, z);
  s.userData = { x0: x, y0: y, drift, bob: rand() * 6.28 };
  scene.add(s); clouds.push(s);
  return s;
}
// banks at both ends of the bridge
for (const side of [-1, 1]) {
  addCloud(side * 11.1, -0.78, 0.2, 4.6, new THREE.Color(0.66, 0.67, 0.84), 1.0);
  for (let k = 0; k < 8; k++) {
    const front = rand() < 0.35;
    addCloud(side * (11.2 + rand() * 7), -1.1 - rand() * 1.6 - (front ? 0.6 : 0), front ? 1.2 + rand() * 1.5 : -4 + rand() * 4.5,
      3.2 + rand() * 3.5, new THREE.Color(0.5, 0.53, 0.76), 0.92);
  }
}
// low clouds drifting over the river (beyond the bridge)
for (let k = 0; k < 6; k++) addCloud(-26 + rand() * 52, -2.8 - rand() * 2.0, -48 + rand() * 30, 6 + rand() * 6, new THREE.Color(0.42, 0.46, 0.75), 0.42, 0.25 + rand() * 0.25);
// far sky clouds
for (let k = 0; k < 16; k++) {
  const a = Math.PI * (0.15 + rand() * 0.7) * (rand() < 0.5 ? 1 : -1) - Math.PI / 2;
  const R = 55 + rand() * 60;
  addCloud(Math.cos(a) * R, 3 + rand() * 22, Math.sin(a) * R * 0.9 - 10, 16 + rand() * 18, new THREE.Color(0.42, 0.46, 0.72), 0.5, 0.35 + rand() * 0.3);
}

// ---------------------------------------------------------------- lights
scene.add(new THREE.HemisphereLight(0x6f84c8, 0x2b2148, 0.9));
const moonLight = new THREE.DirectionalLight(0xd5ddff, 1.5);
moonLight.position.set(40, 45, 20);
scene.add(moonLight);
const riverLight = new THREE.DirectionalLight(0x8aa2ff, 1.1);
riverLight.position.set(0, -10, 3);
scene.add(riverLight);
const warmFront = new THREE.DirectionalLight(0xffc89a, 0.35);
warmFront.position.set(-5, 6, 20);
scene.add(warmFront);
const meetLight = new THREE.PointLight(0xffc27a, 0, 0, 2);
scene.add(meetLight);

// rim-light injection for stylised 'moonlit outline'
function withRim(m, rimUniform, power = 2.4) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = rimUniform;
    sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      float rimF = 1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0);
      outgoingLight += uRim * pow(rimF, ${power.toFixed(2)});
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rim' + power;
  return m;
}
const birdRim = { value: new THREE.Color(0x5a6cb8).multiplyScalar(0.42) };
const charRim = { value: new THREE.Color(0xffd7a0).multiplyScalar(0.55) };

// ---------------------------------------------------------------- 오작교 geometry helpers
const L = 10.2, H = 2.2;
const arch = (x) => H * (1 - (x / L) ** 2);
const archSlope = (x) => -2 * H * x / (L * L);

// ---------------------------------------------------------------- birds (까치 · 까마귀)
function colorize(geo, fn) {
  const p = geo.attributes.position, c = new THREE.Color(), arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), c); arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}
function makeBirdBody(kind) {
  const magpie = kind === 'magpie';
  const BLACK = new THREE.Color(magpie ? 0x14161f : 0x101116), WHITE = new THREE.Color(0xeef0f6), SHEEN = new THREE.Color(magpie ? 0x1d3566 : 0x1a1f33);
  const body = new THREE.SphereGeometry(1, 14, 10); body.scale(0.075, 0.068, 0.19);
  colorize(body, (x, y, z, c) => {
    if (magpie && ((y < -0.012 && z < 0.07 && z > -0.15) || (Math.abs(x) > 0.05 && y > -0.01 && z > -0.11 && z < 0.06))) c.copy(WHITE); else c.copy(BLACK);
  });
  const head = new THREE.SphereGeometry(0.047, 12, 9); head.scale(1, 0.95, 1.15); head.translate(0, 0.04, 0.185); colorize(head, (x, y, z, c) => c.copy(BLACK));
  const beak = new THREE.ConeGeometry(0.016, 0.07, 8); beak.rotateX(Math.PI / 2); beak.translate(0, 0.033, 0.26);
  colorize(beak, (x, y, z, c) => c.setRGB(0.05, 0.05, 0.06));
  const tl = magpie ? 0.36 : 0.17, flare = magpie ? 1.3 : 2.1;
  const tail = new THREE.BoxGeometry(magpie ? 0.055 : 0.085, 0.012, tl, 1, 1, 4);
  { const p = tail.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); const k = 0.5 - z / tl; p.setX(i, p.getX(i) * lerp(1, flare, k)); } }
  tail.rotateX(-0.12); tail.translate(0, 0.01, -0.14 - tl / 2);
  colorize(tail, (x, y, z, c) => c.copy(SHEEN));
  return mergeGeometries([body, head, beak, tail]);
}
function makeWing(kind) {
  const magpie = kind === 'magpie';
  const xs = [0, 0.09, 0.18, 0.27, 0.35, 0.42, 0.47];
  const fz = [0.07, 0.078, 0.07, 0.05, 0.025, -0.01, -0.05];
  const bz = [-0.08, -0.12, -0.15, -0.16, -0.155, -0.13, -0.08];
  const dark = new THREE.Color(magpie ? 0x18213d : 0x0f1015), white = new THREE.Color(0xf2f3f8), tip = new THREE.Color(magpie ? 0x0e1222 : 0x0c0d11);
  const pos = [], col = [], idx = [];
  for (let i = 0; i < xs.length; i++) {
    const y = 0.012 * Math.sin(i / (xs.length - 1) * Math.PI);
    pos.push(xs[i], y, fz[i], xs[i], y, bz[i]);
    const fc = i === xs.length - 1 ? tip : dark;
    const bc = magpie && (i === 3 || i === 4) ? white : (i >= xs.length - 1 ? tip : dark);
    col.push(fc.r, fc.g, fc.b, bc.r, bc.g, bc.b);
    if (i > 0) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const birdMat = withRim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05, side: THREE.DoubleSide }), birdRim, 2.2);
const species = {};
for (const kind of ['magpie', 'crow']) species[kind] = { kind, list: [], bodyGeo: makeBirdBody(kind), wingGeo: makeWing(kind) };

const bridgeBirds = [];
const COLS = 45, ROWS = 3, DX = 0.45, DZ = 0.36;
for (let i = 0; i < COLS; i++) for (let r = 0; r < ROWS; r++) {
  const x = (i - (COLS - 1) / 2) * DX + ((r % 2) - 0.5) * DX * 0.5;
  const z = (r - (ROWS - 1) / 2) * DZ;
  const slot = new THREE.Vector3(x, arch(x) + 0.05 * (z / 0.36) ** 2 + (r === 1 ? 0.02 : 0) + (rand() - 0.5) * 0.03, z);
  const side = Math.abs(x) < 0.12 ? (r % 2 ? -1 : 1) : Math.sign(x);
  const fwd = -side; // land facing the meeting point at the centre
  const tArr = 3.0 + 5.0 * Math.pow(1 - Math.abs(x) / L, 0.95) + rand() * 0.35;
  const dur = 2.3 + rand() * 0.9;
  const P0 = new THREE.Vector3(side * (L + 16 + rand() * 18), 4 + rand() * 11, -18 + rand() * 26);
  const P1 = P0.clone().add(new THREE.Vector3(-side * (6 + rand() * 5), -1 + rand() * 2.5, (rand() - 0.5) * 6));
  const P2 = slot.clone().add(new THREE.Vector3(side * (2.5 + rand() * 2.5), 2.4 + rand() * 1.6, (rand() - 0.5) * 2));
  const pitch = Math.atan(archSlope(x) * fwd);
  const rest = new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch, fwd * Math.PI / 2 + (rand() - 0.5) * 0.12, (rand() - 0.5) * 0.06, 'YXZ'));
  const kind = rand() < 0.5 ? 'magpie' : 'crow';
  const b = { bridge: true, slot, side, tArr, dur, tStart: tArr - dur, P: [P0, P1, P2, slot], rest, phase: rand() * 6.28, scale: 1.18 + rand() * 0.12, restWing: 0.03 + rand() * 0.05 };
  species[kind].list.push(b); bridgeBirds.push(b);
}
for (let k = 0; k < 54; k++) {
  const kind = k % 2 ? 'magpie' : 'crow';
  species[kind].list.push({
    bridge: false, R: 14 + rand() * 20, h: 4.5 + rand() * 10, dir: rand() < 0.5 ? 1 : -1, phi: rand() * Math.PI * 2,
    zc: -8 + rand() * 6, zs: 0.45 + rand() * 0.25, phase: rand() * 6.28, scale: 0.9 + rand() * 0.15, glide: rand() * 6.28
  });
}
for (const sp of Object.values(species)) {
  const n = sp.list.length;
  sp.body = new THREE.InstancedMesh(sp.bodyGeo, birdMat, n);
  sp.wing = new THREE.InstancedMesh(sp.wingGeo, birdMat, n * 2);
  for (const im of [sp.body, sp.wing]) { im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); }
}

const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _r = new THREE.Matrix4(), _s = new THREE.Vector3();
const _p = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _look = new THREE.Matrix4();
const MIRROR = new THREE.Matrix4().makeScale(-1, 1, 1), SHOULDER = new THREE.Matrix4().makeTranslation(0.045, 0.028, 0.02);
const UP = new THREE.Vector3(0, 1, 0), ZERO = new THREE.Vector3(), _rollQ = new THREE.Quaternion(), ZAXIS = new THREE.Vector3(0, 0, 1);
function bezier(P, u, out) {
  const a = 1 - u;
  return out.set(0, 0, 0).addScaledVector(P[0], a * a * a).addScaledVector(P[1], 3 * a * a * u).addScaledVector(P[2], 3 * a * u * u).addScaledVector(P[3], u * u * u);
}
function bezierD(P, u, out) {
  const a = 1 - u;
  return out.set(0, 0, 0).addScaledVector(P[1].clone().sub(P[0]), 3 * a * a).addScaledVector(P[2].clone().sub(P[1]), 6 * a * u).addScaledVector(P[3].clone().sub(P[2]), 3 * u * u);
}
function headingQuat(dir, roll, out) {
  _look.lookAt(dir, ZERO, UP);
  out.setFromRotationMatrix(_look);
  _rollQ.setFromAxisAngle(ZAXIS, roll);
  return out.multiply(_rollQ);
}
function writeBird(sp, i, pos, quat, flap, scale) {
  _s.setScalar(scale);
  _m.compose(pos, quat, _s);
  sp.body.setMatrixAt(i, _m);
  _r.makeRotationZ(flap);
  _w.multiplyMatrices(_m, SHOULDER).multiply(_r); sp.wing.setMatrixAt(i * 2, _w);
  _w.multiplyMatrices(_m, MIRROR).multiply(SHOULDER).multiply(_r); sp.wing.setMatrixAt(i * 2 + 1, _w);
}
// bridge sag under the walkers
let walkerXs = [99, 99];
function updateBirds(t) {
  for (const sp of Object.values(species)) {
    sp.list.forEach((b, i) => {
      if (b.bridge) {
        if (t < b.tStart) { writeBird(sp, i, b.slot, b.rest, 0, 0); return; }
        if (t < b.tArr) {
          const u = (t - b.tStart) / b.dur;
          const ue = 1 - Math.pow(1 - u, 1.7);
          bezier(b.P, ue, _p);
          bezierD(b.P, Math.min(ue, 0.985), _d);
          headingQuat(_d, -b.side * 0.25 * Math.sin(u * Math.PI), _q);
          const s = smooth(0.72, 1.0, u);
          _q.slerp(b.rest, s);
          const amp = lerp(0.95, 0.35, s);
          writeBird(sp, i, _p, _q, amp * Math.sin(t * 2 * Math.PI * 7.5 + b.phase) + 0.15, b.scale);
          return;
        }
        const since = t - b.tArr;
        const settle = Math.exp(-since * 4.0);
        let dip = 0;
        for (const wx of walkerXs) dip += 0.06 * Math.exp(-((b.slot.x - wx) ** 2) / 0.35) * Math.exp(-(b.slot.z ** 2) / 0.5);
        _p.copy(b.slot); _p.y += 0.018 * Math.sin(t * 2.2 + b.slot.x * 0.9 + b.phase) - dip;
        const flap = b.restWing + 0.07 * Math.sin(t * 2 * Math.PI * 0.9 - b.slot.x * 0.55) + 0.45 * settle * Math.sin(since * 40 + b.phase);
        writeBird(sp, i, _p, b.rest, flap, b.scale);
      } else {
        const w = b.dir * 2 * Math.PI / DURATION;
        const a = b.phi + w * t;
        _p.set(b.R * Math.cos(a), b.h + 0.9 * Math.sin(2 * a + b.phi), b.zc + b.R * b.zs * Math.sin(a));
        _d.set(-b.R * Math.sin(a) * w, 1.8 * Math.cos(2 * a + b.phi) * w, b.R * b.zs * Math.cos(a) * w);
        headingQuat(_d, b.dir * 0.35, _q);
        const glide = smooth(-0.3, 0.6, Math.sin(t * 1.1 + b.glide));
        const flap = lerp(0.12, 0.85 * Math.sin(t * 2 * Math.PI * 6.5 + b.phase) + 0.1, glide);
        writeBird(sp, i, _p, _q, flap, b.scale);
      }
    });
    sp.body.instanceMatrix.needsUpdate = true;
    sp.wing.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- 견우 · 직녀
const SKIN = 0xf0cfb0, HAIR = 0x0c0b10;
function M(color, extra = {}) {
  const c = new THREE.Color(color);
  return withRim(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.82, metalness: 0, emissive: c.clone().multiplyScalar(0.07) }, extra)), charRim, 2.6);
}
const lathe = (pts, mat, seg = 40) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
function makeArm(sideX, x, y, sleeve, cuff, rTop, rBot, len) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 16), sleeve);
  s.position.y = -len / 2; pivot.add(s);
  if (cuff) { const c = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 1.02, rBot * 1.03, 0.07, 16), cuff); c.position.y = -len + 0.035; pivot.add(c); }
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), M(SKIN)); hand.position.y = -len - 0.025; pivot.add(hand);
  pivot.userData.rest = sideX * 0.13;
  pivot.rotation.z = pivot.userData.rest;
  return pivot;
}
function makeHead(group, y, bride) {
  const head = new THREE.Group(); head.position.y = y; group.add(head);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.104, 24, 18), M(SKIN)); face.scale.set(1, 1.1, 1); face.position.y = 0.11; head.add(face);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.1, 12), M(SKIN)); neck.position.y = 0.0; head.add(neck);
  const dark = new THREE.MeshBasicMaterial({ color: 0x1a1210 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 6), dark); eye.scale.set(1.5, 0.55, 0.5); eye.position.set(s * 0.036, 0.118, 0.094); eye.rotation.z = s * -0.15; head.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 0.006), dark); brow.position.set(s * 0.037, 0.142, 0.093); brow.rotation.z = s * 0.12; head.add(brow);
    if (bride) { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 6), new THREE.MeshBasicMaterial({ color: 0xc8283a })); dot.scale.z = 0.4; dot.position.set(s * 0.054, 0.083, 0.087); head.add(dot); }
  }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 6), new THREE.MeshBasicMaterial({ color: bride ? 0xb02434 : 0x7a3b33 })); mouth.scale.set(1.6, 0.6, 0.4); mouth.position.set(0, 0.06, 0.098); head.add(mouth);
  if (bride) { const gonji = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 6), new THREE.MeshBasicMaterial({ color: 0xc8283a })); gonji.scale.z = 0.4; gonji.position.set(0, 0.168, 0.092); head.add(gonji); }
  return head;
}

function buildJiknyeo() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const red = M(0xa8162e), gold = M(0xd9ad52, { metalness: 0.55, roughness: 0.35, emissive: new THREE.Color(0x3a2808) });
  const skirt = lathe([[0.45, 0], [0.445, 0.05], [0.41, 0.3], [0.36, 0.6], [0.3, 0.88], [0.24, 1.1], [0.19, 1.2], [0.16, 1.23]], red);
  body.add(skirt);
  const hem = lathe([[0.452, 0.012], [0.449, 0.06], [0.444, 0.1]], gold); body.add(hem);
  const hem2 = lathe([[0.425, 0.2], [0.42, 0.24]], gold); body.add(hem2);
  const jeogori = lathe([[0.16, 1.15], [0.2, 1.2], [0.205, 1.3], [0.18, 1.37], [0.1, 1.42], [0.05, 1.44]], M(0xf0c860)); body.add(jeogori);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 20), M(0xf8f2e6)); collar.rotation.x = Math.PI / 2 - 0.35; collar.position.set(0, 1.43, 0.012); body.add(collar);
  const goreum = new THREE.Group(); goreum.position.set(0.05, 1.33, 0.185); body.add(goreum);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), M(0xc0263e)); knot.scale.set(1.3, 0.8, 0.6); goreum.add(knot);
  for (const [len, rz] of [[0.42, 0.06], [0.3, -0.12]]) {
    const rb = new THREE.Mesh(new THREE.BoxGeometry(0.045, len, 0.008), M(0xc0263e)); rb.geometry.translate(0, -len / 2, 0); rb.rotation.z = rz; rb.rotation.x = -0.15; goreum.add(rb);
  }
  const sleeve = M(0xf0c860), cuff = M(0x4c3a9a);
  const armL = makeArm(-1, -0.19, 1.37, sleeve, cuff, 0.055, 0.085, 0.47);
  const armR = makeArm(1, 0.19, 1.37, sleeve, cuff, 0.055, 0.085, 0.47);
  body.add(armL, armR);
  const head = makeHead(body, 1.45, true);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), M(HAIR, { roughness: 0.35, metalness: 0.1 })); hair.scale.set(1, 1.06, 1.02); hair.position.set(0, 0.135, -0.026); head.add(hair);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.066, 16, 12), M(HAIR, { roughness: 0.35 })); bun.scale.set(1.15, 0.85, 0.9); bun.position.set(0, 0.06, -0.135); head.add(bun);
  const binyeo = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), gold); binyeo.rotation.z = Math.PI / 2; binyeo.position.copy(bun.position); head.add(binyeo);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), M(0x3fa09a, { emissive: new THREE.Color(0x0c3030) })); pin.position.set(0.13, 0.06, -0.135); head.add(pin);

  // 천의 (heavenly shawl) — two flowing ribbons
  const ribbons = [];
  const SEG = 30;
  for (const s of [-1, 1]) {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array((SEG + 1) * 2 * 3), col = new Float32Array((SEG + 1) * 2 * 3), idx = [];
    const c0 = new THREE.Color(0.95, 0.85, 0.92), c1 = new THREE.Color(0.62, 0.68, 1.05);
    for (let j = 0; j <= SEG; j++) {
      const c = c0.clone().lerp(c1, j / SEG);
      col.set([c.r, c.g, c.b, c.r, c.g, c.b], j * 6);
      if (j < SEG) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false }));
    m.frustumCulled = false;
    body.add(m);
    ribbons.push({ s, g, SEG });
  }
  const updateRibbons = (t, speed) => {
    for (const { s, g, SEG } of ribbons) {
      const p = g.attributes.position.array;
      for (let j = 0; j <= SEG; j++) {
        const u = j / SEG;
        const trail = 0.35 + 0.95 * speed;
        const cx = s * (0.21 + 0.1 * u + 0.06 * Math.sin(u * 3 + t * 1.7 + s));
        const cy = 1.3 - 0.62 * u + 0.4 * u * u * (0.35 + speed) + 0.08 * Math.sin(u * 7 - t * 3.6 + s) * u;
        const cz = -0.05 - trail * u * 1.15 + 0.06 * Math.sin(u * 5 - t * 2.8) * u;
        const tw = 0.7 * Math.sin(u * 4 - t * 2.4 + s);
        const wdt = 0.1 * (1 - 0.4 * u);
        const wx = Math.cos(tw) * wdt, wy = Math.sin(tw) * wdt * 0.6, wz = Math.sin(tw) * wdt * 0.5;
        p.set([cx - wx, cy - wy, cz - wz, cx + wx, cy + wy, cz + wz], j * 6);
      }
      g.attributes.position.needsUpdate = true;
    }
  };
  return { root, body, armL, armR, head, skirt, goreum, updateRibbons };
}

function buildGyeonwu() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const robeM = M(0x9fc9bd), white = M(0xf2ede0), black = M(0x111116, { roughness: 0.5 });
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.09, 0, 0);
    const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), white); pant.position.y = 0.1; leg.add(pant);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.17), black); shoe.geometry.translate(0, 0.022, 0.03); leg.add(shoe);
    body.add(leg); legs.push(leg);
  }
  const robe = lathe([[0.31, 0.13], [0.3, 0.35], [0.265, 0.7], [0.235, 1.0], [0.22, 1.2], [0.205, 1.32], [0.16, 1.4], [0.08, 1.45], [0.05, 1.47]], robeM);
  body.add(robe);
  const hemLine = lathe([[0.312, 0.13], [0.306, 0.2]], M(0x6f9e93)); body.add(hemLine);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.236, 0.013, 8, 40), M(0xb3242c)); belt.rotation.x = Math.PI / 2; belt.position.y = 1.0; body.add(belt);
  const tassel = new THREE.Group(); tassel.position.set(0.07, 1.0, 0.225); body.add(tassel);
  for (const [dx, len] of [[0, 0.36], [0.03, 0.3]]) { const tg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, len, 6), M(0xb3242c)); tg.geometry.translate(0, -len / 2, 0); tg.position.x = dx; tassel.add(tg); }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.013, 8, 20), white); collar.rotation.x = Math.PI / 2 - 0.35; collar.position.set(0, 1.44, 0.012); body.add(collar);
  const armL = makeArm(-1, -0.22, 1.39, robeM, null, 0.065, 0.11, 0.5);
  const armR = makeArm(1, 0.22, 1.39, robeM, null, 0.065, 0.11, 0.5);
  body.add(armL, armR);
  const head = makeHead(body, 1.46, false);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.108, 24, 16), M(HAIR, { roughness: 0.4 })); hair.position.set(0, 0.14, -0.02); head.add(hair);
  const topknot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M(HAIR)); topknot.position.set(0, 0.25, -0.01); head.add(topknot);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.109, 0.109, 0.03, 24, 1, true), M(0x1a1a20)); band.position.set(0, 0.165, -0.012); head.add(band);
  // 갓 (horsehair hat — translucent)
  const gatM = new THREE.MeshStandardMaterial({ color: 0x0b0b10, roughness: 0.4, metalness: 0.2, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.008, 48), gatM); brim.position.y = 0.205; head.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.16, 24), gatM); crown.position.y = 0.29; head.add(crown);
  for (const s of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.24, 4), M(0x2a1a14));
    strap.position.set(s * 0.085, 0.09, 0.03); strap.rotation.z = s * 0.25; strap.rotation.x = -0.25; head.add(strap);
  }
  return { root, body, armL, armR, head, legs, tassel };
}

const gyeonwu = buildGyeonwu(), jiknyeo = buildJiknyeo();
scene.add(gyeonwu.root, jiknyeo.root);
gyeonwu.root.rotation.y = Math.PI / 2;
jiknyeo.root.rotation.y = -Math.PI / 2;

// walking profile: trapezoidal speed
const X_START = 10.85, X_MEET = 0.43, T_WALK0 = 7.0, T_WALK1 = 14.2, TA = 0.9, TD = 1.3;
const D_WALK = X_START - X_MEET, V_WALK = D_WALK / ((T_WALK1 - T_WALK0) - TA / 2 - TD / 2);
function walkDist(t) {
  const T = T_WALK1 - T_WALK0, tau = clamp(t - T_WALK0, 0, T);
  if (tau < TA) return 0.5 * V_WALK * tau * tau / TA;
  if (tau < T - TD) return 0.5 * V_WALK * TA + V_WALK * (tau - TA);
  return D_WALK - 0.5 * V_WALK * (T - tau) ** 2 / TD;
}
function walkSpeed(t) {
  const T = T_WALK1 - T_WALK0, tau = t - T_WALK0;
  if (tau <= 0 || tau >= T) return 0;
  if (tau < TA) return V_WALK * tau / TA;
  if (tau < T - TD) return V_WALK;
  return V_WALK * (T - tau) / TD;
}
const footY = (x) => (Math.abs(x) < L ? Math.max(arch(x), 0) : 0) + 0.075;

function poseCharacter(ch, sign, t, isJ) {
  const d = walkDist(t), v = walkSpeed(t) / V_WALK;
  const x = sign * (X_START - d);
  const dipHere = 0.06 * Math.exp(-0.0);
  ch.root.position.set(x, footY(x) - (Math.abs(x) < L ? 0.04 * smooth(0, 0.3, v + 0.3) : 0), 0);
  const phase = d / 0.62 * Math.PI;
  const breath = Math.sin(t * 1.6 + (isJ ? 1 : 0)) * 0.006;
  ch.body.position.y = Math.abs(Math.sin(phase)) * 0.03 * v + breath;
  ch.body.rotation.z = Math.sin(phase) * 0.025 * v;
  ch.body.rotation.x = 0.04 * v;
  // arm swing → reach for hands
  const reach = smooth(13.5, 14.45, t);
  const swing = Math.sin(phase) * 0.38 * v;
  ch.armL.rotation.x = lerp(swing, -0.98, reach);
  ch.armR.rotation.x = lerp(-swing, -0.98, reach);
  ch.armL.rotation.z = lerp(ch.armL.userData.rest, 0.05, reach);
  ch.armR.rotation.z = lerp(ch.armR.userData.rest, -0.05, reach);
  // waiting gaze across the river, then bow, then look up at the rain
  const waitLook = 1 - smooth(6.6, 7.4, t);
  const bow = smooth(14.8, 15.8, t) * (1 - smooth(17.0, 18.0, t));
  const lookUp = smooth(17.2, 18.4, t);
  ch.head.rotation.x = -0.12 * waitLook + (isJ ? 0.3 : 0.16) * bow - 0.38 * lookUp;
  ch.head.rotation.y = 0;
  ch.body.rotation.x += (isJ ? 0.03 : 0.05) * bow;
  if (isJ) {
    ch.skirt.rotation.y = Math.sin(phase) * 0.06 * v;
    ch.goreum.rotation.x = -0.25 * v - 0.05 * Math.sin(t * 2.3);
    ch.updateRibbons(t, v);
  } else {
    ch.legs[0].position.z = Math.sin(phase) * 0.1 * v; ch.legs[1].position.z = -Math.sin(phase) * 0.1 * v;
    ch.legs[0].position.y = Math.max(0, Math.cos(phase)) * 0.03 * v; ch.legs[1].position.y = Math.max(0, -Math.cos(phase)) * 0.03 * v;
    ch.tassel.rotation.x = -0.35 * v - 0.05 * Math.sin(t * 2.0);
  }
  return x;
}

// ---------------------------------------------------------------- sparkles, motes, rain
function pointsMaterial(vs) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: 1 }, uAmt: { value: 0 } },
    vertexShader: vs,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); float a = smoothstep(0.5, 0.0, d); a = a*a + 0.6 * smoothstep(0.06, 0.0, min(abs(q.x), abs(q.y))) * smoothstep(0.5, 0.1, d); gl_FragColor = vec4(vC, a * vA); }`
  });
}
// burst of light when the hands meet
const ORIGIN = new THREE.Vector3(0, arch(0) + 0.075 + 1.0, 0);
const sparkles = (() => {
  const N = 420, seed = new Float32Array(N * 4), vel = new Float32Array(N * 3), pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const v = new THREE.Vector3(gauss(), Math.abs(gauss()) * 1.2 + 0.2, gauss()).normalize().multiplyScalar(0.8 + rand() * 3.0);
    vel.set([v.x, v.y, v.z], i * 3);
    seed.set([rand(), 1.8 + rand() * 3.2, rand(), rand()], i * 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aVel', new THREE.BufferAttribute(vel, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const m = pointsMaterial(`
    attribute vec3 aVel; attribute vec4 aSeed; uniform float uTime; uniform float uPR; varying vec3 vC; varying float vA;
    void main(){
      float tau = max(uTime - 14.45 - aSeed.x * 0.5, 0.0);
      float k = 1.1;
      vec3 p = vec3(${ORIGIN.x.toFixed(3)}, ${ORIGIN.y.toFixed(3)}, ${ORIGIN.z.toFixed(3)}) + aVel * (1.0 - exp(-k * tau)) / k + vec3(0.0, 0.22 * tau, 0.0);
      float ang = tau * 0.35 * (aSeed.z - 0.5);
      p.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xz;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float life = tau / aSeed.y;
      float tw = 0.6 + 0.4 * sin(uTime * 9.0 + aSeed.w * 40.0);
      vA = step(0.0001, tau) * smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.55, 1.0, life)) * tw;
      gl_PointSize = clamp((2.0 + aSeed.w * 4.0) * uPR * (5.0 / -mv.z), 1.0, 22.0);
      vC = mix(vec3(1.0, 0.82, 0.5), vec3(0.85, 0.9, 1.0), aSeed.z) * 1.1;
    }`);
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
})();
scene.add(sparkles);

// star motes rising from the river around the bridge
const motes = (() => {
  const N = 900, seed = new Float32Array(N * 4), pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) seed.set([(rand() - 0.5) * 30, rand(), (rand() - 0.5) * 16, rand()], i * 4);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const m = pointsMaterial(`
    attribute vec4 aSeed; uniform float uTime; uniform float uPR; varying vec3 vC; varying float vA;
    void main(){
      float y = mod(aSeed.y * 9.0 + uTime * (0.25 + aSeed.w * 0.35), 9.0);
      vec3 p = vec3(aSeed.x + 0.4 * sin(uTime * 0.6 + aSeed.w * 30.0), -1.6 + y, aSeed.z + 0.4 * cos(uTime * 0.5 + aSeed.y * 30.0));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vA = smoothstep(0.0, 1.5, y) * (1.0 - smoothstep(5.0, 9.0, y)) * (0.55 + 0.45 * sin(uTime * 3.0 + aSeed.w * 50.0)) * exp(-abs(aSeed.x) * 0.05);
      gl_PointSize = clamp((1.5 + aSeed.w * 2.5) * uPR * (10.0 / -mv.z), 0.8, 10.0);
      vC = mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.85, 0.6), aSeed.w) * 0.9;
    }`);
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
})();
scene.add(motes);

// 칠석 비 — tears of joy falling as glittering rain
const rain = (() => {
  const N = 1100, pos = new Float32Array(N * 2 * 3), seed = new Float32Array(N * 2 * 4);
  for (let i = 0; i < N; i++) {
    const s = [(rand() - 0.5) * 50, rand(), (rand() - 0.5) * 40 - 2, rand()];
    seed.set(s, i * 8); seed.set(s, i * 8 + 4);
    pos[i * 6 + 1] = 0; pos[i * 6 + 4] = 1; // y of second vertex marks the streak tail
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAmt: { value: 0 } },
    vertexShader: `
      attribute vec4 aSeed; uniform float uTime; varying float vA; varying float vTail;
      void main(){
        float speed = 7.0 + aSeed.w * 4.0;
        float y = 18.0 - mod(aSeed.y * 22.0 + uTime * speed, 22.0);
        vec3 p = vec3(aSeed.x + 0.15 * y, y + position.y * 0.3, aSeed.z);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vTail = position.y;
        vA = smoothstep(-3.0, -1.0, y) * exp(-(-mv.z) * 0.02);
      }`,
    fragmentShader: `uniform float uAmt; varying float vA; varying float vTail; void main(){ gl_FragColor = vec4(vec3(0.75, 0.85, 1.0) * 1.1, uAmt * vA * (1.0 - vTail) * 0.5); }`
  });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; return l;
})();
scene.add(rain);

// soft glow where the two meet
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(0.25, 'rgba(255,200,130,0.45)'); gr.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const meetGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
meetGlow.position.copy(ORIGIN);
scene.add(meetGlow);

// ---------------------------------------------------------------- camera script
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [
  // t,   position,               target,              fov
  [0.0,  V(6.5, 1.0, 31),        V(16, 19, -40),      50],
  [2.6,  V(4.5, 2.6, 27),        V(5, 8, -18),        48],
  [4.6,  V(-5.0, 4.8, 23.0),     V(2.0, 1.8, -1),     48],
  [7.2,  V(-1.2, 3.6, 18.5),     V(1.2, 1.7, 0),      46],
  [10.2, V(1.0, 3.0, 14.2),      V(0.9, 2.0, 0),      43],
  [12.8, V(1.2, 3.1, 8.6),       V(0, 2.9, 0),        40],
  [14.8, V(0.9, 3.3, 5.7),       V(0, 3.1, 0),        36],
  [16.6, V(-1.0, 3.1, 5.4),      V(0, 3.2, 0),        36],
  [18.4, V(-1.0, 4.8, 12.5),     V(0, 3.4, -2),       42],
  [20.0, V(0.0, 7.0, 19.0),      V(0, 4.4, -7),       46],
];
function hermite(p0, m0, p1, m1, s) {
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * m1;
}
function sampleTrack(t, field, out) {
  const n = SHOTS.length;
  let i = 0; while (i < n - 2 && t > SHOTS[i + 1][0]) i++;
  const k0 = SHOTS[i], k1 = SHOTS[i + 1];
  const dt = k1[0] - k0[0], s = clamp((t - k0[0]) / dt, 0, 1);
  const tangent = (j, comp) => {
    if (j <= 0 || j >= n - 1) return 0;
    const a = SHOTS[j - 1], b = SHOTS[j + 1];
    const va = typeof a[field] === 'number' ? a[field] : a[field][comp];
    const vb = typeof b[field] === 'number' ? b[field] : b[field][comp];
    return (vb - va) / (b[0] - a[0]);
  };
  if (typeof k0[field] === 'number') return hermite(k0[field], tangent(i) * dt, k1[field], tangent(i + 1) * dt, s);
  for (const c of ['x', 'y', 'z']) out[c] = hermite(k0[field][c], tangent(i, c) * dt, k1[field][c], tangent(i + 1, c) * dt, s);
  return out;
}
const camTarget = new THREE.Vector3();

// ---------------------------------------------------------------- DOM text timing
const texts = [...document.querySelectorAll('.txt[data-in]')].map(el => ({ el, a: +el.dataset.in, b: +el.dataset.out }));
const seal = document.getElementById('seal');
const fade = document.getElementById('fade');
function textAlpha(t, a, b, f = 0.7) { return smooth(a, a + f, t) * (1 - smooth(b - f, b, t)); }

// ---------------------------------------------------------------- main update
function update(t) {
  const px = pxScale();
  for (const m of [stars.material, river.material, sparkles.material, motes.material]) { m.uniforms.uTime.value = t; m.uniforms.uPR.value = px; }
  rain.material.uniforms.uTime.value = t;
  rain.material.uniforms.uAmt.value = smooth(16.4, 17.6, t);
  skyMat.uniforms.uTime.value = t;
  nebulas.forEach(n => (n.material.uniforms.uTime.value = t));
  finishPass.uniforms.uTime.value = t;

  // camera
  sampleTrack(t, 1, camera.position);
  sampleTrack(t, 2, camTarget);
  camera.fov = sampleTrack(t, 3);
  camera.position.x += 0.05 * Math.sin(t * 0.9); camera.position.y += 0.04 * Math.sin(t * 1.3 + 1); // hand-held breath
  camera.lookAt(camTarget);
  camera.updateProjectionMatrix();
  moon.lookAt(camera.position);

  // characters
  const gx = poseCharacter(gyeonwu, -1, t, false);
  const jx = poseCharacter(jiknyeo, 1, t, true);
  walkerXs = [gx, jx];
  updateBirds(t);

  // clouds drift
  for (const c of clouds) {
    c.position.x = c.userData.x0 + c.userData.drift * (t - 10);
    c.position.y = c.userData.y0 + Math.sin(t * 0.5 + c.userData.bob) * 0.06;
  }

  // meeting glow
  const meet = smooth(14.3, 14.9, t) * (1 - 0.35 * smooth(16.5, 19.5, t));
  meetLight.position.set(0, ORIGIN.y - 0.25, 1.5);
  meetLight.intensity = meet * (0.9 + 0.2 * Math.sin(t * 4));
  meetGlow.material.opacity = meet * 0.42;
  meetGlow.scale.setScalar(0.6 + 0.08 * Math.sin(t * 3) + smooth(14.3, 15.2, t) * 0.35);
  bloom.strength = 0.8 + 0.15 * meet;

  // texts and fade
  for (const { el, a, b } of texts) {
    const o = textAlpha(t, a, b);
    el.style.opacity = o.toFixed(3);
    el.style.transform = `translateY(${((1 - o) * 0.8).toFixed(3)}cqw)`;
  }
  seal.style.opacity = Math.max(textAlpha(t, 0.9, 3.7), textAlpha(t, 17.4, 19.6)).toFixed(3);
  fade.style.opacity = Math.max(1 - smooth(0, 1.0, t), smooth(19.25, 20, t)).toFixed(3);
}

const t0 = performance.now();
function frame(now) {
  const t = FIXED_T !== null ? FIXED_T : ((now - t0) / 1000) % DURATION;
  update(t);
  composer.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__chilseok = { update, render: () => composer.render() };
