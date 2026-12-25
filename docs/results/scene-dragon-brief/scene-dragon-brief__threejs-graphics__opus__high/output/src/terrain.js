// Summit spire + distant massifs, one continuous polar-grid heightfield that runs
// beneath the cloud sea out to 12 km. Strata terraces give ledges for slope-driven snow.
import * as THREE from 'three';
import { fbm2, ridged3, smoothstep, mix } from './noise.js';
import { ATMO_GLSL, HAZE_GLSL } from './atmosphere.js';

export const PLATFORM_Y = 222;
let SEED = 7;
export function setTerrainSeed(s) { SEED = s; }

// Massif table: x, z, peak height above deck (m), radius, elongation angle
const MASSIFS = [
  [5200, -5000, 470, 1150, 0.4], [-3200, -8600, 640, 1500, 1.1], [6600, -9400, 380, 1050, 2.0],
  [-7200, -3600, 300, 1000, 0.7], [8200, 1400, 240, 900, 1.6], [-4700, 5600, 400, 1250, 2.5],
  [2100, 7300, 300, 950, 0.2], [4300, -2700, 150, 520, 1.3], [-1900, -3300, 110, 450, 2.2],
];

function smax(a, b, k) {
  const h = Math.min(1, Math.max(0, 0.5 + (0.5 * (a - b)) / k));
  return mix(b, a, h) + k * h * (1 - h);
}

function massif(x, z, m, idx) {
  const [mx, mz, H, R, rot] = m;
  let dx = x - mx, dz = z - mz;
  const c = Math.cos(rot), s = Math.sin(rot);
  const ux = (dx * c - dz * s) / 1.0, uz = (dx * s + dz * c) / 1.7;
  const rr = Math.hypot(ux, uz);
  if (rr > R * 4.5) return -900;
  const sh = SEED * 13 + idx * 101;
  const wx = ux + 0.35 * R * fbm2(ux / R, uz / R, sh, 3);
  const wz = uz + 0.35 * R * fbm2(ux / R + 4.1, uz / R - 2.7, sh + 7, 3);
  const r2 = Math.hypot(wx, wz);
  let h = (H + 650) * Math.exp(-Math.pow(r2 / R, 0.95)) - 650;
  h += 0.7 * (H + 250) * (ridged3(wx / (R * 0.55), wz / (R * 0.55), idx * 3.7, sh + 3, 5) - 0.4) * Math.exp(-r2 / (1.4 * R));
  return h;
}

export function heightAt(x, z) {
  const S = SEED;
  const r = Math.hypot(x, z);
  const wa = 80 * smoothstep(20, 260, r);
  const wx = x + wa * fbm2(x / 420, z / 420, S + 11, 3);
  const wz = z + wa * fbm2(x / 420 + 5.2, z / 420 - 1.3, S + 12, 3);
  const rr = Math.hypot(wx, wz);
  const xr = Math.max(rr - 14, 0);
  let h = xr < 470 ? PLATFORM_Y - 1.5 * xr + 0.0016 * xr * xr : PLATFORM_Y - 351.6 - 0.08 * (xr - 470);
  h = Math.max(-650, h);
  if (rr < 4000) {
    const ang = Math.atan2(wz, wx);
    const rid = ridged3(Math.cos(ang) * 2.6, Math.sin(ang) * 2.6, rr / 380, S + 21, 4);
    h += 165 * (rid - 0.35) * smoothstep(24, 115, rr) * Math.exp(-rr / 900);
    h += 34 * fbm2(x / 170, z / 170, S + 31, 5) * smoothstep(22, 90, rr);
    h += 8 * (ridged3(x / 55, z / 55, 7.7, S + 33, 4) - 0.45) * smoothstep(24, 60, r);
    // bedding planes: soft terraces (flat ledges + steep risers)
    const step = 10.5, tt = h / step, fl = Math.floor(tt), fr = tt - fl;
    const terr = (fl + smoothstep(0.45, 0.95, fr)) * step;
    h = mix(h, terr, 0.35 * smoothstep(30, 70, rr));
    h += 2.6 * fbm2(x / 21, z / 21, S + 41, 3) * smoothstep(16, 40, r);
  }
  // summit platform where the dragon sleeps; rocky lip around it
  const pf = smoothstep(23, 12.5, r);
  const plat = PLATFORM_Y + 0.28 * fbm2(x / 7, z / 7, S + 51, 2) - 0.004 * r * r;
  h = mix(h, plat, pf);
  const lip = smoothstep(11, 15, r) * smoothstep(24, 17, r);
  h += lip * 2.2 * Math.max(0, ridged3(x / 9, z / 9, 1.3, S + 61, 3) - 0.35);
  for (let i = 0; i < MASSIFS.length; i++) h = smax(h, massif(x, z, MASSIFS[i], i), 140);
  return Math.max(h, -700 + 40 * fbm2(x / 2000, z / 2000, S + 71, 3));
}

const TERRAIN_GLSL_COMMON = /* glsl */ `
float th13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float tvn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(th13(i), th13(i+vec3(1,0,0)), f.x), mix(th13(i+vec3(0,1,0)), th13(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(th13(i+vec3(0,0,1)), th13(i+vec3(1,0,1)), f.x), mix(th13(i+vec3(0,1,1)), th13(i+vec3(1,1,1)), f.x), f.y), f.z); }
float tfbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * tvn(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
`;

export function makeTerrainMaterial(shared) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.tSkyLUT = shared.tSkyLUT;
    sh.uniforms.uHazeBeta = shared.uHazeBeta;
    sh.uniforms.uDebug = shared.uDebug;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed,1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform int uDebug;\n' + ATMO_GLSL + HAZE_GLSL + TERRAIN_GLSL_COMMON)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float camDist = length(vViewPosition);
        float n1 = tfbm(vWP * 0.035);
        float n2 = tfbm(vWP * 0.31);
        float band = tvn(vec3(vWP.y * 0.22, n1 * 3.0, 0.0));
        vec3 rock = mix(vec3(0.075, 0.072, 0.07), vec3(0.19, 0.17, 0.15), n1);
        rock *= 0.72 + 0.5 * n2;
        rock = mix(rock, rock * vec3(1.15, 1.05, 0.92), band * 0.6);
        float slope = normalize(vWN).y;
        float snowMask = smoothstep(0.6, 0.8, slope + (n2 - 0.5) * 0.3 + (n1 - 0.5) * 0.2) * smoothstep(-120.0, 60.0, vWP.y);
        diffuseColor.rgb = mix(rock, vec3(0.86, 0.88, 0.92), snowMask);
      `)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(0.88, 0.62, snowMask);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          float fadeB = 1.0 - smoothstep(60.0, 600.0, camDist);
          float hb = (tfbm(vWP * 0.9) * 0.6 + n2 * 0.4) * mix(0.55, 0.12, snowMask);
          vec3 pv = -vViewPosition;
          vec3 dpx = dFdx(pv), dpy = dFdy(pv);
          float dhx = dFdx(hb), dhy = dFdy(hb);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
          float det = dot(dpx, r1);
          vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
          normal = normalize(mix(normal, normalize(abs(det) * normal - grad), fadeB));
        }
      `)
      .replace('#include <fog_fragment>', `
        { vec3 wdir = normalize(transpose(mat3(viewMatrix)) * (-vViewPosition));
          if (uDebug != 2) gl_FragColor.rgb = applyHaze(gl_FragColor.rgb, wdir, length(vViewPosition)); }
      `);
  };
  return mat;
}

export function buildTerrain(shared, quality = 1) {
  const NR = Math.round(400 * quality), NS = Math.round(640 * quality), RMAX = 12000;
  const verts = new Float32Array((NR + 1) * NS * 3);
  let o = 0;
  for (let i = 0; i <= NR; i++) {
    const r = RMAX * Math.pow(i / NR, 2.6);
    for (let j = 0; j < NS; j++) {
      const a = (j / NS) * Math.PI * 2 + (i % 2) * (Math.PI / NS);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      verts[o++] = x; verts[o++] = heightAt(x, z); verts[o++] = z;
    }
  }
  const idx = new Uint32Array(NR * NS * 6);
  o = 0;
  for (let i = 0; i < NR; i++)
    for (let j = 0; j < NS; j++) {
      const a = i * NS + j, b = i * NS + ((j + 1) % NS), c = (i + 1) * NS + j, d = (i + 1) * NS + ((j + 1) % NS);
      idx[o++] = a; idx[o++] = c; idx[o++] = b;
      idx[o++] = b; idx[o++] = c; idx[o++] = d;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, makeTerrainMaterial(shared));
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

// Coarse heightmap used by the cloud march for terrain shadows on the cloud sea.
export function buildHeightTexture(size = 320, extent = 16000) {
  const data = new Uint8Array(size * size);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size - 0.5) * extent, z = ((j + 0.5) / size - 0.5) * extent;
      const h = heightAt(x, z);
      data[j * size + i] = Math.max(0, Math.min(255, Math.round(((h + 700) / 1100) * 255)));
    }
  const tex = new THREE.DataTexture(data, size, size, THREE.RedFormat, THREE.UnsignedByteType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
