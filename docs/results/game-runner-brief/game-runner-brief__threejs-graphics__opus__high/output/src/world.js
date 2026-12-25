import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PARAMS, GLSL_NOISE } from './params.js';
import { GlowPoints } from './fx.js';

// ------------------------------------------------------------
// 지형 높이: GLSL과 JS가 같은 식을 공유해 나무/돌이 지면에 정확히 앉는다.
// ------------------------------------------------------------
const smooth = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
export function groundHeight(x, z) {
  const ax = Math.abs(x);
  const bank = smooth(4.2, 10.0, ax) * 0.7 + smooth(12.0, 30.0, ax) * 1.5;
  const und = Math.sin(z * 0.13 + x * 0.3) * Math.sin(x * 0.21 - z * 0.07);
  return bank + 0.35 * und * smooth(5.0, 9.0, ax);
}
const GLSL_GROUND = /* glsl */`
float groundH(vec2 p) {
  float ax = abs(p.x);
  float bank = smoothstep(4.2, 10.0, ax) * 0.7 + smoothstep(12.0, 30.0, ax) * 1.5;
  float und = sin(p.y * 0.13 + p.x * 0.3) * sin(p.x * 0.21 - p.y * 0.07);
  return bank + 0.35 * und * smoothstep(5.0, 9.0, ax);
}
`;

// ------------------------------------------------------------
// 하늘: 달 원반 + 달무리 + 별. 달 방향은 월광 DirectionalLight와 동일한 벡터.
// ------------------------------------------------------------
function makeSky() {
  const A = PARAMS.atmosphere;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uMoonDir: { value: PARAMS.light.moonDir.clone() },
      uMoonColor: { value: PARAMS.light.moonColor.clone() },
      uZenith: { value: A.zenith.clone() },
      uHorizon: { value: A.horizon.clone() },
      uFog: { value: A.fogColor.clone() },
      uMoonR: { value: A.moonDiscRadius },
      uMoonRadiance: { value: A.moonRadiance },
      uStars: { value: A.starDensity },
      uTime: { value: 0 },
      uDawn: { value: 0 },
    },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vDir = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uMoonDir, uMoonColor, uZenith, uHorizon, uFog;
      uniform float uMoonR, uMoonRadiance, uStars, uTime, uDawn;
      varying vec3 vDir;
      ${GLSL_NOISE}
      float hash13(vec3 p3) { p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
      void main() {
        vec3 dir = normalize(vDir);
        float h = dir.y;
        vec3 col = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.5));
        // 새벽: 정면 지평선이 따뜻하게 밝아진다
        float front = pow(max(-dir.z, 0.0), 2.0);
        col += uDawn * vec3(0.55, 0.32, 0.22) * exp(-max(h, 0.0) * 6.0) * (0.4 + 0.6 * front);
        col += uDawn * vec3(0.05, 0.08, 0.14) * (1.0 - h);
        // 별
        vec3 p = dir * 210.0;
        vec3 cell = floor(p);
        float hs = hash13(cell);
        if (hs > 1.0 - 0.004 * uStars) {
          vec3 sp = cell + 0.5 + (vec3(hash13(cell + 1.7), hash13(cell + 5.3), hash13(cell + 9.1)) - 0.5) * 0.5;
          float d = length(p - sp);
          float tw = 0.75 + 0.25 * sin(uTime * (1.5 + hs * 4.0) + hs * 80.0);
          float b = smoothstep(0.32, 0.0, d) * tw * (0.4 + 2.0 * fract(hs * 937.0));
          col += vec3(0.75, 0.85, 1.0) * b * smoothstep(0.05, 0.3, h) * (1.0 - uDawn);
        }
        // 달무리
        float mu = dot(dir, uMoonDir);
        float m = max(mu, 0.0);
        col += uMoonColor * (pow(m, 900.0) * 0.9 + pow(m, 90.0) * 0.16 + pow(m, 12.0) * 0.045);
        // 달 원반 (바다 무늬 + 주연감광)
        float ang = acos(clamp(mu, -1.0, 1.0));
        float disc = 1.0 - smoothstep(uMoonR * 0.94, uMoonR, ang);
        if (disc > 0.0) {
          vec3 t1 = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)));
          vec3 t2 = cross(t1, uMoonDir);
          vec2 uv = vec2(dot(dir, t1), dot(dir, t2)) / uMoonR;
          float maria = smoothstep(0.45, 0.7, fbm(uv * 2.2 + 3.0));
          float limb = sqrt(max(1.0 - dot(uv, uv), 0.0));
          vec3 moon = uMoonColor * uMoonRadiance * (1.0 - 0.38 * maria) * (0.55 + 0.45 * limb);
          col = mix(col, moon, disc);
        }
        // 지평선 아래와 근처는 안개 색으로 수렴 (안개 끝과 하늘의 이음새 제거)
        col = mix(uFog, col, smoothstep(-0.03, 0.16, h));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

// ------------------------------------------------------------
// 지면: 월드 공간 고정 노이즈 → 이동해도 무늬가 미끄러지지 않음.
// ------------------------------------------------------------
function makeGround() {
  const W = 150, L = 320;
  const geo = new THREE.PlaneGeometry(W, L, 150, 320);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, metalness: 0 });
  mat.userData.debugView = { value: 0 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uDebugView = mat.userData.debugView;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL_GROUND}\nvarying vec3 vGWP;`)
      .replace('#include <beginnormal_vertex>', `
        vec4 gwp0 = modelMatrix * vec4(position, 1.0);
        float ge = 0.5;
        float hL = groundH(gwp0.xz - vec2(ge, 0.0)), hR = groundH(gwp0.xz + vec2(ge, 0.0));
        float hD = groundH(gwp0.xz - vec2(0.0, ge)), hU = groundH(gwp0.xz + vec2(0.0, ge));
        vec3 objectNormal = normalize(vec3(hL - hR, 2.0 * ge, hD - hU));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(1.0, 0.0, 0.0);
        #endif`)
      .replace('#include <begin_vertex>', `
        vec3 transformed = vec3(position);
        transformed.y += groundH(gwp0.xz);
        vGWP = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL_NOISE}\nvarying vec3 vGWP;\nuniform float uDebugView;`)
      .replace('#include <color_fragment>', `
        vec2 gp = vGWP.xz;
        float wob = (fbm(vec2(gp.y * 0.025, 3.1)) - 0.5) * 1.6;
        float ax = abs(gp.x + wob);
        float edgeN = fbm(gp * 0.9) - 0.5;
        float path = 1.0 - smoothstep(3.4, 4.7, ax + edgeN * 1.1);
        // 흙길: 다져진 흙 + 바퀴자국처럼 닳은 띠 + 낙엽
        float n1 = fbm(gp * 0.55);
        float n2 = vnoise(gp * 6.0);
        vec3 dirt = mix(vec3(0.115, 0.095, 0.075), vec3(0.19, 0.165, 0.13), n1);
        dirt *= 0.85 + 0.3 * n2;
        float worn = exp(-pow((ax - 2.3) / 0.9, 2.0)) + exp(-pow(ax / 0.9, 2.0));
        dirt = mix(dirt, dirt * 1.18, worn * 0.5);
        vec2 lc = floor(gp * 3.0);
        float leaf = step(0.86, hash12(lc)) * smoothstep(0.5, 0.15, length(fract(gp * 3.0) - 0.5 - (hash12(lc + 3.0) - 0.5) * 0.4));
        dirt = mix(dirt, vec3(0.20, 0.10, 0.045), leaf * 0.75);
        // 숲 바닥: 이끼 + 솔잎 덮인 부분
        float m1 = fbm(gp * 0.18 + 7.0);
        vec3 moss = mix(vec3(0.035, 0.055, 0.035), vec3(0.07, 0.095, 0.05), fbm(gp * 1.3));
        vec3 needles = mix(vec3(0.07, 0.05, 0.035), vec3(0.11, 0.08, 0.05), n2);
        vec3 forest = mix(moss, needles, smoothstep(0.42, 0.62, m1));
        vec3 albedo = mix(forest, dirt, path);
        diffuseColor.rgb = albedo;
        if (uDebugView > 0.5) diffuseColor.rgb = vec3(path, worn * path, 1.0 - path) * 0.5;
      `);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.userData.L = L;
  return mesh;
}

// ------------------------------------------------------------
// 나무 껍질 텍스처 (캔버스에서 절차 생성, 외부 에셋 없음)
// ------------------------------------------------------------
function makeBarkTexture(rng) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#7a6f66'; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 260; i++) {
    const x = rng() * 128, w = 1 + rng() * 4, y = rng() * 256, h = 20 + rng() * 90;
    const v = Math.floor(60 + rng() * 90);
    g.fillStyle = `rgba(${v * 0.5},${v * 0.45},${v * 0.4},${0.25 + rng() * 0.5})`;
    g.fillRect(x, y, w, h); g.fillRect(x - 128, y, w, h); g.fillRect(x, y - 256, w, h);
  }
  for (let i = 0; i < 70; i++) { // 가로 갈라짐 (자작나무 무늬에도 쓰임)
    const x = rng() * 128, y = rng() * 256;
    g.fillStyle = `rgba(20,16,14,${0.4 + rng() * 0.4})`;
    g.fillRect(x, y, 6 + rng() * 18, 1 + rng() * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const ni = (g) => (g.index ? g.toNonIndexed() : g);

// 정점 흔들기 (결정적)
function jitter(geo, rng, amt, yScale = 1) {
  const p = geo.attributes.position;
  const map = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    let d = map.get(key);
    if (!d) { d = [(rng() - 0.5) * amt, (rng() - 0.5) * amt * yScale, (rng() - 0.5) * amt]; map.set(key, d); }
    p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeTrunkGeo(rng, h, r0, r1) {
  const g = new THREE.CylinderGeometry(r1, r0, h, 9, 10, true);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    let x = p.getX(i), z = p.getZ(i);
    const flare = 1 + 0.9 * Math.exp(-y / 0.45);       // 뿌리 퍼짐
    const bend = Math.sin(y * 0.35) * 0.12;
    p.setXYZ(i, x * flare + bend, y - 0.35, z * flare);   // 0.35m 땅속으로 박음 (경사면 공극 방지)
  }
  g.computeVertexNormals();
  return g;
}

function makeFirCanopy(rng) {
  const parts = [];
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const r = 2.9 * (1 - t) + 0.45;
    const hh = 3.0 - t * 0.8;
    const c = new THREE.ConeGeometry(r, hh, 10, 2, true);
    // 가지 끝이 아래로 처짐
    const p = c.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k);
      if (y < -hh / 2 + 0.01) {
        const ang = Math.atan2(p.getZ(k), p.getX(k));
        const tooth = 1 + 0.18 * Math.sin(ang * 5 + i * 1.7);
        p.setXYZ(k, p.getX(k) * tooth, y - 0.25, p.getZ(k) * tooth);
      }
    }
    c.rotateY(rng() * Math.PI);
    c.translate(0, 4.0 + i * 1.75, 0);
    parts.push(jitter(c, rng, 0.25));
  }
  const g = mergeGeometries(parts.map(ni));
  g.computeVertexNormals();
  return g;
}

function makeBroadCanopy(rng) {
  const parts = [];
  for (let i = 0; i < 7; i++) {
    const s = new THREE.IcosahedronGeometry(1, 1);
    const r = 1.6 + rng() * 1.4;
    s.scale(r, r * 0.75, r);
    const a = rng() * Math.PI * 2, d = i === 0 ? 0 : 1.3 + rng() * 1.2;
    s.translate(Math.cos(a) * d, 8.5 + rng() * 4.0, Math.sin(a) * d);
    parts.push(jitter(s, rng, 0.45));
  }
  const g = mergeGeometries(parts.map(ni));
  g.computeVertexNormals();
  return g;
}

function makeFernGeo(rng) {
  const parts = [];
  const n = 8;
  for (let i = 0; i < n; i++) {
    const len = 0.7 + rng() * 0.5;
    const f = new THREE.PlaneGeometry(0.22, len, 1, 5);
    f.translate(0, len / 2, 0);
    const p = f.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k), t = y / len;
      const w = Math.sin(Math.PI * Math.min(t * 1.1, 1)) * (0.6 + 0.4 * (1 - t));
      p.setXYZ(k, p.getX(k) * w, y * (1 - 0.35 * t), -t * t * len * 0.75); // 바깥으로 휘어짐
    }
    f.rotateX(-0.35);
    f.rotateY((i / n) * Math.PI * 2 + rng() * 0.4);
    parts.push(f);
  }
  const g = mergeGeometries(parts);
  g.computeVertexNormals();
  return g;
}

function makeMushroomGeo() {
  const stem = new THREE.CylinderGeometry(0.025, 0.035, 0.16, 6);
  stem.translate(0, 0.08, 0);
  const cap = new THREE.SphereGeometry(0.075, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  cap.scale(1, 0.6, 1); cap.translate(0, 0.16, 0);
  const s2 = stem.clone(); s2.scale(0.7, 0.7, 0.7); s2.translate(0.09, 0, 0.04);
  const c2 = cap.clone(); c2.scale(0.7, 0.7, 0.7); c2.translate(0.063, -0.048, 0.028);
  return mergeGeometries([ni(stem), ni(cap), ni(s2), ni(c2)]);
}

// ------------------------------------------------------------
// 재활용 배치 필드: 플레이어 뒤로 지나간 인스턴스를 앞쪽으로 재배치
// ------------------------------------------------------------
class ScatterField {
  constructor(meshes, count, span, behind, rng, place) {
    this.meshes = meshes; this.count = count; this.span = span; this.behind = behind;
    this.rng = rng; this.place = place;
    this.z = new Float32Array(count);
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.s = new THREE.Vector3();
    this.p = new THREE.Vector3(); this.e = new THREE.Euler(); this.c = new THREE.Color();
    for (const mesh of meshes) { mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; }
  }
  reset(playerZ) {
    for (let i = 0; i < this.count; i++) this.setInstance(i, playerZ + this.behind - this.rng() * this.span);
    this.flag();
  }
  setInstance(i, z) {
    const r = this.place(this.rng, z);
    this.z[i] = r.z;
    this.p.set(r.x, r.y, r.z);
    this.e.set(r.rx || 0, r.ry || 0, r.rz || 0);
    this.q.setFromEuler(this.e);
    this.s.set(r.sx ?? r.s, r.sy ?? r.s, r.sz ?? r.s);
    this.m.compose(this.p, this.q, this.s);
    for (let k = 0; k < this.meshes.length; k++) {
      this.meshes[k].setMatrixAt(i, this.m);
      if (r.colors && r.colors[k]) this.meshes[k].setColorAt(i, r.colors[k]);
    }
  }
  flag() {
    for (const mesh of this.meshes) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  update(playerZ) {
    let dirty = false;
    for (let i = 0; i < this.count; i++) {
      if (this.z[i] > playerZ + this.behind) { this.setInstance(i, this.z[i] - this.span); dirty = true; }
    }
    if (dirty) this.flag();
  }
}

// ------------------------------------------------------------
export class World {
  constructor(scene, quality, rng) {
    this.scene = scene;
    this.rng = rng;
    this.fields = [];

    this.sky = makeSky();
    scene.add(this.sky);

    this.ground = makeGround();
    scene.add(this.ground);

    const bark = makeBarkTexture(rng);
    bark.repeat.set(2, 5);
    const trunkMat = new THREE.MeshStandardMaterial({ map: bark, roughness: 0.92, color: 0xffffff });
    const firMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true });
    const broadMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true });
    this.barkTexture = bark;
    this.trunkMat = trunkMat;

    const firTrunk = makeTrunkGeo(rng, 15.5, 0.42, 0.1);
    const firCanopy = makeFirCanopy(rng);
    const broadTrunk = makeTrunkGeo(rng, 12.5, 0.36, 0.16);
    const broadCanopy = makeBroadCanopy(rng);

    const total = quality.trees;
    const firCount = Math.round(total * 0.65), broadCount = total - firCount;
    const SPAN = 300, BEHIND = 25;
    this.SPAN = SPAN;

    const mkInst = (geo, mat, n, shadow = true) => {
      const m = new THREE.InstancedMesh(geo, mat, n);
      m.castShadow = shadow; m.receiveShadow = true;
      scene.add(m); return m;
    };

    // 길에서 가까운 나무일수록 촘촘하게; 길 위(|x|<5.6)는 비워둔다.
    const treeX = (r) => {
      const side = r() < 0.5 ? -1 : 1;
      const band = r();
      const ax = band < 0.55 ? 5.8 + r() * 6.5 : 12.3 + Math.pow(r(), 0.8) * 34;
      return side * ax;
    };
    const firTint = (r) => new THREE.Color().setHSL(0.38 + r() * 0.08, 0.22 + r() * 0.12, 0.06 + r() * 0.04);
    const trunkTint = (r) => new THREE.Color().setHSL(0.07, 0.2, 0.22 + r() * 0.12);

    const fT = mkInst(firTrunk, trunkMat, firCount), fC = mkInst(firCanopy, firMat, firCount);
    this.fields.push(new ScatterField([fT, fC], firCount, SPAN, BEHIND, rng, (r, z) => {
      const x = treeX(r);
      const s = 0.65 + r() * 0.6;
      return { x, y: groundHeight(x, z), z, ry: r() * 6.28, s, sy: s * (0.9 + r() * 0.3),
        colors: [trunkTint(r), firTint(r)] };
    }));

    const bT = mkInst(broadTrunk, trunkMat, broadCount), bC = mkInst(broadCanopy, broadMat, broadCount);
    this.fields.push(new ScatterField([bT, bC], broadCount, SPAN, BEHIND, rng, (r, z) => {
      const x = treeX(r);
      const s = 0.75 + r() * 0.45;
      const birch = r() < 0.4;
      const tc = birch ? new THREE.Color().setHSL(0.12, 0.06, 0.62 + r() * 0.12) : trunkTint(r);
      return { x, y: groundHeight(x, z), z, ry: r() * 6.28, s, colors: [tc,
        new THREE.Color().setHSL(0.23 + r() * 0.1, 0.3, 0.07 + r() * 0.05)] };
    }));

    // 고사리 덤불 (길 가장자리)
    const fernMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide });
    const ferns = mkInst(makeFernGeo(rng), fernMat, quality.ferns, false);
    this.fields.push(new ScatterField([ferns], quality.ferns, SPAN, BEHIND, rng, (r, z) => {
      const side = r() < 0.5 ? -1 : 1;
      const ax = 4.4 + Math.pow(r(), 1.6) * 14;
      const x = side * ax;
      const s = 0.7 + r() * 0.9;
      return { x, y: groundHeight(x, z) - 0.05, z, ry: r() * 6.28, s,
        colors: [new THREE.Color().setHSL(0.27 + r() * 0.08, 0.45, 0.10 + r() * 0.07)] };
    }));

    // 바위
    const rockGeo = jitter(new THREE.IcosahedronGeometry(0.5, 1), rng, 0.22);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });
    const rocks = mkInst(rockGeo, rockMat, 90);
    this.fields.push(new ScatterField([rocks], 90, SPAN, BEHIND, rng, (r, z) => {
      const side = r() < 0.5 ? -1 : 1;
      const x = side * (4.6 + r() * 16);
      const s = 0.4 + Math.pow(r(), 2) * 1.6;
      return { x, y: groundHeight(x, z) + s * 0.12, z, rx: r() * 3, ry: r() * 6.28, rz: r() * 3, s, sy: s * 0.6,
        colors: [new THREE.Color().setHSL(0.6, 0.06, 0.16 + r() * 0.1)] };
    }));

    // 빛나는 버섯 (청록 포인트 컬러, 길 가장자리 가독성 보조)
    const mushMat = new THREE.MeshStandardMaterial({ color: 0x9ad8e0, emissive: 0x2fd4e6, emissiveIntensity: 1.6, roughness: 0.6 });
    const mush = mkInst(makeMushroomGeo(), mushMat, 70, false);
    this.fields.push(new ScatterField([mush], 70, SPAN, BEHIND, rng, (r, z) => {
      const side = r() < 0.5 ? -1 : 1;
      const x = side * (4.5 + r() * 5);
      const s = 0.8 + r() * 1.4;
      return { x, y: groundHeight(x, z) - 0.02, z, ry: r() * 6.28, s };
    }));

    // 지면 안개: 얇은 판 3겹, 월드 공간 노이즈 (카메라를 따라 미끄러지지 않음)
    this.mistMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uOpacity: { value: PARAMS.atmosphere.mistOpacity },
        uColor: { value: new THREE.Color(0.045, 0.065, 0.10) }, uMoonDir: { value: PARAMS.light.moonDir },
        uFogDensity: { value: PARAMS.atmosphere.fogDensity },
      },
      vertexShader: /* glsl */`
        varying vec3 vWP; varying float vDepth;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWP = wp.xyz;
          vec4 mv = viewMatrix * wp;
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime, uOpacity, uFogDensity;
        uniform vec3 uColor, uMoonDir;
        varying vec3 vWP; varying float vDepth;
        ${GLSL_NOISE}
        void main() {
          vec2 p = vWP.xz * 0.06 + vec2(uTime * 0.018, uTime * 0.01) + vWP.y * 3.7;
          float n = fbm(p + fbm(p * 1.7 + uTime * 0.02) * 1.2);
          float a = smoothstep(0.35, 0.8, n) * uOpacity;
          a *= smoothstep(2.0, 9.0, vDepth);             // 카메라 바로 앞에서는 사라짐
          float fogT = exp(-pow(uFogDensity * vDepth, 2.0));
          a *= 0.35 + 0.65 * fogT;                        // 먼 곳은 대기 안개가 대신함
          // 달 쪽을 바라볼 때 전방 산란으로 밝아짐
          vec3 vd = normalize(vWP - cameraPosition);
          float g = pow(max(dot(vd, uMoonDir), 0.0), 5.0);
          gl_FragColor = vec4(uColor * (0.45 + 1.8 * g), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false,
    });
    this.mist = [];
    [0.12, 0.5, 1.0].forEach((y, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 200), this.mistMat);
      m.rotation.x = -Math.PI / 2; m.position.y = y + 0.35; m.renderOrder = 2 + i;
      m.frustumCulled = false;
      scene.add(m); this.mist.push(m);
    });

    // 주변 반딧불 (수집 불가, 분위기용) — 길 밖에 주로 분포
    this.ambient = new GlowPoints(quality.ambientFlies, null);
    this.ambientState = [];
    for (let i = 0; i < quality.ambientFlies; i++) this.ambientState.push({});
    this.ambientCount = quality.ambientFlies;
  }

  attachGlow(material) {
    this.ambient.points.material = material;
    this.scene.add(this.ambient.points);
  }

  respawnAmbient(i, playerZ, initial) {
    const r = this.rng;
    const st = this.ambientState[i];
    const side = r() < 0.5 ? -1 : 1;
    const ax = r() < 0.15 ? r() * 4 : 4.5 + Math.pow(r(), 0.7) * 22;
    st.x = side * ax;
    st.z = initial ? playerZ + 20 - r() * 170 : playerZ - 140 - r() * 30;
    st.y = groundHeight(st.x, st.z) + 0.4 + r() * 3.2;
    st.ph = r() * 100; st.rate = 0.6 + r() * 1.4; st.amp = 0.3 + r() * 0.6;
    st.hue = r();
  }

  reset(playerZ) {
    for (const f of this.fields) f.reset(playerZ);
    for (let i = 0; i < this.ambientCount; i++) this.respawnAmbient(i, playerZ, true);
  }

  update(dt, playerZ, time, camera) {
    for (const f of this.fields) f.update(playerZ);
    this.sky.position.copy(camera.position);
    this.sky.material.uniforms.uTime.value = time;
    // 지면 메쉬는 1m 격자 단위로 스냅 → 정점 변위가 헤엄치지 않음
    const L = this.ground.userData.L;
    this.ground.position.z = Math.round(playerZ - L / 2 + 40);
    for (const m of this.mist) m.position.z = Math.round(playerZ - 70);
    this.mistMat.uniforms.uTime.value = time;

    const A = this.ambient;
    for (let i = 0; i < this.ambientCount; i++) {
      const st = this.ambientState[i];
      if (st.z > playerZ + 22) this.respawnAmbient(i, playerZ, false);
      const t = time * st.rate + st.ph;
      A.pos[i * 3] = st.x + Math.sin(t * 0.7) * st.amp;
      A.pos[i * 3 + 1] = st.y + Math.sin(t * 1.1) * st.amp * 0.6;
      A.pos[i * 3 + 2] = st.z + Math.cos(t * 0.5) * st.amp;
      const blink = Math.max(0, Math.sin(t * 1.3)) ** 3;
      A.alpha[i] = 0.15 + 0.85 * blink;
      A.size[i] = 0.16;
      const warm = st.hue;
      A.col[i * 3] = 1.6 + warm * 0.6; A.col[i * 3 + 1] = 2.0; A.col[i * 3 + 2] = 0.45 + (1 - warm) * 0.4;
    }
    A.commit();
  }
}
