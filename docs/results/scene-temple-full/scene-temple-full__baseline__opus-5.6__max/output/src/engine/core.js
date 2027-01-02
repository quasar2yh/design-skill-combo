import * as THREE from 'three';

export const NT = 12;      // 한 번에 계산하는 횃불 수
export const NS = 6;       // 그림자를 드리우는 횃불 수(최대). 그림자 지도는 가로 3칸, 세로 2칸

// 모든 재질이 함께 쓰는 유니폼
export const U = {
  uT: { value: 0 },
  uCam: { value: new THREE.Vector3() },
  uPush: { value: new THREE.Vector4() },
  uTorch: { value: Array.from({ length: NT }, () => new THREE.Vector4()) },
  uTorchN: { value: 0 },
  uTorchCol: { value: new THREE.Color(1.0, 0.60, 0.29) },
  uShA: { value: Array.from({ length: NS }, () => new THREE.Vector4()) },
  uShN: { value: 0 },
  tTorchSh: { value: null },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uSunCol: { value: new THREE.Color(0, 0, 0) },
  uSunIn: { value: -1e3 },
  uSunMat: { value: new THREE.Matrix4() },
  tSunSh: { value: null },
  tGobo: { value: null },
  uGoboX: { value: new THREE.Vector4() },
  uGoboY: { value: new THREE.Vector4() },
  uAmbUp: { value: new THREE.Color() },
  uAmbDn: { value: new THREE.Color() },
  uInAmb: { value: new THREE.Color() },
  uBounce: { value: new THREE.Vector4() },
  uBounceCol: { value: new THREE.Color() },
  uPortal: { value: new THREE.Vector4(0, 0, 0, 0) },
  uFog: { value: new THREE.Vector4(0.06, 0.25, 0, 0) },
  uFogC0: { value: new THREE.Color() },
  uFogC1: { value: new THREE.Color() },
  uDoorZ: { value: -9.9 },
  tNoise: { value: null },
  tStone: { value: null },
  tMacro: { value: null },
};

export const R = { gl: null, q: null };

/* 전체 화면 패스 */
const tri = new THREE.BufferGeometry();
tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const fsCam = new THREE.Camera();
const fsMesh = new THREE.Mesh(tri); fsMesh.frustumCulled = false;
const fsScene = new THREE.Scene(); fsScene.add(fsMesh); fsScene.matrixWorldAutoUpdate = false;

export class Pass {
  constructor(fs, uniforms = {}, o = {}) {
    this.u = uniforms;
    this.mat = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 v; void main(){ v = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }',
      fragmentShader: 'precision highp float; precision highp int; varying vec2 v;\n' + fs,
      uniforms, depthTest: false, depthWrite: false, defines: o.defines || {},
      blending: o.blending || THREE.NoBlending, transparent: !!o.blending,
      premultipliedAlpha: true,
    });
    if (o.blending === THREE.CustomBlending) Object.assign(this.mat, o.blend);
  }
  run(target) {
    fsMesh.material = this.mat;
    R.gl.setRenderTarget(target);
    R.gl.render(fsScene, fsCam);
  }
}
export const fsObject = { scene: fsScene, mesh: fsMesh, cam: fsCam };

export function rt(w, h, o = {}) {
  const t = new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o,
  });
  return t;
}

/* 굽기 대기열: 셰이더를 한꺼번에(드라이버가 지원하면 여러 스레드에서) 번역해 두고 차례대로 그린다 */
const queue = [], baking = [];
export const later = f => { queue.push(f); };
export const bakePass = (fs, uniforms, o) => { const p = new Pass(fs, uniforms, o); baking.push(p.mat); return p; };
export const bakeMats = () => baking;
export function runBakes() { for (const f of queue) f(); queue.length = 0; for (const m of baking) m.dispose(); baking.length = 0; }

/* 결과 텍스처 굽기 */
export function bakeTex(w, h, fs, uniforms = {}, o = {}) {
  const target = rt(w, h, {
    type: o.type || THREE.UnsignedByteType, format: o.format || THREE.RGBAFormat,
    generateMipmaps: o.mips !== false, minFilter: o.mips === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter,
    wrapS: o.wrap || THREE.RepeatWrapping, wrapT: o.wrap || THREE.RepeatWrapping,
  });
  target.texture.anisotropy = o.aniso || (o.mips === false ? 1 : 8);
  const p = bakePass(fs, uniforms, { defines: o.defines });
  later(() => p.run(target));
  return target.texture;
}

export function mat(o) {
  return new THREE.ShaderMaterial({
    vertexShader: o.vs, fragmentShader: o.fs, defines: o.defines || {},
    uniforms: { ...U, ...(o.uniforms || {}) }, side: o.side ?? THREE.FrontSide, ...(o.opts || {}),
  });
}

/* 결정적 난수 */
export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (a, b) => a + (b - a) * f();
  f.pick = a => a[Math.floor(f() * a.length)];
  f.sign = () => (f() < 0.5 ? -1 : 1);
  return f;
}
