// Material system. Every lit surface shares one world-space light-transport rule:
//   skyVis(p)   — baked static visibility of sun & sky (1 outdoors, → 0 inside the sealed temple)
//   canopyOcc(p)— baked canopy density that darkens under-canopy sky fill
// Moss, wetness and stain fields derive from the same causes (light + moisture), so they agree.
import * as THREE from 'three';
import { PARAMS } from './config.js';

export const G = {
  uTime: { value: 0 },
  uDebug: { value: 0 },
  uSunDir: { value: new THREE.Vector3(...PARAMS.sun.dir) },
  uSunColor: { value: new THREE.Vector3(...PARAMS.sun.color) },
  uAmbFloor: { value: PARAMS.sky.ambientFloorInside },
  uCanopyTex: { value: null },
  uCanopyAmt: { value: PARAMS.sky.canopyOcclusion },
};

export const GLSL_COMMON = /* glsl */ `
uniform float uTime;
uniform int uDebug;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uAmbFloor;
uniform sampler2D uCanopyTex;
uniform float uCanopyAmt;
varying vec3 vWPos;
varying vec3 vWNrm;
float hash13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash13(i), hash13(i+vec3(1,0,0)), f.x), mix(hash13(i+vec3(0,1,0)), hash13(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i+vec3(0,0,1)), hash13(i+vec3(1,0,1)), f.x), mix(hash13(i+vec3(0,1,1)), hash13(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
float boxMask(vec3 p, vec3 mn, vec3 mx, float s){
  vec3 a = smoothstep(mn - s, mn + s, p) * (1.0 - smoothstep(mx - s, mx + s, p));
  return a.x * a.y * a.z;
}
// Static sun/sky visibility of the sealed interior (corridor ramps from the portal inward).
float skyVis(vec3 p){
  float corr = boxMask(p, vec3(-2.6, -9.0, -60.0), vec3(2.6, 7.75, 0.6), 0.22) * (1.0 - smoothstep(-4.0, -0.1, p.z));
  float room = boxMask(p, vec3(-9.8, -9.0, -60.0), vec3(9.8, 7.95, -21.0), 0.2);
  return 1.0 - max(corr, room);
}
float canopyOcc(vec3 p){
  vec2 uv = (p.xz - vec2(-64.0, -64.0)) / vec2(128.0, 136.0);
  float d = texture2D(uCanopyTex, uv).r;
  float below = 1.0 - smoothstep(12.0, 22.0, p.y);
  return 1.0 - uCanopyAmt * d * below;
}
`;

const VERT_WORLD = /* glsl */ `
{
  vec4 wp4 = vec4(transformed, 1.0);
  vec3 wn = objectNormal;
  #ifdef USE_INSTANCING
    wp4 = instanceMatrix * wp4;
    wn = mat3(instanceMatrix) * wn;
  #endif
  wp4 = modelMatrix * wp4;
  vWPos = wp4.xyz;
  vWNrm = normalize(mat3(modelMatrix) * wn);
}
`;

const LIGHTS_PATCHED = THREE.ShaderChunk.lights_fragment_begin
  .replace('getDirectionalLightInfo( directionalLight, directLight );',
    'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= sunVisF;')
  .replace('vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );',
    'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor ) * ambVisF;')
  .replace('irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );',
    'irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal ) * ambVisF;');

if ((LIGHTS_PATCHED.match(/sunVisF|ambVisF/g) || []).length < 3) {
  console.warn('[temple] lights chunk patch did not apply — check three.js version');
}

const BUMP = /* glsl */ `
{
  // Derivative bump from the procedural height field (screen-space, footprint-faded).
  vec3 dpdx = dFdx(-vViewPosition);
  vec3 dpdy = dFdy(-vViewPosition);
  float dhx = dFdx(hgt) * bumpScale;
  float dhy = dFdy(hgt) * bumpScale;
  vec3 R1 = cross(dpdy, normal);
  vec3 R2 = cross(normal, dpdx);
  float det = dot(dpdx, R1);
  vec3 grad = sign(det) * (dhx * R1 + dhy * R2);
  normal = normalize(abs(det) * normal - grad);
}
`;

// Fog in-scatter is lit air: only the outdoor part of a view ray into the sealed interior
// accumulates daylight haze (otherwise the dark portal fills with bright fog).
const FOG_PATCHED = /* glsl */ `
#ifdef USE_FOG
  float fd = vFogDepth;
  float insideW = 1.0 - skyVis(vWPos);
  if (cameraPosition.z > 0.0 && vWPos.z < 0.0) {
    float frac = clamp(cameraPosition.z / max(cameraPosition.z - vWPos.z, 1e-3), 0.0, 1.0);
    fd = mix(fd, fd * frac, insideW);
  }
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * fd * fd );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, fd );
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif
`;

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
/**
 * Patch a built-in PBR material with world varyings, shared light-transport rule and
 * optional procedural colour/roughness/height/emissive code. Materials whose injected code
 * is identical share one program (values differ only through uniforms).
 */
export function patch(mat, o = {}) {
  const key = 'tp' + hashStr([o.vertexPre, o.vertexBody, o.fragPre, o.color, o.rough, o.emissive, o.height ? 1 : 0].join('|'));
  const uniforms = o.uniforms || {};
  mat.userData.uniforms = uniforms;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, G, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + GLSL_COMMON + (o.vertexPre || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vertexBody || ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_WORLD);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_COMMON + (o.fragPre || ''))
      .replace('void main() {', 'void main() {\n  float dbgField = 0.0; float hgt = 0.0; float bumpScale = 0.0;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.color || '') +
        '\n if (uDebug == 1) { diffuseColor.rgb = vec3(0.42); }')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || '') +
        '\n if (uDebug == 1) { roughnessFactor = 0.85; }')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.height ? BUMP : '') +
        '\n if (uDebug == 1) { metalnessFactor = 0.0; }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emissive || '') +
        '\n if (uDebug == 1) { totalEmissiveRadiance = vec3(0.0); }')
      .replace('#include <lights_fragment_begin>',
        'float svF = skyVis(vWPos); float sunVisF = svF; float ambVisF = mix(uAmbFloor, 1.0, svF) * canopyOcc(vWPos);\n' + LIGHTS_PATCHED)
      .replace('#include <fog_fragment>', FOG_PATCHED)
      .replace('#include <opaque_fragment>', `
        if (uDebug == 2) outgoingLight = vec3(skyVis(vWPos));
        if (uDebug == 3) outgoingLight = vec3(dbgField);
        if (uDebug == 4) outgoingLight = vec3(canopyOcc(vWPos));
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

// ---------------------------------------------------------------- stone masonry
const STONE_COLOR = /* glsl */ `
  vec3 wn = normalize(vWNrm); vec3 an = abs(wn);
  vec2 uvp; float fs;
  if (an.y > max(an.x, an.z)) { uvp = vWPos.xz; fs = 1.0; }
  else if (an.x > an.z) { uvp = vWPos.zy; fs = 2.0; }
  else { uvp = vWPos.xy; fs = 3.0; }
  vec2 bs = (fs == 1.0) ? uSlab : uBlock;
  float row = floor(uvp.y / bs.y);
  float off = hash12(vec2(row, fs * 7.1 + uSeedS)) * bs.x;
  vec2 gq = vec2((uvp.x + off) / bs.x, uvp.y / bs.y);
  vec2 cell = floor(gq); vec2 f = fract(gq);
  float hb = hash12(cell + fs * 13.7 + uSeedS);
  vec2 ed = min(f, 1.0 - f) * bs;
  float edge = min(ed.x, ed.y);
  float fw = length(fwidth(vWPos));
  float detail = 1.0 - smoothstep(0.03, 0.12, fw);
  float groove = 1.0 - smoothstep(0.003, 0.016 + fw * 0.6, edge);
  float bevel = smoothstep(0.0, 0.035, edge);
  float n1 = fbm3(vWPos * 1.9 + uSeedS);
  float n2 = vnoise(vWPos * 8.0);
  // chipped corners: some blocks lose their arris
  float chip = smoothstep(0.58, 0.88, vnoise(vWPos * 3.3 + hb * 9.0)) * (1.0 - smoothstep(0.0, 0.12, edge));
  // each block face is dressed slightly out of plane and pitted
  vec2 tiltv = vec2(hash12(cell + 3.1), hash12(cell + 8.7)) - 0.5;
  float pits = smoothstep(0.7, 0.86, vnoise(vWPos * 31.0 + hb * 3.0)) * detail;
  hgt = bevel * 0.7 - chip * 0.7 + dot(f - 0.5, tiltv) * 0.9 + (n1 - 0.5) * 0.45 + (n2 - 0.5) * 0.14 - pits * 0.06;
  float carve = 0.0;
  if (uCarve > 0.5) {
    vec2 q = (f - 0.5) * 2.0;
    float d = max(abs(q.x), abs(q.y));
    float dc = length(q);
    float rings = 1.0 - smoothstep(0.14, 0.24, abs(fract(d * 2.4 + 0.15) - 0.5));
    float eye = 1.0 - smoothstep(0.10, 0.18, abs(dc - 0.32));
    float fret = (hb > 0.5) ? rings * step(d, 0.86) * step(0.2, abs(q.x - q.y * sign(hb - 0.75))) : max(eye, rings * step(0.55, d) * step(d, 0.86));
    carve = fret * detail;
    hgt -= carve * 0.7;
  }
  vec3 base = uStoneA * mix(0.74, 1.16, hb);
  base = mix(base, uStoneB, smoothstep(0.35, 0.8, n1) * 0.65);
  float streak = vnoise(vec3(vWPos.x * 3.0, vWPos.y * 0.22, vWPos.z * 3.0));
  base *= mix(1.0, 0.55, smoothstep(0.5, 0.85, streak) * (1.0 - an.y));
  base *= mix(1.0, 0.5, groove * detail);
  base *= 1.0 - carve * 0.38;
  base *= 1.0 - pits * 0.12 - chip * 0.15;
  float sv0 = skyVis(vWPos);
  // centuries of soot, seepage and grime in the sealed interior
  float grime = (1.0 - sv0) * (0.5 + 0.5 * fbm3(vWPos * vec3(0.9, 0.35, 0.9) + 7.0));
  base *= mix(1.0, 0.58, grime);
  base = mix(base, base * vec3(1.05, 0.95, 0.82), grime);
  float mossAmt = uMoss * sv0 * sv0;
  float mm = wn.y * 0.6 + (fbm3(vWPos * 0.55) - 0.5) * 1.5 + groove * 0.4 + (1.0 - bevel) * 0.15 + carve * 0.2 + 0.1;
  float moss = smoothstep(0.45, 0.78, mm) * mossAmt;
  vec3 mossCol = mix(vec3(0.035, 0.07, 0.012), vec3(0.09, 0.13, 0.025), n2);
  base = mix(base, mossCol, moss);
  // seeping wet floors in the chamber (cool, darker, glossier)
  float wet = (1.0 - sv0) * smoothstep(0.85, 0.97, wn.y) * smoothstep(0.38, 0.62, fbm3(vWPos * 0.45 + 3.0));
  base *= mix(1.0, 0.62, wet);
  diffuseColor.rgb = base;
  hgt = mix(hgt, hgt * 0.4 + 0.3, moss);
  bumpScale = uBump * detail;
  if (uDebug == 1) bumpScale = 0.0;
  dbgField = moss;
`;

const STONE_ROUGH = /* glsl */ `
  roughnessFactor = mix(0.82, 0.96, n2);
  roughnessFactor = mix(roughnessFactor, 1.0, moss);
  roughnessFactor = mix(roughnessFactor, 0.32, wet);
  roughnessFactor = mix(roughnessFactor, 1.0, groove);
`;

export function stoneMaterial({ block = [1.1, 0.55], slab = [1.2, 0.9], carve = false, moss = 1.0, bump = 0.035,
  colorA = [0.36, 0.33, 0.27], colorB = [0.27, 0.27, 0.22], seed = 0, side = THREE.FrontSide } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, side });
  return patch(mat, {
    key: 'stone' + (carve ? 'c' : ''),
    uniforms: {
      uBlock: { value: new THREE.Vector2(...block) },
      uSlab: { value: new THREE.Vector2(...slab) },
      uCarve: { value: carve ? 1 : 0 },
      uMoss: { value: moss },
      uBump: { value: bump },
      uSeedS: { value: seed },
      uStoneA: { value: new THREE.Vector3(...colorA) },
      uStoneB: { value: new THREE.Vector3(...colorB) },
    },
    fragPre: `uniform vec2 uBlock; uniform vec2 uSlab; uniform float uCarve; uniform float uMoss; uniform float uBump; uniform float uSeedS; uniform vec3 uStoneA; uniform vec3 uStoneB;`,
    color: STONE_COLOR,
    rough: STONE_ROUGH,
    height: true,
  });
}

// ---------------------------------------------------------------- forest floor
export function groundMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  return patch(mat, {
    key: 'ground',
    color: /* glsl */ `
      vec3 p = vWPos;
      float n1 = fbm3(p * 0.3);
      float n2 = fbm3(p * 1.6 + 4.0);
      vec2 cp = p.xz * 3.2; vec2 ci = floor(cp); vec2 cf = fract(cp);
      float best = 9.0, sec = 9.0, bh = 0.0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 o = vec2(float(i), float(j));
        vec2 r = o + vec2(hash12(ci + o), hash12(ci + o + 19.1)) - cf;
        float dd = dot(r, r);
        if (dd < best) { sec = best; best = dd; bh = hash12(ci + o + 7.7); } else if (dd < sec) { sec = dd; }
      }
      float cellEdge = sqrt(sec) - sqrt(best);
      float litter = smoothstep(0.25, 0.6, n2 + 0.15);
      vec3 soil = mix(vec3(0.035, 0.025, 0.016), vec3(0.085, 0.062, 0.038), n1);
      vec3 leafc = mix(vec3(0.13, 0.075, 0.03), vec3(0.20, 0.14, 0.06), bh);
      leafc = mix(leafc, vec3(0.06, 0.08, 0.025), step(0.82, bh));
      vec3 base = mix(soil, leafc, litter * smoothstep(0.02, 0.12, cellEdge));
      float moss = smoothstep(0.55, 0.72, n1 + (n2 - 0.5) * 0.4) * skyVis(p);
      base = mix(base, vec3(0.04, 0.075, 0.015), moss * 0.85);
      diffuseColor.rgb = base;
      float fw = length(fwidth(p));
      hgt = litter * smoothstep(0.0, 0.1, cellEdge) * 0.6 + n2 * 0.4;
      bumpScale = 0.03 * (1.0 - smoothstep(0.05, 0.2, fw));
      if (uDebug == 1) bumpScale = 0.0;
      dbgField = moss;
    `,
    rough: `roughnessFactor = mix(0.9, 0.98, n2);`,
    height: true,
  });
}

// ---------------------------------------------------------------- bark / roots / lianas
export function barkMaterial({ sway = false, tint = [0.17, 0.145, 0.11] } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
  return patch(mat, {
    key: 'bark' + (sway ? 's' : ''),
    uniforms: { uTint: { value: new THREE.Vector3(...tint) } },
    fragPre: 'uniform vec3 uTint;',
    vertexPre: sway ? 'attribute float aSway; attribute float aPhase;' : '',
    vertexBody: sway ? /* glsl */ `
      float sw = aSway * aSway;
      transformed += vec3(sin(uTime * 0.628 + aPhase), 0.0, cos(uTime * 0.942 + aPhase * 1.3)) * sw * 0.10;
    ` : '',
    color: /* glsl */ `
      vec3 p = vWPos; vec3 wn = normalize(vWNrm);
      float s = fbm3(vec3(p.x * 7.0, p.y * 0.9, p.z * 7.0));
      float fine = vnoise(p * 22.0);
      float fis = smoothstep(0.52, 0.66, vnoise(vec3(p.x * 16.0, p.y * 1.3, p.z * 16.0)));
      vec3 base = uTint * mix(0.5, 1.15, s) * (1.0 - fis * 0.55);
      float lichen = smoothstep(0.62, 0.72, fbm3(p * 2.6 + 11.0));
      base = mix(base, vec3(0.34, 0.36, 0.30), lichen * 0.6);
      float moss = smoothstep(0.35, 0.8, wn.y * 0.5 + (fbm3(p * 0.8) - 0.5) * 1.2 + 0.3 - p.y * 0.015) * skyVis(p);
      base = mix(base, vec3(0.04, 0.08, 0.015), moss);
      diffuseColor.rgb = base;
      hgt = s * 0.6 + fine * 0.25 - fis * 0.6;
      bumpScale = 0.025 * (1.0 - smoothstep(0.03, 0.15, length(fwidth(p))));
      if (uDebug == 1) bumpScale = 0.0;
      dbgField = moss;
    `,
    rough: 'roughnessFactor = mix(0.85, 1.0, fine);',
    height: true,
  });
}

// ---------------------------------------------------------------- foliage
export function leafMaterial({ trans = 0.35, gloss = 0.55 } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: gloss, side: THREE.DoubleSide });
  mat.defines = { USE_UV: '' };
  return patch(mat, {
    key: 'leaf',
    uniforms: { uTrans: { value: trans } },
    fragPre: 'uniform float uTrans;',
    color: /* glsl */ `
      float across = abs(vUv.y - 0.5) * 2.0;
      float midrib = 1.0 - smoothstep(0.0, 0.07, across);
      float veins = 1.0 - smoothstep(0.0, 0.12, abs(fract(vUv.x * 9.0 - across * 2.2) - 0.5) - 0.38);
      vec3 base = diffuseColor.rgb;
      base *= mix(1.0, 1.35, midrib * 0.8);
      base *= mix(1.0, 1.15, veins * (1.0 - midrib) * 0.6);
      base *= mix(0.85, 1.08, vnoise(vWPos * 5.0));
      float edgeBrown = smoothstep(0.86, 1.0, across) * step(0.7, hash13(floor(vWPos * 3.0)));
      base = mix(base, vec3(0.12, 0.08, 0.03), edgeBrown * 0.7);
      diffuseColor.rgb = base;
    `,
    emissive: /* glsl */ `
      {
        // forward-scattered sunlight through thin leaves (only where sky is visible)
        vec3 Vd = normalize(vWPos - cameraPosition);
        float back = pow(max(dot(Vd, uSunDir), 0.0), 3.0);
        float exposed = smoothstep(6.0, 22.0, vWPos.y) * 0.7 + 0.3;
        totalEmissiveRadiance += diffuseColor.rgb * uSunColor * back * uTrans * exposed * skyVis(vWPos) * 2.0;
      }
    `,
  });
}

export function plainMaterial({ color = [0.5, 0.5, 0.5], rough = 0.8, metal = 0, key = 'plain', noise = 0.0, side = THREE.FrontSide } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(...color, THREE.LinearSRGBColorSpace), roughness: rough, metalness: metal, side });
  return patch(mat, {
    key,
    uniforms: { uNoise: { value: noise } },
    fragPre: 'uniform float uNoise;',
    color: 'diffuseColor.rgb *= mix(1.0 - uNoise, 1.0 + uNoise, vnoise(vWPos * 6.0));',
  });
}

// Gold: physically-based metal (F0 = (1.0, 0.77, 0.34)), hammered micro-roughness; the
// pile variant carries a coin-scale cellular height field so heaps glint coin by coin.
export function goldMaterial({ rough = 0.24, pile = false, envMap = null } = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color().setRGB(1.0, 0.74, 0.32, THREE.LinearSRGBColorSpace),
    metalness: 1.0, roughness: rough, envMap, envMapIntensity: 1.0,
  });
  return patch(mat, {
    key: 'gold' + (pile ? 'p' : ''),
    uniforms: { uPile: { value: pile ? 1 : 0 }, uRough0: { value: rough } },
    fragPre: 'uniform float uPile; uniform float uRough0;',
    color: /* glsl */ `
      float hm = vnoise(vWPos * 38.0);
      float cellE = 1.0;
      if (uPile > 0.5) {
        vec2 cp = (vWPos.xz + vWPos.y * 0.37) / 0.07; vec2 ci = floor(cp); vec2 cf = fract(cp);
        float best = 9.0, sec = 9.0; float id = 0.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 o = vec2(float(i), float(j));
          vec2 r = o + vec2(hash12(ci + o), hash12(ci + o + 5.3)) - cf;
          float dd = dot(r, r);
          if (dd < best) { sec = best; best = dd; id = hash12(ci + o + 2.2); } else if (dd < sec) sec = dd;
        }
        cellE = sqrt(sec) - sqrt(best);
        diffuseColor.rgb *= mix(0.72, 1.05, smoothstep(0.0, 0.12, cellE)) * mix(0.88, 1.08, id);
        hgt = smoothstep(0.0, 0.18, cellE) + id * 0.4;
        bumpScale = 0.004 * (1.0 - smoothstep(0.02, 0.06, length(fwidth(vWPos))));
      } else {
        hgt = hm;
        bumpScale = 0.0003;
      }
      if (uDebug == 1) bumpScale = 0.0;
    `,
    rough: 'roughnessFactor = clamp(uRough0 + (hm - 0.5) * 0.05 + (1.0 - smoothstep(0.0, 0.1, cellE)) * 0.2, 0.08, 1.0);',
    height: true,
  });
}

export function gemMaterial(color, envMap) {
  const c = new THREE.Color().setRGB(...color, THREE.LinearSRGBColorSpace);
  const mat = new THREE.MeshPhysicalMaterial({
    color: c, metalness: 0.0, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.02,
    envMap, envMapIntensity: 1.6, emissive: c.clone().multiplyScalar(0.04), ior: 1.76, specularIntensity: 1.0,
  });
  return patch(mat, { key: 'gem' });
}
