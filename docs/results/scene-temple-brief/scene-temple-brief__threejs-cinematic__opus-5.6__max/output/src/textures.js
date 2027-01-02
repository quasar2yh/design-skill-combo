import * as THREE from 'three';
import { STONE, MOSS, NOISE } from './glsl/textures.js';
import { CANOPY } from './glsl/common.js';
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
export const fsTri = tri;
const scene = new THREE.Scene(), cam = new THREE.Camera(); const mesh = new THREE.Mesh(tri); mesh.frustumCulled = false; scene.add(mesh);
export function drawFull(r, mat, target) { mesh.material = mat; r.setRenderTarget(target); r.render(scene, cam); }
export const FSV = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const fsMat = (frag, uniforms = {}) => new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
export function textureJobs(scale = 1, aniso = 8) { // 컴파일을 미리 걸 수 있게 재질과 실행을 나눈다
  return [STONE, MOSS, NOISE].map((def) => {
    const size = Math.max(256, Math.round(def.size * scale));
    const a = def.height && fsMat(def.height), b = def.height ? fsMat(def.pack, { tH: { value: null }, uP: { value: new THREE.Vector4(...def.p) } }) : fsMat(def.frag);
    return { mats: a ? [a, b] : [b], run(r) {
      const rt = new THREE.WebGLRenderTarget(size, size, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: aniso });
      let h; if (a) { h = new THREE.WebGLRenderTarget(size, size, { type: THREE.FloatType, format: THREE.RedFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); drawFull(r, a, h); b.uniforms.tH.value = h.texture; }
      drawFull(r, b, rt); if (h) { h.dispose(); a.dispose(); } b.dispose(); return rt.texture; } };
  });
}
/** 나뭇잎 빛 구멍. 범용 노이즈가 구워진 뒤에 실행한다 */
export function canopyJob() { const m = fsMat(CANOPY.frag, { tNoise: { value: null } }); return { mats: [m], run(r, noise) { const rt = new THREE.WebGLRenderTarget(CANOPY.size, CANOPY.size, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); m.uniforms.tNoise.value = noise; drawFull(r, m, rt); m.dispose(); return rt.texture; } }; }
