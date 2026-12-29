// Procedural textures made on the GPU at start-up: tiling 2-D noise, a 3-D cloud volume and the skin/rock tiles.
import * as THREE from 'three';
import { bakePass, rt } from './core.js';
import { COMMON } from './glsl/common.js';

const TILE = /* glsl */`
vec3 h33(vec3 p, float n){ p = mod(p, n); uvec3 q = uvec3(ivec3(p))*uvec3(1597334673U, 3812015801U, 2798796415U); uint k = q.x ^ q.y ^ q.z; q = k*uvec3(1597334673U, 3812015801U, 2798796415U); return vec3(q)*(1.0/float(0xffffffffU)); }
float gnoise(vec3 p, float n){
  vec3 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.0 - 15.0) + 10.0); float r = 0.0;
  for (int c = 0; c < 8; c++){ vec3 o = vec3(float(c & 1), float((c >> 1) & 1), float(c >> 2)); vec3 g = h33(i + o, n)*2.0 - 1.0; vec3 w = mix(1.0 - u, u, o); r += dot(g, f - o)*w.x*w.y*w.z; }
  return r;
}
float worley(vec3 p, float n){
  vec3 i = floor(p), f = fract(p); float d = 1e4;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++){ vec3 o = vec3(x, y, z); vec3 r = o + h33(i + o, n) - f; d = min(d, dot(r, r)); }
  return 1.0 - sqrt(d);
}
float pfbm(vec3 p, float n, int oct){ float a = 0.5, s = 0.0, w = 0.0; for (int i = 0; i < oct; i++){ s += a*gnoise(p*n, n); w += a; a *= 0.5; n *= 2.0; } return s/w; }
float wfbm(vec3 p, float n){ return worley(p*n, n)*0.625 + worley(p*n*2.0, n*2.0)*0.25 + worley(p*n*4.0, n*4.0)*0.125; }
float remap(float x, float a, float b, float c, float d){ return c + (x - a)/(b - a)*(d - c); }
`;

export function makeNoise3(r, size) {
  const t = new THREE.WebGL3DRenderTarget(size, size, size, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, depthBuffer: false });
  Object.assign(t.texture, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, generateMipmaps: false });
  const p = bakePass(`${COMMON}${TILE}
    uniform float uZ;
    void main(){
      vec3 q = vec3(vUv, uZ);
      float pn = pfbm(q + 0.13, 4.0, 5)*0.95 + 0.5, w0 = wfbm(q, 4.0), w1 = wfbm(q + 0.37, 8.0), w2 = wfbm(q + 0.71, 14.0);
      float pw = clamp(remap(pn, w0*0.62 - 0.12, 1.0, 0.0, 1.0)*0.5 + w0*0.62, 0.0, 1.0);
      o = vec4(pw, w1, w2, clamp(pn, 0.0, 1.0));
    }`, { uZ: { value: 0 } });
  for (let i = 0; i < size; i++) { p.u.uZ.value = (i + 0.5) / size; p.render(r, t, i); }
  r.setRenderTarget(null);
  const gl = r.getContext(), tex = r.properties.get(t.texture).__webglTexture;
  gl.bindTexture(gl.TEXTURE_3D, tex); gl.generateMipmap(gl.TEXTURE_3D); gl.bindTexture(gl.TEXTURE_3D, null); r.resetState();
  p.mat.dispose();
  return t.texture;
}

// R: soft fbm, G: billows (inverted Worley), B: ridges, A: fine grain
export function makeNoise2(r, size = 512) {
  const t = rt(size, size, { mips: true, min: THREE.LinearMipmapLinearFilter, wrap: THREE.RepeatWrapping, type: THREE.UnsignedByteType });
  t.texture.anisotropy = 8;
  const p = bakePass(`${COMMON}${TILE}
    void main(){
      vec3 q = vec3(vUv, 0.0);
      float a = pfbm(q, 4.0, 6)*1.05 + 0.5, b = wfbm(q + vec3(0.0, 0.0, 0.31), 5.0);
      float rd = 0.0, am = 0.5, f = 4.0, w = 1.0; for (int i = 0; i < 6; i++){ float n = 1.0 - abs(gnoise(vec3(vUv*f, 0.77 + float(i)*0.0), f))*2.0; n *= n; rd += n*am*w; w = clamp(n*1.6, 0.0, 1.0); f *= 2.0; am *= 0.5; }
      float g = pfbm(q + vec3(0.0, 0.0, 0.5), 32.0, 3)*1.1 + 0.5;
      o = clamp(vec4(a, b, rd, g), 0.0, 1.0);
    }`);
  p.render(r, t); p.mat.dispose();
  return t.texture;
}

// the shape of the cloud tops: R soft fbm, G domes. A height field built from plain Worley noise grows cones; squared
// distance gives rounded heads with creases between them, which is what cumulus looks like from above.
export function makeDeck(r, size = 512) {
  const t = rt(size, size, { mips: true, min: THREE.LinearMipmapLinearFilter, wrap: THREE.RepeatWrapping, type: THREE.HalfFloatType });
  const p = bakePass(`${COMMON}${TILE}
    float dome(vec2 p, float n, float z){ vec2 w = vec2(gnoise(vec3(p*n*1.0, z + 0.5), n), gnoise(vec3(p*n*1.0, z + 7.5), n)); vec2 q = p*n + w*0.35, i = floor(q), f = fract(q); float s = 0.0;
      for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){ vec2 o = vec2(x, y); vec3 h = h33(vec3(i + o, z), n); vec2 r = o + h.xy - f; float m = (0.62 + 0.38*h.z)*max(1.0 - dot(r, r)*1.15, 0.0); s += pow(m, 9.0); } return pow(s, 1.0/9.0); }
    void main(){ float a = pfbm(vec3(vUv, 0.0), 4.0, 6)*1.05 + 0.5; o = vec4(a, dome(vUv, 5.0, 1.0)*0.62 + dome(vUv + 0.13, 11.0, 2.0)*0.26 + dome(vUv + 0.41, 23.0, 3.0)*0.12, 0.0, 1.0); }`);
  p.render(r, t); p.mat.dispose();
  return t.texture;
}
