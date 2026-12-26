// Gyeol Buds 2 — 20 s product film. three.js r188, no build step.
// Every animated value is a pure function of film time T (seekable, loops at 20 s).
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const DUR = 20;
const params = new URLSearchParams(location.search);
let fixedT = params.has('t') ? parseFloat(params.get('t')) : null;

const stage = document.getElementById('stage');
const canvas = document.getElementById('c');
const msg = document.getElementById('msg');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas, antialias: false, alpha: false, powerPreference: 'high-performance',
    preserveDrawingBuffer: params.has('capture'),
  });
} catch (e) {
  msg.textContent = '이 브라우저에서는 WebGL을 사용할 수 없습니다.';
  msg.style.display = 'flex';
  throw e;
}
renderer.setClearColor(0x000000, 1);
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

// ---------------------------------------------------------------- helpers
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// constant-speed feel with soft ends that never stop (moves are cut mid-motion)
const glide = (t) => lerp(t, easeIO(t), 0.35);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Clamp HDR pixel radiance before the MSAA resolve: single-pixel glints otherwise flicker in motion.
function patch(m) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      '#include <opaque_fragment>\n\tgl_FragColor.rgb = min(gl_FragColor.rgb, vec3(14.0));'
    );
  };
  m.customProgramCacheKey = () => 'clamp14';
  return m;
}

// ---------------------------------------------------------------- procedural textures
// "결" (grain): concentric brushed finish on the touch face. Anisotropy direction is radial so the
// highlight forms the classic bow-tie streak through the centre of a lathe-turned disc.
function makeAnisoTexture(n = 512) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); const img = g.createImageData(n, n); const d = img.data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n - 0.5, v = 0.5 - (y + 0.5) / n;
    const len = Math.hypot(u, v) + 1e-6;
    const i = (y * n + x) * 4;
    d[i] = (u / len * 0.5 + 0.5) * 255;
    d[i + 1] = (v / len * 0.5 + 0.5) * 255;
    d[i + 2] = smooth(0.01, 0.06, len) * 255;
    d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  return t;
}
function makeRingBump(n = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); const img = g.createImageData(n, n); const d = img.data;
  // pseudo-random ring amplitudes so the turning marks are uneven like real machining
  const rings = 260; const amp = new Float32Array(rings + 2);
  let s = 1234567; for (let i = 0; i < amp.length; i++) { s = (s * 16807) % 2147483647; amp[i] = 0.35 + 0.65 * (s / 2147483647); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n - 0.5, v = 0.5 - (y + 0.5) / n;
    const r = Math.hypot(u, v) * 2 * rings; const k = Math.floor(r); const f = r - k;
    const a = lerp(amp[Math.min(k, rings)], amp[Math.min(k + 1, rings + 1)], f);
    const h = 0.5 + 0.5 * Math.sin(r * Math.PI * 2) * a * 0.6 + 0.2 * Math.sin(r * 0.37);
    const i = (y * n + x) * 4; const b = clamp01(h) * 255;
    d[i] = d[i + 1] = d[i + 2] = b; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- materials
const MAT = {
  body: patch(new THREE.MeshPhysicalMaterial({
    color: '#efede8', roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide,
  })),
  face: patch(new THREE.MeshPhysicalMaterial({
    color: '#3c3d42', metalness: 1, roughness: 0.3, anisotropy: 0.92, anisotropyMap: makeAnisoTexture(),
    bumpMap: makeRingBump(), bumpScale: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.05,
  })),
  gold: patch(new THREE.MeshPhysicalMaterial({ color: '#dcc196', metalness: 1, roughness: 0.2 })),
  tip: patch(new THREE.MeshPhysicalMaterial({
    color: '#a9a69f', roughness: 0.62, sheen: 0.6, sheenRoughness: 0.55, sheenColor: '#ffffff', side: THREE.DoubleSide,
  })),
  dark: patch(new THREE.MeshPhysicalMaterial({ color: '#1a1a1c', metalness: 0.6, roughness: 0.38, side: THREE.DoubleSide })),
};

// ---------------------------------------------------------------- the earbud (procedural)
function latheFrom(ctrl, n, seg) {
  const curve = new THREE.SplineCurve(ctrl.map((p) => new THREE.Vector2(p[0], p[1])));
  return new THREE.LatheGeometry(curve.getPoints(n), seg);
}

// Bud-local frame: +Y = out of the ear (touch face), -Y = nozzle / ear tip, -X = stem.
function buildBud() {
  const g = new THREE.Group();
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); return m; };

  // pebble body: wide shoulder, domed outer shell that wraps around a smaller touch face
  const FR = 0.6, FY = 0.5;
  const body = latheFrom([
    [0.33, -0.66], [0.38, -0.56], [0.50, -0.46], [0.68, -0.36], [0.85, -0.22], [0.96, -0.05],
    [0.99, 0.10], [0.95, 0.25], [0.86, 0.37], [0.74, 0.45], [0.645, 0.49], [FR + 0.012, FY],
  ], 100, 160);
  body.scale(1, 1, 0.86);
  add(body, MAT.body);

  // brushed touch face, slightly domed
  const face = new THREE.RingGeometry(0.0005, FR, 160, 24);
  face.rotateX(-Math.PI / 2);
  const p = face.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getZ(i)) / FR;
    p.setY(i, FY - 0.004 + 0.045 * (1 - r * r));
  }
  face.computeVertexNormals();
  face.scale(1, 1, 0.86);
  add(face, MAT.face);

  const ring = new THREE.TorusGeometry(FR + 0.006, 0.02, 20, 220);
  ring.rotateX(Math.PI / 2); ring.translate(0, FY, 0); ring.scale(1, 1, 0.86);
  add(ring, MAT.gold);

  const nozzle = new THREE.CylinderGeometry(0.30, 0.335, 0.2, 64, 1, true);
  nozzle.translate(0, -0.74, 0);
  add(nozzle, MAT.dark);

  const tip = latheFrom([
    [0.16, -1.10], [0.30, -1.09], [0.42, -1.05], [0.50, -0.97], [0.52, -0.89], [0.49, -0.81], [0.40, -0.76], [0.31, -0.74],
  ], 48, 96);
  tip.scale(1, 1, 0.92);
  add(tip, MAT.tip);

  const grill = new THREE.CircleGeometry(0.17, 48);
  grill.rotateX(Math.PI / 2); grill.translate(0, -1.095, 0);
  add(grill, MAT.dark);

  // stem
  // stem leaves the lower shoulder, raked forward and slightly outward
  const dir = V(-1, 0.24, 0.2).normalize();
  const stemOuter = new THREE.Group();
  stemOuter.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
  stemOuter.position.copy(V(-0.45, 0.02, 0.05).addScaledVector(dir, 0.95));
  const stemInner = new THREE.Group(); stemInner.scale.set(1, 1, 0.78);
  stemOuter.add(stemInner);
  const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 1.2, 12, 48), MAT.body);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2535, 0.2535, 0.05, 64, 1, true), MAT.gold);
  band.position.y = 0.5;
  const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 32), MAT.dark);
  mic.position.y = 0.85;
  for (const m of [stem, band, mic]) { m.castShadow = true; stemInner.add(m); }
  g.add(stemOuter);
  return g;
}

// Q0: bud face (+Y) toward world +Z (camera), stem (-X) pointing to world -Y.
const Q0 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)));

function makeRig(left) {
  const rig = new THREE.Group();
  const hand = new THREE.Group();
  if (left) hand.scale.set(1, 1, -1); // mirrored left bud
  hand.add(buildBud());
  rig.add(hand);
  return rig;
}

// ---------------------------------------------------------------- scene
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x000000, 26, 95);

const FLOOR_Y = -3.7;
const rigA = makeRig(false);
const rigB = makeRig(true);
scene.add(rigA, rigB);

// glossy floor reflection: mirrored copies under a translucent dark floor
const reflect = new THREE.Matrix4().makeScale(1, -1, 1).setPosition(0, 2 * FLOOR_Y, 0);
function makeMirror(src) {
  const m = src.clone(true);
  m.matrixAutoUpdate = false;
  m.traverse((o) => { o.castShadow = false; });
  scene.add(m);
  return m;
}
const mirA = makeMirror(rigA);
const mirB = makeMirror(rigB);

// radial alpha so the floor dissolves into the backdrop (no visible horizon)
function makeFloorAlpha(n = 256) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0.0, '#fff'); gr.addColorStop(0.22, '#f0f0f0'); gr.addColorStop(0.55, '#404040'); gr.addColorStop(1.0, '#000');
  g.fillStyle = gr; g.fillRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
  return t;
}
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(64, 64),
  patch(new THREE.MeshPhysicalMaterial({
    color: '#0b0b0c', roughness: 0.5, metalness: 0, specularIntensity: 0.3,
    envMapIntensity: 0.04, transparent: true, opacity: 0.9, alphaMap: makeFloorAlpha(), depthWrite: true,
  }))
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = FLOOR_Y;
floor.receiveShadow = true;
scene.add(floor);

// studio backdrop: screen-space gradient with a soft glow behind the product
const backdropMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { uGlowPos: { value: new THREE.Vector2(0.5, 0.55) }, uGlow: { value: 1 }, uAspect: { value: 16 / 9 }, uBase: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
  fragmentShader: `
    varying vec2 vUv; uniform vec2 uGlowPos; uniform float uGlow, uAspect, uBase;
    void main(){
      vec2 d = (vUv - uGlowPos) * vec2(uAspect, 1.0);
      float g = exp(-dot(d, d) * 2.6);
      float wide = exp(-dot(d, d) * 0.55);
      vec3 base = vec3(0.0016, 0.0017, 0.0021) * uBase * (0.55 + 0.45 * vUv.y);
      vec3 col = base + vec3(0.034, 0.031, 0.028) * g * uGlow + vec3(0.006, 0.0065, 0.008) * wide * uGlow;
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backdropMat);
backdrop.frustumCulled = false; backdrop.renderOrder = -1000;
scene.add(backdrop);

// lights
const key = new THREE.SpotLight(0xfff0df, 0, 0, 0.36, 0.9, 0);
key.position.set(2.6, 15, 5.5);
key.target.position.set(0, -0.5, 0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 6;
key.shadow.camera.near = 6; key.shadow.camera.far = 30;
scene.add(key, key.target);

const rimL = new THREE.DirectionalLight(0xc9dcff, 0); rimL.position.set(-7, 3, -8);
const rimR = new THREE.DirectionalLight(0xffe0bf, 0); rimR.position.set(8, 4.5, -6);
const fill = new THREE.DirectionalLight(0xffffff, 0); fill.position.set(-3, -1, 9);
scene.add(rimL, rimR, fill);

// light shaft from the key, faint
const beamMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uI: { value: 0 }, uColor: { value: new THREE.Color(1.0, 0.93, 0.84) } },
  vertexShader: `varying vec3 vN; varying vec3 vV; varying float vH;
    void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vV = normalize(-mv.xyz); vH = uv.y; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vV; varying float vH; uniform float uI; uniform vec3 uColor;
    void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.0);
      float h = smoothstep(0.0, 0.35, vH) * mix(0.55, 1.0, vH) * smoothstep(1.0, 0.85, vH);
      gl_FragColor = vec4(uColor * f * h * uI, 1.0); }`,
});
{
  const top = key.position.clone(); const bot = V(0, FLOOR_Y, 0);
  const h = top.distanceTo(bot);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, h * Math.tan(0.30), h, 64, 1, true), beamMat);
  beam.position.copy(top).add(bot).multiplyScalar(0.5);
  beam.quaternion.setFromUnitVectors(V(0, 1, 0), top.clone().sub(bot).normalize());
  beam.frustumCulled = false;
  scene.add(beam);
}

// floating dust in the light
const dustMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uPx: { value: 400 }, uI: { value: 0 } },
  vertexShader: `attribute vec4 seed; uniform float uTime, uPx; varying float vA;
    void main(){
      vec3 p = position;
      float t = uTime;
      p.x += sin(t * (0.10 + 0.25 * seed.x) + seed.y * 40.0) * 0.45;
      p.z += cos(t * (0.08 + 0.2 * seed.y) + seed.x * 30.0) * 0.45;
      p.y = -2.6 + mod(seed.z * 8.4 + t * 0.07 * (0.35 + seed.w), 8.4);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = max(1.5, uPx * (0.5 + seed.w) / -mv.z);
      float beam = exp(-dot(p.xz - vec2(0.5, 1.0), p.xz - vec2(0.5, 1.0)) * 0.05);
      vA = (0.35 + 0.65 * (0.5 + 0.5 * sin(t * (0.7 + seed.x * 2.0) + seed.w * 20.0))) * (0.25 + beam)
         * smoothstep(-2.6, -1.8, p.y) * smoothstep(5.8, 4.6, p.y);
    }`,
  fragmentShader: `uniform float uI; varying float vA;
    void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d);
      gl_FragColor = vec4(vec3(1.0, 0.94, 0.86) * a * a * vA * uI, 1.0); }`,
});
{
  const N = 650; const pos = new Float32Array(N * 3); const seed = new Float32Array(N * 4);
  let s = 98765; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rnd() - 0.5) * 16; pos[i * 3 + 1] = 0; pos[i * 3 + 2] = (rnd() - 0.5) * 12 - 1;
    for (let k = 0; k < 4; k++) seed[i * 4 + k] = rnd();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  const pts = new THREE.Points(g, dustMat); pts.frustumCulled = false;
  scene.add(pts);
}

// studio environment for reflections: dark room with softboxes, prefiltered once
const pmrem = new THREE.PMREMGenerator(renderer);
{
  const env = new THREE.Scene();
  env.background = new THREE.Color(0.004, 0.004, 0.005);
  const panel = (w, h, k, col, pos, look = V(0, 0, 0)) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.copy(pos); m.lookAt(look); env.add(m);
  };
  panel(9, 9, 1.6, 0xfff3e6, V(0, 12, 1));            // overhead softbox
  panel(2.0, 15, 5.0, 0xe9efff, V(-11, 1.5, 2));      // tall cool strip, left
  panel(1.4, 15, 4.0, 0xfff0df, V(11, 1, -3));        // tall warm strip, right
  panel(18, 0.7, 2.6, 0xffffff, V(0, -0.5, -12));      // low horizon strip behind
  panel(4, 2.5, 0.9, 0xffe8d0, V(6, 3, 11));          // small front fill card
  scene.environment = pmrem.fromScene(env, 0.012).texture;
}

// ---------------------------------------------------------------- camera
const camera = new THREE.PerspectiveCamera(24, 16 / 9, 0.05, 400);

// ---------------------------------------------------------------- post chain
// scene (HDR half-float, MSAA x4, depth) -> bokeh DOF -> bloom -> lens/tone/grade/grain
const rtScene = new THREE.WebGLRenderTarget(1, 1, {
  type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1),
});
rtScene.depthTexture.type = THREE.UnsignedIntType;
const rtDof = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });

const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsGeo = new THREE.PlaneGeometry(2, 2);
const fsVert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
function fsPass(mat) { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; }

const dofMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    tColor: { value: rtScene.texture }, tDepth: { value: rtScene.depthTexture },
    uTexel: { value: new THREE.Vector2() }, uNear: { value: camera.near }, uFar: { value: camera.far },
    uFocus: { value: 5 }, uK: { value: 100 }, uMax: { value: 12 }, uScale: { value: 1 },
  },
  vertexShader: fsVert,
  fragmentShader: `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D tColor, tDepth; uniform vec2 uTexel;
    uniform float uNear, uFar, uFocus, uK, uMax, uScale;
    float lin(vec2 uv){ float d = texture2D(tDepth, uv).r; return uNear * uFar / (uFar - (uFar - uNear) * d); }
    float coc(float z){ return min(uK * abs(1.0 / uFocus - 1.0 / z), uMax) * uScale; }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec3 c0 = texture2D(tColor, vUv).rgb;
      float z0 = lin(vUv); float s0 = coc(z0);
      float maxR = uMax * uScale;
      vec3 acc = c0; float tot = 1.0;
      float r = 0.75; float a = hash(gl_FragCoord.xy) * 6.2831853;
      for (int i = 0; i < 180; i++) {
        if (r >= maxR) break;
        vec2 tc = vUv + vec2(cos(a) * 0.82, sin(a)) * uTexel * r;   // slightly oval (anamorphic) bokeh
        vec3 c = texture2D(tColor, tc).rgb;
        float z = lin(tc); float s = coc(z);
        if (z > z0) s = clamp(s, 0.0, s0 * 2.0);                     // background can't bleed onto sharp foreground
        float m = smoothstep(r - 0.5, r + 0.5, s);
        acc += mix(acc / tot, c, m); tot += 1.0;
        r += 1.25 / r; a += 2.39996323;
      }
      gl_FragColor = vec4(acc / tot, 1.0);
    }`,
});
const dofScene = fsPass(dofMat);

const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.6, 0.9);

const finalMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    tColor: { value: rtDof.texture }, uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 }, uExposure: { value: 1 }, uFade: { value: 1 }, uGrain: { value: 0.032 },
  },
  vertexShader: fsVert,
  fragmentShader: `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D tColor; uniform vec2 uRes; uniform float uTime, uExposure, uFade, uGrain;
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    void main(){
      vec2 c = vUv - 0.5;
      float r2 = dot(c * vec2(uRes.x / uRes.y, 1.0), c * vec2(uRes.x / uRes.y, 1.0));
      // barrel distortion + lateral chromatic aberration, both subtle
      vec2 uv = 0.5 + c * (1.0 - 0.025 * r2);
      vec2 ca = c * r2 * 0.0065;
      vec3 col = vec3(texture2D(tColor, uv - ca).r, texture2D(tColor, uv).g, texture2D(tColor, uv + ca).b);
      col *= uExposure * 0.62;
      col = aces(col);
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col *= mix(vec3(0.985, 1.0, 1.03), vec3(1.035, 1.0, 0.94), smoothstep(0.12, 0.7, l)); // warm highlights
      col = mix(col, col * vec3(0.92, 0.99, 1.08), (1.0 - smoothstep(0.0, 0.35, l)) * 0.6); // cool shadows
      col = mix(vec3(l), col, 1.06);
      col = max(col, 0.0);
      float vig = smoothstep(1.15, 0.25, length(c * vec2(1.25, 1.0)) * 1.25);
      col *= mix(0.42, 1.0, vig);
      col = toSRGB(col);
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);                              // gentle S-curve
      float n = hash(gl_FragCoord.xy + fract(uTime * 7.31) * 911.0) + hash(gl_FragCoord.yx * 1.37 + fract(uTime * 3.7) * 577.0) - 1.0;
      col += n * uGrain * (0.55 + 0.45 * (1.0 - abs(l * 2.0 - 1.0)));
      col *= uFade;
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const finalScene = fsPass(finalMat);

// ---------------------------------------------------------------- sizing
let quality = params.has('q') ? parseFloat(params.get('q')) : 1;
function resize() {
  const w = Math.max(2, stage.clientWidth), h = Math.max(2, stage.clientHeight);
  let pr = Math.min(window.devicePixelRatio || 1, 2);
  pr = Math.min(pr, Math.sqrt(2.1e6 / (w * h))) * quality;
  const W = Math.max(2, Math.round(w * pr)), H = Math.max(2, Math.round(h * pr));
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  rtScene.setSize(W, H); rtDof.setSize(W, H);
  bloom.setSize(W, H);
  dofMat.uniforms.uTexel.value.set(1 / W, 1 / H);
  dofMat.uniforms.uScale.value = H / 1080;
  finalMat.uniforms.uRes.value.set(W, H);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  backdropMat.uniforms.uAspect.value = W / H;
}
new ResizeObserver(resize).observe(stage);
resize();

// ---------------------------------------------------------------- shots
// Each shot returns the full state at local progress u in [0,1].
const tmp = new THREE.Vector3();
function poseRig(rig, p) {
  rig.visible = !!p;
  if (!p) return;
  rig.position.copy(p.pos);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.pitch || 0, p.yaw || 0, p.roll || 0, 'YXZ'));
  rig.quaternion.copy(q).multiply(Q0);
  rig.updateMatrixWorld(true);
}
const local = (rig, x, y, z) => rig.localToWorld(V(x, y, z));

const SHOTS = [
  { // 1 — macro: light finds the brushed face ("결")
    name: 'macro-face', dur: 4.4,
    run(u, T) {
      const yaw = 0.62 - 0.3 * u, pitch = -0.18;
      poseRig(rigA, { pos: V(0, 0, 0), yaw, pitch, roll: 0.05 });
      poseRig(rigB, null);
      const fc = local(rigA, 0, 0.53, 0);
      const q = rigA.quaternion.clone().multiply(Q0.clone().invert());
      const g = glide(u);
      const off = V(lerp(1.15, -0.5, g), lerp(0.55, 0.38, g), lerp(1.75, 1.95, g)).applyQuaternion(q);
      const tgt = V(lerp(0.12, -0.12, g), lerp(-0.02, -0.08, g), 0).applyQuaternion(q).add(fc);
      return {
        cam: fc.clone().add(off), tgt, fov: 30, focus: null, K: 95, max: 14,
        envRot: lerp(-1.25, 0.75, u), envInt: lerp(0.08, 1.0, smooth(0.0, 0.62, u)),
        key: 2.4 * smooth(0.05, 0.55, u), rimL: 1.6 * smooth(0.0, 0.3, u), rimR: 2.2 * smooth(0.15, 0.6, u), fill: 0.12,
        beam: 0, dust: 0.5, glow: 0.7 * smooth(0.2, 0.9, u), exposure: 1.0,
      };
    },
  },
  { // 2 — the single bud turns in the light, caption left
    name: 'turn', dur: 4.4,
    run(u, T) {
      const az = lerp(0.42, 0.12, glide(u));
      const dist = 9.8;
      const cam = V(Math.sin(az) * dist, 1.05, Math.cos(az) * dist);
      const tgt = V(0, -0.2, 0);
      const fwd = tgt.clone().sub(cam).normalize();
      const right = fwd.clone().cross(V(0, 1, 0)).normalize();
      const pos = right.multiplyScalar(1.75).add(V(0, 0.25 + 0.05 * Math.sin(T * 1.2), 0));
      poseRig(rigA, { pos, yaw: az + lerp(-1.75, -0.45, u), pitch: 0.12, roll: -0.08 });
      poseRig(rigB, null);
      return {
        cam, tgt, fov: 24, focus: cam.distanceTo(pos), K: 260, max: 14,
        envRot: lerp(0.4, 1.3, u), envInt: 1.0, key: 2.4, rimL: 1.8, rimR: 2.4, fill: 0.15,
        beam: 0.12, dust: 0.8, glow: 1.0, exposure: 1.0,
      };
    },
  },
  { // 3 — the pair, low angle, rack focus near -> far
    name: 'pair-rack', dur: 4.2,
    run(u, T) {
      const g = glide(u);
      const posA = V(1.3, 0.15 + 0.06 * Math.sin(T * 1.1), 0.9);
      const posB = V(-1.35, 0.0 + 0.06 * Math.sin(T * 1.1 + 1.7), -1.1);
      poseRig(rigA, { pos: posA, yaw: lerp(0.95, 0.55, u), pitch: 0.06, roll: -0.06 });
      poseRig(rigB, { pos: posB, yaw: lerp(-0.6, -0.95, u), pitch: 0.06, roll: 0.06 });
      const cam = V(lerp(-1.4, 0.9, g), lerp(-0.95, -0.7, g), lerp(13.0, 10.8, g));
      const tgt = V(lerp(-0.2, 0.1, g), 0.05, 0);
      const dA = 1 / cam.distanceTo(posA), dB = 1 / cam.distanceTo(posB);
      const focus = 1 / lerp(dA, dB, smooth(0.3, 0.72, u));   // rack linearly in dioptres
      return {
        cam, tgt, fov: 26, focus, K: 900, max: 15,
        envRot: lerp(1.6, 2.4, u), envInt: 0.95, key: 2.6, rimL: 2.2, rimR: 2.4, fill: 0.1,
        beam: 0.35, dust: 1.0, glow: 1.0, exposure: 1.0,
      };
    },
  },
  { // 4 — detail: profile of body, nozzle and ear tip against the dark, slow turn + truck
    name: 'detail-profile', dur: 2.8,
    run(u, T) {
      const g = glide(u);
      poseRig(rigA, { pos: V(0, 0, 0), yaw: -Math.PI / 2 - 0.42 + 0.38 * u, pitch: 0.05, roll: 0.0 });
      poseRig(rigB, null);
      const nz = local(rigA, 0, -0.55, 0);
      const cam = nz.clone().add(V(lerp(-0.55, 0.35, g), lerp(0.85, 0.7, g), 6.2));
      const fwd = nz.clone().sub(cam).normalize();
      const right = fwd.clone().cross(V(0, 1, 0)).normalize();
      const tgt = nz.clone().addScaledVector(right, -1.0).add(V(0, -0.3, 0));
      return {
        cam, tgt, fov: 24, focus: cam.distanceTo(nz), K: 150, max: 16,
        envRot: lerp(2.6, 3.4, u), envInt: 1.0, key: 2.2, rimL: 2.0, rimR: 2.6, fill: 0.16,
        beam: 0, dust: 0.7, glow: 0.8, exposure: 1.0,
      };
    },
  },
  { // 5 — hero: the pair above the glossy floor, push-in, end card
    name: 'hero', dur: 4.2,
    run(u, T) {
      const g = glide(u);
      const bob = (ph) => 0.055 * Math.sin(T * 1.0 + ph);
      poseRig(rigA, { pos: V(1.25, 0.45 + bob(0), 0), yaw: lerp(0.78, 0.6, u), pitch: -0.06, roll: -0.04 });
      poseRig(rigB, { pos: V(-1.25, 0.45 + bob(1.9), 0), yaw: lerp(-0.78, -0.6, u), pitch: -0.06, roll: 0.04 });
      const cam = V(lerp(0.35, -0.15, g), lerp(2.1, 1.55, g), lerp(18.6, 16.0, g));
      const tgt = V(0, -1.15, 0);
      return {
        cam, tgt, fov: 22, focus: cam.distanceTo(V(0, 0.2, 0)), K: 320, max: 13,
        envRot: lerp(3.4, 4.0, u), envInt: 1.0, key: 2.8, rimL: 2.2, rimR: 2.6, fill: 0.12,
        beam: 0.6, dust: 1.0, glow: 1.0, exposure: 1.0,
      };
    },
  },
];
const CUTS = []; { let t = 0; for (const s of SHOTS) { s.t0 = t; t += s.dur; CUTS.push(t); } CUTS.pop(); }

// ---------------------------------------------------------------- on-screen copy (Korean)
const el = (id) => document.getElementById(id);
const TXT = [
  { e: el('cap1'), a: 5.05, b: 8.35, rise: 1 },
  { e: el('cap2'), a: 9.45, b: 12.75, rise: 1 },
  { e: el('cap3'), a: 13.35, b: 15.65, rise: 1 },
  { e: el('brand'), a: 16.55, b: 21, rise: 1.4 },
  { e: el('tag'), a: 17.25, b: 21, rise: 1 },
  { e: el('small'), a: 17.85, b: 21, rise: 0.6 },
];
const hair = el('hair');
function updateText(T, fade) {
  for (const t of TXT) {
    const i = smooth(t.a, t.a + 1.1, T), o = 1 - smooth(t.b - 0.5, t.b, T);
    const v = Math.min(i, o) * fade;
    const st = t.e.style;
    st.opacity = v.toFixed(3);
    st.transform = `translateY(${((1 - i) * 0.9 * t.rise).toFixed(3)}cqw)`;
    st.filter = i < 0.999 ? `blur(${((1 - i) * 0.5).toFixed(3)}cqw)` : 'none';
  }
  const h = smooth(16.9, 18.2, T);
  hair.style.opacity = (h * fade).toFixed(3);
  hair.style.transform = `scaleX(${h.toFixed(3)})`;
}

// ---------------------------------------------------------------- per-frame state
function apply(T) {
  let s = SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (T >= sh.t0 && T < sh.t0 + sh.dur) { s = sh; break; }
  const u = clamp01((T - s.t0) / s.dur);
  const st = s.run(u, T);

  camera.position.copy(st.cam);
  camera.up.set(0, 1, 0);
  camera.lookAt(st.tgt);
  // focus breathing: a closer focus slightly narrows the view
  const focus = st.focus ?? camera.position.distanceTo(local(rigA, 0, 0.53, 0));
  camera.fov = st.fov * (1 - 0.06 / Math.max(focus, 1));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  for (const [rig, mir] of [[rigA, mirA], [rigB, mirB]]) {
    mir.visible = rig.visible;
    if (rig.visible) mir.matrix.multiplyMatrices(reflect, rig.matrixWorld);
  }

  scene.environmentRotation.set(0, st.envRot, 0);
  scene.environmentIntensity = st.envInt;
  key.intensity = st.key; rimL.intensity = st.rimL; rimR.intensity = st.rimR; fill.intensity = st.fill;
  beamMat.uniforms.uI.value = st.beam * 0.05;
  dustMat.uniforms.uI.value = st.dust * 1.6;
  dustMat.uniforms.uTime.value = T;
  dustMat.uniforms.uPx.value = rtScene.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) * 0.026;

  // backdrop glow sits just above the product on screen
  const vis = [rigA, rigB].filter((r) => r.visible);
  tmp.set(0, 0, 0); for (const r of vis) tmp.add(r.position); tmp.multiplyScalar(1 / Math.max(1, vis.length));
  tmp.y += 0.6; tmp.project(camera);
  backdropMat.uniforms.uGlowPos.value.set(clamp01(tmp.x * 0.5 + 0.5), Math.min(0.85, tmp.y * 0.5 + 0.5));
  backdropMat.uniforms.uGlow.value = st.glow;

  dofMat.uniforms.uFocus.value = focus;
  dofMat.uniforms.uK.value = st.K;
  dofMat.uniforms.uMax.value = st.max;

  // fades: in from black, short dips at cuts, out to black for a seamless loop
  let fade = smooth(0.0, 1.2, T) * (1 - smooth(19.3, 19.95, T));
  for (const c of CUTS) fade *= lerp(0.0, 1.0, smooth(0, 0.16, Math.abs(T - c)));
  finalMat.uniforms.uFade.value = fade;
  finalMat.uniforms.uExposure.value = st.exposure;
  finalMat.uniforms.uTime.value = T;

  updateText(T, smooth(0.0, 1.2, T) * (1 - smooth(19.3, 19.95, T)));
}

function render() {
  renderer.setRenderTarget(rtScene);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(rtDof);
  renderer.render(dofScene, fsCam);
  bloom.render(renderer, null, rtDof, 0, false);
  renderer.setRenderTarget(null);
  renderer.render(finalScene, fsCam);
}

// ---------------------------------------------------------------- loop
let t0 = null; let frames = 0; let acc = 0; let last = 0; let adapted = false;
function frame(now) {
  requestAnimationFrame(frame);
  if (t0 === null) t0 = now;
  const T = fixedT !== null ? ((fixedT % DUR) + DUR) % DUR : ((now - t0) / 1000) % DUR;
  apply(T);
  render();
  window.__T = T;
  // simple adaptive resolution for weak GPUs (one step down, once)
  if (fixedT === null && !params.has('q')) {
    if (last) { const dt = now - last; if (frames > 20 && frames <= 80) acc += dt; }
    last = now; frames++;
    if (frames === 80 && !adapted) {
      const avg = acc / 60;
      if (avg > 28) { quality = avg > 45 ? 0.62 : 0.78; adapted = true; resize(); }
    }
  }
}

// warm up shaders on the first frame, then start the clock so nothing is skipped
apply(0.5); render();
window.__seek = (t) => { fixedT = t; };
window.__ready = true;
requestAnimationFrame(frame);
