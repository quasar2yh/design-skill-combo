import * as THREE from 'three';
import { groundY, SUN_AZ } from './environment.js';
import { makeScaleTextures } from './textures.js';
import { clamp, lerp, smoothstep, keyNum, easeInOutSine, easeOutCubic, springOvershoot } from './util.js';
import { G } from './shaders.js';

const L = 26;          // 몸 길이(m)
const M = 150;         // 척추 샘플 수
const RS = 22;         // 둘레 분할
const UP = new THREE.Vector3(0, 1, 0);
// 해를 바라볼 때 화면 오른쪽(해 방향 기준)
export const SUN_RIGHT = new THREE.Vector3(-SUN_AZ.z, 0, SUN_AZ.x);

const RAD_KEYS = [[0, 0.5], [0.06, 0.56], [0.16, 0.86], [0.28, 1.04], [0.4, 1.0], [0.5, 0.84], [0.62, 0.56], [0.76, 0.32], [0.9, 0.13], [1.0, 0.03]];
const radius = (s) => Math.max(0.025, keyNum(RAD_KEYS, s));

const CURL = { R0: 4.4, dR: 2.6, th0: Math.PI / 2, Th: 8.39 };

function curlAt(s, out) {
  const th = CURL.th0 + s * CURL.Th;
  const R = CURL.R0 - CURL.dR * s;
  const x = R * Math.cos(th), z = R * Math.sin(th);
  const r = radius(s);
  let y = groundY(x, z) + r * 0.8;
  if (s < 0.08) y = groundY(x, z) + lerp(0.5, radius(0.08) * 0.8, s / 0.08);
  return out.set(x, y, z);
}

function bezier(p0, p1, p2, p3, u, out) {
  const a = 1 - u;
  return out.set(0, 0, 0)
    .addScaledVector(p0, a * a * a).addScaledVector(p1, 3 * a * a * u)
    .addScaledVector(p2, 3 * a * u * u).addScaledVector(p3, u * u * u);
}

function headDirFrom(flat, pitchDeg) {
  const p = pitchDeg * Math.PI / 180;
  return flat.clone().normalize().multiplyScalar(Math.cos(p)).addScaledVector(UP, Math.sin(p)).normalize();
}
function rotFlat(v, deg) {
  const a = deg * Math.PI / 180;
  return SUN_AZ.clone().multiplyScalar(Math.cos(a)).addScaledVector(SUN_RIGHT, Math.sin(a)).normalize();
}

/** 머리 모양 단면 로프트 */
function loftGeometry(keys, zMin, zMax, NZ, NR, uScale, exponent = 2.6, lowFactor = 0.62, vScale = 1) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= NZ; i++) {
    const z = lerp(zMin, zMax, i / NZ);
    const w = keyNum(keys.w, z), h = keyNum(keys.h, z), cy = keyNum(keys.c, z);
    for (let j = 0; j <= NR; j++) {
      const ph = (j / NR) * Math.PI * 2;
      const s = Math.sin(ph), c = Math.cos(ph);
      const e = 2 / exponent;
      const x = w * Math.sign(s) * Math.pow(Math.abs(s), e);
      const hh = c > 0 ? h : h * lowFactor;
      const y = cy + hh * Math.sign(c) * Math.pow(Math.abs(c), e);
      pos.push(x, y, z);
      uv.push(z * uScale, (j / NR) * vScale);
    }
  }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NR; j++) {
    const a = i * (NR + 1) + j, b = a + NR + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** 경로를 따라 가늘어지는 관(뿔) */
function taperTube(points, r0, r1, segs = 32, radial = 10, ridge = 0) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], col = [], idx = [];
  const p = new THREE.Vector3();
  const c0 = new THREE.Color().setRGB(0.62, 0.56, 0.44, THREE.SRGBColorSpace);
  const c1 = new THREE.Color().setRGB(0.08, 0.07, 0.06, THREE.SRGBColorSpace);
  const cc = new THREE.Color();
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    curve.getPointAt(u, p);
    let r = lerp(r0, r1, Math.pow(u, 0.85));
    if (ridge > 0) r *= 1 + ridge * Math.max(0, Math.sin(u * 70)) * (1 - u);
    const N = frames.normals[i], B = frames.binormals[i];
    cc.copy(c1).lerp(c0, smoothstep(0.0, 0.25, u) * (1 - smoothstep(0.55, 1.0, u)) * 0.9 + 0.1);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      pos.push(p.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * r, p.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * r, p.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * r);
      col.push(cc.r, cc.g, cc.b);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function makeEyeMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...G,
      uPupil: { value: 1 },
      uGlow: { value: 0 },
      uHemiSky: { value: new THREE.Color() },
      uHemiGround: { value: new THREE.Color() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocal; varying vec3 vNormalW; varying vec3 vWorld;
      void main(){
        vLocal = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSunI; uniform float uSunVis;
      uniform float uPupil; uniform float uGlow; uniform vec3 uHemiSky; uniform vec3 uHemiGround;
      varying vec3 vLocal; varying vec3 vNormalW; varying vec3 vWorld;
      void main(){
        vec3 p = normalize(vLocal);
        vec2 q = p.xy;
        float rr = length(q);
        float ang = atan(q.y, q.x);
        float fib = 0.5 + 0.5 * sin(ang * 46.0 + sin(ang * 9.0) * 2.5 + rr * 18.0);
        vec3 iris = mix(vec3(1.0, 0.66, 0.14), vec3(0.78, 0.2, 0.015), smoothstep(0.08, 0.7, rr));
        iris *= 0.7 + 0.3 * fib;
        iris = mix(iris, vec3(0.1, 0.03, 0.0), smoothstep(0.6, 0.82, rr));
        float pw = mix(0.05, 0.42, uPupil), ph = mix(0.66, 0.6, uPupil);
        float pd = length(vec2(q.x / pw, q.y / ph));
        float pupil = (1.0 - smoothstep(0.82, 1.0, pd)) * step(0.0, p.z);
        vec3 alb = mix(iris, vec3(0.006), pupil);
        if (p.z < 0.0) alb = vec3(0.05, 0.02, 0.0);
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vWorld);
        float ndl = max(dot(N, uSunDir), 0.0);
        vec3 amb = mix(uHemiGround, uHemiSky, N.y * 0.5 + 0.5);
        vec3 col = alb * (amb * 0.9 + uSunColor * uSunI * ndl * 0.8);
        float irisMask = (1.0 - pupil) * (1.0 - smoothstep(0.62, 0.8, rr)) * step(0.0, p.z);
        col += iris * irisMask * uGlow * (0.6 + 0.4 * fib);
        vec3 H = normalize(uSunDir + V);
        col += uSunColor * uSunI * pow(max(dot(N, H), 0.0), 420.0) * 6.0;
        vec3 R = reflect(-V, N);
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        col += uHemiSky * (0.5 + 3.0 * smoothstep(0.55, 0.95, R.y)) * fres * 1.2;
        col += uHemiSky * smoothstep(0.93, 0.97, R.y) * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

function makeMembraneMaterial(shared) {
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color().setRGB(0.13, 0.085, 0.08, THREE.SRGBColorSpace),
    roughness: 0.72, metalness: 0.0, side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSunDirV = shared.uSunDirV;
    sh.uniforms.uTransCol = shared.uTransCol;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aBone; attribute vec2 aMUv; varying float vBone; varying vec2 vMUv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBone = aBone; vMUv = aMUv;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunDirV; uniform vec3 uTransCol; varying float vBone; varying vec2 vMUv;')
      .replace('#include <opaque_fragment>', `
        {
          vec3 Vv = normalize(vViewPosition);
          float thru = clamp(-dot(normal, uSunDirV), 0.0, 1.0);
          float fwd = pow(clamp(dot(-Vv, uSunDirV), 0.0, 1.0), 3.0);
          float veins = 0.8 + 0.2 * sin(vMUv.x * 64.0 + sin(vMUv.y * 7.0) * 1.5);
          veins *= 0.82 + 0.18 * sin(vMUv.y * 23.0 + vMUv.x * 9.0 + sin(vMUv.x * 31.0));
          float thick = mix(1.0, 0.15, smoothstep(0.2, 1.0, vBone)) * smoothstep(0.0, 0.35, vMUv.y) * (0.45 + 0.55 * vMUv.y);
          outgoingLight += uTransCol * thru * (0.05 + 0.95 * fwd) * thick * thick * veins;
        }
        #include <opaque_fragment>`);
  };
  return m;
}

// ---------------------------------------------------------------------------
class Wing {
  constructor(sideSign, skin, membrane, horn, group) {
    this.side = sideSign;
    this.K = 8;
    this.NC = 26;
    const NV = this.NC * (this.K + 1);
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(NV * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3));
    const bone = new Float32Array(NV), muv = new Float32Array(NV * 2);
    // 뼈 열: 0(E), 15(T4), 20(T3)... 아래 chain 구성 참고
    this.boneCols = new Set([0, 1, 10, 15, 20, 25]);
    for (let c = 0; c < this.NC; c++) for (let j = 0; j <= this.K; j++) {
      const v = c * (this.K + 1) + j;
      bone[v] = this.boneCols.has(c) ? 1 : 0;
      muv[v * 2] = c / (this.NC - 1);
      muv[v * 2 + 1] = j / this.K;
    }
    g.setAttribute('aBone', new THREE.BufferAttribute(bone, 1));
    g.setAttribute('aMUv', new THREE.BufferAttribute(muv, 2));
    const idx = [];
    for (let c = 0; c < this.NC - 1; c++) for (let j = 0; j < this.K; j++) {
      const a = c * (this.K + 1) + j, b = (c + 1) * (this.K + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    g.setIndex(idx);
    this.geo = g;
    this.mesh = new THREE.Mesh(g, membrane);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    group.add(this.mesh);
    // 뼈
    const mk = (r0, r1) => {
      const cg = new THREE.CylinderGeometry(r1, r0, 1, 10, 1);
      cg.translate(0, 0.5, 0);
      const m = new THREE.Mesh(cg, skin);
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      group.add(m);
      return m;
    };
    this.bones = [mk(0.26, 0.19), mk(0.19, 0.12), mk(0.11, 0.03), mk(0.1, 0.03), mk(0.09, 0.025), mk(0.08, 0.02)];
    const claw = new THREE.ConeGeometry(0.08, 0.45, 8);
    claw.translate(0, 0.22, 0);
    this.claw = new THREE.Mesh(claw, horn);
    this.claw.castShadow = true;
    group.add(this.claw);
    this.j = {};
    for (const k of ['S', 'E', 'W', 'T1', 'T2', 'T3', 'T4']) this.j[k] = new THREE.Vector3();
    this.chain = Array.from({ length: this.NC }, () => new THREE.Vector3());
    this.colW = new Float32Array(this.NC);
  }

  static SPREAD = { E: [2.3, 0.45, 0.2], W: [5.4, 0.9, 0.7], T1: [6.2, 0.35, 0.4], T2: [5.1, -0.2, -2.6], T3: [3.2, -0.35, -4.6], T4: [1.0, -0.45, -5.3] };
  static FOLD = { E: [0.75, 0.3, -1.6], W: [1.0, 0.7, 0.8], T1: [0.45, -0.05, -5.2], T2: [0.6, -0.15, -4.8], T3: [0.7, -0.3, -4.4], T4: [0.7, -0.45, -3.9] };

  update(S, side, N, F, f, psi, phi, bodyPts) {
    const sp = Wing.SPREAD, fo = Wing.FOLD;
    const cps = Math.cos(psi), sps = Math.sin(psi), cph = Math.cos(phi), sph = Math.sin(phi);
    const toWorld = (lx, ly, lz, out) => {
      // 스윕(ψ, 국소 y축) → 날갯짓(φ, 국소 z축)
      let x = lx * cps - lz * sps, z = lx * sps + lz * cps, y = ly;
      const x2 = x * cph - y * sph, y2 = x * sph + y * cph;
      return out.copy(S).addScaledVector(side, x2).addScaledVector(N, y2).addScaledVector(F, z);
    };
    const lp = (k) => [lerp(fo[k][0], sp[k][0], f), lerp(fo[k][1], sp[k][1], f), lerp(fo[k][2], sp[k][2], f)];
    const E = lp('E'), W = lp('W');
    const j = this.j;
    j.S.copy(S);
    toWorld(E[0], E[1], E[2], j.E);
    toWorld(W[0], W[1], W[2], j.W);
    for (const k of ['T1', 'T2', 'T3', 'T4']) {
      const t = lp(k);
      toWorld(W[0] + t[0], W[1] + t[1], W[2] + t[2], j[k]);
    }
    // 국소 y(등쪽) 축의 월드 방향 → 배쪽으로 부풂
    const dorsal = new THREE.Vector3().addScaledVector(side, -sph).addScaledVector(N, cph);
    // 체인: E, S, b1, b2, B, s×5, T4, s×4, T3, s×4, T2, s×4, T1
    const ch = this.chain;
    let c = 0;
    const put = (v, w) => { ch[c].copy(v); this.colW[c] = w; c++; };
    put(j.E, 0); put(j.S, 0); put(bodyPts[0], 0.4); put(bodyPts[1], 0.4); put(bodyPts[2], 0);
    const scallop = (X, Y, n, depth) => {
      for (let k = 1; k <= n; k++) {
        const u = k / (n + 1);
        const p = new THREE.Vector3().lerpVectors(X, Y, u);
        const d = new THREE.Vector3().subVectors(j.W, p).multiplyScalar(depth * Math.sin(Math.PI * u));
        put(p.add(d), Math.sin(Math.PI * u));
      }
    };
    scallop(bodyPts[2], j.T4, 5, 0.2); put(j.T4, 0);
    scallop(j.T4, j.T3, 4, 0.13); put(j.T3, 0);
    scallop(j.T3, j.T2, 4, 0.12); put(j.T2, 0);
    scallop(j.T2, j.T1, 4, 0.1); put(j.T1, 0);
    const K = this.K, pos = this.pos;
    const bill = 0.38 * clamp(f, 0, 1.2);
    for (let cc = 0; cc < this.NC; cc++) {
      const C = ch[cc];
      for (let r = 0; r <= K; r++) {
        const u = r / K;
        const b = Math.sin(Math.PI * u) * bill * (0.35 + 0.65 * this.colW[cc]);
        const v = (cc * (K + 1) + r) * 3;
        pos[v] = j.W.x + (C.x - j.W.x) * u - dorsal.x * b;
        pos[v + 1] = j.W.y + (C.y - j.W.y) * u - dorsal.y * b;
        pos[v + 2] = j.W.z + (C.z - j.W.z) * u - dorsal.z * b;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    const setBone = (m, a, b) => {
      const d = new THREE.Vector3().subVectors(b, a);
      const len = d.length();
      m.position.copy(a);
      m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / Math.max(len, 1e-4)));
      m.scale.set(1, len, 1);
    };
    setBone(this.bones[0], j.S, j.E);
    setBone(this.bones[1], j.E, j.W);
    setBone(this.bones[2], j.W, j.T1);
    setBone(this.bones[3], j.W, j.T2);
    setBone(this.bones[4], j.W, j.T3);
    setBone(this.bones[5], j.W, j.T4);
    const cd = new THREE.Vector3().subVectors(j.W, j.E).normalize().addScaledVector(dorsal, 0.5).normalize();
    this.claw.position.copy(j.W);
    this.claw.quaternion.setFromUnitVectors(UP, cd);
  }
}

// ---------------------------------------------------------------------------
export class Dragon {
  constructor(scene) {
    this.group = new THREE.Group();
    scene.add(this.group);
    const tex = makeScaleTextures();
    this.skin = new THREE.MeshStandardMaterial({
      map: tex.map, normalMap: tex.normalMap, roughnessMap: tex.roughnessMap,
      metalness: 0.12, roughness: 1.0, normalScale: new THREE.Vector2(1.2, 1.2),
    });
    const htex = makeScaleTextures(512, 512, false);
    this.headSkin = new THREE.MeshStandardMaterial({
      map: htex.map, normalMap: htex.normalMap, roughnessMap: htex.roughnessMap,
      metalness: 0.12, roughness: 1.0, normalScale: new THREE.Vector2(1.0, 1.0),
    });
    this.horn = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 });
    this.hornPlain = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.5, 0.45, 0.36, THREE.SRGBColorSpace), roughness: 0.45 });
    this.shared = { uSunDirV: { value: new THREE.Vector3() }, uTransCol: { value: new THREE.Color() } };
    this.membrane = makeMembraneMaterial(this.shared);

    // 척추 데이터
    this.sArr = new Float32Array(M);
    this.rRest = new Float32Array(M);
    this.uArr = new Float32Array(M);
    let u = 0;
    for (let i = 0; i < M; i++) {
      const s = i / (M - 1);
      this.sArr[i] = s;
      this.rRest[i] = radius(s);
      if (i > 0) {
        const ds = L / (M - 1);
        const circ = 2 * Math.PI * Math.max(0.09, (this.rRest[i] + this.rRest[i - 1]) * 0.5) * 0.92;
        u += ds * 2 / circ;
      }
      this.uArr[i] = u;
    }
    const v = new THREE.Vector3();
    this.curl = new Float32Array(M * 3);
    for (let i = 0; i < M; i++) { curlAt(this.sArr[i], v); v.toArray(this.curl, i * 3); }

    // 깨어나 고개 든 자세 (해를 향해, 실루엣이 읽히도록 살짝 돌린 3/4 프로필)
    this.hdAlert = headDirFrom(rotFlat(SUN_AZ, 40), 17);
    this.facingAlert = rotFlat(SUN_AZ, 20);
    this.alert = this._bezierPose(0.26, (C, curl0) => C.clone().lerp(curl0, 0.5).addScaledVector(UP, 5.6).addScaledVector(SUN_AZ, 0.6), this.hdAlert, 2.4, 1.4, 2.2);
    // 상체를 세운 자세 (숏 4)
    this.hdRear = headDirFrom(rotFlat(SUN_AZ, 28), 24);
    this.facingRear = rotFlat(SUN_AZ, 6);
    this.rear = this._bezierPose(0.5, () => new THREE.Vector3(0.2, 9.4, 0).addScaledVector(SUN_AZ, 1.2).addScaledVector(SUN_RIGHT, 0.4), this.hdRear, 3.2, 0.6, 0.8, 4.4);

    this.pose = new Float32Array(M * 3);
    this.fly = new Float32Array(M * 3);
    this.P = Array.from({ length: M }, () => new THREE.Vector3());
    this.T = Array.from({ length: M }, () => new THREE.Vector3());
    this.N = Array.from({ length: M }, () => new THREE.Vector3());
    this.B = Array.from({ length: M }, () => new THREE.Vector3());
    this.r = new Float32Array(M);

    // 몸통 메시
    const NV = M * (RS + 1);
    const bg = new THREE.BufferGeometry();
    this.bPos = new Float32Array(NV * 3);
    this.bNrm = new Float32Array(NV * 3);
    const buv = new Float32Array(NV * 2);
    for (let i = 0; i < M; i++) for (let j = 0; j <= RS; j++) {
      const k = i * (RS + 1) + j;
      buv[k * 2] = this.uArr[i];
      buv[k * 2 + 1] = j / RS;
    }
    const bidx = [];
    for (let i = 0; i < M - 1; i++) for (let j = 0; j < RS; j++) {
      const a = i * (RS + 1) + j, b = a + RS + 1;
      bidx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    bg.setAttribute('position', new THREE.BufferAttribute(this.bPos, 3).setUsage(THREE.DynamicDrawUsage));
    bg.setAttribute('normal', new THREE.BufferAttribute(this.bNrm, 3).setUsage(THREE.DynamicDrawUsage));
    bg.setAttribute('uv', new THREE.BufferAttribute(buv, 2));
    bg.setIndex(bidx);
    this.bodyGeo = bg;
    this.body = new THREE.Mesh(bg, this.skin);
    this.body.castShadow = true; this.body.receiveShadow = true; this.body.frustumCulled = false;
    this.group.add(this.body);

    // 등 가시
    const spikeG = new THREE.ConeGeometry(0.5, 1, 6, 1);
    spikeG.translate(0, 0.5, 0);
    this.spikeS = [];
    for (let k = 0; k < 46; k++) this.spikeS.push(lerp(0.03, 0.9, k / 45));
    this.spikes = new THREE.InstancedMesh(spikeG, this.hornPlain, this.spikeS.length);
    this.spikes.castShadow = true; this.spikes.frustumCulled = false;
    this.group.add(this.spikes);

    this._buildHead();

    this.wings = [new Wing(1, this.skin, this.membrane, this.hornPlain, this.group), new Wing(-1, this.skin, this.membrane, this.hornPlain, this.group)];

    this._m4 = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._v = new THREE.Vector3();
    this.root = new THREE.Vector3();
  }

  _bezierPose(sN, headFn, hd, k1, up1, k2, down2 = 0.6) {
    const out = new Float32Array(M * 3);
    const C = new THREE.Vector3().fromArray(this.curl, Math.round(sN * (M - 1)) * 3);
    const Cm = new THREE.Vector3().fromArray(this.curl, (Math.round(sN * (M - 1)) - 2) * 3);
    const Tc = Cm.clone().sub(C).normalize();
    const curl0 = new THREE.Vector3().fromArray(this.curl, 0);
    const H = headFn(C, curl0);
    const B1 = C.clone().addScaledVector(Tc, k1).addScaledVector(UP, up1);
    const B2 = H.clone().addScaledVector(hd, -k2).addScaledVector(UP, -down2);
    const v = new THREE.Vector3();
    // 호 길이 균일화를 위한 테이블
    const NS = 200, tab = [0];
    let prev = C.clone();
    for (let i = 1; i <= NS; i++) { bezier(C, B1, B2, H, i / NS, v); tab.push(tab[i - 1] + v.distanceTo(prev)); prev.copy(v); }
    const total = tab[NS];
    const iN = Math.round(sN * (M - 1));
    for (let i = 0; i < M; i++) {
      if (i >= iN) { out[i * 3] = this.curl[i * 3]; out[i * 3 + 1] = this.curl[i * 3 + 1]; out[i * 3 + 2] = this.curl[i * 3 + 2]; continue; }
      const target = (1 - i / iN) * total;
      let k = 0;
      while (k < NS && tab[k + 1] < target) k++;
      const uu = (k + (target - tab[k]) / Math.max(1e-6, tab[k + 1] - tab[k])) / NS;
      bezier(C, B1, B2, H, uu, v);
      v.toArray(out, i * 3);
    }
    return out;
  }

  _buildHead() {
    const head = new THREE.Group();
    this.head = head;
    this.group.add(head);
    const skull = loftGeometry({
      w: [[-0.2, 0.5], [0.1, 0.62], [0.5, 0.74], [0.85, 0.76], [1.2, 0.62], [1.7, 0.49], [2.2, 0.42], [2.58, 0.34], [2.75, 0.1]],
      h: [[-0.2, 0.5], [0.1, 0.58], [0.5, 0.64], [0.85, 0.6], [1.2, 0.5], [1.7, 0.41], [2.2, 0.36], [2.58, 0.3], [2.75, 0.08]],
      c: [[-0.2, 0.0], [0.5, 0.06], [0.85, 0.06], [1.7, -0.03], [2.2, -0.06], [2.75, -0.1]],
    }, -0.2, 2.75, 48, 28, 1.6, 2.6, 0.62, 3);
    const jaw = loftGeometry({
      w: [[0.15, 0.5], [0.8, 0.52], [1.6, 0.42], [2.2, 0.34], [2.5, 0.24], [2.58, 0.08]],
      h: [[0.15, 0.2], [0.8, 0.22], [1.6, 0.17], [2.2, 0.14], [2.58, 0.05]],
      c: [[0.15, -0.3], [0.8, -0.36], [1.6, -0.34], [2.2, -0.3], [2.58, -0.3]],
    }, 0.15, 2.58, 36, 22, 1.6, 2.3, 1.0, 2);
    const add = (g, m) => { const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; head.add(mesh); return mesh; };
    add(skull, this.headSkin);
    add(jaw, this.headSkin);
    // 눈썹 융기
    for (const sx of [-1, 1]) {
      const brow = new THREE.SphereGeometry(1, 20, 12);
      brow.scale(0.2, 0.12, 0.5);
      brow.rotateY(sx * 0.25);
      brow.translate(sx * 0.5, 0.52, 0.85);
      add(brow, this.headSkin);
      // 콧구멍
      const nos = new THREE.SphereGeometry(0.055, 10, 8);
      nos.scale(1, 0.7, 1.4);
      nos.translate(sx * 0.17, 0.2, 2.52);
      add(nos, new THREE.MeshStandardMaterial({ color: 0x080606, roughness: 0.9 }));
      // 송곳니
      const fang = new THREE.ConeGeometry(0.045, 0.24, 8);
      fang.rotateX(Math.PI);
      fang.translate(sx * 0.3, -0.36, 2.15);
      add(fang, this.hornPlain);
      // 큰 뿔
      const hp = [[0.36, 0.44, 0.1], [0.52, 0.72, -0.5], [0.66, 1.12, -1.3], [0.62, 1.55, -1.9], [0.5, 1.8, -2.3]].map(([x, y, z]) => new THREE.Vector3(sx * x, y, z));
      add(taperTube(hp, 0.18, 0.012, 40, 12, 0.07), this.horn);
      // 뺨 뿔
      const cp = [[0.58, 0.05, 0.25], [0.8, 0.08, -0.25], [0.98, 0.18, -0.85], [1.05, 0.3, -1.2]].map(([x, y, z]) => new THREE.Vector3(sx * x, y, z));
      add(taperTube(cp, 0.09, 0.008, 24, 8, 0.0), this.horn);
      // 턱선 가시
      for (let k = 0; k < 4; k++) {
        const sp = new THREE.ConeGeometry(0.05, 0.32 - k * 0.04, 6);
        sp.rotateX(-Math.PI / 2 - 0.6);
        sp.rotateZ(sx * 0.5);
        sp.translate(sx * (0.5 - k * 0.02), -0.42, 0.35 - k * 0.22);
        add(sp, this.hornPlain);
      }
    }
    // 정수리 볏
    for (let k = 0; k < 3; k++) {
      const sp = new THREE.ConeGeometry(0.07, 0.38 - k * 0.07, 6);
      sp.rotateX(-0.9);
      sp.translate(0, 0.62 - k * 0.05, 0.25 - k * 0.3);
      add(sp, this.hornPlain);
    }
    // 눈
    this.eyeMat = makeEyeMaterial();
    this.eyes = [];
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.665, 0.27, 0.86);
      const gz = new THREE.Vector3(sx * 1, 0.1, 0.48).normalize();
      const gx = new THREE.Vector3().crossVectors(UP, gz).normalize();
      const gy = new THREE.Vector3().crossVectors(gz, gx);
      pivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(gx, gy, gz));
      head.add(pivot);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 40, 28), this.eyeMat);
      pivot.add(ball);
      const lidG = new THREE.SphereGeometry(0.143, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      { const uvA = lidG.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getY(i) * 0.7, uvA.getX(i) * 1.5); }
      const up = new THREE.Mesh(lidG, this.headSkin);
      const lo = new THREE.Mesh(lidG, this.headSkin);
      lo.geometry = lidG.clone().rotateZ(Math.PI);
      up.castShadow = lo.castShadow = true;
      pivot.add(up); pivot.add(lo);
      this.eyes.push({ side: sx, pivot, ball, up, lo });
    }
  }

  /** a: 동작 시간(숏 4 슬로모션 반영), t: 실제 시간 */
  update(t, a) {
    const P = this.P, T = this.T, N = this.N, B = this.B;
    const wA = easeInOutSine((a - 8.3) / 2.3);
    const wR = easeInOutSine((a - 12.0) / 1.25);
    const wF = t >= 16 ? easeInOutSine((t - 16.35) / 1.15) : 0;

    // 비행 궤적
    const tau = Math.max(0, t - 16.55);
    const crouch = t >= 16 ? -0.35 * Math.sin(Math.PI * clamp((t - 16.0) / 0.6)) : 0;
    const root = this.root.set(0.4, 3.2 + crouch, -0.4)
      .addScaledVector(UP, 5.4 * tau * tau + 1.8 * tau)
      .addScaledVector(SUN_AZ, 2.2 * tau * tau);
    const bd = SUN_AZ.clone().multiplyScalar(0.7).addScaledVector(UP, 0.72).normalize();
    if (wF > 0) {
      const v = this._v;
      for (let i = 0; i < M; i++) {
        const s = this.sArr[i];
        const d = s * L * 0.95;
        v.copy(root).addScaledVector(bd, 6.5 - d).addScaledVector(UP, -0.0045 * d * d);
        v.addScaledVector(SUN_RIGHT, Math.sin(d * 0.3 - a * 3.6) * 1.1 * smoothstep(0.12, 0.6, s));
        v.toArray(this.fly, i * 3);
      }
    }
    // 자세 혼합
    const br = Math.sin((2 * Math.PI * a) / 4.0);
    const breathAmp = 1 - smoothstep(8.5, 11, a) * 0.7;
    for (let i = 0; i < M; i++) {
      const k = i * 3;
      let x = this.curl[k], y = this.curl[k + 1], z = this.curl[k + 2];
      if (wA > 0) { x = lerp(x, this.alert[k], wA); y = lerp(y, this.alert[k + 1], wA); z = lerp(z, this.alert[k + 2], wA); }
      if (wR > 0) { x = lerp(x, this.rear[k], wR); y = lerp(y, this.rear[k + 1], wR); z = lerp(z, this.rear[k + 2], wR); }
      const s = this.sArr[i];
      if (wF > 0) {
        const wf = easeInOutSine((t - 16.35 - s * 0.9) / 1.1); // 꼬리는 늦게 땅을 떠남
        x = lerp(x, this.fly[k], wf); y = lerp(y, this.fly[k + 1], wf); z = lerp(z, this.fly[k + 2], wf);
      }
      const chest = smoothstep(0.08, 0.22, s) * smoothstep(0.62, 0.38, s);
      y += br * 0.2 * chest * breathAmp * (1 - wF);
      P[i].set(x, y, z);
      this.r[i] = this.rRest[i] * (1 + br * 0.075 * chest * breathAmp);
    }
    // 방향 혼합
    const facing = new THREE.Vector3(0, 0, 0).add(this.facingAlert).lerp(this.facingRear, wR).lerp(SUN_AZ, wF).normalize();
    for (let i = 0; i < M; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(M - 1, i + 1);
      T[i].subVectors(P[i1], P[i0]).normalize();
    }
    const ref = this._v;
    for (let i = 0; i < M; i++) {
      const w = smoothstep(0.55, 0.92, Math.abs(T[i].dot(UP)));
      ref.copy(UP).multiplyScalar(1 - w).addScaledVector(facing, -w);
      N[i].copy(ref).addScaledVector(T[i], -ref.dot(T[i])).normalize();
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < M - 1; i++) N[i].add(N[i - 1]).add(N[i + 1]);
      for (let i = 0; i < M; i++) N[i].addScaledVector(T[i], -N[i].dot(T[i])).normalize();
    }
    for (let i = 0; i < M; i++) B[i].crossVectors(T[i], N[i]);

    // 몸통 정점
    const pos = this.bPos, nrm = this.bNrm;
    for (let i = 0; i < M; i++) {
      const r = this.r[i];
      const p = P[i], n = N[i], b = B[i];
      for (let j = 0; j <= RS; j++) {
        const ph = (j / RS) * Math.PI * 2;
        const c = Math.cos(ph), s = Math.sin(ph);
        const rh = r * (c > 0 ? 0.9 : 0.76), rw = r;
        const k = (i * (RS + 1) + j) * 3;
        pos[k] = p.x + n.x * c * rh + b.x * s * rw;
        pos[k + 1] = p.y + n.y * c * rh + b.y * s * rw;
        pos[k + 2] = p.z + n.z * c * rh + b.z * s * rw;
        let nx = n.x * c / rh + b.x * s / rw, ny = n.y * c / rh + b.y * s / rw, nz = n.z * c / rh + b.z * s / rw;
        const l = Math.hypot(nx, ny, nz);
        nrm[k] = nx / l; nrm[k + 1] = ny / l; nrm[k + 2] = nz / l;
      }
    }
    this.bodyGeo.attributes.position.needsUpdate = true;
    this.bodyGeo.attributes.normal.needsUpdate = true;

    // 가시
    const q = this._q, m4 = this._m4;
    const sc = new THREE.Vector3(), dir = new THREE.Vector3(), sp = new THREE.Vector3();
    for (let k = 0; k < this.spikeS.length; k++) {
      const i = Math.round(this.spikeS[k] * (M - 1));
      const r = this.r[i];
      sp.copy(P[i]).addScaledVector(N[i], r * 0.84);
      dir.copy(N[i]).multiplyScalar(0.7).addScaledVector(T[i], 0.7).normalize();
      q.setFromUnitVectors(UP, dir);
      const h = 0.18 + 0.62 * r;
      sc.set(r * 0.28, h, r * 0.28);
      m4.compose(sp, q, sc);
      this.spikes.setMatrixAt(k, m4);
    }
    this.spikes.instanceMatrix.needsUpdate = true;

    // 머리
    const hd = new THREE.Vector3().subVectors(P[0], P[3]).normalize(); // curl: 목 접선
    hd.lerp(this.hdAlert, wA).lerp(this.hdRear, wR);
    if (wF > 0) hd.lerp(bd.clone().addScaledVector(UP, 0.3).normalize(), wF);
    hd.normalize();
    const hw = smoothstep(0.55, 0.92, Math.abs(hd.dot(UP)));
    const hr = UP.clone().multiplyScalar(1 - hw).addScaledVector(facing, -hw);
    const hy = hr.addScaledVector(hd, -hr.dot(hd)).normalize();
    const hx = new THREE.Vector3().crossVectors(hy, hd);
    this.head.position.copy(P[0]).addScaledVector(hd, -0.15);
    this.head.quaternion.setFromRotationMatrix(m4.makeBasis(hx, hy, hd));

    // 눈: 6.5초에 뜨고 동공이 좁아짐
    const open = easeOutCubic((a - 6.5) / 0.38);
    const pupil = 1 - easeInOutSine((a - 6.8) / 0.75) * 0.86;
    this.eyeMat.uniforms.uPupil.value = open > 0 ? pupil : 1;
    this.eyeMat.uniforms.uGlow.value = 0.08 + 0.32 * open;
    for (const e of this.eyes) {
      e.up.rotation.x = lerp(0.04, -1.22, open);
      e.lo.rotation.x = lerp(-0.04, 0.72, open);
    }
    this.eyeOpen = open;

    // 날개
    const fSpread = a < 12 ? 0.04 * wA : springOvershoot((a - 12.1) / 1.4);
    let psi = lerp(0, 0.55, wR);
    psi = lerp(psi, 0.05, wF);
    let phi = 0.3 * clamp(fSpread, 0, 1.1) * (1 - wF);
    let fEff = fSpread;
    if (t >= 16) {
      const A = smoothstep(16, 16.5, t) * (1 + 0.3 * Math.exp(-Math.pow((t - 18.35) / 0.3, 2)));
      const ph = 2 * Math.PI * (t - 16) / 1.0;
      phi = 0.3 + A * (0.75 * Math.cos(ph) - 0.1);
      fEff = 1 - 0.22 * A * Math.max(0, -Math.sin(ph));
    }
    const iS = Math.round(0.24 * (M - 1));
    const attach = [0.3, 0.38, 0.47].map((s) => Math.round(s * (M - 1)));
    for (const w of this.wings) {
      const side = B[iS].clone().multiplyScalar(w.side);
      const F = T[iS].clone().negate();
      const r = this.r[iS];
      const S = P[iS].clone().addScaledVector(N[iS], r * 0.55).addScaledVector(side, r * 0.62);
      const bodyPts = attach.map((i) => P[i].clone().addScaledVector(N[i], this.r[i] * 0.35).addScaledVector(side, this.r[i] * 0.7));
      w.update(S, side, N[iS], F, fEff, psi, phi, bodyPts);
    }
    this.chest = P[Math.round(0.25 * (M - 1))];
  }

  /** 눈 월드 위치 (side: -1 왼쪽, 1 오른쪽) */
  eyeWorld(side, out = new THREE.Vector3()) {
    const e = this.eyes.find((x) => x.side === side);
    this.group.updateMatrixWorld(true);
    return e.pivot.getWorldPosition(out);
  }
  headBasis() {
    this.group.updateMatrixWorld(true);
    const m = this.head.matrixWorld;
    return {
      pos: new THREE.Vector3().setFromMatrixPosition(m),
      x: new THREE.Vector3().setFromMatrixColumn(m, 0).normalize(),
      y: new THREE.Vector3().setFromMatrixColumn(m, 1).normalize(),
      z: new THREE.Vector3().setFromMatrixColumn(m, 2).normalize(),
    };
  }
  setSunView(camera) {
    this.shared.uSunDirV.value.copy(G.uSunDir.value).transformDirection(camera.matrixWorldInverse);
  }
}
