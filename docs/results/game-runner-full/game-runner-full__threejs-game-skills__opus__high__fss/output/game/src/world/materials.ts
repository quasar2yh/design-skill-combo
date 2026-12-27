import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const PALETTE = {
  night: new THREE.Color('#1b2a4a'), // 밤하늘 남색
  forest: new THREE.Color('#0f1d1a'), // 숲 그림자
  moon: new THREE.Color('#cfe3ff'), // 달빛
  firefly: new THREE.Color('#ffd86b'), // 반딧불
};

/**
 * Screen-door (Bayer 4×4) fade for geometry that comes too close to the
 * camera — passed obstacles and verge props dissolve instead of filling the
 * frame. Works on any built-in material with project_vertex/clipping chunks.
 */
export function addNearFade(shader: THREE.WebGLProgramParametersWithUniforms, start = 5.6, end = 3.2): void {
  shader.uniforms.uFadeStart = { value: start };
  shader.uniforms.uFadeEnd = { value: end };
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vCamDist;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvCamDist = -mvPosition.z;');
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
      varying float vCamDist;
      uniform float uFadeStart;
      uniform float uFadeEnd;
      float nearFadeBayer(vec2 p) {
        ivec2 i = ivec2(mod(p, 4.0));
        int idx = i.x + i.y * 4;
        float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
        return (m[idx] + 0.5) / 16.0;
      }`,
    )
    .replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      if (smoothstep(uFadeEnd, uFadeStart, vCamDist) < nearFadeBayer(gl_FragCoord.xy)) discard;`,
    );
}

/**
 * Shared surface roles baked per vertex (attribute `aSurf`) so one merged,
 * instanced kit can carry several material looks in a single draw call.
 * The procedural pattern is evaluated in OBJECT space, so it stays glued to
 * instanced obstacles while the world scrolls.
 */
export const SURF = {
  plain: 0,
  barkX: 1, // bark fissures running along the x axis (logs, boughs)
  stone: 2, // grain + pale lichen specks + moss on upward faces
  leaf: 3, // clumped light/dark leaf mass, moonlit tops
  rings: 4, // end grain on cut log faces
  moss: 5, // soft fuzzy moss blankets
  fur: 6, // fine streaks along the body (fox)
  barkY: 7, // bark fissures running up (tree trunks, roots)
} as const;

const SURFACE_GLSL = /* glsl */ `
  varying float vSurf;
  varying vec3 vObjPos;
  varying vec3 vObjN;
  float sHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float sNoise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(sHash(i), sHash(i + vec3(1,0,0)), f.x), mix(sHash(i + vec3(0,1,0)), sHash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(sHash(i + vec3(0,0,1)), sHash(i + vec3(1,0,1)), f.x), mix(sHash(i + vec3(0,1,1)), sHash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float sFbm(vec3 p) { return 0.55 * sNoise(p) + 0.3 * sNoise(p * 2.03 + 7.1) + 0.15 * sNoise(p * 4.1 + 3.7); }
`;

const SURFACE_APPLY = /* glsl */ `
  float surfRough = 0.0;
  {
    float sId = floor(vSurf + 0.5);
    vec3 sp = vObjPos;
    vec3 sMoss = vec3(0.075, 0.2, 0.045);
    vec3 sLichen = vec3(0.36, 0.52, 0.43);
    if (sId == 1.0 || sId == 7.0) {
      vec3 q = sId == 1.0 ? vec3(sp.x * 1.3, sp.y * 11.0, sp.z * 11.0) : vec3(sp.x * 11.0, sp.y * 1.3, sp.z * 11.0);
      float g = sFbm(q);
      float fissure = smoothstep(0.42, 0.62, g);
      diffuseColor.rgb *= mix(0.5, 1.14, fissure) * (0.9 + 0.2 * sNoise(sp * 5.0));
      surfRough = 0.08 - fissure * 0.1;
      // Moss creeping over the top of fallen wood.
      float up = vObjN.y + (sFbm(sp * 3.0) - 0.5) * 0.9;
      if (sId == 1.0) diffuseColor.rgb = mix(diffuseColor.rgb, sMoss * (0.8 + 0.5 * g), smoothstep(0.62, 0.9, up) * 0.85);
    } else if (sId == 2.0) {
      float n = sFbm(sp * 2.6);
      float grain = sNoise(sp * 16.0);
      diffuseColor.rgb *= 0.72 + 0.42 * n + 0.12 * grain;
      float speck = smoothstep(0.74, 0.8, sNoise(sp * 9.0 + 4.0));
      diffuseColor.rgb = mix(diffuseColor.rgb, sLichen, speck * 0.55);
      float up = vObjN.y + (n - 0.5) * 0.8;
      float moss = smoothstep(0.38, 0.72, up);
      diffuseColor.rgb = mix(diffuseColor.rgb, sMoss * (0.75 + 0.6 * sNoise(sp * 7.0)), moss * 0.9);
      surfRough = -0.18 + 0.2 * n + moss * 0.25;
    } else if (sId == 3.0) {
      float n = sFbm(sp * 3.4);
      float clump = smoothstep(0.3, 0.75, n);
      diffuseColor.rgb *= 0.62 + 0.62 * clump;
      diffuseColor.rgb += vec3(0.012, 0.022, 0.03) * smoothstep(0.4, 1.0, vObjN.y) * clump;
      surfRough = -0.1 * clump;
    } else if (sId == 4.0) {
      float r = length(sp.yz - vec2(0.43, 0.0));
      float rings = 0.5 + 0.5 * sin(r * 82.0 + sNoise(sp * 9.0) * 5.0);
      float crack = smoothstep(0.035, 0.0, abs(sp.z * cos(1.1) - (sp.y - 0.43) * sin(1.1)) - r * 0.02) * step(0.06, r);
      diffuseColor.rgb *= (0.78 + 0.26 * rings) * (1.0 - crack * 0.6);
      diffuseColor.rgb *= mix(0.55, 1.0, smoothstep(0.44, 0.34, r)); // dark bark rim
      surfRough = -0.1;
    } else if (sId == 5.0) {
      float n = sFbm(sp * 7.0);
      diffuseColor.rgb *= 0.68 + 0.62 * n;
      surfRough = 0.2;
    } else if (sId == 6.0) {
      float n = sNoise(vec3(sp.x * 34.0, sp.y * 34.0, sp.z * 6.0));
      float m = sFbm(sp * 9.0);
      diffuseColor.rgb *= 0.86 + 0.18 * n + 0.1 * m;
      surfRough = 0.05 * n;
    }
  }
`;

/** Injects the object-space surface-role patterns (see SURF) into a standard shader. */
function addSurface(shader: THREE.WebGLProgramParametersWithUniforms): void {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aSurf;\nvarying float vSurf;\nvarying vec3 vObjPos;\nvarying vec3 vObjN;')
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvObjN = objectNormal;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;\nvSurf = aSurf;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${SURFACE_GLSL}`)
    .replace('#include <color_fragment>', `#include <color_fragment>\n${SURFACE_APPLY}`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + surfRough, 0.05, 1.0);');
}

/** Ambient wind sway for scenery (cookbook pattern c): tips move, bases stay planted. */
function addSway(shader: THREE.WebGLProgramParametersWithUniforms, uniforms: { uTime: { value: number } }): void {
  shader.uniforms.uTime = uniforms.uTime;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uTime;')
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float swayPhase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;
      #else
        float swayPhase = 0.0;
      #endif
      // Only foliage and trunks bend; stones and props stay rigid.
      float swayMask = (abs(aSurf - 3.0) < 0.5 || abs(aSurf - 7.0) < 0.5) ? 1.0 : 0.0;
      float swayH = max(position.y - 1.2, 0.0) * swayMask;
      transformed.x += sin(uTime * 1.3 + swayPhase) * 0.018 * swayH * swayH;
      transformed.z += cos(uTime * 0.9 + swayPhase) * 0.012 * swayH * swayH;`,
    );
}

export interface SurfaceOptions {
  /** Dither away when close to the camera (passed props). Default true. */
  nearFade?: boolean;
  /** Evaluate the per-vertex surface roles (aSurf). Default true. */
  surface?: boolean;
  /** Ambient foliage sway; drive with material.userData.swayUniforms.uTime. */
  sway?: boolean;
}

/**
 * MeshStandardMaterial with a moonlight fresnel rim added to the emissive term.
 * Used on obstacles (strong) and scenery (weak) so silhouettes stay readable
 * against the fog at distance.
 */
export function createRimMaterial(
  params: THREE.MeshStandardMaterialParameters,
  rimStrength: number,
  rimPower = 2.4,
  rimColor: THREE.Color = PALETTE.moon,
  options: SurfaceOptions = {},
): THREE.MeshStandardMaterial {
  const { nearFade = true, surface = true, sway = false } = options;
  const material = new THREE.MeshStandardMaterial(params);
  const uniforms = {
    uRimColor: { value: rimColor.clone().multiplyScalar(rimStrength) },
    uRimPower: { value: rimPower },
  };
  const swayUniforms = { uTime: { value: 0 } };
  material.onBeforeCompile = (shader) => {
    if (nearFade) addNearFade(shader);
    if (surface) addSurface(shader);
    if (sway) addSway(shader, swayUniforms);
    shader.uniforms.uRimColor = uniforms.uRimColor;
    shader.uniforms.uRimPower = uniforms.uRimPower;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec3 uRimColor;\nuniform float uRimPower;',
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          vec3 rimViewDir = normalize(vViewPosition);
          float rimNdV = clamp(dot(normal, rimViewDir), 0.0, 1.0);
          // Upward-facing rims catch more moonlight than undersides.
          float rimUp = 0.55 + 0.45 * clamp(normal.y * 0.5 + 0.5, 0.0, 1.0);
          totalEmissiveRadiance += uRimColor * pow(max(1.0 - rimNdV, 0.0001), uRimPower) * rimUp;
        }`,
      );
  };
  material.customProgramCacheKey = () => `rim-${rimPower}-f${+nearFade}-s${+surface}-w${+sway}`;
  material.userData.rimUniforms = uniforms;
  material.userData.swayUniforms = swayUniforms;
  return material;
}

/** Inverted-hull outline: pushes vertices along normals, renders back faces. */
export function createOutlineMaterial(color: THREE.Color, opacity: number, thickness: number): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
  });
  material.onBeforeCompile = (shader) => {
    addNearFade(shader);
    shader.uniforms.uThickness = { value: thickness };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uThickness;\nattribute float aSurf;')
      // Thin vines/stubs (barkY) get a hairline so they do not read as white wires.
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * uThickness * (abs(aSurf - 7.0) < 0.5 ? 0.25 : 1.0);');
  };
  material.customProgramCacheKey = () => `outline-fade-surf-${thickness}`;
  return material;
}

/** Bakes a flat vertex color onto a geometry (for merged, single-material kits). */
export function paint(geometry: THREE.BufferGeometry, color: THREE.ColorRepresentation, jitter = 0, seed = 1, surf = 0): THREE.BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const count = g.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  const base = new THREE.Color(color);
  const tmp = new THREE.Color();
  let s = seed * 9301 + 49297;
  for (let i = 0; i < count; i += 3) {
    s = (s * 9301 + 49297) % 233280;
    const k = 1 + (s / 233280 - 0.5) * 2 * jitter;
    tmp.copy(base).multiplyScalar(k);
    for (let v = 0; v < 3 && i + v < count; v += 1) {
      colors[(i + v) * 3] = tmp.r;
      colors[(i + v) * 3 + 1] = tmp.g;
      colors[(i + v) * 3 + 2] = tmp.b;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.deleteAttribute('uv');
  return setSurf(g, surf);
}

/** Tags every vertex with a surface role (see SURF). Keeps merged kits attribute-compatible. */
export function setSurf(geometry: THREE.BufferGeometry, surf: number): THREE.BufferGeometry {
  const count = geometry.getAttribute('position').count;
  geometry.setAttribute('aSurf', new THREE.BufferAttribute(new Float32Array(count).fill(surf), 1));
  return geometry;
}

/** Deterministic vertex displacement for organic rocks/foliage. */
export function jiggle(source: THREE.BufferGeometry, amount: number, seed: number): THREE.BufferGeometry {
  // Weld vertices first so smooth normals exist (outline hulls need them).
  source.deleteAttribute('normal');
  source.deleteAttribute('uv');
  const geometry = mergeVertices(source);
  const position = geometry.getAttribute('position') as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    v.fromBufferAttribute(position, i);
    const n =
      Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 + seed * 1.7) * Math.sin(v.z * 3.7 + seed * 0.3);
    v.multiplyScalar(1 + n * amount);
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

let glowTexture: THREE.Texture | null = null;
/** Soft radial gradient used for halos and particles. */
export function getGlowTexture(): THREE.Texture {
  if (glowTexture) return glowTexture;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D context unavailable');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  gradient.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  glowTexture = new THREE.CanvasTexture(canvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
}
