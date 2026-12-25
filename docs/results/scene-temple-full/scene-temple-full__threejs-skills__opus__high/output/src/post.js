// 후처리: 물리 기반 착란원(CoC) 피사계 심도 + 최종 그레이딩(비네트, 흰빛 전환, 그레인)
import * as THREE from "three";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

const DofShader = {
  name: "LensDofShader",
  uniforms: {
    tDiffuse: { value: null },
    tDepth: { value: null },
    uResolution: { value: new THREE.Vector2(1920, 1080) },
    uNear: { value: 0.05 },
    uFar: { value: 140 },
    uFocus: { value: 5 },
    uFocal: { value: 0.035 },
    uFstop: { value: 2.8 },
    uSensor: { value: 0.036 },
    uMaxBlur: { value: 16 },
    uSamples: { value: 48 },
    uStrength: { value: 1 },
    uDebug: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    #include <packing>
    uniform sampler2D tDiffuse; uniform sampler2D tDepth;
    uniform vec2 uResolution; uniform float uNear, uFar, uFocus, uFocal, uFstop, uSensor, uMaxBlur, uSamples, uStrength, uDebug;
    varying vec2 vUv;
    float viewDepth(vec2 uv){ float d = texture2D(tDepth, uv).x; return -perspectiveDepthToViewZ(d, uNear, uFar); }
    // 얇은 렌즈 공식: 센서 위 착란원 지름 → 화면 픽셀 반지름
    float cocPx(float D){
      float f = uFocal;
      float c = (f * f / (uFstop * max(uFocus - f, 1e-3))) * abs(D - uFocus) / max(D, 1e-3);
      return min(c / uSensor * uResolution.x * 0.5 * uStrength, uMaxBlur);
    }
    void main(){
      vec3 col = texture2D(tDiffuse, vUv).rgb;
      if (uSamples < 1.0) { gl_FragColor = vec4(col, 1.0); return; }
      float cd = viewDepth(vUv);
      float cc = cocPx(cd);
      if (uDebug > 0.5) { float k = cc / max(uMaxBlur, 1.0); gl_FragColor = vec4(k * 0.6, (1.0 - k) * 0.3 * fract(cd), 0.0, 1.0); return; }
      vec3 acc = col; float tot = 1.0;
      float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
      for (int i = 0; i < 112; i++) {
        float fi = float(i);
        if (fi >= uSamples) break;
        float r = uMaxBlur * sqrt((fi + 0.5) / uSamples);
        float a = fi * 2.39996323 + jitter;
        vec2 suv = vUv + vec2(cos(a), sin(a)) * r / uResolution;
        vec3 sc = texture2D(tDiffuse, suv).rgb;
        float sd = viewDepth(suv);
        float ss = cocPx(sd);
        if (sd > cd) ss = min(ss, cc * 2.0); // 뒤쪽 샘플은 앞의 선명한 물체 위로 번지지 않음
        float m = smoothstep(r - 1.5, r + 0.5, ss);
        acc += mix(acc / tot, sc, m);
        tot += 1.0;
      }
      gl_FragColor = vec4(acc / tot, 1.0);
    }`,
};

export class DofPass extends ShaderPass {
  constructor() {
    super(DofShader);
  }
  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    this.uniforms.tDepth.value = readBuffer.depthTexture;
    super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
  }
}

export const GradeShader = {
  name: "GradeShader",
  uniforms: {
    tDiffuse: { value: null },
    uWhite: { value: 0 },
    uTime: { value: 0 },
    uVignette: { value: 0.4 },
    uGrain: { value: 0.03 },
    uCA: { value: 0.002 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uWhite, uTime, uVignette, uGrain, uCA;
    varying vec2 vUv;
    float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main(){
      vec2 d = vUv - 0.5;
      vec3 c;
      c.r = texture2D(tDiffuse, vUv - d * uCA).r;
      c.g = texture2D(tDiffuse, vUv).g;
      c.b = texture2D(tDiffuse, vUv + d * uCA).b;
      float v = smoothstep(0.92, 0.2, length(d * vec2(1.0, 0.78)));
      c *= mix(1.0, v, uVignette);
      float g = h12(gl_FragCoord.xy + fract(uTime * 7.13) * 917.0) - 0.5;
      c += g * uGrain * (0.6 + 0.4 * (1.0 - dot(c, vec3(0.333))));
      c = mix(c, vec3(1.0, 0.985, 0.955), clamp(uWhite, 0.0, 1.0));
      gl_FragColor = vec4(c, 1.0);
    }`,
};
