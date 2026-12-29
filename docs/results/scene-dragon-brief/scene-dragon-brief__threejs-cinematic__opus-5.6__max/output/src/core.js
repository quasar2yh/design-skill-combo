// Renderer helpers: shared uniforms, render targets, full-screen passes.
import * as THREE from 'three';

// Every shader in the film reads the same uniform objects.
export const U = {
  uTime: { value: 0 },            // film time in seconds
  uRes: { value: new THREE.Vector2(1, 1) },
  uCam: { value: new THREE.Vector3() },
  uView: { value: new THREE.Matrix4() },
  uProj: { value: new THREE.Matrix4() },
  uInvVP: { value: new THREE.Matrix4() },
  uNear: { value: 0.1 },
  uFar: { value: 1000 },
  uSun: { value: new THREE.Vector3(0, 0.1, -1) },
  uSunCol: { value: new THREE.Vector3(1, 1, 1) },     // direct sun radiance reaching the summit
  uSkyGain: { value: 1 },
  tSky: { value: null },          // sky-view table
  tEnv: { value: null },          // small lat-long environment with mips
  tIrr: { value: null },          // octahedral irradiance
  tTrans: { value: null },
  tShadow: { value: null },
  uShadowM: { value: new THREE.Matrix4() },
  uShadowTexel: { value: new THREE.Vector4() },        // 1/size, world texel, depth range, strength
  tNoise2: { value: null },
  tNoise3: { value: null },
  tDeck: { value: null },         // height field of the cloud tops
  uFrame: { value: 0 },
  uFogD: { value: new THREE.Vector4(0.000045, 0, 0, 0) }, // density per metre, mist density, mist height, falloff
  uDeckY: { value: -60 },
  uPrevVP: { value: new THREE.Matrix4() },
  uLine: { value: new THREE.Vector4(0, 1, 0, -1e5) },   // terminator: sunlight only where dot(P, xyz) > w
  uLineW: { value: 1 },
};

const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const mesh = new THREE.Mesh(geo);
mesh.frustumCulled = false;
const scene = new THREE.Scene();
scene.add(mesh);
scene.matrixAutoUpdate = scene.matrixWorldAutoUpdate = false;

const VS = `in vec3 position; out vec2 vUv; void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export class Pass {
  static all = [];
  constructor(fragmentShader, uniforms = {}, o = {}) {
    this.mat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: VS,
      fragmentShader: `precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow;\nin vec2 vUv;\n${o.outputs ?? 'layout(location=0) out vec4 o;'}\n${fragmentShader}`,
      uniforms, defines: o.defines ?? {}, depthTest: false, depthWrite: false,
      blending: o.blending ?? THREE.NoBlending, transparent: !!o.blending, name: o.name ?? '',
    });
    if (o.blendSrc) { this.mat.blendSrc = o.blendSrc; this.mat.blendDst = o.blendDst; }
    this.u = uniforms; if (!o.once) Pass.all.push(this.mat);
  }
  render(r, target = null, layer = 0) {
    r.setRenderTarget(target, layer);
    mesh.material = this.mat;
    r.render(scene, cam);
  }
}

export const bakePass = (f, u = {}, o = {}) => new Pass(f, u, { ...o, once: true });

export function rt(w, h, o = {}) {
  const t = new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), {
    type: o.type ?? THREE.HalfFloatType, format: o.format ?? THREE.RGBAFormat,
    minFilter: o.min ?? THREE.LinearFilter, magFilter: o.mag ?? THREE.LinearFilter,
    wrapS: o.wrap ?? THREE.ClampToEdgeWrapping, wrapT: o.wrapT ?? o.wrap ?? THREE.ClampToEdgeWrapping,
    depthBuffer: !!o.depth, stencilBuffer: false, samples: o.samples ?? 0, count: o.count ?? 1, generateMipmaps: !!o.mips,
  });
  if (o.depth === 'texture') {
    t.depthTexture = new THREE.DepthTexture(t.width, t.height, o.depthType ?? THREE.UnsignedIntType);
    t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter;
  }
  t.texture.colorSpace = THREE.NoColorSpace;
  return t;
}

// ---- small maths helpers used by the timeline --------------------------------------------------
export const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
export const mix = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smoother = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t, p = 3) => 1 - Math.pow(1 - clamp(t), p);
export const easeIn = (t, p = 3) => Math.pow(clamp(t), p);
// keyframes [[t, v], ...] with smooth (monotone-ish) interpolation
export function keys(K, t) {
  if (t <= K[0][0]) return K[0][1];
  const n = K.length - 1;
  if (t >= K[n][0]) return K[n][1];
  let i = 0; while (t > K[i + 1][0]) i++;
  const [t0, a] = K[i], [t1, b] = K[i + 1], h = t1 - t0, u = (t - t0) / h;
  const s = (k) => (k <= 0 || k >= n ? 0 : (() => { const d0 = (K[k][1] - K[k - 1][1]) / (K[k][0] - K[k - 1][0]), d1 = (K[k + 1][1] - K[k][1]) / (K[k + 1][0] - K[k][0]); return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); })());
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * s(i) + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * s(i + 1);
}
export const hash1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// smooth value noise in 1D, for hand-held motion and breathing
export const noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); return mix(hash1(i), hash1(i + 1), u) * 2 - 1; };
