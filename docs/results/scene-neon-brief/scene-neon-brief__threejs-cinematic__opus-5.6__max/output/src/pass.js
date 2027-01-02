// Fullscreen pass helper and render-target shorthand.
import * as THREE from 'three';

const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const cam = new THREE.Camera();
const scene = new THREE.Scene();
const mesh = new THREE.Mesh(geo);
mesh.frustumCulled = false;
scene.add(mesh);

const VS = /* glsl */ `out vec2 vUv; void main(){ vUv = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

const made = new Set(); // every pass material, so they can all be compiled in parallel before the film starts
export function pass(frag, uniforms = {}, defines = {}, extra = {}) {
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VS, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false, ...extra,
    fragmentShader: `precision highp float; precision highp sampler3D; in vec2 vUv; layout(location = 0) out vec4 o;\n${frag}`,
  });
  m.u = m.uniforms; made.add(m);
  return m;
}
export function draw(renderer, material, target = null, clear = false) {
  mesh.material = material;
  renderer.setRenderTarget(target);
  if (clear) renderer.clear();
  renderer.render(scene, cam);
}
export function passSet() { const s = new THREE.Scene(); for (const m of made) { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; s.add(q); } return s; }
export const forget = () => made.clear();

export function target(w, h, o = {}) {
  const t = new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), {
    type: o.type ?? THREE.HalfFloatType, format: o.format ?? THREE.RGBAFormat, minFilter: o.min ?? THREE.LinearFilter, magFilter: o.mag ?? THREE.LinearFilter,
    depthBuffer: !!o.depth, samples: o.samples || 0, generateMipmaps: !!o.mips, colorSpace: THREE.NoColorSpace,
    wrapS: o.wrap ?? THREE.ClampToEdgeWrapping, wrapT: o.wrap ?? THREE.ClampToEdgeWrapping,
  });
  if (o.depth === 'tex') { t.depthTexture = new THREE.DepthTexture(t.width, t.height); t.depthTexture.type = THREE.UnsignedIntType; t.depthTexture.format = THREE.DepthFormat; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; }
  return t;
}
