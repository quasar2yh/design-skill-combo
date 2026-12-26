// 결 버즈 2 — material identities.
// Ceramic-white shell, champagne-gold metal, perforated acoustic mesh, silicone, soft-touch interior.
// Zone masks (gold tip, grille, grille trim ring, case "결" grain) are evaluated per fragment from
// object-space position with derivative (fwidth) filtering, so edges stay crisp and fine patterns fade
// to their mean instead of aliasing at small pixel footprints.
import * as THREE from 'three';
import { BUD } from './geometry.js';

export const MATERIAL_PARAMS = {
  ceramic: { color: '#ece8e1', roughness: 0.34, clearcoat: 0.85, clearcoatRoughness: 0.09 },
  caseShell: { color: '#e9e5dd', roughness: 0.40, grainLinesPerCm: 14, grainRoughAmp: 0.20 },
  gold: { color: '#c8a678', roughness: 0.24 },
  grille: { holePitchCm: 0.028 },
  silicone: { color: '#d6d2cb', roughness: 0.62, sheen: 0.5 },
  interior: { color: '#2a2725', roughness: 0.74 },
  pedestalTop: { color: '#050506', roughness: 0.16, clearcoat: 1.0 },
  pedestalSide: { color: '#b89a70', roughness: 0.32 },
};

// debug: 0 = beauty, 1 = zone masks, 2 = grain field
export const shared = { uDebug: { value: 0 } };

function inject(mat, { vertexDecl = '', fragDecl = '', fragZones = '', fragPostLights = '', fragDebug = '' }, uniforms) {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vLocal;\n${vertexDecl}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vLocal;\nuniform float uDebug;\n${fragDecl}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\nfloat zoneClear = 1.0; vec3 debugCol = vec3(0.0);\n${fragZones}`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n${fragPostLights}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\nif (uDebug > 0.5) gl_FragColor = vec4(debugCol, 1.0);\n${fragDebug}`);
  };
  mat.customProgramCacheKey = () => mat.name;
  return mat;
}

export function createMaterials() {
  const P = MATERIAL_PARAMS;
  const goldColor = new THREE.Color(P.gold.color);
  const m = {};

  // ── earbud body: ceramic + gold tip + grille + trim ring
  m.budBody = inject(new THREE.MeshPhysicalMaterial({
    name: 'budBody', color: P.ceramic.color, roughness: P.ceramic.roughness,
    clearcoat: P.ceramic.clearcoat, clearcoatRoughness: P.ceramic.clearcoatRoughness,
  }), {
    fragDecl: `uniform vec3 uGrilleDir, uGrilleT1, uGrilleT2, uGold; uniform vec2 uGrilleR; uniform float uGoldY, uHoleFreq;`,
    fragZones: `
      float yW = fwidth(vLocal.y) * 1.2 + 1e-4;
      float goldM = 1.0 - smoothstep(uGoldY - yW, uGoldY + yW, vLocal.y);
      vec3 dir = normalize(vLocal);
      float dg = dot(dir, uGrilleDir);
      vec2 q = vec2(dot(dir, uGrilleT1), dot(dir, uGrilleT2)) / max(dg, 1e-3);
      float e = length(q / uGrilleR);
      float ew = fwidth(e) * 1.2 + 1e-4;
      float inHead = step(0.05, dg) * step(-0.6, vLocal.y);
      float grilleM = (1.0 - smoothstep(0.88 - ew, 0.88 + ew, e)) * inHead;
      float ringM = (smoothstep(0.88 - ew, 0.88 + ew, e) - smoothstep(0.965 - ew, 0.965 + ew, e)) * inHead;
      // hex perforation, footprint filtered
      vec2 hp = q * uHoleFreq;
      vec2 r = vec2(1.0, 1.7320508);
      vec2 h = r * 0.5;
      vec2 a1 = mod(hp, r) - h, a2 = mod(hp - h, r) - h;
      float dh = min(length(a1), length(a2));
      float fw = fwidth(hp.x);
      float aa = fw * 0.8 + 1e-4;
      float hole = 1.0 - smoothstep(0.30 - aa, 0.30 + aa, dh);
      hole = mix(hole, 0.33, smoothstep(0.35, 0.9, fw));
      vec3 meshCol = mix(vec3(0.045, 0.044, 0.046), vec3(0.004), hole);
      diffuseColor.rgb = mix(diffuseColor.rgb, uGold, max(goldM, ringM));
      metalnessFactor = mix(metalnessFactor, 1.0, max(goldM, ringM));
      roughnessFactor = mix(roughnessFactor, 0.24, max(goldM, ringM));
      diffuseColor.rgb = mix(diffuseColor.rgb, meshCol, grilleM);
      metalnessFactor = mix(metalnessFactor, 0.5, grilleM);
      roughnessFactor = mix(roughnessFactor, mix(0.42, 0.8, hole), grilleM);
      zoneClear = 1.0 - max(max(goldM, ringM), grilleM);
      debugCol = vec3(goldM + ringM, grilleM, ringM * 0.5 + 0.15);
    `,
    fragPostLights: `#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= zoneClear;\n#endif`,
  }, {
    uGrilleDir: { value: BUD.grille.dir }, uGrilleT1: { value: BUD.grille.t1 }, uGrilleT2: { value: BUD.grille.t2 },
    uGrilleR: { value: BUD.grille.r }, uGoldY: { value: BUD.goldY }, uGold: { value: goldColor },
    uHoleFreq: { value: BUD.R / P.grille.holePitchCm },
  });

  m.budPlain = new THREE.MeshPhysicalMaterial({
    name: 'budPlain', color: P.ceramic.color, roughness: P.ceramic.roughness,
    clearcoat: P.ceramic.clearcoat, clearcoatRoughness: P.ceramic.clearcoatRoughness,
  });

  m.nozzleMesh = inject(new THREE.MeshStandardMaterial({ name: 'nozzleMesh', color: '#0b0b0c', roughness: 0.6, metalness: 0.4 }), {
    fragDecl: `uniform float uMeshFreq;`,
    fragZones: `
      vec2 hp = vLocal.xz * uMeshFreq;
      vec2 g = abs(fract(hp) - 0.5);
      float fw = fwidth(hp.x) + 1e-4;
      float wire = 1.0 - smoothstep(0.5 - 0.18 - fw, 0.5 - 0.18 + fw, max(g.x, g.y));
      wire = mix(wire, 0.4, smoothstep(0.3, 0.8, fw));
      diffuseColor.rgb *= mix(0.25, 1.6, 1.0 - wire);
      debugCol = vec3(0.0, 1.0, 0.0);
    `,
  }, { uMeshFreq: { value: 1 / 0.03 } });

  m.silicone = new THREE.MeshPhysicalMaterial({
    name: 'silicone', color: P.silicone.color, roughness: P.silicone.roughness,
    sheen: P.silicone.sheen, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff'),
  });

  // ── case shell: satin ceramic with "결" — flowing, footprint-filtered grain lines in roughness
  m.caseShell = inject(new THREE.MeshPhysicalMaterial({
    name: 'caseShell', color: P.caseShell.color, roughness: P.caseShell.roughness, clearcoat: 0.25, clearcoatRoughness: 0.28,
  }), {
    fragDecl: `uniform float uLines, uAmp;`,
    fragZones: `
      float warp = 0.42 * sin(vLocal.x * 1.15 + 0.9 * sin(vLocal.z * 2.1 + vLocal.x * 0.35)) + 0.18 * sin(vLocal.x * 2.9 - vLocal.z * 1.3);
      float phase = (vLocal.y + warp * 0.32) * uLines;
      float fw = fwidth(phase);
      float lines = 0.5 + 0.5 * cos(6.2831853 * phase);
      float amp = 1.0 - smoothstep(0.22, 0.55, fw);
      float g = mix(0.5, lines, amp);
      roughnessFactor = clamp(roughnessFactor + (g - 0.5) * uAmp, 0.04, 1.0);
      diffuseColor.rgb *= 1.0 + (g - 0.5) * 0.035;
      debugCol = vec3(g);
    `,
  }, { uLines: { value: P.caseShell.grainLinesPerCm }, uAmp: { value: P.caseShell.grainRoughAmp } });

  m.caseInterior = new THREE.MeshStandardMaterial({ name: 'caseInterior', color: P.interior.color, roughness: P.interior.roughness, side: THREE.DoubleSide });
  m.hinge = new THREE.MeshStandardMaterial({ name: 'hinge', color: P.gold.color, roughness: 0.3, metalness: 1.0 });
  m.led = new THREE.MeshStandardMaterial({ name: 'led', color: '#111', emissive: new THREE.Color('#fff4e0'), emissiveIntensity: 0, roughness: 0.3 });

  m.pedestalTop = new THREE.MeshPhysicalMaterial({ name: 'pedestalTop', color: P.pedestalTop.color, roughness: P.pedestalTop.roughness, clearcoat: P.pedestalTop.clearcoat, clearcoatRoughness: 0.04 });
  m.pedestalSide = new THREE.MeshStandardMaterial({ name: 'pedestalSide', color: P.pedestalSide.color, roughness: P.pedestalSide.roughness, metalness: 1.0 });

  m.clay = new THREE.MeshStandardMaterial({ name: 'clay', color: '#9a9a9a', roughness: 0.75, metalness: 0 });
  m.normals = new THREE.MeshNormalMaterial();
  return m;
}
