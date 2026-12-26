// Eunhasu, the river of stars flowing beneath the bridge toward the viewer (+z).
import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { rng, gauss, RIVER_Y } from './util.js';

export const FLOW = 1.7; // m/s
const CENTER_GLSL = /* glsl */ `
float riverCenter(float z){ float far = smoothstep(20.0, -260.0, z); return far * (16.0 * sin(z * 0.0065 + 0.4) - 6.2); }
`;
const riverCenter = (z) => {
  const t = Math.min(1, Math.max(0, (20 - z) / 280));
  const far = t * t * (3 - 2 * t);
  return far * (16 * Math.sin(z * 0.0065 + 0.4) - 6.2);
};

export function createRiver(U) {
  const group = new THREE.Group();

  // ---- Nebula sheet (additive) ----
  const geo = new THREE.PlaneGeometry(260, 1300, 1, 1);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, RIVER_Y, -520);
  const sheet = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: U.uTime, uMeet: U.uMeet },
      vertexShader: /* glsl */ `
        varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uMeet; varying vec3 vW;
        ${NOISE}
        ${CENTER_GLSL}
        void main(){
          float z = vW.z;
          float x = vW.x - riverCenter(z);
          float fz = z - uTime * ${FLOW.toFixed(2)};
          float hw = 15.0 + 4.0 * sin(z * 0.013) + 6.0 * smoothstep(0.0, -400.0, z);
          float dist = length(vW - cameraPosition);
          // fade high frequencies with distance (grazing view would shimmer)
          float lod = clamp(dist / 260.0, 0.0, 1.0);
          vec2 p = vec2(x * 0.075, fz * 0.03);
          vec2 warp = vec2(fbm2(p * 0.7 + 3.0), fbm2(p * 0.7 - 5.0));
          float n = fbm2(p + warp * 1.4);
          float fine = mix(fbm2(p * 3.3 + warp * 2.0), 0.5, lod);
          float wobble = 0.22 * (n - 0.5) * hw;
          float prof = exp(-pow(abs(x + wobble) / hw, 2.2));
          float dens = prof * (0.15 + 1.1 * n * n * 1.6) * (0.7 + 0.6 * fine);
          // dark dust lanes like the real Milky Way
          float lane = smoothstep(0.5, 0.75, fbm2(vec2(x * 0.11, fz * 0.018) + warp)) * smoothstep(0.9, 0.2, abs(x) / hw);
          dens *= 1.0 - 0.75 * lane;
          vec3 c = mix(vec3(0.07, 0.12, 0.42), vec3(0.32, 0.55, 1.0), smoothstep(0.15, 0.7, dens));
          c = mix(c, vec3(0.85, 0.90, 1.0), smoothstep(0.6, 1.05, dens));
          c = mix(c, vec3(1.0, 0.78, 0.50), smoothstep(0.85, 1.3, dens) * 0.55);
          vec3 col = c * dens * 0.28;
          // violet fringe outside the main current
          col += vec3(0.10, 0.05, 0.22) * exp(-pow(abs(x) / (hw * 1.9), 2.0)) * (0.4 + n) * 0.16;
          // glittering current (sparkle cells)
          vec2 cell = vec2(x * 1.6, fz * 1.6);
          float h = hash12(floor(cell));
          float sp = step(0.93, h) * smoothstep(0.35, 0.0, length(fract(cell) - 0.5)) * (0.5 + 0.5 * sin(uTime * 3.0 + h * 60.0));
          col += vec3(0.9, 0.95, 1.0) * sp * prof * (1.0 - lod) * 0.9;
          // distance: merge into the horizon glow
          float far = smoothstep(150.0, 1000.0, dist);
          col = mix(col, vec3(0.16, 0.24, 0.55) * prof * 0.16, far);
          col *= 1.0 + 0.2 * uMeet;
          // soft edges of the sheet
          col *= smoothstep(130.0, 90.0, abs(vW.x)) * smoothstep(130.0, 60.0, vW.z);
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  );
  sheet.renderOrder = -5;
  group.add(sheet);

  // ---- Volumetric star stream (points flowing with the current) ----
  const r = rng(23);
  const N = 30000, Z0 = -680, ZL = 820;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), siz = new Float32Array(N), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const z = Z0 + r() * ZL;
    const hw = 13 + 7 * Math.max(0, Math.min(1, -z / 400));
    let x = gauss(r) * hw * 0.55;
    if (r() < 0.15) x = gauss(r) * hw * 1.2;
    const y = RIVER_Y + gauss(r) * 0.8 + (r() < 0.1 ? r() * 3 : 0);
    pos.set([x, y, z], i * 3);
    const m = Math.pow(r(), 4);
    siz[i] = 0.035 + m * 0.16;
    const t = r();
    const c = t < 0.15 ? [1.0, 0.8, 0.55] : t < 0.6 ? [0.85, 0.92, 1.0] : [0.55, 0.72, 1.0];
    const b = 0.35 + m * 2.2;
    col.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
    ph[i] = r() * 100;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
  g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const pts = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      uniforms: { uTime: U.uTime, uScale: U.uScale },
      vertexShader: /* glsl */ `
        uniform float uTime, uScale; attribute float aSize, aPh; varying vec3 vC; varying float vA;
        ${CENTER_GLSL}
        void main(){
          vec3 p = position;
          p.z = ${Z0.toFixed(1)} + mod(p.z - ${Z0.toFixed(1)} + uTime * ${FLOW.toFixed(2)}, ${ZL.toFixed(1)});
          p.x += riverCenter(p.z);
          p.y += 0.25 * sin(p.z * 0.08 + aPh);
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float px = aSize * uScale / max(0.1, -mv.z);
          vA = clamp(px, 0.0, 1.0) * smoothstep(1100.0, 300.0, -mv.z);
          float tw = 0.65 + 0.35 * sin(uTime * (2.0 + fract(aPh) * 3.0) + aPh);
          vC = color * tw;
          gl_PointSize = clamp(px, 1.0, 9.0) * 2.0;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vC; varying float vA;
        void main(){ vec2 c = gl_PointCoord - 0.5; float r2 = dot(c,c) * 4.0;
          float a = exp(-r2 * 7.0) + 0.12 * exp(-r2 * 2.0);
          gl_FragColor = vec4(vC * a * vA, 1.0); }`,
    })
  );
  pts.frustumCulled = false;
  pts.renderOrder = -4;
  group.add(pts);

  return { group, update() {} };
}

export { riverCenter };
