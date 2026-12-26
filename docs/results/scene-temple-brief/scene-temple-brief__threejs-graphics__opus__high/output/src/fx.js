// Participating-media and fire effects. Each is world-space, deterministic in loop time, and
// owned by one light: canopy shafts and the skylight beam follow the shared sun vector, dust
// is lit by the shafts / beam / torch that actually pass through it, flames drive point lights.
import * as THREE from 'three';
import { PARAMS } from './config.js';
import { G } from './materials.js';
import { RNG } from './rng.js';

const TONE = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
const NOISE = `
float h13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h13(i), h13(i+vec3(1,0,0)), f.x), mix(h13(i+vec3(0,1,0)), h13(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h13(i+vec3(0,0,1)), h13(i+vec3(1,0,1)), f.x), mix(h13(i+vec3(0,1,1)), h13(i+vec3(1,1,1)), f.x), f.y), f.z); }
`;

// ---------------------------------------------------------------- volumetric light slabs
function shaftMaterial({ strength, color, camNear = 1.2, camFar = 4.0, topFade = 0.55 }) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uTime: G.uTime, uStrength: { value: strength }, uColor: { value: new THREE.Vector3(...color) }, uCamNear: { value: camNear }, uCamFar: { value: camFar }, uTopFade: { value: topFade } },
    vertexShader: `varying vec3 vW; varying vec3 vN; varying float vAlong;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vAlong = uv.y;
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime, uStrength, uCamNear, uCamFar, uTopFade; uniform vec3 uColor; varying vec3 vW; varying vec3 vN; varying float vAlong;
      ${NOISE}
      void main(){
        vec3 V = normalize(cameraPosition - vW);
        float facing = abs(dot(normalize(vN), V));
        float core = pow(facing, 2.2);
        float ends = smoothstep(0.0, 0.05, vAlong) * (1.0 - smoothstep(uTopFade, 1.0, vAlong));
        float n = vn(vec3(vW.x * 0.9, vW.y * 0.35 - uTime * 0.12, vW.z * 0.9)) * 0.7 + vn(vW * 2.7 + uTime * 0.05) * 0.3;
        float d = length(cameraPosition - vW);
        float camFade = smoothstep(uCamNear, uCamFar, d);
        float a = core * ends * (0.45 + 0.9 * n) * camFade * uStrength;
        gl_FragColor = vec4(uColor * a, 1.0);
        ${TONE}
      }`,
  });
}

export function buildShafts() {
  const group = new THREE.Group();
  const S = new THREE.Vector3(...PARAMS.sun.dir);
  const mat = shaftMaterial({ strength: PARAMS.shafts.strength, color: PARAMS.sun.color });
  const L = 42;
  for (const s of PARAMS.shafts.list) {
    const g = new THREE.CylinderGeometry(s.r, s.r, L, 20, 1, true);
    g.translate(0, L / 2, 0);
    const m = new THREE.Mesh(g, mat);
    m.position.set(...s.p);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), S);
    m.renderOrder = 5;
    m.frustumCulled = false;
    group.add(m);
  }
  group.name = 'sun-shafts';
  return group;
}

export function buildBeam(top, target) {
  const dir = new THREE.Vector3().subVectors(target, top);
  const S = new THREE.Vector3(...PARAMS.sun.dir);
  // extend from skylight to chamber floor along the sun vector
  const len = (top.y - (-2.8)) / S.y;
  const g = new THREE.CylinderGeometry(0.62, 2.0, len, 28, 1, true);
  g.translate(0, -len / 2, 0);
  // uv.y: 1 at top → 0 at the floor; matches shaft convention (0 = ground)
  const mat = shaftMaterial({ strength: PARAMS.beam.hazeStrength, color: [1.0, 0.9, 0.72], camNear: 0.6, camFar: 2.5, topFade: 0.93 });
  const m = new THREE.Mesh(g, mat);
  m.position.copy(top);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), S); // local −Y points down the sun ray
  m.renderOrder = 6;
  m.name = 'skylight-beam';
  return { mesh: m, len, dir: S.clone().negate(), origin: top.clone() };
}

// ---------------------------------------------------------------- dust motes
export function buildDust(rng, beam) {
  const pts = [], seeds = [], lit = [];
  const S = new THREE.Vector3(...PARAMS.sun.dir);
  const inShaft = (p) => {
    let best = 0;
    for (const s of PARAMS.shafts.list) {
      const d = p.clone().sub(new THREE.Vector3(...s.p));
      const t = d.dot(S);
      if (t < 0) continue;
      const perp = d.addScaledVector(S, -t).length();
      best = Math.max(best, 1 - THREE.MathUtils.smoothstep(perp, s.r * 0.5, s.r * 1.05));
    }
    return best;
  };
  const add = (n, x0, x1, y0, y1, z0, z1) => {
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3(rng.range(x0, x1), rng.range(y0, y1), rng.range(z0, z1));
      pts.push(p.x, p.y, p.z); seeds.push(rng.next()); lit.push(inShaft(p));
    }
  };
  add(3500, -9, 9, 0.2, 10, -1, 34);
  add(1600, -1.7, 1.7, 2.1, 7.0, -16, 0.5);
  add(700, -1.5, 1.5, -2.6, 6.0, -26, -16);
  add(3200, -8.8, 8.8, -2.7, 6.8, -44, -26);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
  g.setAttribute('aLit', new THREE.Float32BufferAttribute(lit, 1));
  const uniforms = {
    uTime: G.uTime,
    uSun: { value: new THREE.Vector3(...PARAMS.sun.color) },
    uTorchPos: { value: new THREE.Vector3() }, uTorchI: { value: 0 }, uTorchCol: { value: new THREE.Vector3(...PARAMS.torch.color) },
    uBeamO: { value: beam.origin }, uBeamD: { value: beam.dir }, uBeamLen: { value: beam.len },
    uFire: { value: 0 }, uPx: { value: 600 },
  };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms,
    vertexShader: `attribute float aSeed; attribute float aLit;
      uniform float uTime, uTorchI, uBeamLen, uFire, uPx; uniform vec3 uSun, uTorchPos, uTorchCol, uBeamO, uBeamD;
      varying vec3 vCol; varying float vA;
      void main(){
        float s = aSeed * 6.2831;
        vec3 p = position + vec3(sin(uTime * 0.314 + s) * 0.35, sin(uTime * 0.628 + s * 2.0) * 0.12 + fract(uTime * 0.01 + aSeed) * 0.0, cos(uTime * 0.314 + s * 1.7) * 0.35);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = max(-mv.z, 0.05);
        float size = 0.012 * uPx / d;
        float cs = clamp(size, 1.4, 5.0);
        gl_PointSize = cs;
        float energy = (size * size) / (cs * cs);
        vec3 rel = p - uBeamO; float t = dot(rel, uBeamD);
        float rr = mix(0.62, 2.0, clamp(t / uBeamLen, 0.0, 1.0));
        float beam = (1.0 - smoothstep(rr * 0.55, rr, length(rel - uBeamD * t))) * step(0.0, t) * step(t, uBeamLen);
        vec3 dt = p - uTorchPos;
        float torch = uTorchI / (1.0 + dot(dt, dt) * 1.5);
        float twinkle = 0.6 + 0.4 * sin(uTime * 3.1 + s * 5.0);
        vCol = (uSun * (aLit * 7.0 + beam * 9.0) + uTorchCol * torch * 0.9 + vec3(1.0, 0.55, 0.2) * uFire * 0.35 * step(p.z, -26.0)) * twinkle;
        vA = energy * smoothstep(0.12, 0.6, d);
      }`,
    fragmentShader: `varying vec3 vCol; varying float vA;
      void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, r) * vA;
        gl_FragColor = vec4(vCol * a * 0.06, 1.0); ${TONE} }`,
  });
  const pts3 = new THREE.Points(g, mat);
  pts3.frustumCulled = false; pts3.renderOrder = 7; pts3.name = 'dust';
  return { points: pts3, uniforms };
}

// ---------------------------------------------------------------- ceiling dust fall + pebbles
export function buildDustFall(rng, stoneMat) {
  const { t: T0, crack } = PARAMS.dustEvent;
  const N = 3200;
  const seeds = [], pos = [];
  for (let i = 0; i < N; i++) { seeds.push(rng.next(), rng.next(), rng.next()); pos.push(0, 0, 0); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(seeds, 3));
  const uniforms = { uTime: G.uTime, uT0: { value: T0 }, uCrack: { value: new THREE.Vector3(...crack) }, uTorchPos: { value: new THREE.Vector3() }, uTorchI: { value: 0 }, uPx: { value: 600 } };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: `attribute vec3 aS; uniform float uTime, uT0, uTorchI, uPx; uniform vec3 uCrack, uTorchPos; varying float vA; varying vec3 vC;
      void main(){
        float delay = aS.x * aS.x * 1.6;
        float age = uTime - uT0 - delay;
        float g = 9.8 * 0.45;                            // drag-limited grains
        float H = uCrack.y - 2.03;
        float tHit = sqrt(2.0 * H / g);
        float a = clamp(age, 0.0, tHit);
        float ang = aS.y * 6.2831;
        vec2 dir = vec2(cos(ang), sin(ang));
        float spread = 0.06 + 0.1 * a + 0.05 * aS.z;
        vec3 p = uCrack + vec3(dir.x * spread * (0.4 + aS.z), -0.5 * g * a * a, dir.y * spread * (0.4 + aS.z) * 1.6);
        // impact puff: grains that land roll outward and hang as a low dust skirt
        float after = max(age - tHit, 0.0);
        float r2 = 0.7 * sqrt(after) * (0.3 + aS.z);
        p.xz += dir * r2;
        p.y += after > 0.0 ? 0.22 * sqrt(after) * aS.x : 0.0;
        float alive = step(0.0, age) * (1.0 - smoothstep(0.4, 1.8, after));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = max(-mv.z, 0.05);
        float size = 0.01 * uPx / d; float cs = clamp(size, 1.0, 2.5);
        gl_PointSize = cs;
        vec3 dt = p - uTorchPos;
        vC = vec3(0.95, 0.7, 0.45) * (uTorchI * 1.6 / (1.0 + dot(dt, dt) * 0.6) + 0.02);
        vA = alive * (size * size) / (cs * cs);
      }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * smoothstep(0.5, 0.1, r) * vA * 0.6, 1.0); ${TONE} }`,
  });
  const points = new THREE.Points(g, mat);
  points.frustumCulled = false; points.renderOrder = 8; points.name = 'dust-fall';

  // pebbles: ballistic fall, one damped bounce, then rest (rigid, never sliding)
  const NP = 9;
  const pebbles = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), stoneMat, NP);
  pebbles.name = 'pebbles';
  pebbles.frustumCulled = false; // instances move far from their initial bounds
  const P = [];
  for (let i = 0; i < NP; i++) P.push({ d: rng.range(0.05, 0.9), vx: rng.range(-0.5, 0.5), vz: rng.range(-0.6, 0.4), s: rng.range(0.025, 0.07), r: rng.range(0, 6) });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const update = (t) => {
    P.forEach((p, i) => {
      const age = t - T0 - p.d;
      let x = crack[0], y = crack[1] + 0.2, z = crack[2], spin = 0;
      if (age > 0) {
        const g9 = 9.8, h = crack[1] - 2.0 - p.s;
        const tHit = Math.sqrt((2 * h) / g9);
        const vHit = g9 * tHit, e2 = 0.28;
        let tt = age, yy;
        if (tt < tHit) yy = crack[1] - 0.5 * g9 * tt * tt;
        else {
          const tb = tt - tHit, v0 = vHit * e2, tUp = (2 * v0) / g9;
          yy = tb < tUp ? 2.0 + p.s + v0 * tb - 0.5 * g9 * tb * tb : 2.0 + p.s;
          tt = Math.min(tt, tHit + tUp);
        }
        x += p.vx * Math.min(tt, tHit + 0.3); z += p.vz * Math.min(tt, tHit + 0.3); y = yy; spin = Math.min(tt, tHit + 0.3) * 8;
      } else { y = 50; }
      e.set(p.r + spin, p.r * 2 + spin * 0.6, 0); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(p.s, p.s * 0.8, p.s * 1.1));
      pebbles.setMatrixAt(i, m4);
    });
    pebbles.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { points, pebbles, uniforms, update };
}

// ---------------------------------------------------------------- brazier fire
export function buildFire(braziers, seed) {
  const rng = new RNG(seed);
  const group = new THREE.Group();
  group.name = 'fire';
  const flames = [];
  const flameGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
  flameGeo.translate(0, 0.5, 0);
  braziers.forEach((b, i) => {
    for (let k = 0; k < 2; k++) {
      const u = { uTime: G.uTime, uSeed: { value: rng.range(0, 100) }, uLit: { value: 0 }, uI: { value: k ? 2.6 : 1.7 }, uW: { value: k ? 0.5 : 0.85 }, uH: { value: k ? 0.85 : 1.25 } };
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, side: THREE.DoubleSide,
        vertexShader: `uniform float uLit, uW, uH; varying vec2 vUv;
          void main(){
            vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            vec3 toCam = cameraPosition - c; toCam.y = 0.0; toCam = normalize(toCam);
            vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toCam));
            vec3 w = c + right * position.x * uW * (0.6 + 0.4 * uLit) + vec3(0.0, 1.0, 0.0) * position.y * uH * uLit;
            vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
        fragmentShader: `uniform float uTime, uSeed, uLit, uI; varying vec2 vUv;
          ${NOISE}
          void main(){
            float y = vUv.y; float x = (vUv.x - 0.5) * 2.0;
            float t = uTime * 2.6 + uSeed;
            float n = vn(vec3(x * 2.2, y * 3.4 - t, uSeed)) * 0.65 + vn(vec3(x * 5.0, y * 7.0 - t * 1.7, uSeed + 3.0)) * 0.35;
            float w = (1.0 - pow(y, 1.3)) * (0.55 + 0.45 * smoothstep(0.0, 0.22, y));
            float d = abs(x + (n - 0.5) * 0.7 * y) / max(w, 1e-3);
            float body = (1.0 - smoothstep(0.45, 1.0, d + (n - 0.5) * 0.5)) * smoothstep(0.0, 0.08, y);
            float heat = body * (1.0 - y * 0.85) * (0.55 + 0.9 * n);
            float k = clamp(heat * 1.5, 0.0, 1.0);
            vec3 col = mix(vec3(0.55, 0.07, 0.01), vec3(1.0, 0.42, 0.07), smoothstep(0.08, 0.55, k));
            col = mix(col, vec3(1.0, 0.82, 0.5), smoothstep(0.6, 1.0, k));
            gl_FragColor = vec4(col * heat * uI * uLit, 1.0);
            ${TONE}
          }`,
      });
      const m = new THREE.Mesh(flameGeo, mat);
      m.position.copy(b.pos).add(new THREE.Vector3(0, -0.04, 0));
      m.renderOrder = 9; m.frustumCulled = false;
      group.add(m);
      flames.push({ mesh: m, u, brazier: i });
    }
  });
  // embers rising from every bowl
  const NE = 60;
  const pos = [], sd = [];
  braziers.forEach((b, i) => { for (let k = 0; k < NE; k++) { pos.push(b.pos.x, b.pos.y, b.pos.z); sd.push(rng.next(), rng.next(), rng.next(), i); } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(sd, 4));
  const lit = new Float32Array(6);
  const eu = { uTime: G.uTime, uLit: { value: lit }, uPx: { value: 600 } };
  const em = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: eu,
    vertexShader: `attribute vec4 aS; uniform float uTime, uPx; uniform float uLit[6]; varying float vA;
      void main(){
        int bi = int(aS.w + 0.5);
        float L = 0.0;
        for (int i = 0; i < 6; i++) if (i == bi) L = uLit[i];
        float life = fract(uTime * (0.35 + aS.x * 0.4) + aS.y);
        vec3 p = position + vec3(sin(life * 9.0 + aS.z * 20.0) * 0.12 * life + (aS.z - 0.5) * 0.3, life * (1.4 + aS.x * 1.2), cos(life * 7.0 + aS.y * 20.0) * 0.12 * life + (aS.x - 0.5) * 0.3);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = max(-mv.z, 0.05);
        float size = 0.02 * uPx / d; float cs = clamp(size, 1.2, 4.0);
        gl_PointSize = cs;
        vA = L * (1.0 - life) * smoothstep(0.0, 0.08, life) * (size * size) / (cs * cs);
      }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.5, 0.15) * 6.0 * smoothstep(0.5, 0.0, r) * vA, 1.0); ${TONE} }`,
  });
  const embers = new THREE.Points(g, em);
  embers.frustumCulled = false; embers.renderOrder = 10;
  group.add(embers);
  return { group, flames, emberUniforms: eu, lit };
}

export function flicker(t, s) {
  return 1 + 0.09 * Math.sin(t * 13.1 + s) + 0.07 * Math.sin(t * 23.7 + s * 2.1) + 0.06 * Math.sin(t * 7.3 + s * 3.7) + 0.04 * Math.sin(t * 41.0 + s * 5.3);
}
