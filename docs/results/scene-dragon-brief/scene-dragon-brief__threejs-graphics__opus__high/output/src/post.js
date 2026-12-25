// Final image: depth-aware cloud upsample + FX + sun shafts (scene-referred),
// exposure, HDR bloom, then ACES tone map, restrained grade and output encode.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

export class CompositePass extends Pass {
  constructor() {
    super();
    this.uniforms = {
      tScene: { value: null }, tDepth: { value: null }, tCloud: { value: null }, tFx: { value: null }, tRays: { value: null },
      uLowRes: { value: new THREE.Vector2(1, 1) }, uNear: { value: 0.5 }, uFar: { value: 60000 }, uExposure: { value: 1 },
      uRayGain: { value: 1 }, uDebug: { value: 0 }, uSunCol: { value: new THREE.Vector3(1, 1, 1) },
    };
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */ `
        #include <packing>
        uniform sampler2D tScene, tDepth, tCloud, tFx, tRays;
        uniform vec2 uLowRes; uniform float uNear, uFar, uExposure, uRayGain; uniform int uDebug; uniform vec3 uSunCol;
        varying vec2 vUv;
        float linZ(float d){ return d >= 1.0 ? uFar : -perspectiveDepthToViewZ(d, uNear, uFar); }
        vec4 cloudUp(vec2 uv){
          float zc = linZ(texture2D(tDepth, uv).r);
          vec2 tx = 1.0 / uLowRes;
          vec2 g = uv * uLowRes - 0.5;
          vec2 b = floor(g); vec2 f = g - b;
          vec4 acc = vec4(0.0); float ws = 0.0;
          for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++){
            vec2 o = vec2(float(i), float(j));
            vec2 suv = (b + o + 0.5) * tx;
            float zi = linZ(texture2D(tDepth, suv).r);
            float wb = (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y);
            float wd = exp(-abs(zi - zc) / max(zc, 1.0) * 40.0);
            float w = wb * wd + 1e-5 * wb;
            acc += texture2D(tCloud, suv) * w; ws += w;
          }
          return acc / ws;
        }
        void main(){
          vec3 scene = texture2D(tScene, vUv).rgb;
          vec4 cl = cloudUp(vUv);
          vec3 c = scene * cl.a + cl.rgb;
          if (uDebug == 3 || uDebug == 4) { gl_FragColor = vec4(cl.rgb, 1.0); return; }
          vec4 fx = texture2D(tFx, vUv);
          c = c * (1.0 - fx.a) + fx.rgb;
          c += texture2D(tRays, vUv).rgb * uRayGain;
          c *= uExposure;
          gl_FragColor = vec4(min(c, vec3(120.0)), 1.0);
        }`,
      depthTest: false, depthWrite: false,
    }));
  }
  render(renderer, writeBuffer) {
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }
}

export const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uFade: { value: 1 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uRaw: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uFade, uTime, uRaw; uniform vec2 uRes; varying vec2 vUv;
    vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
    vec3 aces(vec3 c){
      const mat3 I = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
      const mat3 O = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
      return clamp(O * RRTAndODTFit(I * c), 0.0, 1.0);
    }
    vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
    float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = aces(c);
      if (uRaw < 0.5) {
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(c, c * vec3(0.93, 0.98, 1.07), (1.0 - smoothstep(0.0, 0.35, l)) * 0.45); // cool shadows
        c = mix(c, c * vec3(1.04, 1.0, 0.94), smoothstep(0.4, 1.0, l) * 0.4);          // warm highlights
        vec2 q = vUv - 0.5; q.x *= uRes.x / uRes.y;
        c *= 1.0 - 0.32 * smoothstep(0.35, 1.05, length(q));
      }
      c = toSRGB(c * uFade);
      c += (h12(gl_FragCoord.xy + fract(uTime * 7.31) * 100.0) - 0.5) * (uRaw < 0.5 ? 0.018 : 0.004);
      gl_FragColor = vec4(c, 1.0);
    }`,
};
