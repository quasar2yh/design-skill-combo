// Noise volumes and maps, generated once on the GPU at load (nothing to download).
import * as THREE from 'three';
import { uni, pass, target, HASH } from './gl.js';

const TILE = /* glsl */`
vec3 hp(vec3 p, float per){ return h33(mod(p, per) + 7.31); }
float perlin(vec3 x, float per){
  vec3 i = floor(x), f = fract(x), u = f*f*f*(f*(f*6.0 - 15.0) + 10.0); float r = 0.0;
  for (int k = 0; k < 8; k++){ vec3 o = vec3(k&1, (k>>1)&1, (k>>2)&1); vec3 g = hp(i + o, per)*2.0 - 1.0; vec3 w = mix(1.0 - u, u, o); r += dot(normalize(g + 1e-4), f - o)*w.x*w.y*w.z; }
  return r;
}
float worley(vec3 x, float per){
  vec3 i = floor(x), f = fract(x); float d = 9.0;
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++){ vec3 o = vec3(a,b,c); vec3 q = o + hp(i + o, per) - f; d = min(d, dot(q,q)); }
  return 1.0 - clamp(sqrt(d), 0.0, 1.0);
}
float pfbm(vec3 x, float per, int oct){ float a = 0.5, s = 0.0, n = 0.0; for (int i = 0; i < oct; i++){ s += a*perlin(x*per, per); n += a; a *= 0.5; per *= 2.0; } return s/n; }
float wfbm(vec3 x, float per){ return worley(x*per, per)*0.625 + worley(x*per*2.0, per*2.0)*0.25 + worley(x*per*4.0, per*4.0)*0.125; }
`;

export function makeNoise(renderer, quad, size3 = 128, size2 = 512) {
  // R billowy Perlin-Worley, G Worley fbm (finer), B Perlin fbm, A Perlin fbm (fine)
  const rt3 = new THREE.WebGL3DRenderTarget(size3, size3, size3, { depthBuffer: false, stencilBuffer: false, type: THREE.UnsignedByteType, format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  rt3.texture.colorSpace = THREE.NoColorSpace; rt3.texture.wrapR = THREE.RepeatWrapping;
  const m3 = pass(/* glsl */`${HASH}${TILE} uniform float uZ; out vec4 o;
    void main(){ vec3 p = vec3(vUv, uZ);
      float pn = pfbm(p, 4.0, 5)*0.5 + 0.5, w = wfbm(p, 4.0);
      float pw = clamp((pn*0.72 + w*0.55 - 0.22)/0.95, 0.0, 1.0); pw = mix(pw, w, 0.45);
      o = vec4(clamp((pw - 0.16)*1.45, 0.0, 1.0), wfbm(p, 8.0), pfbm(p + 0.37, 6.0, 4)*0.9 + 0.5, pfbm(p + 0.71, 16.0, 3)*0.9 + 0.5); }`, { uZ: { value: 0 } });
  for (let z = 0; z < size3; z++) { m3.uniforms.uZ.value = (z + .5) / size3; quad.draw(m3, rt3, z); }
  const gl = renderer.getContext(), tex = renderer.properties.get(rt3.texture).__webglTexture;
  renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_3D, tex); gl.generateMipmap(gl.TEXTURE_3D);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); renderer.state.unbindTexture?.();
  m3.dispose();

  // tileable height map for the deck: R broad swell, G billows, B streaks, A ridged detail
  const rt2 = target(size2, size2, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  rt2.texture.wrapS = rt2.texture.wrapT = THREE.RepeatWrapping; rt2.texture.minFilter = THREE.LinearMipmapLinearFilter; rt2.texture.magFilter = THREE.LinearFilter; rt2.texture.anisotropy = 4;
  const m2 = pass(/* glsl */`${HASH}${TILE} out vec4 o;
    void main(){ vec3 p = vec3(vUv, 0.5);
      float swell = pfbm(p, 5.0, 4)*0.95 + 0.5;
      vec3 q = p; q.xy += 0.018*vec2(perlin(p*9.0, 9.0), perlin(p*9.0 + 4.5, 9.0));
      float b = worley(q*11.0, 11.0)*0.58 + worley(q*22.0 + 0.5, 22.0)*0.28 + worley(q*44.0, 44.0)*0.14;
      float st = pfbm(vec3(p.x*1.0, p.y, 0.21), 7.0, 5)*0.9 + 0.5;
      float rd = 1.0 - abs(pfbm(p + 0.13, 8.0, 5))*2.4;
      o = vec4(swell, b, st, rd); }`);
  quad.draw(m2, rt2); m2.dispose();

  uni('tN3').value = rt3.texture; uni('tN2').value = rt2.texture;
  return { rt3, rt2 };
}
