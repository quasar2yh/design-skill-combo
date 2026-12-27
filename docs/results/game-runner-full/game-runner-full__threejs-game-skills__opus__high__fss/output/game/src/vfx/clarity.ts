import * as THREE from 'three';

/**
 * Gameplay-clarity mask shared by every VFX layer.
 *
 * Effects may overlap each other, but never the two things the player must
 * read: the fox, and the "read band" (the road from just above the fox up to
 * the horizon, where the next obstacle rows appear). Every VFX fragment asks
 * `vfxClarity(foxStrength, bandStrength)` and multiplies its alpha by the
 * answer; opaque shards use it as a screen-door threshold.
 *
 * Coordinates are drawing-buffer pixels (gl_FragCoord, origin bottom-left).
 */
export const clarityUniforms = {
  /** x, y = fox centre, z = fox radius (px). */
  uFoxPx: { value: new THREE.Vector3(-9999, -9999, 1) },
  /** x = band bottom y, y = band top y (horizon), z = half width at bottom, w = half width at top. */
  uBand: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** x = band centre at bottom, y = band centre at top. */
  uBandX: { value: new THREE.Vector2(0, 0) },
};

export const CLARITY_GLSL = /* glsl */ `
  uniform vec3 uFoxPx;
  uniform vec4 uBand;
  uniform vec2 uBandX;
  float vfxClarity(float foxStrength, float bandStrength) {
    vec2 p = gl_FragCoord.xy;
    vec2 d = (p - uFoxPx.xy) / vec2(uFoxPx.z * 0.78, uFoxPx.z);
    float outsideFox = smoothstep(0.55, 1.05, length(d));
    float t = clamp((p.y - uBand.x) / max(1.0, uBand.y - uBand.x), 0.0, 1.0);
    float cx = mix(uBandX.x, uBandX.y, t);
    float hw = mix(uBand.z, uBand.w, t);
    float inY = smoothstep(uBand.x - 8.0, uBand.x + 8.0, p.y) * (1.0 - smoothstep(uBand.y, uBand.y + 24.0, p.y));
    float outsideBand = 1.0 - inY * (1.0 - smoothstep(hw, hw * 1.3 + 4.0, abs(p.x - cx)));
    float keepFox = mix(1.0, mix(0.1, 1.0, outsideFox), foxStrength);
    float keepBand = mix(1.0, mix(0.3, 1.0, outsideBand), bandStrength);
    return min(keepFox, keepBand);
  }
`;

const v = new THREE.Vector3();

function toPx(world: THREE.Vector3, camera: THREE.Camera, w: number, h: number, out: THREE.Vector2): THREE.Vector2 {
  v.copy(world).project(camera);
  return out.set((v.x * 0.5 + 0.5) * w, (v.y * 0.5 + 0.5) * h);
}

const a = new THREE.Vector2();
const b = new THREE.Vector2();
const c = new THREE.Vector2();
const p = new THREE.Vector3();

/** Recompute the mask from the fox position and camera (once per frame). */
export function updateClarity(foxX: number, foxY: number, sliding: boolean, camera: THREE.Camera, bufferW: number, bufferH: number): void {
  const centerY = foxY + (sliding ? 0.35 : 0.6);
  toPx(p.set(foxX, centerY, 0.05), camera, bufferW, bufferH, a);
  toPx(p.set(foxX, centerY + 0.75, 0.05), camera, bufferW, bufferH, b);
  const radius = Math.max(12, Math.abs(b.y - a.y) * 1.15);
  clarityUniforms.uFoxPx.value.set(a.x, a.y, radius);

  // Read band: the three lanes from ~3 m ahead of the fox to the horizon.
  toPx(p.set(-4.4, 0, -3), camera, bufferW, bufferH, b);
  toPx(p.set(4.4, 0, -3), camera, bufferW, bufferH, c);
  const bottomY = Math.max(a.y + radius * 0.9, b.y);
  const bottomHalf = Math.abs(c.x - b.x) * 0.5;
  const bottomX = (b.x + c.x) * 0.5;
  toPx(p.set(-4.4, 0, -60), camera, bufferW, bufferH, b);
  toPx(p.set(4.4, 0, -60), camera, bufferW, bufferH, c);
  // Tall obstacles (branches ~3 m) stick up above the horizon line.
  toPx(p.set(0, 3.2, -60), camera, bufferW, bufferH, a);
  clarityUniforms.uBand.value.set(bottomY, Math.max(bottomY + 1, a.y), bottomHalf, Math.abs(c.x - b.x) * 0.5 + 10);
  clarityUniforms.uBandX.value.set(bottomX, (b.x + c.x) * 0.5);
}
