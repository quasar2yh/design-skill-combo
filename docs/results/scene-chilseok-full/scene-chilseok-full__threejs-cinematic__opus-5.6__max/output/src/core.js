// 공용 코어: 공유 유니폼, 재질 공장, 전체 화면 패스, 공통 GLSL
// 모든 색은 '그림 물감' 공간(sRGB 값 그대로)에서 섞는다. 사실적 조명 계산을 하지 않으므로 선형 변환이 없다.
import * as THREE from 'three';

export const v2 = (x = 0, y = x) => new THREE.Vector2(x, y);
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return v3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export { rng } from './rng.js';

// 모든 재질이 같은 {value} 객체를 공유한다
export const U = {
  uT: { value: 0 },                     // 필름 시간 0..20
  uW: { value: 0 },                     // 세계 시간 (만나는 순간 느려진다)
  uRes: { value: v2(1920, 1080) },
  uPix: { value: 1 },                   // 화면 높이 / 1080
  uNoise: { value: null },
  uCam: { value: v3() },
  uVPp: { value: new THREE.Matrix4() }, // 셔터가 열릴 때의 카메라 (획 모션 블러)
  uSkyVP: { value: new THREE.Matrix4() },
  uSkyVPp: { value: new THREE.Matrix4() },
  uSkyRot: { value: new THREE.Matrix3() },
  uSkyTan: { value: v2() },
  // 빛
  uKey: { value: v3(0.3, 0.8, 0.5) },
  uKeyCol: { value: v3(1, 1, 1) },
  uShade: { value: v3(0.4, 0.46, 0.62) },
  uRimDir: { value: v3(0, 0.4, -1) },
  uRimCol: { value: v3(1, 0.98, 0.92) },
  uRimCol2: { value: v3(1, 0.98, 0.92) }, // 동쪽(+x)을 향한 면의 윤곽 빛
  uRimK: { value: 1 },
  uRimW: { value: 0 },                  // 윤곽 빛의 너비
  uLamp: { value: v3(0, -99, 0) },
  uLampCol: { value: v3(0, 0, 0) },
  uLampK: { value: 0.12 },
  uAir: { value: v3(0.1, 0.15, 0.3) },  // 대기 원근: 먼 것은 쪽빛 물에 잠긴다
  uAirK: { value: 0.004 },
};

export const GLSL = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
#define PI 3.14159265359
#define TAU 6.28318530718
uniform float uT, uW, uPix, uRimK, uRimW, uLampK, uAirK;
uniform vec2 uRes, uSkyTan;
uniform vec3 uCam, uKey, uKeyCol, uShade, uRimDir, uRimCol, uRimCol2, uLamp, uLampCol, uAir;
uniform mat4 uVPp, uSkyVP, uSkyVPp;
uniform mat3 uSkyRot;
uniform sampler2D uNoise;
float sat(float x){ return clamp(x, 0., 1.); }
float luma(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float h11(float p){ p = fract(p*.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz)*q.zy); }
`;

// 프래그먼트 출력: 0 = 색, 1 = 먹선용 버퍼 (법선xy, 부위 번호, 선 굵기) * 선 굵기
// 반투명한 것은 미리 곱한 알파로 그려서, 뒤에 있는 먹선도 같은 비율로 옅어진다.
export const OUT = /* glsl */`
layout(location = 0) out vec4 oCol;
layout(location = 1) out vec4 oInk;
vec4 inkTag(vec3 viewN, float id, float w){ return vec4(viewN.xy*.5 + .5, id/32., 1.)*w; }
`;

export const PAINT = /* glsl */`
float gSkin = 0., gUp = 0.;                                               // 살갗의 그늘은 덜 차갑게, 얼굴은 더 밝게
vec3 gRim = vec3(0.);                                                     // 큰 자락의 윤곽 빛은 주름이 아니라 덩어리의 법선을 따른다
// 담채: 물감 한 겹 위에 먹 그늘을 얹는다. 그늘 경계는 붓질처럼 흔들리고 물감이 살짝 고인다.
vec3 paint(vec3 alb, vec3 N, vec3 V, vec3 P, vec3 obj, float rimK){
  vec4 n4 = texture(uNoise, obj.xy*.83 + obj.z*vec2(.37, .59));
  float wob = ((n4.r - .5)*.62 + (n4.g - .5)*.22)*(1. - gSkin*1.5);
  float d = dot(N, uKey)*.5 + .5 + wob*.34 + gUp;
  float a = smoothstep(.50, .545, d), b = smoothstep(.27, .33, d);
  vec3 lit = alb*uKeyCol, sh = alb*mix(uShade, vec3(.90, .77, .74), gSkin);
  vec3 c = mix(sh, mix(mix(sh, lit, .56), lit, a), b);
  float e1 = (d - .515)/.02, e2 = (d - .295)/.02;
  c *= 1. - .12*exp(-e1*e1) - .10*exp(-e2*e2);
  vec3 Lp = uLamp - P; float ld = length(Lp);
  float lk = dot(N, Lp/ld)*.5 + .5 + wob*.3;
  c += (alb*.85 + .06)*uLampCol*(smoothstep(.34, .42, lk)*.35 + smoothstep(.58, .64, lk)*.65)/(1. + ld*ld*uLampK);
  c *= .92 + .17*n4.b;
  if (gRim != vec3(0.)) N = gRim;
  float fr = 1. - sat(dot(N, V)), thin = 1. - .85*smoothstep(.10, .35, fwidth(fr));   // 한 픽셀도 안 되는 윤곽 빛은 구슬처럼 끊기므로 거둔다
  float rd = smoothstep(.0, .55, dot(N, uRimDir) + .1 + uRimW*2.6);
  c = mix(c, mix(uRimCol, uRimCol2, smoothstep(-.35, .35, N.x)), smoothstep(.60, .68, fr + uRimW + wob*.22)*rd*rimK*uRimK*thin);
  return c;
}
vec3 air(vec3 c, float dist){ return mix(c, uAir, 1. - exp(-dist*uAirK)); }
`;

export function mat(o) {
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { ...U, ...(o.uniforms || {}) },
    vertexShader: GLSL + o.vs,
    fragmentShader: GLSL + (o.single ? 'layout(location = 0) out vec4 oCol;\n' : OUT) + (o.paint ? PAINT : '') + o.fs,
    side: o.side ?? THREE.FrontSide,
    depthTest: o.depthTest ?? true,
    depthWrite: o.depthWrite ?? !o.blend,
    transparent: !!o.blend,
    defines: o.defines || {},
  });
  if (o.blend) {
    m.blending = THREE.CustomBlending;
    m.blendEquation = THREE.AddEquation;
    m.blendSrc = THREE.OneFactor;
    m.blendDst = o.blend === 'add' ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor;
    m.blendSrcAlpha = THREE.ZeroFactor;              // 먹선 버퍼의 굵기(알파)는 가려지기만 하고 더해지지 않는다
    m.blendDstAlpha = m.blendDst;
  } else {
    m.blending = THREE.NoBlending;
  }
  m.name = o.name || '';
  m.forceSinglePass = true;                          // 양면 반투명도 한 번에 그린다
  return m;
}

export function mesh(geo, material, order = 0) {
  const m = new THREE.Mesh(geo, material);
  m.frustumCulled = false;
  m.renderOrder = order;
  m.matrixAutoUpdate = false;
  return m;
}

// 인스턴스 사각형: uv -1..1
export function quadGeo(count, attrs) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [k, [arr, n]] of Object.entries(attrs)) g.setAttribute(k, new THREE.InstancedBufferAttribute(arr, n));
  g.instanceCount = count;
  return g;
}

// 알갱이처럼 수가 많은 사각형: 정점 네 개짜리 인스턴스는 GPU 가 헛돌기 쉬워서, 정점 버퍼 하나로 펼쳐 둔다
export function grainGeo(count, attrs) {
  const g = new THREE.BufferGeometry(), P = new Int8Array(count * 16), I = new Uint32Array(count * 6);
  for (let i = 0; i < count; i++) {
    P.set([-1, -1, 0, 0, 1, -1, 0, 0, 1, 1, 0, 0, -1, 1, 0, 0], i * 16);
    const k = i * 4; I.set([k, k + 1, k + 2, k, k + 2, k + 3], i * 6);
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 4)); g.setIndex(new THREE.BufferAttribute(I, 1));
  for (const [k, [arr, n]] of Object.entries(attrs)) {
    const a = new Float32Array(count * 4 * n);
    for (let i = 0; i < count; i++) for (let c = 0; c < 4; c++) for (let j = 0; j < n; j++) a[(i * 4 + c) * n + j] = arr[i * n + j];
    g.setAttribute(k, new THREE.BufferAttribute(a, n));
  }
  g.boundingSphere = new THREE.Sphere();
  return g;
}

// ---- 전체 화면 패스 ----
const fsGeo = new THREE.BufferGeometry();
fsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
export { fsGeo };
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsScene = new THREE.Scene();
fsScene.matrixWorldAutoUpdate = false;
const fsMesh = new THREE.Mesh(fsGeo, null);
fsMesh.frustumCulled = false;
fsScene.add(fsMesh);

export const FS_VS = /* glsl */`out vec2 vUv; void main(){ vUv = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
export function pass(fs, uniforms = {}, name = 'pass') {
  return mat({ vs: FS_VS, fs: 'in vec2 vUv;\n' + fs, uniforms, single: true, depthTest: false, depthWrite: false, name });
}
export function blit(renderer, material, target, viewport) {
  fsMesh.material = material;
  renderer.setRenderTarget(target);
  if (viewport) { target.viewport.set(...viewport); target.scissor.set(...viewport); target.scissorTest = true; renderer.setRenderTarget(target); }
  renderer.render(fsScene, fsCam);
}
export function rt(w, h, o = {}) {
  return new THREE.WebGLRenderTarget(w, h, {
    depthBuffer: false,
    minFilter: o.mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: !!o.mip,
    wrapS: o.wrap ?? THREE.ClampToEdgeWrapping,
    wrapT: o.wrapT ?? o.wrap ?? THREE.ClampToEdgeWrapping,
    format: o.hdr ? THREE.RGBFormat : THREE.RGBAFormat,
    type: o.hdr ? THREE.UnsignedInt101111Type : THREE.UnsignedByteType,
    anisotropy: o.aniso ?? 1,
  });
}

// ---- 노이즈 텍스처 (512, 이음새 없음): r,g = 번짐용 fbm, b = 물때 능선, a = 잔결 ----
export function bakeNoise(renderer) {
  const t = rt(512, 512, { mip: true, wrap: THREE.RepeatWrapping, aniso: 4 });
  const m = pass(/* glsl */`
  float gn(vec2 p, float per, float s){
    vec2 i = floor(p), f = p - i, u = f*f*f*(f*(f*6. - 15.) + 10.);
    #define G(o) dot(h22(mod(i + o, per) + s)*2. - 1., f - o)
    return mix(mix(G(vec2(0,0)), G(vec2(1,0)), u.x), mix(G(vec2(0,1)), G(vec2(1,1)), u.x), u.y);
  }
  float fbm(vec2 p, float per, float s, int oct){ float a = .5, r = 0.; for (int i = 0; i < oct; i++){ r += a*gn(p, per, s + float(i)*17.3); p *= 2.; per *= 2.; a *= .5; } return r; }
  float rid(vec2 p, float per, float s){ float a = .5, r = 0.; for (int i = 0; i < 5; i++){ r += a*(1. - abs(gn(p, per, s + float(i)*11.7))*2.6); p *= 2.; per *= 2.; a *= .5; } return r; }
  void main(){
    oCol = vec4(fbm(vUv*4., 4., 3.1, 7)*1.15 + .5, fbm(vUv*9., 9., 91.7, 6)*1.15 + .5, rid(vUv*6., 6., 47.3)*.95, fbm(vUv*48., 48., 7.7, 3)*1.25 + .5);
  }`);
  blit(renderer, m, t);
  m.dispose();
  return t.texture;
}
