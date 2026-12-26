// 배고픈 꼬마 펭귄 — 20초 루프 코미디 애니메이션 (three.js r170)
import * as THREE from 'three';

const DUR = 20, PI = Math.PI, TAU = PI * 2;
const qs = new URLSearchParams(location.search);
const FREEZE = qs.has('t') ? parseFloat(qs.get('t')) : null; // 디버그: ?t=12.3 으로 특정 시점 고정

// ---------------------------------------------------------------- math
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sm = (u) => u * u * (3 - 2 * u);
const eOutC = (u) => 1 - Math.pow(1 - u, 3);
const eInC = (u) => u * u * u;
const eInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eOutBack = (u, s = 1.70158) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
const eOutElastic = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * (TAU / 3)) + 1);
const env = (t, a, b, f = 0.15) => sm(seg(t, a, a + f)) * (1 - sm(seg(t, b - f, b)));
const bump = (t, c, w) => { const d = Math.abs(t - c) / w; return d < 1 ? 0.5 + 0.5 * Math.cos(PI * d) : 0; };
const land = (t, t0, amp, k = 7, f = 16) => (t < t0 ? 0 : -amp * Math.exp(-k * (t - t0)) * Math.cos(f * (t - t0)));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const raw = (hex) => new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);

// ---------------------------------------------------------------- renderer
const stage = document.getElementById('stage');
const fadeEl = document.getElementById('fade');
const titleEl = document.getElementById('title');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const HORIZON = 0xf4e8f2;
scene.fog = new THREE.Fog(HORIZON, 26, 78);
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 400);

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  stage.style.fontSize = (w / 100) + 'px';
}
addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------- lights
scene.add(new THREE.HemisphereLight(0xe4f3ff, 0xaebfe6, 1.35));
const sun = new THREE.DirectionalLight(0xfff3e2, 2.5);
sun.position.set(-6, 13, 9);
sun.target.position.set(1, 0, 0);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 45 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

// ---------------------------------------------------------------- materials
const gradTex = new THREE.DataTexture(new Uint8Array([120, 200, 255]), 3, 1, THREE.RedFormat);
gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter;
gradTex.needsUpdate = true;
const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gradTex, ...o });
const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

const outlineCache = new Map();
function outlineMat(th) {
  if (!outlineCache.has(th)) {
    outlineCache.set(th, new THREE.ShaderMaterial({
      uniforms: { th: { value: th }, col: { value: raw(0x27304d) } },
      vertexShader: 'uniform float th; void main(){ vec3 p = position + normal * th; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }',
      side: THREE.BackSide,
    }));
  }
  return outlineCache.get(th);
}
function part(geo, mat, outline = 0.02, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  if (outline) {
    const o = new THREE.Mesh(geo, outlineMat(outline));
    o.castShadow = false;
    m.add(o);
  }
  return m;
}
const ell = (r, sx, sy, sz, s = 32) => new THREE.SphereGeometry(r, s, Math.round(s * 0.75)).scale(sx, sy, sz);

// ---------------------------------------------------------------- sky
const sunDir = V(-0.45, 0.32, -0.83).normalize();
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(200, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: raw(0x6cc0ee) }, hor: { value: raw(HORIZON) }, sunDir: { value: sunDir } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, hor, sunDir; varying vec3 vD;
      void main(){
        vec3 d = normalize(vD);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(hor, top, pow(smoothstep(0.0, 0.6, h), 0.75));
        float s = max(dot(d, sunDir), 0.0);
        c += vec3(1.0, 0.96, 0.82) * smoothstep(0.9985, 0.9992, s);
        c += vec3(1.0, 0.92, 0.80) * pow(s, 12.0) * 0.25;
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
);
scene.add(sky);

// clouds (far, no fog)
{
  const cm = toon(0xffffff, { fog: false, emissive: 0x56657c });
  const r = rng(11);
  const spots = [[-60, 26, -120], [-15, 34, -140], [35, 24, -125], [80, 30, -110], [-95, 20, -80], [110, 22, -60], [0, 22, 150], [-120, 28, 40]];
  for (const [x, y, z] of spots) {
    const g = new THREE.Group();
    const n = 4 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const s = 4 + r() * 5;
      const m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), cm);
      m.position.set((i - n / 2) * 5 + r() * 2, r() * 3 - (Math.abs(i - n / 2) * 1.2), r() * 3);
      g.add(m);
    }
    g.position.set(x, y, z);
    g.lookAt(0, y, 0);
    scene.add(g);
  }
}

// ---------------------------------------------------------------- ground & props
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-PI / 2), toon(0xdde9f5));
ground.receiveShadow = true;
scene.add(ground);

// 미끄러운 얼음판
const patch = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-PI / 2).scale(3.7, 1, 1.2), toon(0xbfe2f7));
patch.position.set(3.0, 0.004, 0.1);
patch.receiveShadow = true;
scene.add(patch);
{
  const sm2 = basic(0xffffff, { transparent: true, opacity: 0.75 });
  const r = rng(5);
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5 + r() * 0.9, 0.05).rotateX(-PI / 2), sm2);
    s.position.set(0.2 + r() * 5.6, 0.008, -0.6 + r() * 1.3);
    s.rotation.y = 0.35 + r() * 0.2;
    scene.add(s);
  }
}

// 얼음 구멍
const HOLE = V(0.9, 0, -1.7);
const waterMat = new THREE.ShaderMaterial({
  uniforms: { time: { value: 0 }, deep: { value: raw(0x1b5f9e) }, shallow: { value: raw(0x47a6dc) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float time; uniform vec3 deep, shallow; varying vec2 vUv;
    void main(){
      vec2 p = vUv - 0.5; float r = length(p) * 2.0;
      vec3 c = mix(deep, shallow, smoothstep(0.15, 1.0, r));
      float w = sin(r * 22.0 - time * 2.5) * 0.5 + 0.5;
      c += vec3(0.25, 0.35, 0.45) * smoothstep(0.92, 1.0, w) * (1.0 - r) * 0.6;
      float hl = smoothstep(0.05, 0.0, abs(length(p - vec2(-0.12, 0.13)) - 0.12)) * 0.5;
      c += vec3(hl);
      gl_FragColor = vec4(c, 1.0);
    }`,
});
const water = new THREE.Mesh(new THREE.CircleGeometry(0.74, 48).rotateX(-PI / 2), waterMat);
water.position.set(HOLE.x, 0.012, HOLE.z);
scene.add(water);
const rim = part(new THREE.TorusGeometry(0.8, 0.1, 12, 48).rotateX(PI / 2).scale(1, 0.55, 1), toon(0xd3efff), 0.014);
rim.position.set(HOLE.x, 0.02, HOLE.z);
scene.add(rim);
{
  const im = toon(0xf4fbff);
  const r = rng(9);
  for (let i = 0; i < 6; i++) {
    const a = PI * 0.9 + (i / 5) * PI * 1.2 + r() * 0.3, d = 1.05 + r() * 0.4;
    const b = part(new THREE.BoxGeometry(0.22 + r() * 0.2, 0.12 + r() * 0.12, 0.2 + r() * 0.2), im, 0);
    b.position.set(HOLE.x + Math.cos(a) * d, 0.06, HOLE.z + Math.sin(a) * d * 0.9 - 0.1);
    b.rotation.set(r() * 0.3, r() * PI, r() * 0.3);
    scene.add(b);
  }
}

// 펭귄이 처박힐 눈더미
const MOUND = V(6.45, 0, 0.05);
const mound = part(ell(1.3, 1.15, 0.9, 1.1, 40), toon(0xf7fbff), 0.022);
mound.position.copy(MOUND);
scene.add(mound);
{
  const sub = part(ell(0.7, 1.2, 0.8, 1.0), toon(0xf7fbff), 0.02);
  sub.position.set(7.4, 0, -0.9);
  scene.add(sub);
}

// 작은 눈더미들 & 이글루 & 빙산
{
  const mm = toon(0xf3f9fe);
  const spots = [[-5.2, -3.6, 0.9], [-8.8, -1.8, 0.7], [3.4, -4.8, 1.1], [9.4, -3.2, 1.2], [-1.8, -5.6, 0.8], [10.5, 2.2, 0.8], [-10.5, 2.5, 1.0], [-6.8, 4.4, 0.6], [7.5, 3.5, 0.6], [12.5, -1.0, 1.4], [-13, -4.5, 1.5]];
  for (const [x, z, s] of spots) {
    const m = part(ell(s, 1.3, 0.6, 1.1), mm, 0.018);
    m.position.set(x, 0, z);
    m.receiveShadow = true;
    scene.add(m);
  }
  const ig = new THREE.Group();
  const dome = part(new THREE.SphereGeometry(1.7, 32, 16, 0, TAU, 0, PI / 2), toon(0xf8fcff), 0.025);
  ig.add(dome);
  const door = part(new THREE.CylinderGeometry(0.62, 0.62, 1.0, 20, 1, false, 0, PI).rotateZ(PI / 2).rotateY(PI / 2), toon(0xeef6fd), 0.02);
  door.position.set(0, 0, 1.5);
  ig.add(door);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.46, 20, 0, PI), basic(0x34507a));
  hole.position.set(0, 0.01, 2.01);
  ig.add(hole);
  const lineM = basic(0xb9d5ee);
  for (let k = 1; k <= 3; k++) {
    const y = k * 0.42;
    const rr = Math.sqrt(1.7 * 1.7 - y * y) + 0.004;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.018, 4, 48).rotateX(PI / 2), lineM);
    ring.position.y = y;
    ig.add(ring);
  }
  ig.position.set(-7.2, 0, -6.2);
  ig.rotation.y = 0.35;
  ig.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(ig);

  const r = rng(3);
  for (let i = 0; i < 30; i++) {
    const a = -PI * 0.05 - r() * PI * 1.1;
    const d = 26 + r() * 24;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), toon(r() < 0.5 ? 0xd8eefc : 0xc2e2f8));
    m.scale.set(2 + r() * 4, 1.5 + r() * 4.5, 2 + r() * 4);
    m.position.set(Math.cos(a) * d + 2, 0, Math.sin(a) * d);
    m.rotation.y = r() * TAU;
    scene.add(m);
  }
}

// ---------------------------------------------------------------- textures (swirl eyes, snow dot)
function swirlTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill();
  g.strokeStyle = '#151a24'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath();
  for (let a = 0; a < TAU * 2.7; a += 0.08) {
    const rr = 3 + (a / (TAU * 2.7)) * 52;
    const x = 64 + Math.cos(a) * rr, y = 64 + Math.sin(a) * rr;
    a === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
  }
  g.stroke();
  g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SWIRL = swirlTexture();
function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// ---------------------------------------------------------------- penguin
const H = 0.65;
function buildPenguin() {
  const P = {};
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  const mNavy = toon(0x3a5081), mWhite = toon(0xfdfeff), mOr = toon(0xffa43a);
  const mBlack = basic(0x161b27), mHi = basic(0xffffff), mPink = basic(0xff9fb8, { transparent: true, opacity: 0.85 });

  pivot.add(part(ell(0.55, 1, 1.15, 0.95, 40), mNavy, 0.024));
  const belly = part(ell(0.45, 0.95, 1.0, 0.72), mWhite, 0); belly.position.set(0, -0.1, 0.25); pivot.add(belly);
  const face = part(ell(0.32, 1.25, 0.92, 0.95), mWhite, 0); face.position.set(0, 0.25, 0.24); pivot.add(face);

  // 머리 깃털
  for (const [x, rz, h] of [[-0.05, 0.45, 0.16], [0.02, -0.1, 0.2], [0.08, -0.55, 0.14]]) {
    const c = part(new THREE.ConeGeometry(0.045, h, 10).translate(0, h / 2, 0), mNavy, 0.012);
    c.position.set(x, 0.6, 0.02); c.rotation.z = rz; c.rotation.x = -0.25;
    pivot.add(c);
  }

  // 눈
  P.eyes = [];
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(0.14 * s, 0.3, 0.5); g.rotation.y = 0.28 * s;
    const black = new THREE.Mesh(ell(0.075, 0.9, 1.25, 0.6), mBlack);
    const hi = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), mHi); hi.position.set(0.022, 0.04, 0.04);
    const hi2 = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), mHi); hi2.position.set(-0.02, -0.03, 0.042);
    black.add(hi, hi2);
    const swirl = new THREE.Mesh(new THREE.CircleGeometry(0.085, 28), new THREE.MeshBasicMaterial({ map: SWIRL, transparent: true }));
    swirl.position.z = 0.05; swirl.visible = false;
    g.add(black, swirl);
    pivot.add(g);
    P.eyes.push({ g, black, swirl, s });
  }
  // 눈썹
  P.brows = [];
  for (const s of [1, -1]) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.08, 4, 8).rotateZ(PI / 2), mBlack);
    b.position.set(0.15 * s, 0.45, 0.465); b.rotation.y = 0.3 * s;
    const holder = new THREE.Group(); holder.add(b);
    pivot.add(holder);
    P.brows.push({ b, s });
  }
  // 볼터치
  for (const s of [1, -1]) {
    const c = new THREE.Mesh(ell(0.06, 1, 0.62, 0.3), mPink);
    c.position.set(0.27 * s, 0.15, 0.455); c.rotation.y = 0.55 * s;
    pivot.add(c);
  }
  // 부리
  const upB = new THREE.Group(); upB.position.set(0, 0.2, 0.5);
  upB.add(part(new THREE.ConeGeometry(0.078, 0.17, 18).rotateX(PI / 2).scale(1.2, 0.62, 1).translate(0, 0, 0.085), mOr, 0.012));
  const loB = new THREE.Group(); loB.position.set(0, 0.165, 0.5);
  loB.add(part(new THREE.ConeGeometry(0.058, 0.12, 16).rotateX(PI / 2).scale(1.1, 0.5, 1).translate(0, 0, 0.06), mOr, 0.012));
  const mouthIn = new THREE.Mesh(ell(0.05, 1.1, 0.5, 0.6), basic(0xb83a55)); mouthIn.position.set(0, 0.18, 0.53);
  pivot.add(upB, loB, mouthIn);
  P.upB = upB; P.loB = loB;

  // 날개
  const mkFlip = (s) => {
    const g = new THREE.Group(); g.position.set(0.47 * s, 0.12, -0.02);
    g.add(part(ell(0.28, 0.22, 1, 0.5).translate(0, -0.24, 0), mNavy, 0.018));
    pivot.add(g); return g;
  };
  P.flR = mkFlip(1); P.flL = mkFlip(-1);
  // 발
  const mkFoot = (s) => {
    const g = new THREE.Group(); g.position.set(0.2 * s, -0.6, 0.05);
    g.add(part(ell(0.15, 1, 0.32, 1.45).translate(0, 0, 0.1), mOr, 0.014));
    pivot.add(g); return g;
  };
  P.footR = mkFoot(1); P.footL = mkFoot(-1);

  // 침방울
  P.drool = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8).scale(1, 1.4, 1), toon(0xa6defc));
  P.drool.position.set(0.075, 0.12, 0.57);
  pivot.add(P.drool);
  // 머리 위 눈덩이
  P.snow = new THREE.Group();
  P.snow.add(part(ell(0.25, 1.25, 0.6, 1.15), toon(0xffffff), 0.016));
  const sn2 = part(ell(0.12, 1, 0.8, 1), toon(0xffffff), 0.014); sn2.position.set(0.08, 0.1, 0.02); P.snow.add(sn2);
  P.snow.position.set(0.04, 0.68, 0.02); P.snow.rotation.z = -0.15;
  pivot.add(P.snow);
  // 물방울(젖음)
  P.drips = [];
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 1.4, 1), toon(0x9fd8fb));
    d.userData.base = V([-0.2, 0.18, -0.08, 0.27][i], [0.38, 0.33, 0.1, 0.05][i], [0.47, 0.48, 0.58, 0.44][i]);
    pivot.add(d); P.drips.push(d);
  }
  // 어지러움 별
  P.stars = new THREE.Group(); P.stars.position.y = 1.6;
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + PI / 2, rr = i % 2 ? 0.045 : 0.11;
    i ? shape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : shape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const sg = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.015);
  for (let i = 0; i < 3; i++) {
    const st = new THREE.Mesh(sg, basic(0xffd83d));
    const a = (i / 3) * TAU;
    st.position.set(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42);
    P.stars.add(st);
  }
  root.add(P.stars);

  P.face = new THREE.Object3D(); P.face.position.set(0, 0.24, 0.6); pivot.add(P.face);
  P.root = root; P.pivot = pivot;
  return P;
}
const PEN = buildPenguin();
scene.add(PEN.root);

function pBase() {
  return {
    x: -7.5, z: 0, yaw: PI / 2, yawShake: 0, lift: 0, tilt: 0, roll: 0, sy: 1, lying: 0,
    flR: 0.18, flL: -0.18, flXR: 0, flXL: 0,
    fLy: 0, fRy: 0, fLz: 0, fRz: 0, fLrx: 0, fRrx: 0,
    eyeS: 1, eyeSY: 1, browY: 0, browA: 0, beak: 0, drool: 0, swirl: 0, snow: 0, stars: 0, wet: 0,
  };
}

// 0.0–3.0 뒤뚱뒤뚱 등장
function ph0(t) {
  const p = pBase();
  const u = seg(t, 0, 3);
  p.x = -7.5 + 4.3 * (1 - Math.pow(1 - u, 1.6));
  const amp = 1 - sm(seg(t, 2.55, 3.0));
  const w = t * TAU * 1.6, s = Math.sin(w);
  p.roll = s * 0.15 * amp;
  p.lift = Math.abs(s) * 0.07 * amp;
  p.fRy = Math.max(0, s) * 0.13 * amp; p.fLy = Math.max(0, -s) * 0.13 * amp;
  p.fRz = Math.cos(w) * 0.08 * amp; p.fLz = -Math.cos(w) * 0.08 * amp;
  p.flXR = s * 0.35 * amp; p.flXL = -s * 0.35 * amp; p.flR = 0.28; p.flL = -0.28;
  p.beak = 0.06;
  return p;
}
// 3.0–5.8 발견! → 꼬르륵 → 침 줄줄
function ph1(t) {
  const p = pBase();
  p.x = -3.2;
  p.yaw = PI / 2 - 0.55 * sm(seg(t, 3.0, 3.35));
  const h = seg(t, 3.0, 3.32);
  p.lift = Math.sin(PI * h) * 0.34;
  p.sy = 1 + 0.18 * Math.sin(PI * h) + land(t, 3.32, 0.24);
  const sur = eOutElastic(seg(t, 3.0, 3.45));
  p.eyeS = 1 + 0.5 * sur - 0.32 * sm(seg(t, 4.0, 4.4)) + 0.14 * sm(seg(t, 5.0, 5.3));
  p.browY = 0.07 * sur * (1 - sm(seg(t, 4.0, 4.4)));
  const raise = env(t, 3.0, 4.0, 0.12);
  p.flR = 0.18 + 1.25 * raise; p.flL = -0.18 - 1.25 * raise;
  p.beak = 0.5 * env(t, 3.0, 3.9, 0.1);
  const r = env(t, 4.15, 5.05, 0.15);
  p.flXR = -1.05 * r; p.flXL = -1.05 * r; p.flR -= 0.35 * r; p.flL += 0.35 * r;
  p.sy += 0.055 * Math.sin(t * 48) * env(t, 4.3, 5.0, 0.08);
  p.roll += 0.05 * Math.sin(t * 26) * r;
  p.browA = 0.45 * r; p.eyeSY = 1 - 0.15 * r;
  const d = sm(seg(t, 4.95, 5.25));
  p.drool = eOutBack(seg(t, 5.1, 5.6));
  p.beak += 0.28 * d;
  p.roll += Math.sin((t - 5) * 5) * 0.07 * d;
  p.flXR += -0.55 * d; p.flXL += -0.55 * d; p.flR -= 0.12 * d; p.flL += 0.12 * d;
  p.lift += Math.abs(Math.sin((t - 5) * 7)) * 0.04 * d;
  return p;
}
// 5.8–8.8 살금살금
function ph2(t) {
  const p = pBase();
  const T = t - 5.8;
  const k = Math.min(4, Math.floor(T / 0.6));
  const f = clamp(T / 0.6 - k), e = eInOut(f), b = Math.sin(PI * f);
  p.x = -3.2 + 0.46 * (k + e);
  p.tilt = 0.22; p.sy = 0.84;
  if (k % 2 === 0) { p.fRy = b * 0.3; p.fRz = lerp(-0.12, 0.16, e); p.fRrx = 0.55 * b; p.roll = 0.09 * b; }
  else { p.fLy = b * 0.3; p.fLz = lerp(-0.12, 0.16, e); p.fLrx = 0.55 * b; p.roll = -0.09 * b; }
  p.lift = b * 0.08;
  p.flR = 0.75; p.flL = -0.75;
  p.flXR = -0.9 + 0.08 * Math.sin(t * 12); p.flXL = -0.9 + 0.08 * Math.sin(t * 12 + 1);
  p.eyeSY = 0.72; p.browA = -0.35; p.eyeS = 1.02;
  return p;
}
// 8.8–9.6 엉덩이 실룩 준비
function ph3(t) {
  const p = pBase();
  p.x = -0.9;
  const c = eOutC(seg(t, 8.8, 9.15));
  p.sy = lerp(0.84, 0.62, c); p.tilt = lerp(0.22, -0.1, c);
  p.roll = Math.sin((t - 8.8) * 30) * 0.13 * env(t, 8.9, 9.55, 0.1);
  p.flR = 0.5; p.flL = -0.5; p.flXR = 1.2; p.flXL = 1.2;
  p.eyeS = 1.15; p.eyeSY = 0.85; p.browA = -0.5;
  return p;
}
// 9.6–10.4 배치기 다이빙!
function ph4(t) {
  const p = pBase();
  const u = seg(t, 9.6, 10.4);
  p.x = lerp(-0.9, 0.9, u);
  const tl = eOutC(seg(t, 9.6, 10.05));
  p.tilt = lerp(-0.1, PI / 2, tl); p.lying = tl;
  p.lift = 4 * 1.0 * u * (1 - u);
  p.sy = lerp(0.62, 1, eOutC(seg(t, 9.6, 9.75))) + 0.22 * Math.sin(PI * seg(t, 9.62, 10.2));
  p.flR = 0.35; p.flL = -0.35; p.flXR = 1.45; p.flXL = 1.45;
  p.fLrx = 0.9; p.fRrx = 0.9; p.beak = 0.6; p.eyeS = 1.3; p.browA = -0.5;
  return p;
}
// 10.4–11.6 생선은 휙~ 펭귄은 쭈욱 미끄러짐
function ph5(t) {
  const p = pBase();
  const u = seg(t, 10.4, 11.6);
  p.x = 0.9 + 4.6 * u;
  p.yaw = PI / 2 + TAU * (1 - eOutC(seg(t, 10.4, 11.45)));
  p.tilt = PI / 2; p.lying = 1;
  p.lift = Math.abs(Math.sin(u * PI * 3)) * 0.1 * (1 - u);
  p.sy = 1 + land(t, 10.4, 0.18);
  p.flR = 0.9 + 0.5 * Math.sin(t * 32); p.flL = -0.9 - 0.5 * Math.sin(t * 32 + 1.3);
  p.fLrx = Math.sin(t * 26) * 0.7; p.fRrx = -Math.sin(t * 26) * 0.7;
  p.eyeS = 1.4; p.browY = 0.06; p.browA = 0.45; p.beak = 0.5;
  return p;
}
// 11.6–13.8 눈더미에 쿵! 발만 버둥버둥
function ph6(t) {
  const p = pBase();
  p.x = 5.5; p.tilt = PI / 2; p.lying = 1;
  const a = t - 11.6;
  p.sy = 1 + land(t, 11.6, 0.28, 8, 20);
  p.roll = Math.sin(t * 9) * 0.1 * clamp(a / 0.4);
  p.fLrx = Math.sin(t * 19) * 0.75; p.fRrx = -Math.sin(t * 19) * 0.75;
  p.flR = 0.4 + 0.4 * Math.sin(t * 15); p.flL = -0.4 - 0.4 * Math.sin(t * 15);
  p.eyeS = 1.3;
  return p;
}
// 13.8–16.0 뿅! 빠져나와서 빙글빙글
function ph7(t) {
  const p = pBase();
  const u = seg(t, 13.8, 14.3), e = eOutC(u);
  p.x = lerp(5.5, 4.7, e); p.tilt = lerp(PI / 2, 0, e); p.lying = 1 - e; p.yaw = lerp(PI / 2, 0, e);
  p.lift = 4 * 0.55 * u * (1 - u);
  p.sy = 1 + 0.15 * Math.sin(PI * u) + land(t, 14.3, 0.25);
  p.snow = 1;
  const dz = env(t, 14.25, 15.75, 0.1);
  p.swirl = t > 14.2 && t < 15.7 ? 1 : 0;
  p.stars = dz;
  p.roll = Math.sin((t - 14.3) * 5.5) * 0.16 * dz;
  p.yaw += Math.sin((t - 14.3) * 3.3) * 0.18 * dz;
  p.beak = 0.25 * dz;
  p.flR = 0.12 + 0.12 * Math.sin(t * 5); p.flL = -0.12 - 0.12 * Math.sin(t * 5 + 1);
  p.yawShake = t > 15.65 ? Math.sin((t - 15.65) * 42) * 0.35 * (1 - seg(t, 15.65, 16.0)) : 0;
  p.eyeS = 1 + 0.15 * sm(seg(t, 15.7, 15.9));
  return p;
}
// 16.0–17.4 메롱에 발끈 → 물총 맞음
function ph8(t) {
  const p = pBase();
  p.x = 4.7; p.snow = 1;
  p.yaw = lerp(0, -1.0, sm(seg(t, 16.0, 16.35)));
  const ang = env(t, 16.25, 16.98, 0.1);
  p.browA = -0.6 * ang;
  p.flR = 0.18 + 1.1 * ang + 0.25 * Math.sin(t * 34) * ang;
  p.flL = -0.18 - 1.1 * ang - 0.25 * Math.sin(t * 34 + 1) * ang;
  p.lift = Math.abs(Math.sin((t - 16.25) * 14)) * 0.09 * ang;
  p.beak = 0.35 * ang; p.eyeSY = 1 - 0.2 * ang; p.eyeS = 1.1;
  if (t >= 17.0) {
    p.tilt = -0.38 * eOutC(seg(t, 17.0, 17.1)) + 0.25 * sm(seg(t, 17.15, 17.4));
    p.eyeSY = 0.1; p.browA = 0.35; p.wet = 1;
    p.sy = 1 + land(t, 17.0, 0.18);
    p.flR = 1.35; p.flL = -1.35; p.beak = 0;
  }
  return p;
}
// 17.4–18.4 시무룩 + 또 꼬르륵
function ph9(t) {
  const p = pBase();
  p.x = 4.7; p.snow = 1;
  p.yaw = lerp(-1.0, -0.3, sm(seg(t, 17.4, 17.95)));
  p.eyeSY = 0.5; p.browA = 0.6;
  p.flR = 0.04; p.flL = -0.04; p.flXR = 0.15; p.flXL = 0.15;
  p.sy = 0.92; p.tilt = 0.1;
  p.wet = 1 - 0.7 * seg(t, 17.4, 18.4);
  const r = env(t, 17.7, 18.35, 0.1);
  p.sy += 0.05 * Math.sin(t * 46) * r;
  p.flXR -= 0.9 * r; p.flXL -= 0.9 * r; p.flR -= 0.3 * r; p.flL += 0.3 * r;
  return p;
}
// 18.4–20 털썩 주저앉기
function ph10(t) {
  const p = pBase();
  p.x = 4.7; p.snow = 1;
  p.yaw = -0.3 + 0.12 * sm(seg(t, 18.4, 19.2));
  const h = seg(t, 18.45, 18.68);
  p.lift = Math.sin(PI * h) * 0.14;
  p.sy = 0.86 + land(t, 18.68, 0.16) + 0.025 * Math.sin((t - 18.7) * 3.2) * seg(t, 18.7, 19);
  const sit = sm(seg(t, 18.6, 18.8));
  p.fLrx = -0.6 * sit; p.fRrx = -0.6 * sit; p.fLz = 0.1 * sit; p.fRz = 0.1 * sit;
  p.tilt = -0.08; p.eyeSY = 0.42; p.browA = 0.65;
  p.flR = 0.35; p.flL = -0.35;
  p.wet = 0.3 * (1 - seg(t, 18.4, 19));
  return p;
}
const PHASES = [
  [0, ph0, 0], [3.0, ph1, 0.12], [5.8, ph2, 0.3], [8.8, ph3, 0.2], [9.6, ph4, 0.08], [10.4, ph5, 0],
  [11.6, ph6, 0.05], [13.8, ph7, 0.05], [16.0, ph8, 0.25], [17.4, ph9, 0.4], [18.4, ph10, 0.3],
];
const BLINKS = [1.4, 2.6, 7.3, 15.95, 19.1];
function penguinPose(t) {
  let i = PHASES.length - 1;
  while (i > 0 && t < PHASES[i][0]) i--;
  const [st, fn, bl] = PHASES[i];
  let p = fn(t);
  if (i > 0 && bl > 0 && t < st + bl) {
    const a = PHASES[i - 1][1](t), w = sm(seg(t, st, st + bl));
    for (const k in p) p[k] = a[k] + (p[k] - a[k]) * w;
  }
  let bk = 0;
  for (const c of BLINKS) bk = Math.max(bk, bump(t, c, 0.08));
  p.eyeSY *= 1 - 0.9 * bk;
  return p;
}
function applyPenguin(p, t) {
  const P = PEN;
  P.root.position.set(p.x, 0, p.z);
  P.root.rotation.y = p.yaw + p.yawShake;
  const sx = 1 / Math.sqrt(p.sy);
  P.pivot.scale.set(sx, p.sy, sx);
  P.pivot.position.y = lerp(H * p.sy, 0.5, p.lying) + p.lift;
  P.pivot.rotation.set(p.tilt, 0, p.roll);
  P.flR.rotation.set(p.flXR, 0, p.flR);
  P.flL.rotation.set(p.flXL, 0, p.flL);
  P.footR.position.set(0.2, -0.6 + p.fRy, 0.05 + p.fRz); P.footR.rotation.x = p.fRrx;
  P.footL.position.set(-0.2, -0.6 + p.fLy, 0.05 + p.fLz); P.footL.rotation.x = p.fLrx;
  for (const e of P.eyes) {
    e.g.scale.set(p.eyeS, p.eyeS * Math.max(0.06, p.eyeSY), p.eyeS);
    const sw = p.swirl > 0.5;
    e.black.visible = !sw; e.swirl.visible = sw;
    if (sw) { e.g.scale.set(1, 1, 1); e.swirl.rotation.z = -t * 9 * e.s; }
  }
  for (const b of P.brows) { b.b.position.y = 0.45 + p.browY; b.b.rotation.z = -p.browA * b.s; }
  P.loB.rotation.x = p.beak * 0.75;
  P.upB.rotation.x = -p.beak * 0.2;
  P.drool.visible = p.drool > 0.02;
  P.drool.scale.setScalar(Math.max(0.01, p.drool));
  P.drool.position.y = 0.12 - 0.07 * p.drool;
  P.snow.visible = p.snow > 0.5;
  P.stars.visible = p.stars > 0.02;
  P.stars.scale.setScalar(Math.max(0.01, p.stars));
  P.stars.rotation.y = t * 5;
  P.stars.children.forEach((s, i) => { s.rotation.y = -t * 5; s.rotation.z = t * 3 + i; });
  P.drips.forEach((d, i) => {
    const ph = ((t * 1.6 + i * 0.27) % 1);
    d.visible = p.wet > 0.05;
    d.position.copy(d.userData.base); d.position.y -= ph * 0.4;
    d.scale.setScalar(Math.max(0.01, p.wet * (1 - ph * 0.6)));
  });
}

// ---------------------------------------------------------------- fish
function buildFish() {
  const F = {};
  const root = new THREE.Group();
  const inner = new THREE.Group(); root.add(inner);
  const mBody = toon(0xff8a5b), mFin = toon(0xff6176), mBelly = toon(0xffe39a);
  inner.add(part(ell(0.3, 1, 0.62, 0.42, 36), mBody, 0.016));
  const belly = part(ell(0.25, 0.95, 0.42, 0.36), mBelly, 0); belly.position.set(0.02, -0.06, 0); inner.add(belly);
  for (const x of [-0.06, 0.04]) { // 줄무늬
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 24).rotateY(PI / 2).scale(1, 1.6, 1.25), toon(0xffc06b));
    st.position.x = x; inner.add(st);
  }
  const tail = new THREE.Group(); tail.position.set(-0.27, 0, 0);
  for (const s of [1, -1]) {
    const lobe = part(ell(0.13, 1.2, 0.5, 0.22), mFin, 0.012);
    lobe.position.set(-0.1, 0.07 * s, 0); lobe.rotation.z = -0.6 * s;
    tail.add(lobe);
  }
  inner.add(tail); F.tail = tail;
  const dorsal = part(ell(0.12, 1.3, 0.7, 0.2), mFin, 0.012); dorsal.position.set(-0.03, 0.17, 0); dorsal.rotation.z = -0.3; inner.add(dorsal);
  for (const s of [1, -1]) {
    const fin = part(ell(0.07, 1.4, 0.5, 0.3), mFin, 0.01); fin.position.set(0.0, -0.07, 0.12 * s); fin.rotation.set(0.6 * s, 0.5 * s, -0.4); inner.add(fin);
  }
  F.eyes = {};
  for (const s of [1, -1]) {
    const g = new THREE.Group(); g.position.set(0.15, 0.05, 0.085 * s);
    g.add(part(ell(0.068, 1, 1, 0.6), basic(0xffffff), 0.008));
    const pu = new THREE.Mesh(ell(0.04, 1, 1, 0.5), basic(0x161b27)); pu.position.set(0.012, 0, 0.032 * s);
    const hi = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), basic(0xffffff)); hi.position.set(0.01, 0.015, 0.018 * s);
    pu.add(hi); g.add(pu);
    inner.add(g); F.eyes[s] = g;
  }
  const lips = part(ell(0.045, 0.6, 1, 1.3), toon(0xff5d7c), 0.008); lips.position.set(0.295, -0.025, 0); inner.add(lips);
  const tongue = new THREE.Group(); tongue.position.set(0.31, -0.05, 0);
  tongue.add(part(ell(0.05, 1.4, 0.35, 0.9).translate(0.05, 0, 0), toon(0xff8fae), 0.008));
  inner.add(tongue); F.tongue = tongue;
  F.mouth = new THREE.Object3D(); F.mouth.position.set(0.33, -0.02, 0); inner.add(F.mouth);
  root.traverse((o) => { if (o.isMesh && o.material.type !== 'ShaderMaterial') o.castShadow = true; });
  F.root = root; F.inner = inner;
  return F;
}
const FISH = buildFish();
scene.add(FISH.root);

function fishPose(t) {
  const f = { x: 0.8, y: 0.19, z: 0.25, yaw: 0, pitch: 0, roll: 0, sy: 1, sx: 1, tail: Math.sin(t * 7) * 0.3, winkR: 1, winkL: 1, tongue: 0, vis: 1 };
  for (const c of [0.9, 2.1, 4.6, 6.6, 8.0]) {
    const a = (t - c) / 0.42;
    if (a >= 0 && a <= 1) {
      f.y += Math.sin(PI * a) * 0.22; f.pitch = Math.sin(TAU * a) * 0.4; f.tail = Math.sin(t * 34) * 0.7; f.roll = Math.sin(TAU * a) * 0.15;
    }
  }
  if (t >= 9.6 && t < 11.0) {
    const u = seg(t, 9.6, 11.0);
    f.y = t < 10.15 ? 0.19 + 2.7 * (1 - Math.pow(1 - seg(t, 9.6, 10.15), 2)) : 2.89 - 2.7 * Math.pow(seg(t, 10.15, 11.0), 2);
    f.pitch = TAU * 2 * eInOut(u);
    f.tail = Math.sin(t * 40) * 0.8;
    f.sy = 1 + 0.15 * Math.sin(PI * u);
  } else if (t >= 11.0 && t < 11.4) {
    const u = seg(t, 11.0, 11.4);
    f.y = 0.19 + Math.sin(PI * u) * 0.22; f.sy = 1 + land(t, 11.0, 0.25);
  } else if (t >= 11.4 && t < 12.9) {
    f.yaw = lerp(0, -0.25, sm(seg(t, 11.95, 12.3)));
    f.y += Math.sin(PI * seg(t, 11.95, 12.3)) * 0.15;
    const s2 = env(t, 12.3, 12.9, 0.08);
    f.winkR = 1 - 0.9 * s2;
    f.y += Math.abs(Math.sin((t - 12.3) * 10)) * 0.05 * s2;
    f.tail = Math.sin(t * 16) * 0.5;
    f.roll = Math.sin((t - 12.3) * 8) * 0.12 * s2;
    f.sy = 1 - 0.18 * bump(t, 12.86, 0.06);
  } else if (t >= 12.9 && t < 13.5) {
    const u = seg(t, 12.9, 13.38);
    f.x = lerp(0.8, HOLE.x, u); f.z = lerp(0.25, HOLE.z, u);
    f.y = lerp(0.19, -0.45, eInC(u)) + 4 * 0.85 * u * (1 - u);
    f.yaw = lerp(-0.25, 1.52, sm(seg(t, 12.9, 13.05)));
    f.pitch = lerp(0.6, -1.4, u);
    f.tail = Math.sin(t * 30) * 0.6;
  } else if (t >= 13.5 && t < 16.0) {
    f.vis = 0;
  } else if (t >= 16.0 && t < 17.45) {
    f.x = HOLE.x; f.z = HOLE.z;
    f.y = lerp(-0.45, 0.12, eOutBack(seg(t, 16.0, 16.25), 2.2));
    f.yaw = lerp(-0.75, -0.35, sm(seg(t, 16.55, 16.7)));
    f.pitch = 0.45;
    const mr = env(t, 16.12, 16.68, 0.06);
    f.tongue = mr; f.winkR = 1 - 0.9 * mr;
    f.roll = Math.sin((t - 16.1) * 20) * 0.28 * mr;
    f.sx = 1 + 0.32 * env(t, 16.6, 16.8, 0.06) - 0.12 * env(t, 16.78, 16.95, 0.04);
    if (t >= 17.05) {
      const u = seg(t, 17.05, 17.4);
      f.y = 0.12 + 4 * 0.35 * u * (1 - u) - 0.6 * u;
      f.pitch = lerp(0.45, -1.5, u);
      f.yaw = lerp(-0.35, 0.9, u);
      f.tail = Math.sin(t * 30) * 0.8;
    }
  } else if (t >= 17.45) {
    f.vis = 0;
  }
  return f;
}
function applyFish(f) {
  FISH.root.visible = f.vis > 0.5;
  FISH.root.position.set(f.x, f.y, f.z);
  FISH.root.rotation.y = f.yaw;
  FISH.inner.rotation.set(f.roll, 0, f.pitch);
  FISH.inner.scale.set(f.sx, f.sy, f.sx);
  FISH.tail.rotation.y = f.tail;
  FISH.eyes[1].scale.y = Math.max(0.08, f.winkR);
  FISH.eyes[-1].scale.y = Math.max(0.08, f.winkL);
  FISH.tongue.visible = f.tongue > 0.02;
  FISH.tongue.scale.setScalar(Math.max(0.01, f.tongue));
}

// 효과에 필요한 고정 위치 미리 계산
const tmpV = V(0, 0, 0);
applyPenguin(penguinPose(17.0), 17.0); PEN.root.updateMatrixWorld(true);
const FACE_HIT = PEN.face.getWorldPosition(V(0, 0, 0));
applyFish(fishPose(16.78)); FISH.root.updateMatrixWorld(true);
const SPIT_FROM = FISH.mouth.getWorldPosition(V(0, 0, 0));

// ---------------------------------------------------------------- FX
const fx = new THREE.Group(); scene.add(fx);
// 물방울 튀김
const dropMat = toon(0x8fd3ff);
const dropGeo = new THREE.SphereGeometry(1, 10, 8);
function makeSplash(origin, t0, n, power, seed, dur = 0.9) {
  const r = rng(seed);
  const parts = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(dropGeo, dropMat); m.visible = false; fx.add(m);
    const a = r() * TAU, sp = (0.4 + r() * 0.8) * power * 0.45;
    parts.push({ m, v: V(Math.cos(a) * sp * 1.4, power * (0.5 + r() * 0.7), Math.sin(a) * sp * 1.4), s: 0.022 + r() * 0.03 });
  }
  return { origin, t0, parts, dur };
}
const SPLASHES = [
  makeSplash(HOLE.clone().setY(0.05), 13.35, 24, 2.8, 21),
  makeSplash(HOLE.clone().setY(0.05), 16.02, 12, 1.7, 22, 0.6),
  makeSplash(FACE_HIT.clone(), 17.0, 20, 1.6, 23, 0.6),
  makeSplash(HOLE.clone().setY(0.05), 17.36, 18, 2.2, 24),
];
function updateSplashes(t) {
  for (const S of SPLASHES) {
    const a = t - S.t0;
    for (const p of S.parts) {
      const on = a >= 0 && a < S.dur;
      p.m.visible = on;
      if (!on) continue;
      const y = S.origin.y + p.v.y * a - 4.9 * a * a;
      if (y < 0.0) { p.m.visible = false; continue; }
      p.m.position.set(S.origin.x + p.v.x * a, y, S.origin.z + p.v.z * a);
      p.m.scale.setScalar(p.s * (1 - 0.5 * a / S.dur));
    }
  }
}
// 물총 줄기
const JET = [];
for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(dropGeo, dropMat); m.visible = false; fx.add(m); JET.push(m); }
function updateJet(t) {
  JET.forEach((m, i) => {
    const L = 16.74 + i * 0.013;
    const u = (t - L) / 0.27;
    m.visible = u >= 0 && u < 1;
    if (!m.visible) return;
    m.position.lerpVectors(SPIT_FROM, FACE_HIT, u);
    m.position.y += 4 * 0.55 * u * (1 - u);
    m.scale.setScalar(0.05 * (1 - i / 26));
  });
}
// 눈 파편 (쿵!)
const SNOWBITS = [];
{
  const r = rng(31), m = toon(0xffffff);
  for (let i = 0; i < 40; i++) {
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), m); mesh.castShadow = true; mesh.visible = false; fx.add(mesh);
    const a = PI * 0.5 + (r() - 0.5) * PI * 1.6;
    const sp = 1 + r() * 2.6;
    SNOWBITS.push({ mesh, v: V(Math.cos(a) * sp * 0.9 - 0.6, 2.2 + r() * 3.4, Math.sin(a) * sp * 0.6), s: 0.05 + r() * 0.07, spin: r() * 10 });
  }
}
const CRASH = V(5.15, 0.75, 0.0);
function updateSnowBits(t) {
  const a = t - 11.6;
  for (const b of SNOWBITS) {
    const on = a >= 0 && a < 1.0;
    b.mesh.visible = on;
    if (!on) continue;
    let y = CRASH.y + b.v.y * a - 4.9 * a * a;
    let k = a;
    if (y < 0.03) {
      // 착지 시점 찾기
      const tl = (b.v.y + Math.sqrt(b.v.y * b.v.y + 4 * 4.9 * (CRASH.y - 0.03))) / (2 * 4.9);
      k = tl; y = 0.03;
    }
    b.mesh.position.set(CRASH.x + b.v.x * k, y, CRASH.z + b.v.z * k);
    b.mesh.rotation.set(b.spin * k, b.spin * 0.7 * k, 0);
    b.mesh.scale.setScalar(b.s * (1 - sm(seg(a, 0.55, 1.0))));
  }
}
// 미끄럼 연기
const PUFFS = [];
{
  const r = rng(41);
  for (let i = 0; i < 15; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), basic(0xffffff, { transparent: true, opacity: 0.8, depthWrite: false }));
    m.visible = false; fx.add(m);
    const ts = 10.42 + i * 0.08;
    PUFFS.push({ m, ts, x: penguinPose(ts).x - 0.3, z: (r() - 0.5) * 0.5 });
  }
}
function updatePuffs(t) {
  for (const p of PUFFS) {
    const a = (t - p.ts) / 0.7;
    p.m.visible = a >= 0 && a < 1;
    if (!p.m.visible) continue;
    p.m.position.set(p.x, 0.12 + a * 0.15, p.z);
    p.m.scale.setScalar(0.12 + 0.3 * eOutC(a));
    p.m.material.opacity = 0.85 * (1 - a);
  }
}
// 물결
const RIPPLES = [];
for (const t0 of [13.35, 13.55, 16.0, 16.2, 17.36, 17.56]) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 48).rotateX(-PI / 2), basic(0xffffff, { transparent: true, opacity: 0.8, depthWrite: false }));
  m.position.set(HOLE.x, 0.016, HOLE.z); m.visible = false; fx.add(m);
  RIPPLES.push({ m, t0 });
}
function updateRipples(t) {
  for (const r of RIPPLES) {
    const a = (t - r.t0) / 0.9;
    r.m.visible = a >= 0 && a < 1;
    if (!r.m.visible) continue;
    r.m.scale.setScalar(0.1 + 0.6 * eOutC(a));
    r.m.material.opacity = 0.85 * (1 - a);
  }
}
// 내리는 눈
const SNOW_N = 800;
const snowGeo = new THREE.BufferGeometry();
const snowPos = new Float32Array(SNOW_N * 3);
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const SNOW_SEED = [];
{
  const r = rng(77);
  for (let i = 0; i < SNOW_N; i++) SNOW_SEED.push([r() * 34 - 15, r() * 11, r() * 26 - 12, 0.35 + r() * 0.45, r() * TAU]);
}
const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({ size: 0.075, map: dotTexture(), transparent: true, depthWrite: false, color: 0xffffff }));
snowPts.frustumCulled = false;
scene.add(snowPts);
function updateSnow(t) {
  for (let i = 0; i < SNOW_N; i++) {
    const [x, y, z, s, ph] = SNOW_SEED[i];
    snowPos[i * 3] = x + Math.sin(t * 0.9 + ph) * 0.35 + t * 0.06;
    snowPos[i * 3 + 1] = (((y - t * s) % 11) + 11) % 11;
    snowPos[i * 3 + 2] = z + Math.cos(t * 0.7 + ph) * 0.25;
  }
  snowGeo.attributes.position.needsUpdate = true;
}
// 눈더미 출렁
function updateMound(t) {
  const a = t - 11.6;
  const w = a > 0 ? 0.11 * Math.exp(-5 * a) * Math.sin(22 * a) : 0;
  mound.scale.set(1 + w, 1 - w, 1 + w * 0.5);
}

// ---------------------------------------------------------------- 말풍선 글자 (한국어 의성어)
const FONT = '"Jua", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
function makeLabel(text, fill, stroke = '#2a2f55') {
  const mat = new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.renderOrder = 1000; sp.visible = false;
  const draw = () => {
    const fs = 150;
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    g.font = `${fs}px ${FONT}`;
    const w = Math.ceil(g.measureText(text).width + fs * 0.7), h = Math.ceil(fs * 1.55);
    c.width = w; c.height = h;
    g.font = `${fs}px ${FONT}`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = fs * 0.2; g.strokeStyle = stroke;
    g.strokeText(text, w / 2, h / 2 + fs * 0.09);
    g.strokeText(text, w / 2, h / 2);
    g.fillStyle = fill; g.fillText(text, w / 2, h / 2);
    g.lineWidth = fs * 0.035; g.strokeStyle = 'rgba(255,255,255,0.55)';
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    if (mat.map) mat.map.dispose();
    mat.map = tex; mat.needsUpdate = true;
    sp.userData.aspect = w / h;
  };
  draw();
  sp.userData.draw = draw; sp.userData.text = text;
  scene.add(sp);
  return sp;
}
const penAt = (dx, dy, dz) => () => V(PEN.root.position.x + dx, dy, PEN.root.position.z + dz);
const LABELS = [
  { text: '!', fill: '#ffd93b', t0: 3.0, t1: 4.15, size: 0.7, at: penAt(-0.25, 1.75, 0.35), tilt: 0.12 },
  { text: '꼬르륵…', fill: '#d9b8ff', t0: 4.25, t1: 5.7, size: 0.32, at: penAt(0.15, 1.6, 0.7), tilt: -0.08, shake: 1 },
  { text: '살금살금', fill: '#bfe8ff', t0: 6.0, t1: 8.7, size: 0.42, at: penAt(0, 1.75, 0), tilt: 0.05 },
  { text: '얍!', fill: '#ffe066', t0: 9.6, t1: 10.35, size: 0.55, at: penAt(-0.4, 1.9, 0), tilt: -0.15 },
  { text: '어어어~?!', fill: '#ffffff', t0: 10.65, t1: 11.55, size: 0.5, at: penAt(0, 1.45, 0), tilt: 0.08 },
  { text: '쿵!!', fill: '#ff8a4c', t0: 11.6, t1: 12.0, size: 1.05, at: () => V(5.6, 2.35, 0.4), tilt: -0.12, shake: 2 },
  { text: '♪', fill: '#ff9fc2', t0: 12.35, t1: 12.95, size: 0.35, at: () => V(FISH.root.position.x + 0.25, FISH.root.position.y + 0.55, FISH.root.position.z + 0.1), tilt: 0.2 },
  { text: '퐁당!', fill: '#7fd8ff', t0: 13.35, t1: 13.8, size: 0.55, at: () => V(HOLE.x - 0.1, 0.95, HOLE.z + 0.4), tilt: 0.1 },
  { text: '뿅!', fill: '#ffe066', t0: 13.82, t1: 14.45, size: 0.55, at: () => V(5.75, 1.95, 0.6), tilt: -0.1 },
  { text: '빙글빙글~', fill: '#fff3a6', t0: 14.5, t1: 15.65, size: 0.36, at: penAt(0, 2.05, 0.2), tilt: 0.06 },
  { text: '메롱~', fill: '#ff9fc2', t0: 16.12, t1: 16.72, size: 0.5, at: () => V(HOLE.x - 0.2, 1.05, HOLE.z + 0.4), tilt: -0.1 },
  { text: '부글부글', fill: '#ff7b7b', t0: 16.3, t1: 16.95, size: 0.4, at: penAt(0.2, 1.95, 0), tilt: 0.1, shake: 1 },
  { text: '푸슉!', fill: '#8fd8ff', t0: 17.0, t1: 17.5, size: 0.62, at: penAt(-0.4, 1.85, 0.3), tilt: 0.12 },
  { text: '꼬르륵…', fill: '#d9b8ff', t0: 17.72, t1: 18.55, size: 0.3, at: penAt(-0.6, 1.5, 0.5), tilt: 0.08, shake: 1 },
  { text: '힝…', fill: '#cfe3ff', t0: 18.95, t1: 19.85, size: 0.75, at: penAt(0, 2.1, 0), tilt: -0.05 },
];
for (const L of LABELS) L.sp = makeLabel(L.text, L.fill);
function updateLabels(t) {
  for (const L of LABELS) {
    const on = t >= L.t0 && t < L.t1;
    L.sp.visible = on;
    if (!on) continue;
    const a = t - L.t0, rem = L.t1 - t;
    const pop = a < 0.28 ? eOutBack(a / 0.28, 3.2) : 1;
    const out = rem < 0.15 ? rem / 0.15 : 1;
    const s = L.size * Math.max(0.001, pop) * (0.6 + 0.4 * out);
    L.sp.scale.set(s * L.sp.userData.aspect, s, 1);
    const pos = L.at();
    pos.y += Math.sin(a * 6) * 0.03;
    if (L.shake) { const k = L.shake * 0.012; pos.x += Math.sin(t * 70) * k; pos.y += Math.cos(t * 63) * k; }
    L.sp.position.copy(pos);
    L.sp.material.rotation = L.tilt + Math.sin(a * 7) * 0.05;
    L.sp.material.opacity = out;
  }
}
// 웹폰트 로드되면 글자 다시 그리기
if (document.fonts && document.fonts.load) {
  const all = LABELS.map((l) => l.text).join('') + '배고픈꼬마펭귄생선한마리대작전';
  document.fonts.load(`150px "Jua"`, all).then(() => {
    for (const L of LABELS) L.sp.userData.draw();
  }).catch(() => {});
}

// ---------------------------------------------------------------- camera
function shot(t) {
  if (t < 3.0) {
    const u = sm(seg(t, 0, 3));
    return { pos: V(-3.6, 3.3, 11.8).lerp(V(-2.9, 2.5, 9.6), u), tgt: V(-2.2, 0.8, 0).lerp(V(-1.6, 0.7, 0), u), fov: 38 };
  }
  if (t < 5.8) {
    const u = eInOut(seg(t, 3.0, 5.8));
    const yaw = PI / 2 - 0.55;
    const dir = V(Math.sin(yaw), 0, Math.cos(yaw));
    const head = V(-3.2, 0.95, 0);
    return { pos: head.clone().addScaledVector(dir, lerp(4.1, 3.2, u)).add(V(-0.3, 0.25, 0)), tgt: V(-3.2, lerp(1.05, 0.95, u), 0), fov: 35 };
  }
  if (t < 9.6) {
    const u = sm(seg(t, 5.8, 9.6));
    const mid = lerp(-1.25, -0.05, u);
    return { pos: V(mid + 0.4, 1.05, lerp(5.7, 4.5, u)), tgt: V(mid, 0.6, 0), fov: 38 };
  }
  if (t < 10.6) {
    const u = seg(t, 9.6, 10.6);
    return { pos: V(2.7, 0.32, 3.6).lerp(V(2.5, 0.4, 3.3), u), tgt: V(0.25, 1.4, 0), fov: 50 };
  }
  if (t < 12.0) {
    const u = sm(seg(t, 10.6, 12.0));
    return { pos: V(3.0, 1.7, 7.8).lerp(V(3.6, 1.5, 6.9), u), tgt: V(3.0, 0.65, 0).lerp(V(4.0, 0.6, 0), u), fov: 40, shake: t > 11.6 ? 0.16 * Math.pow(1 - seg(t, 11.6, 12.0), 2) : 0 };
  }
  if (t < 13.8) {
    const u = sm(seg(t, 12.0, 13.8));
    return { pos: V(2.5, 0.95, 2.9).lerp(V(2.3, 1.2, 2.6), u), tgt: V(0.85, 0.35, -0.45).lerp(V(0.9, 0.3, -0.9), u), fov: 38 };
  }
  if (t < 16.0) {
    const u = sm(seg(t, 13.8, 16.0));
    return { pos: V(4.2, 1.35, 4.4).lerp(V(4.45, 1.3, 3.5), u), tgt: V(5.0, 0.85, 0).lerp(V(4.75, 0.95, 0), u), fov: 38 };
  }
  if (t < 17.5) {
    const u = sm(seg(t, 16.0, 17.5));
    return { pos: V(2.6, 2.0, 7.0).lerp(V(2.8, 1.8, 6.4), u), tgt: V(2.8, 0.6, -0.6), fov: 33, shake: t > 17.0 ? 0.05 * (1 - seg(t, 17.0, 17.3)) : 0 };
  }
  if (t < 18.6) {
    const u = sm(seg(t, 17.5, 18.6));
    const dir = V(Math.sin(-0.3), 0, Math.cos(-0.3));
    return { pos: V(4.7, 1.0, 0).addScaledVector(dir, lerp(3.3, 2.9, u)).add(V(0, 0.18, 0)), tgt: V(4.7, 0.85, 0), fov: 36 };
  }
  const u = eInOut(seg(t, 18.6, 20));
  return { pos: V(3.84, 1.18, 2.77).lerp(V(2.8, 5.6, 11.8), u), tgt: V(4.7, 0.85, 0).lerp(V(2.6, 0.4, -0.8), u), fov: lerp(36, 40, u) };
}
function updateCamera(t) {
  const s = shot(t);
  if (s.shake) {
    s.pos.x += Math.sin(t * 91) * s.shake; s.pos.y += Math.sin(t * 77 + 1) * s.shake;
    s.tgt.x += Math.sin(t * 83 + 2) * s.shake * 0.5; s.tgt.y += Math.sin(t * 71) * s.shake * 0.5;
  }
  camera.position.copy(s.pos);
  if (camera.fov !== s.fov) { camera.fov = s.fov; camera.updateProjectionMatrix(); }
  camera.lookAt(s.tgt);
}

// ---------------------------------------------------------------- loop
function update(t) {
  applyPenguin(penguinPose(t), t);
  applyFish(fishPose(t));
  updateSplashes(t); updateJet(t); updateSnowBits(t); updatePuffs(t); updateRipples(t); updateSnow(t); updateMound(t);
  waterMat.uniforms.time.value = t;
  updateCamera(t);
  updateLabels(t);
  fadeEl.style.opacity = t > 19.55 ? sm(seg(t, 19.55, 20)) : 1 - sm(seg(t, 0, 0.45));
  const tt = env(t, 0.3, 2.75, 0.35);
  titleEl.style.opacity = tt;
  titleEl.style.transform = `translateY(${(1 - eOutBack(seg(t, 0.3, 0.8))) * -1.5}em) rotate(-2deg)`;
}

let start = performance.now();
function frame(now) {
  const forced = window.__forceT ?? FREEZE;
  const t = forced != null ? clamp(forced, 0, DUR - 0.001) : ((now - start) / 1000) % DUR;
  update(t);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__scene = { update, renderer, scene, camera };
