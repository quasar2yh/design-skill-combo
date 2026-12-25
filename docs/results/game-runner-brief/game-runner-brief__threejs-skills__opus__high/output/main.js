// 달빛 여우길 — three.js r188 (CDN, import map)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ============================================================
// 상수 / 규칙
// ============================================================
const LANES = [-2.2, 0, 2.2];
const SPAWN_Z = -105;          // 장애물이 생기는 거리 (안개 너머)
const DESPAWN_Z = 9;
const GRAVITY = 27;
const JUMP_V = 9.2;
const SLIDE_TIME = 0.68;
const START_SPEED = 14;        // m/s
const MAX_SPEED_GAIN = 27;     // 최고 약 41 m/s
const SPEED_TAU = 75;          // 가속 시정수(초)
const MAX_LIVES = 3;
const FF_LIGHT = 3.2;          // 반딧불 하나당 영기 회복
const FF_POINTS = 10;

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));

// ============================================================
// 렌더러 / 씬
// ============================================================
const PR = Math.min(window.devicePixelRatio || 1, 1.75);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const FOG_COLOR = 0x1c2850;
scene.background = new THREE.Color(FOG_COLOR);
scene.fog = new THREE.Fog(FOG_COLOR, 26, 112);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 900);
camera.position.set(3, 1.8, 4);

const rt = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.7, 0.5, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ============================================================
// 조명
// ============================================================
const MOON_DIR = new THREE.Vector3(-0.42, 0.3, -1).normalize();
scene.add(new THREE.HemisphereLight(0x7088cc, 0x1a1f30, 1.1));
const moonLight = new THREE.DirectionalLight(0xc0d0ff, 2.4);
moonLight.position.set(-0.35, 0.62, -0.7).normalize().multiplyScalar(60).add(new THREE.Vector3(0, 0, -12));
moonLight.target.position.set(0, 0, -12);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
Object.assign(moonLight.shadow.camera, { left: -24, right: 24, top: 40, bottom: -40, near: 1, far: 140 });
moonLight.shadow.bias = -0.0006;
moonLight.shadow.normalBias = 0.03;
scene.add(moonLight, moonLight.target);
// 카메라 쪽에서 오는 약한 보조광: 장애물 정면이 어둠에 묻히지 않도록
const fill = new THREE.DirectionalLight(0x8aa0e0, 0.75);
fill.position.set(2, 7, 12);
fill.target.position.set(0, 0, -20);
scene.add(fill, fill.target);

// ============================================================
// 텍스처 (캔버스로 직접 생성)
// ============================================================
function canvasTex(w, h, draw, repeatT = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = repeatT ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

// 바닥: 가로 40m, 한 장이 세로 20m. 가운데 흙길 + 양옆 풀밭
const GROUND_W = 40, GROUND_TILE = 20;
const groundTex = canvasTex(1024, 1024, (ctx, W, H) => {
  const u = W / GROUND_W; // 1m 당 픽셀
  ctx.fillStyle = '#1d3a2c';
  ctx.fillRect(0, 0, W, H);
  const wrapDraw = (y, s, fn) => { fn(y); if (y < s) fn(y + H); if (y > H - s) fn(y - H); };
  // 풀
  const greens = ['#23452f', '#1a3326', '#2a5037', '#17301f', '#2f5a3b'];
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * W, y = Math.random() * H;
    ctx.fillStyle = pick(greens);
    wrapDraw(y, 10, (yy) => ctx.fillRect(x, yy, 2, 4 + Math.random() * 6));
  }
  // 흙길 (가장자리 흔들림은 세로로 이어지도록 정수 주기)
  const cx = W / 2;
  for (let y = 0; y < H; y += 2) {
    const k = y / H * Math.PI * 2;
    const hw = 3.65 * u + Math.sin(k * 3) * 6 + Math.sin(k * 7 + 1.3) * 4 + Math.sin(k * 13 + 0.4) * 2;
    const g = ctx.createLinearGradient(cx - hw - 10, 0, cx + hw + 10, 0);
    g.addColorStop(0, 'rgba(84,70,58,0)');
    g.addColorStop(0.04, '#55473b');
    g.addColorStop(0.5, '#62533f');
    g.addColorStop(0.96, '#55473b');
    g.addColorStop(1, 'rgba(84,70,58,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - hw - 10, y, hw * 2 + 20, 2);
  }
  // 세 갈래의 다져진 자국 (레인 표시)
  for (const lx of LANES) {
    const px = cx + lx * u;
    const g = ctx.createLinearGradient(px - 0.8 * u, 0, px + 0.8 * u, 0);
    g.addColorStop(0, 'rgba(140,120,95,0)');
    g.addColorStop(0.5, 'rgba(140,122,98,0.35)');
    g.addColorStop(1, 'rgba(140,120,95,0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - 0.8 * u, 0, 1.6 * u, H);
  }
  // 흙 알갱이, 조약돌
  const dirt = ['#4a3d31', '#6e5e49', '#3f342a', '#7a6a55'];
  for (let i = 0; i < 6000; i++) {
    const x = cx + (Math.random() * 2 - 1) * 3.5 * u, y = Math.random() * H;
    ctx.fillStyle = pick(dirt);
    const s = 1 + Math.random() * 3;
    wrapDraw(y, 6, (yy) => ctx.fillRect(x, yy, s, s));
  }
  for (let i = 0; i < 120; i++) {
    const x = cx + (Math.random() * 2 - 1) * 3.4 * u, y = Math.random() * H;
    const r = 2 + Math.random() * 5;
    wrapDraw(y, 8, (yy) => {
      ctx.fillStyle = '#2e2720'; ctx.beginPath(); ctx.ellipse(x + 1, yy + 1.5, r, r * 0.7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8b8378'; ctx.beginPath(); ctx.ellipse(x, yy, r, r * 0.7, 0, 0, 7); ctx.fill();
    });
  }
  // 길가로 넘어온 풀
  for (let i = 0; i < 2200; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = cx + side * (3.2 + Math.random() * 0.9) * u, y = Math.random() * H;
    ctx.fillStyle = pick(greens);
    wrapDraw(y, 10, (yy) => ctx.fillRect(x, yy, 2, 3 + Math.random() * 6));
  }
});
groundTex.wrapS = THREE.ClampToEdgeWrapping;

const barkTex = canvasTex(256, 256, (ctx, W, H) => {
  ctx.fillStyle = '#5b4535'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * W;
    ctx.fillStyle = pick(['#3e2e23', '#6f5643', '#4a3729', '#7d6450']);
    ctx.fillRect(x, 0, 1 + Math.random() * 4, H);
  }
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = 'rgba(30,22,16,0.6)';
    ctx.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 3, 10 + Math.random() * 30);
  }
});
const ringTex = canvasTex(256, 256, (ctx, W, H) => {
  ctx.fillStyle = '#c8a27a'; ctx.fillRect(0, 0, W, H);
  for (let r = 120; r > 4; r -= 6 + Math.random() * 6) {
    ctx.strokeStyle = Math.random() < 0.5 ? '#9c7752' : '#b48c64';
    ctx.lineWidth = 2 + Math.random() * 2;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#5b4535'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 124, 0, Math.PI * 2); ctx.stroke();
}, false);

// 부드러운 원형 글로우 (달무리)
const haloTex = canvasTex(256, 256, (ctx, W, H) => {
  const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
  g.addColorStop(0, 'rgba(255,248,220,0.9)');
  g.addColorStop(0.2, 'rgba(220,230,255,0.35)');
  g.addColorStop(0.5, 'rgba(150,180,255,0.08)');
  g.addColorStop(1, 'rgba(120,150,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}, false);

// ============================================================
// 하늘, 달, 별
// ============================================================
const skyGroup = new THREE.Group();
scene.add(skyGroup);
{
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color(0x040817) },
      mid: { value: new THREE.Color(0x111a40) },
      bottom: { value: new THREE.Color(FOG_COLOR) },
      moonDir: { value: MOON_DIR },
    },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 moonDir;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 c = mix(bottom, mid, smoothstep(0.0, 0.22, h));
        c = mix(c, top, smoothstep(0.22, 0.85, h));
        float m = max(dot(d, moonDir), 0.0);
        c += vec3(0.30, 0.36, 0.55) * pow(m, 18.0) * 0.5 + vec3(0.12, 0.16, 0.3) * pow(m, 3.0) * 0.35;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  skyGroup.add(sky);

  // 별
  const N = 900, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const v = new THREE.Vector3(rand(-1, 1), rand(0.05, 1), rand(-1, 0.6)).normalize().multiplyScalar(450);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({
    color: 0xdfe8ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false,
  }));
  stars.renderOrder = -9;
  skyGroup.add(stars);

  // 달
  const moonPos = MOON_DIR.clone().multiplyScalar(400);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(17, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4d6).multiplyScalar(2.2), fog: false })
  );
  moon.position.copy(moonPos);
  moon.renderOrder = -8;
  skyGroup.add(moon);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTex, color: 0xffffff, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9,
  }));
  halo.position.copy(moonPos).multiplyScalar(0.98);
  halo.scale.setScalar(190);
  halo.renderOrder = -7;
  skyGroup.add(halo);
}

// ============================================================
// 바닥
// ============================================================
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(GROUND_W, 300),
  new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95 })
);
groundTex.repeat.set(1, 300 / GROUND_TILE);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, 0, -130);
ground.receiveShadow = true;
scene.add(ground);
const outerGround = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 600),
  new THREE.MeshStandardMaterial({ color: 0x18301f, roughness: 1 })
);
outerGround.rotation.x = -Math.PI / 2;
outerGround.position.set(0, -0.02, -200);
scene.add(outerGround);

// ============================================================
// 글로우 포인트 셰이더 (반딧불, 불꽃 입자, 떠다니는 빛)
// ============================================================
const glowMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uScale: { value: 1 } },
  vertexShader: /* glsl */`
    attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
    uniform float uScale;
    varying float vAlpha; varying vec3 vColor;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uScale / max(-mv.z, 0.1);
      vAlpha = aAlpha; vColor = aColor;
    }`,
  fragmentShader: /* glsl */`
    varying float vAlpha; varying vec3 vColor;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float a = 1.0 - smoothstep(0.0, 1.0, d);
      a = a * a;
      float core = smoothstep(0.35, 0.0, d);
      float k = (a + core * 0.8) * vAlpha;
      if (k < 0.004) discard;
      gl_FragColor = vec4(vColor * k, 1.0);
    }`,
});
function updateGlowScale() {
  glowMat.uniforms.uScale.value = (innerHeight * PR) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
}

class GlowPoints {
  constructor(n) {
    this.n = n;
    this.pos = new Float32Array(n * 3);
    this.size = new Float32Array(n);
    this.alpha = new Float32Array(n);
    this.col = new Float32Array(n * 3);
    const g = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.aSize = new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage);
    this.aAlpha = new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.aPos);
    g.setAttribute('aSize', this.aSize);
    g.setAttribute('aAlpha', this.aAlpha);
    g.setAttribute('aColor', this.aCol);
    this.points = new THREE.Points(g, glowMat);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }
  flush() {
    this.aPos.needsUpdate = this.aSize.needsUpdate = this.aAlpha.needsUpdate = this.aCol.needsUpdate = true;
  }
}

// 수명 있는 입자 (반딧불 터짐, 꼬리 불꽃, 충돌)
class Sparks extends GlowPoints {
  constructor(n) {
    super(n);
    this.vel = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    this.max = new Float32Array(n);
    this.size0 = new Float32Array(n);
    this.grav = new Float32Array(n);
    this.drag = new Float32Array(n);
    this.i = 0;
  }
  emit(x, y, z, vx, vy, vz, life, size, color, grav = 0, drag = 1.5) {
    const i = this.i; this.i = (this.i + 1) % this.n;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = this.max[i] = life;
    this.size0[i] = size;
    this.col[i * 3] = color.r; this.col[i * 3 + 1] = color.g; this.col[i * 3 + 2] = color.b;
    this.grav[i] = grav; this.drag[i] = drag;
  }
  burst(x, y, z, count, speed, life, size, color, grav = 0) {
    for (let k = 0; k < count; k++) {
      const v = new THREE.Vector3(rand(-1, 1), rand(-0.6, 1), rand(-1, 1)).normalize().multiplyScalar(speed * rand(0.4, 1));
      this.emit(x, y, z, v.x, v.y, v.z, life * rand(0.6, 1.2), size * rand(0.6, 1.2), color, grav);
    }
  }
  clear() { this.life.fill(0); this.alpha.fill(0); this.size.fill(0); this.flush(); }
  update(dt, worldDz) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.alpha[i] = 0; continue; }
      this.life[i] -= dt;
      const f = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= f; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * f - this.grav[i] * dt; this.vel[i * 3 + 2] *= f;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt + worldDz;
      const k = Math.max(this.life[i] / this.max[i], 0);
      this.alpha[i] = k;
      this.size[i] = this.size0[i] * (0.35 + 0.65 * k);
    }
    this.flush();
  }
}
const sparks = new Sparks(900);

// 숲 속을 떠다니는 희미한 빛 (속도감)
const motes = new GlowPoints(260);
const moteVel = new Float32Array(260);
{
  const c = new THREE.Color();
  for (let i = 0; i < motes.n; i++) {
    motes.pos.set([rand(-16, 16), rand(0.3, 6), rand(-110, 10)], i * 3);
    motes.size[i] = rand(0.05, 0.14);
    moteVel[i] = rand(0, Math.PI * 2);
    c.setHSL(rand(0.52, 0.62), 0.7, 0.7).multiplyScalar(0.9);
    motes.col.set([c.r, c.g, c.b], i * 3);
  }
}
function updateMotes(dt, worldDz, time) {
  for (let i = 0; i < motes.n; i++) {
    let z = motes.pos[i * 3 + 2] + worldDz + dt * 0.3;
    if (z > 10) {
      z -= 120;
      motes.pos[i * 3] = rand(-16, 16);
      motes.pos[i * 3 + 1] = rand(0.3, 6);
    }
    motes.pos[i * 3 + 2] = z;
    motes.pos[i * 3 + 1] += Math.sin(time * 0.7 + moteVel[i]) * dt * 0.15;
    motes.alpha[i] = 0.35 + 0.35 * Math.sin(time * 2 + moteVel[i] * 3);
  }
  motes.flush();
}

// ============================================================
// 지오메트리 도우미
// ============================================================
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
const UP = new THREE.Vector3(0, 1, 0);
function merge(geos) {
  const list = geos.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g;
    ng.clearGroups();
    return ng;
  });
  return mergeGeometries(list, false);
}
function jitter(geo, amt) {
  // 같은 위치의 정점은 같은 만큼 움직여서 면이 갈라지지 않게 함
  const p = geo.attributes.position;
  const offs = new Map();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    let o = offs.get(key);
    if (!o) { o = [rand(-amt, amt), rand(-amt, amt), rand(-amt, amt)]; offs.set(key, o); }
    p.setXYZ(i, x + o[0], y + o[1], z + o[2]);
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================
// 숲 (양옆 나무 구간 2개를 번갈아 재활용)
// ============================================================
const SEG_L = 120;
const trunkGeo = new THREE.CylinderGeometry(0.16, 0.3, 1, 6);
trunkGeo.translate(0, 0.5, 0);
const foliageGeo = merge([
  new THREE.ConeGeometry(1, 1.3, 7).translate(0, 0.65, 0),
  new THREE.ConeGeometry(0.78, 1.1, 7).translate(0, 1.2, 0),
  new THREE.ConeGeometry(0.52, 1.0, 7).translate(0, 1.75, 0),
]);
foliageGeo.computeVertexNormals();
const capGeo = new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
const rockGeo = jitter(new THREE.IcosahedronGeometry(1, 1), 0.18);
const shrubGeo = jitter(new THREE.IcosahedronGeometry(1, 1), 0.2);

const trunkMat = new THREE.MeshStandardMaterial({ map: barkTex, color: 0x9a8a7c, roughness: 1 });
const folMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });
const capMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const rockMat = new THREE.MeshStandardMaterial({ color: 0x6a7388, roughness: 0.9, flatShading: true });
const shrubMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });

function makeSegment() {
  const grp = new THREE.Group();
  const nT = 120;
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, nT);
  const fol = new THREE.InstancedMesh(foliageGeo, folMat, nT);
  const c = new THREE.Color();
  for (let i = 0; i < nT; i++) {
    const side = i % 2 ? 1 : -1;
    const ax = 4.9 + Math.pow(Math.random(), 1.7) * 26;
    const x = side * ax;
    const z = -Math.random() * SEG_L;
    let H = rand(3.2, 7.5);
    if (ax < 7) H = rand(2.6, 4.2);
    const w = 0.9 + H * 0.1;
    _q.setFromEuler(_e.set(rand(-0.04, 0.04), rand(0, 6.28), rand(-0.04, 0.04)));
    _m4.compose(_v.set(x, 0, z), _q, _s.set(w, H * 0.75, w));
    trunks.setMatrixAt(i, _m4);
    const s = H * 0.42;
    _m4.compose(_v.set(x, H * 0.3, z), _q, _s.set(s * 0.95, s * 1.25, s * 0.95));
    fol.setMatrixAt(i, _m4);
    c.setHSL(rand(0.38, 0.5), rand(0.3, 0.5), rand(0.1, 0.19));
    fol.setColorAt(i, c);
  }
  // 빛나는 버섯
  const nM = 46;
  const caps = new THREE.InstancedMesh(capGeo, capMat, nM);
  for (let i = 0; i < nM; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = side * rand(3.8, 6.5), z = -Math.random() * SEG_L;
    const s = rand(0.08, 0.2);
    _q.identity();
    _m4.compose(_v.set(x, rand(0.02, 0.12), z), _q, _s.set(s, s * 0.7, s));
    caps.setMatrixAt(i, _m4);
    if (Math.random() < 0.6) c.setRGB(0.3, 1.4, 1.8); else c.setRGB(1.3, 0.45, 1.8);
    caps.setColorAt(i, c);
  }
  // 바위
  const nR = 34;
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, nR);
  for (let i = 0; i < nR; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const s = rand(0.15, 0.6);
    _q.setFromEuler(_e.set(rand(0, 3), rand(0, 3), rand(0, 3)));
    _m4.compose(_v.set(side * rand(3.9, 12), s * 0.3, -Math.random() * SEG_L), _q, _s.set(s * 1.3, s * 0.8, s));
    rocks.setMatrixAt(i, _m4);
  }
  // 덤불 (장식)
  const nS = 70;
  const shrubs = new THREE.InstancedMesh(shrubGeo, shrubMat, nS);
  for (let i = 0; i < nS; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const s = rand(0.4, 1.1);
    _q.setFromEuler(_e.set(0, rand(0, 6.28), 0));
    _m4.compose(_v.set(side * rand(4.2, 14), s * 0.35, -Math.random() * SEG_L), _q, _s.set(s * 1.3, s * 0.85, s * 1.2));
    shrubs.setMatrixAt(i, _m4);
    c.setHSL(rand(0.33, 0.45), 0.4, rand(0.09, 0.15));
    shrubs.setColorAt(i, c);
  }
  for (const m of [trunks, fol, rocks, shrubs]) { m.castShadow = true; m.receiveShadow = true; }
  for (const m of [trunks, fol, caps, rocks, shrubs]) { m.computeBoundingSphere(); grp.add(m); }
  scene.add(grp);
  return grp;
}
const segments = [makeSegment(), makeSegment()];
segments[0].position.z = 12;
segments[1].position.z = 12 - SEG_L;

// ============================================================
// 여우 정령
// ============================================================
const fox = (() => {
  const g = new THREE.Group();
  const root = new THREE.Group();
  g.add(root);
  const fur = new THREE.MeshStandardMaterial({ color: 0xc9defa, emissive: 0x2f78d8, emissiveIntensity: 0.3, roughness: 0.55 });
  const furDark = new THREE.MeshStandardMaterial({ color: 0x223355, emissive: 0x0d2045, emissiveIntensity: 0.6, roughness: 0.5 });
  const tipMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 1.2, 1.9) });
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.6) });
  const sph = new THREE.SphereGeometry(1, 18, 12);

  const add = (parent, geo, mat, p, s, r) => {
    const m = new THREE.Mesh(geo, mat);
    if (p) m.position.set(...p);
    if (s) m.scale.set(...s);
    if (r) m.rotation.set(...r);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const body = new THREE.Group();
  root.add(body);
  add(body, sph, fur, [0, 0.56, 0.02], [0.27, 0.25, 0.52]);
  add(body, sph, fur, [0, 0.62, -0.34], [0.24, 0.27, 0.26]);
  const head = new THREE.Group();
  head.position.set(0, 0.86, -0.54);
  body.add(head);
  add(head, sph, fur, [0, 0, 0], [0.21, 0.19, 0.22]);
  add(head, sph, fur, [-0.13, -0.05, 0.02], [0.09, 0.08, 0.1]);
  add(head, sph, fur, [0.13, -0.05, 0.02], [0.09, 0.08, 0.1]);
  const snoutGeo = new THREE.ConeGeometry(0.095, 0.3, 12);
  add(head, snoutGeo, fur, [0, -0.04, -0.27], null, [-Math.PI / 2, 0, 0]);
  add(head, sph, furDark, [0, -0.03, -0.42], [0.035, 0.03, 0.03]);
  const earGeo = new THREE.ConeGeometry(0.085, 0.28, 8);
  const earInGeo = new THREE.ConeGeometry(0.05, 0.18, 8);
  for (const sx of [-1, 1]) {
    add(head, earGeo, fur, [sx * 0.11, 0.2, 0.03], null, [-0.15, 0, -sx * 0.28]);
    add(head, earInGeo, furDark, [sx * 0.105, 0.18, -0.005], null, [-0.15, 0, -sx * 0.28]);
    add(head, sph, eyeMat, [sx * 0.088, 0.035, -0.19], [0.032, 0.018, 0.026], [0, 0, sx * 0.35]);
  }
  // 다리
  const legGeo = new THREE.CylinderGeometry(0.05, 0.035, 0.44, 6);
  legGeo.translate(0, -0.22, 0);
  const legs = [];
  for (const [x, z] of [[-0.13, -0.33], [0.13, -0.33], [-0.13, 0.32], [0.13, 0.32]]) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.5, z);
    body.add(pivot);
    add(pivot, legGeo, fur, null);
    add(pivot, sph, furDark, [0, -0.44, -0.02], [0.05, 0.035, 0.07]);
    legs.push(pivot);
  }
  // 꼬리 3개 (정령)
  const tails = [];
  const NSEG = 8;
  for (let j = 0; j < 3; j++) {
    const tg = new THREE.Group();
    tg.position.set(0, 0.62, 0.46);
    body.add(tg);
    const segs = [];
    for (let i = 0; i < NSEG; i++) {
      const last = i >= NSEG - 2;
      const m = add(tg, sph, last ? tipMat : fur, null);
      m.castShadow = !last;
      segs.push(m);
    }
    tails.push({ g: tg, segs, yaw: (j - 1) * 0.5, ph: j * 1.7 });
  }
  const light = new THREE.PointLight(0x7fd2ff, 5, 12, 1.5);
  light.position.set(0, 2.3, -2.2);
  g.add(light);
  scene.add(g);
  return { g, root, body, head, legs, tails, fur, light, NSEG };
})();

const FOX_SCALE = 1.15;
fox.g.scale.setScalar(FOX_SCALE);
const tipWorld = new THREE.Vector3();
const COL_TRAIL = new THREE.Color(0.22, 0.65, 1.15);
const COL_FF = new THREE.Color(2.2, 1.9, 0.6);
const COL_HIT = new THREE.Color(2.4, 0.4, 0.6);
const COL_SPIRIT = new THREE.Color(0.7, 1.5, 2.4);

function animateFox(dt, time, runSpeed) {
  const p = player;
  p.phase += dt * (4 + runSpeed * 0.42);
  const sliding = p.slideT > 0;
  const air = !p.grounded;
  const ph = p.phase;

  // 몸 위치/기울기
  fox.g.position.set(p.x, p.y, 0);
  const vx = (p.x - p.prevX) / Math.max(dt, 1e-4);
  p.prevX = p.x;
  fox.g.rotation.y = damp(fox.g.rotation.y, clamp(-vx * 0.05, -0.45, 0.45), 12, dt);
  fox.g.rotation.z = damp(fox.g.rotation.z, clamp(-vx * 0.025, -0.25, 0.25), 10, dt);

  const bob = air || runSpeed < 0.1 ? 0 : Math.abs(Math.sin(ph)) * 0.07;
  const squash = sliding ? 0.55 : 1;
  fox.root.scale.y = damp(fox.root.scale.y, squash, 18, dt);
  fox.root.scale.z = damp(fox.root.scale.z, sliding ? 1.18 : 1, 18, dt);
  fox.root.position.y = damp(fox.root.position.y, sliding ? -0.12 : bob, 20, dt);
  let pitch = 0;
  if (air) pitch = clamp(-p.vy * 0.035, -0.35, 0.35);
  else if (runSpeed > 0.1) pitch = Math.sin(ph * 2) * 0.05;
  fox.body.rotation.x = damp(fox.body.rotation.x, pitch, 12, dt);
  fox.head.rotation.x = sliding ? 0.25 : Math.sin(ph * 2 + 0.6) * 0.06;

  // 다리
  const amp = runSpeed > 0.1 ? 0.95 : 0.1;
  fox.legs.forEach((leg, i) => {
    const front = i < 2;
    let target;
    if (sliding) target = front ? -1.35 : 1.35;
    else if (air) target = front ? -0.9 : 0.85;
    else target = Math.sin(ph + (front ? 0 : Math.PI) + (i % 2) * 0.35) * amp;
    leg.rotation.x = damp(leg.rotation.x, target, 25, dt);
  });

  // 꼬리
  const flat = sliding ? 0.35 : 1;
  for (const t of fox.tails) {
    t.segs.forEach((m, i) => {
      const k = i / (fox.NSEG - 1);
      const wave = Math.sin(time * 7 + i * 0.7 + t.ph) * 0.07 * k;
      const x = Math.sin(t.yaw) * k * 0.6 + wave;
      const y = (k * 0.5 + Math.sin(k * Math.PI) * 0.12 + Math.cos(time * 5 + i * 0.5 + t.ph) * 0.05 * k + (air ? -0.1 * k : 0)) * flat;
      const z = k * 0.9;
      m.position.set(x, y, z);
      const r = i >= fox.NSEG - 2 ? 0.09 - (i - (fox.NSEG - 2)) * 0.03 : 0.075 + Math.sin(Math.min(k * 1.2, 1) * Math.PI * 0.85) * 0.09;
      m.scale.setScalar(r);
    });
  }
  // 영기에 따른 밝기
  const lv = clamp(state.light / 100, 0, 1);
  fox.fur.emissiveIntensity = 0.06 + 0.3 * lv;
  fox.light.intensity = 1.5 + 5 * lv;

  // 꼬리 끝 불꽃 잔상
  if (fox.g.visible && runSpeed > 0.1) {
    for (const t of fox.tails) {
      if (Math.random() < 0.6) {
        t.segs[fox.NSEG - 1].getWorldPosition(tipWorld);
        sparks.emit(tipWorld.x + rand(-0.05, 0.05), tipWorld.y + rand(-0.05, 0.05), tipWorld.z,
          rand(-0.3, 0.3), rand(0.1, 0.6), rand(-0.5, 0.5), rand(0.35, 0.7), rand(0.12, 0.22) * (0.5 + lv * 0.5), COL_TRAIL, -0.5, 2);
      }
    }
  }
}

// ============================================================
// 장애물
// ============================================================
const M = {
  bark: new THREE.MeshStandardMaterial({ map: barkTex, color: 0xb09a88, roughness: 0.95 }),
  ring: new THREE.MeshStandardMaterial({ map: ringTex, roughness: 0.9 }),
  moss: new THREE.MeshStandardMaterial({ color: 0x4a7a44, roughness: 1, flatShading: true }),
  bush: new THREE.MeshStandardMaterial({ color: 0x253d2a, roughness: 0.9, flatShading: true }),
  thorn: new THREE.MeshStandardMaterial({ color: 0xb05a6c, emissive: 0x6a1028, emissiveIntensity: 1.0, roughness: 0.5, flatShading: true }),
  berry: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.25, 0.4) }),
  lichen: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.5, 1.6) }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x23402c, roughness: 0.9, flatShading: true }),
};

const logGeoCache = new Map();
function logGeo(len) {
  if (!logGeoCache.has(len)) {
    const g = new THREE.CylinderGeometry(0.4, 0.43, len, 16, 1);
    g.rotateZ(Math.PI / 2);
    logGeoCache.set(len, g);
  }
  return logGeoCache.get(len);
}
const stubGeo = new THREE.CylinderGeometry(0.05, 0.1, 0.42, 6).translate(0, 0.21, 0);
const mossGeo = jitter(new THREE.IcosahedronGeometry(1, 1), 0.15);
const mushGeo = merge([
  new THREE.SphereGeometry(0.1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.08, 0),
  new THREE.SphereGeometry(0.07, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0.13, 0.04, 0.05),
  new THREE.SphereGeometry(0.06, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(-0.1, 0.03, -0.06),
]);

function shadowAll(obj) { obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }

function buildLog(len) {
  const grp = new THREE.Group();
  const log = new THREE.Mesh(logGeo(len), [M.bark, M.ring, M.ring]);
  log.position.y = 0.4;
  log.rotation.x = rand(0, 6.28);
  grp.add(log);
  for (let i = 0; i < Math.max(1, Math.round(len / 2.2)); i++) {
    const stub = new THREE.Mesh(stubGeo, M.bark);
    stub.position.set(rand(-len / 2 + 0.4, len / 2 - 0.4), 0.55, rand(-0.15, 0.15));
    stub.rotation.set(rand(-0.4, 0.4), 0, pick([-1, 1]) * rand(0.9, 1.3));
    grp.add(stub);
    const moss = new THREE.Mesh(mossGeo, M.moss);
    moss.position.set(rand(-len / 2 + 0.3, len / 2 - 0.3), 0.74, rand(-0.15, 0.15));
    moss.scale.set(rand(0.3, 0.55), 0.1, rand(0.25, 0.35));
    grp.add(moss);
  }
  const mush = new THREE.Mesh(mushGeo, M.lichen);
  mush.position.set(rand(-len / 2 + 0.3, len / 2 - 0.3), 0.72, 0.1);
  grp.add(mush);
  shadowAll(grp);
  mush.castShadow = false;
  return grp;
}

// 가시덤불 3종 (지오메트리 공유)
const bushVariants = [];
for (let v = 0; v < 3; v++) {
  const blobs = [], thorns = [], berries = [];
  const centers = [
    [0, 0.62, 0, 0.62], [rand(-0.5, -0.35), 0.45, rand(-0.2, 0.2), 0.46], [rand(0.35, 0.5), 0.48, rand(-0.2, 0.2), 0.48],
    [rand(-0.15, 0.15), 1.12, rand(-0.1, 0.1), 0.48], [rand(-0.2, 0.2), 1.5, 0, 0.3],
  ];
  for (const [x, y, z, r] of centers) {
    blobs.push(jitter(new THREE.IcosahedronGeometry(r, 1), r * 0.12).translate(x, y, z));
    const nTh = Math.round(r * 46);
    for (let i = 0; i < nTh; i++) {
      const dir = new THREE.Vector3(rand(-1, 1), rand(-0.3, 1), rand(-1, 1)).normalize();
      const len = rand(0.22, 0.42);
      const cg = new THREE.ConeGeometry(0.035, len, 4).translate(0, len / 2, 0);
      _q.setFromUnitVectors(UP, dir);
      _m4.compose(_v.set(x, y, z).addScaledVector(dir, r * 0.85), _q, _s.set(1, 1, 1));
      cg.applyMatrix4(_m4);
      thorns.push(cg);
    }
    for (let i = 0; i < 4; i++) {
      const dir = new THREE.Vector3(rand(-1, 1), rand(-0.2, 1), rand(-1, 1)).normalize();
      berries.push(new THREE.SphereGeometry(0.055, 6, 4).translate(x + dir.x * r, y + dir.y * r, z + dir.z * r));
    }
  }
  const bg = merge(blobs); bg.computeVertexNormals();
  bushVariants.push({ blob: bg, thorn: merge(thorns), berry: merge(berries) });
}
function buildBush() {
  const v = pick(bushVariants);
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(v.blob, M.bush), new THREE.Mesh(v.thorn, M.thorn));
  const b = new THREE.Mesh(v.berry, M.berry);
  grp.add(b);
  grp.rotation.y = rand(0, 6.28);
  const s = rand(0.95, 1.1);
  grp.scale.set(s, rand(1.0, 1.12), s);
  shadowAll(grp);
  b.castShadow = false;
  return grp;
}

// 길 위로 걸쳐진 고목 (엎드려 통과)
const branchTrunkGeo = new THREE.CylinderGeometry(0.34, 0.42, 11.5, 14).rotateZ(Math.PI / 2);
const stumpGeo = jitter(new THREE.CylinderGeometry(0.55, 0.75, 1.9, 9), 0.05).translate(0, 0.95, 0);
const rootGeo = new THREE.ConeGeometry(0.16, 1.1, 5);
const lichenGeo = new THREE.SphereGeometry(0.06, 6, 4);
const vineGeo = new THREE.CylinderGeometry(0.018, 0.012, 1, 4).translate(0, -0.5, 0);
const BRANCH_Y = 1.75;
function buildBranch() {
  const grp = new THREE.Group();
  const trunk = new THREE.Mesh(branchTrunkGeo, [M.bark, M.ring, M.ring]);
  trunk.position.set(1.0, BRANCH_Y, 0);
  grp.add(trunk);
  const stump = new THREE.Mesh(stumpGeo, M.bark);
  stump.scale.y = 1.15;
  stump.position.set(-4.7, 0, 0);
  grp.add(stump);
  for (let i = 0; i < 5; i++) {
    const r = new THREE.Mesh(rootGeo, M.bark);
    const a = (i / 5) * Math.PI * 2;
    r.position.set(-4.7 + Math.cos(a) * 0.7, 0.2, Math.sin(a) * 0.7);
    r.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
    grp.add(r);
  }
  // 반대편: 꺾여 내려앉은 수관
  for (let i = 0; i < 4; i++) {
    const leaf = new THREE.Mesh(shrubGeo, M.leaf);
    leaf.position.set(rand(5.6, 7.2), rand(0.8, 1.8), rand(-0.8, 0.8));
    leaf.scale.set(rand(0.8, 1.3), rand(0.7, 1.1), rand(0.8, 1.2));
    grp.add(leaf);
  }
  // 위쪽 이끼와 앞쪽에 빛나는 지의류 (멀리서도 보이게)
  for (let i = 0; i < 6; i++) {
    const moss = new THREE.Mesh(mossGeo, M.moss);
    moss.position.set(rand(-4.0, 4.5), BRANCH_Y + 0.34, rand(-0.12, 0.12));
    moss.scale.set(rand(0.3, 0.6), 0.1, rand(0.25, 0.35));
    grp.add(moss);
  }
  // 늘어진 덩굴: 끝이 서 있는 여우 높이까지 내려와 '엎드려야 한다'는 신호가 됨
  const vineTips = [];
  for (let i = 0; i < 15; i++) {
    const x = -3.6 + i * 0.52 + rand(-0.12, 0.12);
    const len = rand(0.38, 0.62);
    const v = new THREE.Mesh(vineGeo, M.moss);
    v.position.set(x, BRANCH_Y - 0.3, rand(-0.1, 0.12));
    v.scale.y = len;
    v.rotation.z = rand(-0.08, 0.08);
    grp.add(v);
    vineTips.push([x, BRANCH_Y - 0.3 - len, v.position.z]);
  }
  shadowAll(grp);
  for (const [x, y, z] of vineTips) {
    const t = new THREE.Mesh(lichenGeo, M.lichen);
    t.position.set(x, y, z);
    t.scale.setScalar(0.9);
    grp.add(t);
  }
  for (let i = 0; i < 22; i++) {
    const l = new THREE.Mesh(lichenGeo, M.lichen);
    const x = rand(-4.0, 4.6);
    const a = rand(-0.6, 0.9);
    l.position.set(x, BRANCH_Y + Math.sin(a) * 0.36, Math.cos(a) * 0.36);
    l.scale.set(rand(0.6, 1.4), rand(0.5, 1), 0.6);
    grp.add(l);
  }
  return grp;
}

const pools = new Map();
function acquire(key, builder) {
  const arr = pools.get(key);
  if (arr && arr.length) { const o = arr.pop(); o.visible = true; return o; }
  const o = builder();
  scene.add(o);
  return o;
}
function release(key, obj) {
  obj.visible = false;
  if (!pools.has(key)) pools.set(key, []);
  pools.get(key).push(obj);
}

const obstacles = [];
// type: 'log' (점프), 'bush' (피하기), 'branch' (엎드리기)
function addLog(lanes, z) {
  const lo = Math.min(...lanes), hi = Math.max(...lanes);
  const full = lo === 0 && hi === 2;
  const len = full ? 8.4 : (hi - lo) * 2.2 + 2.0;
  const key = 'log' + len;
  const mesh = acquire(key, () => buildLog(len));
  const cx = full ? rand(-0.4, 0.4) : (LANES[lo] + LANES[hi]) / 2;
  mesh.position.set(cx, 0, z);
  mesh.rotation.y = full ? rand(-0.05, 0.05) : 0;
  obstacles.push({
    type: 'log', key, mesh, z, hit: false,
    x0: LANES[lo] - 1.0, x1: LANES[hi] + 1.0, y0: 0, y1: 0.78, hz: 0.42,
  });
}
function addBush(lane, z) {
  const mesh = acquire('bush', buildBush);
  mesh.position.set(LANES[lane] + rand(-0.1, 0.1), 0, z);
  obstacles.push({
    type: 'bush', key: 'bush', mesh, z, hit: false,
    x0: LANES[lane] - 0.78, x1: LANES[lane] + 0.78, y0: 0, y1: 2.2, hz: 0.55,
  });
}
function addBranch(z) {
  const mesh = acquire('branch', buildBranch);
  const flip = Math.random() < 0.5;
  mesh.scale.x = flip ? -1 : 1;
  mesh.position.set(0, 0, z);
  obstacles.push({
    type: 'branch', key: 'branch', mesh, z, hit: false,
    x0: -4, x1: 4, y0: 1.0, y1: 2.2, hz: 0.38,
  });
}

// ============================================================
// 반딧불
// ============================================================
const FF_MAX = 220;
const ffCore = new THREE.InstancedMesh(
  new THREE.SphereGeometry(0.075, 8, 6),
  new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.6, 0.9) }),
  FF_MAX
);
ffCore.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
ffCore.frustumCulled = false;
ffCore.count = 0;
scene.add(ffCore);
const ffHalo = new GlowPoints(FF_MAX);
const fireflies = [];
function addFF(lane, z, y) {
  if (fireflies.length >= FF_MAX) return;
  fireflies.push({ x: LANES[lane], y, z, ph: rand(0, 6.28) });
}
function ffLine(lane, z0, n, spacing = 2.2, y = 0.75) {
  for (let i = 0; i < n; i++) addFF(lane, z0 - i * spacing, y);
}
function ffArc(lane, zc, n = 7, y0 = 0.75, h = 1.15) {
  const span = 4.6;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1;
    addFF(lane, zc - t * span, y0 + h * (1 - t * t));
  }
}

// ============================================================
// 상태
// ============================================================
const state = {
  mode: 'title', // title | playing | paused | over
  t: 0, speed: 0, speedMul: 1, distance: 0, ffCount: 0, ffPoints: 0,
  lives: MAX_LIVES, light: 100, combo: 0, comboTimer: 0, invuln: 0, shake: 0,
  overTimer: 0, reason: '', best: Number(localStorage.getItem('foxrun.best') || 0),
  spawnAcc: 0, nextGap: 30, lastPattern: '', inputLock: 0,
};
const player = { lane: 1, x: 0, prevX: 0, y: 0, vy: 0, grounded: true, slideT: 0, jumpBuf: 0, slideQueued: false, phase: 0 };

function difficulty() { return clamp(state.t / 100, 0, 1); }
function targetSpeed() { return START_SPEED + MAX_SPEED_GAIN * (1 - Math.exp(-state.t / SPEED_TAU)); }
function lightDrain() { return 2.0 + state.t / 24; } // 60초 4.5/s, 120초 7/s, 180초 9.5/s

// ============================================================
// 패턴 생성
// ============================================================
function weighted(table) {
  let sum = 0;
  for (const [, w] of table) sum += w;
  let r = Math.random() * sum;
  for (const [k, w] of table) { if ((r -= w) <= 0) return k; }
  return table[0][0];
}
function spawnRow(z) {
  const d = difficulty();
  let p = weighted([
    ['bush1', 3 - d * 1.5],
    ['bush2', 0.6 + d * 2.6],
    ['logFull', 2],
    ['logPart', 1.4],
    ['branch', 0.7 + d * 1.6],
    ['mixed', d * 2.8],
    ['bonus', 1.1 - d * 0.5],
  ]);
  if (p === state.lastPattern && (p === 'bonus' || p === 'branch')) p = 'bush1';
  state.lastPattern = p;
  const lanes = [0, 1, 2];
  switch (p) {
    case 'bush1': {
      const a = randi(0, 2);
      addBush(a, z);
      const free = lanes.filter((l) => l !== a);
      ffLine(pick(free), z + 4.4, 5);
      break;
    }
    case 'bush2': {
      const free = randi(0, 2);
      lanes.filter((l) => l !== free).forEach((l) => addBush(l, z));
      if (d > 0.45 && Math.random() < 0.4) { addLog([free], z); ffArc(free, z, 7); }
      else ffLine(free, z + 4.4, 5);
      break;
    }
    case 'logFull': {
      addLog([0, 1, 2], z);
      ffArc(randi(0, 2), z, 7);
      break;
    }
    case 'logPart': {
      const two = Math.random() < 0.5;
      const start = two ? randi(0, 1) : randi(0, 2);
      const ls = two ? [start, start + 1] : [start];
      addLog(ls, z);
      if (Math.random() < 0.6) ffArc(pick(ls), z, 7);
      else ffLine(pick(lanes.filter((l) => !ls.includes(l))), z + 4.4, 5);
      break;
    }
    case 'branch': {
      addBranch(z);
      ffLine(randi(0, 2), z + 4.4, 5, 2.2, 0.42);
      break;
    }
    case 'mixed': {
      const b = randi(0, 2);
      addBush(b, z);
      const rest = lanes.filter((l) => l !== b);
      if (rest[1] - rest[0] === 1) addLog(rest, z);
      else rest.forEach((l) => addLog([l], z));
      ffArc(pick(rest), z, 7);
      break;
    }
    case 'bonus': {
      let lane = randi(0, 2);
      for (let i = 0; i < 10; i++) {
        addFF(lane, z + 8 - i * 2.4, 0.75);
        if (i % 3 === 2) lane = clamp(lane + pick([-1, 1]), 0, 2);
      }
      break;
    }
  }
}

// ============================================================
// 오디오 (Web Audio로 직접 합성)
// ============================================================
const sfx = {
  ctx: null, master: null, muted: localStorage.getItem('foxrun.muted') === '1', ambient: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const comp = this.ctx.createDynamicsCompressor();
    comp.connect(this.ctx.destination);
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    this.master.connect(comp);
    this.startAmbient();
  },
  setMuted(m) {
    this.muted = m;
    localStorage.setItem('foxrun.muted', m ? '1' : '0');
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.55, this.ctx.currentTime, 0.05);
  },
  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = 0, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  },
  noise(dur, vol, freq, type = 'lowpass', delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.ceil(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t0);
  },
  collect(combo) {
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const n = scale[Math.min(combo, scale.length - 1)];
    const f = 784 * Math.pow(2, n / 12);
    this.tone(f, 0.28, 'sine', 0.16);
    this.tone(f * 2, 0.16, 'triangle', 0.04, 0, 0.02);
  },
  jump() { this.tone(330, 0.2, 'sine', 0.12, 700); this.noise(0.15, 0.05, 2500, 'highpass'); },
  slide() { this.noise(0.3, 0.12, 900, 'bandpass'); },
  lane() { this.noise(0.08, 0.04, 3000, 'highpass'); },
  land() { this.noise(0.08, 0.06, 400, 'lowpass'); },
  hit() { this.tone(150, 0.45, 'sawtooth', 0.22, 45); this.noise(0.35, 0.35, 700, 'lowpass'); },
  over() { [523, 440, 349, 262].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.13, f * 0.98, i * 0.16)); },
  start() { [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.35, 'sine', 0.12, 0, i * 0.07)); },
  startAmbient() {
    // 낮게 깔리는 숲의 공기
    const ctx = this.ctx;
    const g = ctx.createGain(); g.gain.value = 0.05;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
    f.connect(g); g.connect(this.master);
    for (const fr of [110, 164.8, 220.5]) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr;
      const og = ctx.createGain(); og.gain.value = 0.33;
      const lfo = ctx.createOscillator(); lfo.frequency.value = rand(0.05, 0.15);
      const lg = ctx.createGain(); lg.gain.value = 0.2;
      lfo.connect(lg); lg.connect(og.gain);
      o.connect(og); og.connect(f);
      o.start(); lfo.start();
    }
    this.ambient = g;
  },
  cricket() {
    if (!this.ctx) return;
    const f = rand(4200, 5200), d = rand(0, 0.3);
    for (let i = 0; i < 3; i++) this.tone(f, 0.04, 'triangle', 0.012, 0, d + i * 0.06);
  },
};

// ============================================================
// UI
// ============================================================
const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), score: $('score'), ffCount: $('ffCount'), dist: $('dist'), speed: $('speed'),
  lives: $('lives'), lightFill: $('lightFill'), combo: $('combo'), warn: $('warn'), hint: $('hint'), flash: $('flash'),
  title: $('title'), pause: $('pause'), over: $('over'), reason: $('reason'),
  rScore: $('rScore'), rFF: $('rFF'), rDist: $('rDist'), rTime: $('rTime'),
  newBest: $('newBest'), bestOver: $('bestOver'), bestTitle: $('bestTitle'), mute: $('mute'),
};
ui.lives.innerHTML = Array.from({ length: MAX_LIVES }, () => '<i class="flame"></i>').join('');
const flameEls = [...ui.lives.children];
ui.bestTitle.textContent = state.best.toLocaleString('ko-KR');
function refreshMute() {
  ui.mute.textContent = sfx.muted ? '소리 꺼짐 (M)' : '소리 켜짐 (M)';
  ui.mute.classList.toggle('off', sfx.muted);
}
refreshMute();
ui.mute.addEventListener('click', () => { sfx.init(); sfx.setMuted(!sfx.muted); refreshMute(); });

let lastHud = {};
function score() { return Math.floor(state.distance) + state.ffPoints; }
function updateHud() {
  const vals = {
    score: score().toLocaleString('ko-KR'),
    ff: String(state.ffCount),
    dist: Math.floor(state.distance).toLocaleString('ko-KR'),
    speed: String(Math.round(state.speed * 3.6)),
    light: Math.round(state.light),
  };
  if (vals.score !== lastHud.score) ui.score.textContent = vals.score;
  if (vals.ff !== lastHud.ff) ui.ffCount.textContent = vals.ff;
  if (vals.dist !== lastHud.dist) ui.dist.textContent = vals.dist;
  if (vals.speed !== lastHud.speed) ui.speed.textContent = vals.speed;
  if (vals.light !== lastHud.light) {
    ui.lightFill.style.width = vals.light + '%';
    ui.lightFill.classList.toggle('low', vals.light < 25);
    ui.warn.classList.toggle('show', vals.light < 25 && state.mode === 'playing');
  }
  lastHud = vals;
  flameEls.forEach((el, i) => el.classList.toggle('lost', i >= state.lives));
}
function showCombo() {
  const mult = comboMult();
  if (state.combo >= 3) {
    ui.combo.textContent = `연속 ${state.combo}` + (mult > 1 ? `  ×${mult}` : '');
    ui.combo.classList.add('show');
    ui.combo.classList.remove('pop'); void ui.combo.offsetWidth; ui.combo.classList.add('pop');
  }
}
function comboMult() { return Math.min(1 + Math.floor(state.combo / 10), 4); }

let flashV = 0;
let hintTimer = 0;

// ============================================================
// 게임 흐름
// ============================================================
function clearWorld() {
  for (const o of obstacles) release(o.key, o.mesh);
  obstacles.length = 0;
  fireflies.length = 0;
  sparks.clear();
}
let lastStart = -1;
function startGame() {
  const now = performance.now();
  if (now - lastStart < 400) return;
  lastStart = now;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  sfx.init();
  sfx.start();
  clearWorld();
  Object.assign(state, {
    mode: 'playing', t: 0, speed: START_SPEED, speedMul: 1, distance: 0, ffCount: 0, ffPoints: 0,
    lives: MAX_LIVES, light: 100, combo: 0, comboTimer: 0, invuln: 0, shake: 0, overTimer: 0, reason: '',
    spawnAcc: 0, nextGap: 18, lastPattern: '', inputLock: 0.15,
  });
  Object.assign(player, { lane: 1, x: 0, prevX: 0, y: 0, vy: 0, grounded: true, slideT: 0, jumpBuf: 0, slideQueued: false });
  fox.g.visible = true;
  fox.g.scale.setScalar(FOX_SCALE);
  ui.title.classList.add('hidden');
  ui.over.classList.add('hidden');
  ui.pause.classList.add('hidden');
  ui.hud.classList.remove('hidden');
  ui.combo.classList.remove('show');
  ui.hint.classList.remove('fade');
  hintTimer = 6;
  lastHud = {};
  updateHud();
}
function gameOver(reason) {
  if (state.mode !== 'playing') return;
  state.mode = 'over';
  state.overTimer = 0;
  state.reason = reason;
  sfx.over();
  // 정령이 빛 조각으로 흩어짐
  for (let i = 0; i < 70; i++) {
    sparks.emit(player.x + rand(-0.4, 0.4), player.y + rand(0.3, 1.0), rand(-0.6, 0.6),
      rand(-2, 2), rand(0.5, 3.5), rand(-2, 1), rand(0.8, 1.8), rand(0.15, 0.35), COL_SPIRIT, -0.8, 1.2);
  }
  ui.warn.classList.remove('show');
}
function showOver() {
  const s = score();
  const isBest = s > state.best;
  if (isBest) { state.best = s; localStorage.setItem('foxrun.best', String(s)); }
  ui.reason.textContent = state.reason === 'light'
    ? '영기가 모두 꺼졌어요. 다음엔 반딧불을 더 많이 모아 보세요.'
    : '장애물에 부딪혀 생명을 모두 잃었어요.';
  ui.rScore.textContent = s.toLocaleString('ko-KR');
  ui.rFF.textContent = state.ffCount.toLocaleString('ko-KR');
  ui.rDist.textContent = Math.floor(state.distance).toLocaleString('ko-KR') + ' m';
  const sec = Math.floor(state.t);
  ui.rTime.textContent = sec >= 60 ? `${Math.floor(sec / 60)}분 ${sec % 60}초` : `${sec}초`;
  ui.newBest.classList.toggle('hidden', !isBest);
  ui.bestOver.textContent = state.best.toLocaleString('ko-KR');
  ui.bestTitle.textContent = state.best.toLocaleString('ko-KR');
  ui.over.classList.remove('hidden');
  ui.hud.classList.add('hidden');
  state.inputLock = 0.5;
}
function setPaused(p) {
  if (p && state.mode === 'playing') {
    state.mode = 'paused';
    ui.pause.classList.remove('hidden');
  } else if (!p && state.mode === 'paused') {
    state.mode = 'playing';
    ui.pause.classList.add('hidden');
    state.inputLock = 0.1;
  }
}

// 행동
function moveLane(dir) {
  const nl = clamp(player.lane + dir, 0, 2);
  if (nl !== player.lane) { player.lane = nl; sfx.lane(); }
}
function jump() {
  if (player.grounded) {
    player.vy = JUMP_V; player.grounded = false; player.slideT = 0; player.jumpBuf = 0;
    sfx.jump();
  } else {
    player.jumpBuf = 0.16;
  }
}
function slide() {
  if (player.grounded) {
    if (player.slideT <= 0) sfx.slide();
    player.slideT = SLIDE_TIME;
  } else {
    player.vy = Math.min(player.vy, -15);
    player.slideQueued = true;
  }
}
function act(fn) { if (state.mode === 'playing' && state.inputLock <= 0) fn(); }

// ============================================================
// 입력
// ============================================================
window.addEventListener('keydown', (e) => {
  const k = e.code;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k)) e.preventDefault();
  if (k === 'KeyM') { sfx.init(); sfx.setMuted(!sfx.muted); refreshMute(); return; }
  if (state.mode === 'title') {
    if ((k === 'Enter' || k === 'Space') && !e.repeat) startGame();
    return;
  }
  if (state.mode === 'over') {
    if ((k === 'Enter' || k === 'Space' || k === 'KeyR') && !e.repeat && state.inputLock <= 0 && !ui.over.classList.contains('hidden')) startGame();
    return;
  }
  if (k === 'KeyP' || k === 'Escape') { if (!e.repeat) setPaused(state.mode === 'playing'); return; }
  if (state.mode === 'paused') return;
  if (e.repeat && k !== 'ArrowDown' && k !== 'KeyS') return;
  switch (k) {
    case 'ArrowLeft': case 'KeyA': act(() => moveLane(-1)); break;
    case 'ArrowRight': case 'KeyD': act(() => moveLane(1)); break;
    case 'ArrowUp': case 'KeyW': case 'Space': act(jump); break;
    case 'ArrowDown': case 'KeyS': act(slide); break;
  }
});

const cvs = renderer.domElement;
let touchStart = null;
cvs.addEventListener('contextmenu', (e) => e.preventDefault());
cvs.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'playing') return;
  if (e.pointerType === 'mouse') {
    if (e.button === 2) { act(slide); return; }
    if (e.button === 1) { e.preventDefault(); act(jump); return; }
    if (e.button !== 0) return;
    const fx = e.clientX / innerWidth;
    if (fx < 0.36) act(() => moveLane(-1));
    else if (fx > 0.64) act(() => moveLane(1));
    else act(jump);
  } else {
    touchStart = { x: e.clientX, y: e.clientY, done: false };
  }
});
cvs.addEventListener('pointermove', (e) => {
  if (!touchStart || touchStart.done) return;
  const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y;
  if (Math.hypot(dx, dy) > 36) {
    touchStart.done = true;
    if (Math.abs(dx) > Math.abs(dy)) act(() => moveLane(dx < 0 ? -1 : 1));
    else act(dy < 0 ? jump : slide);
  }
});
window.addEventListener('pointerup', (e) => {
  if (!touchStart) return;
  if (!touchStart.done) {
    const fx = e.clientX / innerWidth;
    if (fx < 0.33) act(() => moveLane(-1));
    else if (fx > 0.67) act(() => moveLane(1));
    else act(jump);
  }
  touchStart = null;
});
$('startBtn').addEventListener('click', startGame);
$('restartBtn').addEventListener('click', startGame);
$('resumeBtn').addEventListener('click', () => setPaused(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
window.addEventListener('blur', () => setPaused(true));

// ============================================================
// 업데이트
// ============================================================
const PLAYER_HX = 0.3, PLAYER_HZ = 0.55;
const debug = { freeze: false };

function updatePlaying(dt) {
  state.t += dt;
  state.inputLock -= dt;
  state.speedMul = damp(state.speedMul, 1, 1.1, dt);
  state.speed = targetSpeed() * state.speedMul;
  const worldDz = debug.freeze ? 0 : state.speed * dt;
  state.distance += worldDz;

  // 영기
  if (!debug.freeze) state.light -= lightDrain() * dt;
  if (state.light <= 0) { state.light = 0; gameOver('light'); }

  // 연속 획득
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) { state.combo = 0; ui.combo.classList.remove('show'); }
  }
  if (state.invuln > 0) state.invuln -= dt;

  // 생성
  state.spawnAcc += worldDz;
  if (state.spawnAcc >= state.nextGap) {
    state.spawnAcc -= state.nextGap;
    spawnRow(SPAWN_Z + state.spawnAcc);
    const d = difficulty();
    state.nextGap = Math.max(15, state.speed * (1.5 - 0.55 * d) + rand(0, state.speed * 0.35));
  }

  // 플레이어 물리
  const p = player;
  if (!p.grounded) {
    p.vy -= GRAVITY * dt;
    p.y += p.vy * dt;
    if (p.y <= 0) {
      p.y = 0; p.vy = 0; p.grounded = true;
      sfx.land();
      for (let i = 0; i < 8; i++) sparks.emit(p.x + rand(-0.3, 0.3), 0.05, rand(-0.3, 0.5), rand(-1.5, 1.5), rand(0.2, 1), rand(0, 1), 0.4, 0.15, COL_TRAIL, 1, 3);
      if (p.jumpBuf > 0) jump();
      else if (p.slideQueued) { p.slideT = SLIDE_TIME; sfx.slide(); }
      p.slideQueued = false;
    }
  }
  p.jumpBuf -= dt;
  if (p.slideT > 0) p.slideT -= dt;
  p.x = damp(p.x, LANES[p.lane], 15, dt);

  // 장애물
  const top = p.y + (p.slideT > 0 ? 0.5 : 1.05);
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    o.z += worldDz;
    o.mesh.position.z = o.z;
    if (!o.hit && state.invuln <= 0 && state.mode === 'playing') {
      if (Math.abs(o.z) < o.hz + PLAYER_HZ && p.x + PLAYER_HX > o.x0 && p.x - PLAYER_HX < o.x1 && top > o.y0 && p.y < o.y1) {
        onHit(o);
      }
    }
    if (o.z > DESPAWN_Z) { release(o.key, o.mesh); obstacles.splice(i, 1); }
  }

  // 반딧불 수집
  for (let i = fireflies.length - 1; i >= 0; i--) {
    const f = fireflies[i];
    f.z += worldDz;
    if (state.mode === 'playing' && Math.abs(f.z) < 0.95 && Math.abs(f.x - p.x) < 0.9 && f.y > p.y - 0.35 && f.y < top + 0.45) {
      collect(f);
      fireflies.splice(i, 1);
      continue;
    }
    if (f.z > DESPAWN_Z) fireflies.splice(i, 1);
  }

  // 효과음: 풀벌레
  if (Math.random() < dt * 0.5) sfx.cricket();

  if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) ui.hint.classList.add('fade'); }
  return worldDz;
}

function onHit(o) {
  o.hit = true;
  state.lives -= 1;
  state.invuln = 1.6;
  state.speedMul = 0.55;
  state.shake = 0.6;
  state.combo = 0; state.comboTimer = 0;
  ui.combo.classList.remove('show');
  flashV = 1;
  sfx.hit();
  sparks.burst(player.x, player.y + 0.6, 0, 30, 5, 0.7, 0.25, COL_HIT, 3);
  if (state.lives <= 0) gameOver('crash');
}

function collect(f) {
  state.ffCount += 1;
  state.combo += 1;
  state.comboTimer = 1.8;
  state.ffPoints += FF_POINTS * comboMult();
  state.light = Math.min(100, state.light + FF_LIGHT);
  sfx.collect(state.combo);
  sparks.burst(f.x, f.y, f.z, 12, 3, 0.5, 0.18, COL_FF, 0);
  showCombo();
}

function updateFireflyVisuals(time) {
  const n = fireflies.length;
  for (let i = 0; i < n; i++) {
    const f = fireflies[i];
    const ox = Math.sin(time * 1.7 + f.ph) * 0.12;
    const oy = Math.sin(time * 2.6 + f.ph * 1.3) * 0.12;
    const x = f.x + ox, y = f.y + oy;
    _m4.makeTranslation(x, y, f.z);
    ffCore.setMatrixAt(i, _m4);
    ffHalo.pos[i * 3] = x; ffHalo.pos[i * 3 + 1] = y; ffHalo.pos[i * 3 + 2] = f.z;
    ffHalo.size[i] = 0.9;
    ffHalo.alpha[i] = 0.55 + 0.35 * Math.sin(time * 6 + f.ph * 4);
    ffHalo.col[i * 3] = 1.6; ffHalo.col[i * 3 + 1] = 1.3; ffHalo.col[i * 3 + 2] = 0.35;
  }
  for (let i = n; i < FF_MAX; i++) ffHalo.alpha[i] = 0;
  ffCore.count = n;
  ffCore.instanceMatrix.needsUpdate = true;
  ffHalo.flush();
}

function scrollScenery(worldDz) {
  groundTex.offset.y = (groundTex.offset.y + worldDz / GROUND_TILE) % 1;
  for (const s of segments) {
    s.position.z += worldDz;
    if (s.position.z - SEG_L > 14) s.position.z -= SEG_L * 2;
  }
}

const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), lookCur = new THREE.Vector3(0, 0.8, -2);
const camTitlePos = new THREE.Vector3(), camGamePos = new THREE.Vector3();
let camBlend = 0;
function updateCamera(dt, time) {
  const p = player;
  camBlend = damp(camBlend, state.mode === 'title' ? 0 : 1, 2.2, dt);
  const a = Math.sin(time * 0.15) * 0.5;
  camTitlePos.set(-3.0 - a, 1.45, 3.7 - a * 0.6);
  camGamePos.set(p.x * 0.55, 3.1 + p.y * 0.35, 6.3);
  camPos.lerpVectors(camTitlePos, camGamePos, camBlend);
  const lookTitle = _v.set(0.45, 0.75, -1.2);
  camLook.set(p.x * 0.7, 1.0 + p.y * 0.25, -7);
  camLook.lerpVectors(lookTitle, camLook, camBlend);
  if (state.shake > 0) {
    state.shake = Math.max(0, state.shake - dt * 1.6);
    const s = state.shake * 0.25;
    camPos.x += rand(-s, s); camPos.y += rand(-s, s);
  }
  camera.position.copy(camPos);
  lookCur.copy(camLook);
  camera.lookAt(lookCur);
  const fov = 60 + clamp((state.speed - START_SPEED) / MAX_SPEED_GAIN, 0, 1) * 12 * camBlend;
  if (Math.abs(fov - camera.fov) > 0.01) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
    updateGlowScale();
  }
  skyGroup.position.copy(camera.position);
}

// ============================================================
// 메인 루프
// ============================================================
const timer = new THREE.Timer();
timer.connect(document);
let elapsed = 0;
updateGlowScale();

function frame() {
  timer.update();
  const dt = Math.min(timer.getDelta(), 1 / 20);
  elapsed += dt;
  let worldDz = 0;
  let runSpeed = 0;

  if (state.mode === 'playing') {
    worldDz = updatePlaying(dt);
    runSpeed = state.speed;
    // 무적 깜빡임
    fox.g.visible = state.mode !== 'playing' || state.invuln <= 0 || Math.floor(state.invuln * 12) % 2 === 0;
    if (state.mode === 'over') fox.g.visible = false;
  } else if (state.mode === 'title') {
    state.speed = 11;
    worldDz = state.speed * dt;
    runSpeed = state.speed;
    if (Math.random() < dt * 0.4) sfx.cricket();
  } else if (state.mode === 'over') {
    state.overTimer += dt;
    state.speed = damp(state.speed, 0, 2.5, dt);
    worldDz = state.speed * dt;
    for (const o of obstacles) { o.z += worldDz; o.mesh.position.z = o.z; }
    for (const f of fireflies) f.z += worldDz;
    fox.g.visible = false;
    if (state.overTimer > 1.3 && ui.over.classList.contains('hidden')) showOver();
  }

  if (state.mode !== 'paused') {
    scrollScenery(worldDz);
    animateFox(dt, elapsed, runSpeed);
    sparks.update(dt, worldDz);
    updateMotes(dt, worldDz, elapsed);
    updateFireflyVisuals(elapsed);
    flashV = Math.max(0, flashV - dt * 2.2);
    ui.flash.style.opacity = flashV.toFixed(3);
    if (state.mode === 'playing') updateHud();
  }
  updateCamera(state.mode === 'paused' ? 0 : dt, elapsed);
  composer.render();
}
renderer.setAnimationLoop(frame);

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  updateGlowScale();
});

// 디버그/테스트용 훅
window.__fox = { state, player, startGame, obstacles, fireflies, debug, addLog, addBush, addBranch, ffArc, ffLine, spawnRow };
