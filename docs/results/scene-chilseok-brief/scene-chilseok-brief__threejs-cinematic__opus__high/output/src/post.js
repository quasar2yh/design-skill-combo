// Post chain: MSAA HDR scene -> bloom -> film pass (CA, Hable, night grade, vignette, hanji paper, grain, fade) -> sRGB.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const FilmShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uFade: { value: 1 },
    uRes: { value: new THREE.Vector2(1920, 1080) },
    uExposure: { value: 1.0 },
    uWarm: { value: 0 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uFade, uExposure, uWarm; uniform vec2 uRes;
    varying vec2 vUv;
    float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(h12(i), h12(i+vec2(1,0)), u.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), u.x), u.y); }
    vec3 hable(vec3 x){ const float A=0.15,B=0.50,C=0.10,D=0.20,E=0.02,F=0.30; return ((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F; }
    void main(){
      vec2 c = vUv - 0.5;
      float r2 = dot(c * vec2(1.7778, 1.0), c * vec2(1.7778, 1.0));
      // gentle barrel distortion + chromatic aberration toward the edges
      vec2 uv = 0.5 + c * (1.0 - 0.035 * r2);
      vec2 ca = c * 0.0026 * (0.4 + r2 * 2.0);
      vec3 col;
      col.r = texture2D(tDiffuse, uv - ca).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv + ca).b;
      // halation: warm the glow around bright pixels
      float lum0 = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col += vec3(0.05, 0.012, 0.0) * smoothstep(0.8, 3.0, lum0);
      // filmic curve
      col = hable(col * uExposure * 2.0) / hable(vec3(11.2));
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      // night grade: indigo shadows, warm only the highlights
      col *= mix(vec3(0.96, 1.0, 1.06), vec3(1.05 + 0.03 * uWarm, 1.0, 0.92 - 0.03 * uWarm), smoothstep(0.18, 0.75, l));
      col = mix(col, col * vec3(0.86, 0.97, 1.12), (1.0 - smoothstep(0.0, 0.3, l)) * 0.6);
      col = col * (1.0 - 0.01) + vec3(0.004, 0.005, 0.009);
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.35);
      col = mix(vec3(l), col, 1.12);
      // vignette with a soft ink-wash falloff
      float vig = smoothstep(1.25, 0.32, length(c * vec2(1.25, 1.0)) * 1.25);
      col *= mix(0.55, 1.0, vig);
      // hanji paper: long fibres and mottling, very subtle
      vec2 pp = vUv * uRes / 1080.0;
      float fib = vn(vec2(pp.x * 9.0, pp.y * 140.0)) * vn(vec2(pp.x * 140.0 + 3.0, pp.y * 9.0));
      float mott = vn(pp * 22.0) * 0.6 + vn(pp * 60.0) * 0.4;
      col *= 1.0 - 0.035 * (mott - 0.5) - 0.05 * smoothstep(0.55, 0.9, fib);
      col += vec3(0.010, 0.008, 0.004) * mott;
      // grain
      float g = h12(floor(vUv * uRes / 1.35) + fract(uTime * 24.0) * 913.0) - 0.5;
      col += g * 0.014 * (0.25 + 0.75 * smoothstep(0.0, 0.25, l));
      col *= uFade;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`,
};

export function createPost(renderer, scene, camera) {
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.55, 0.85);
  composer.addPass(bloom);
  const film = new ShaderPass(FilmShader);
  composer.addPass(film);
  composer.addPass(new OutputPass());
  return {
    composer,
    film,
    bloom,
    setSize(w, h) {
      composer.setSize(w, h);
      film.uniforms.uRes.value.set(w, h);
    },
  };
}
