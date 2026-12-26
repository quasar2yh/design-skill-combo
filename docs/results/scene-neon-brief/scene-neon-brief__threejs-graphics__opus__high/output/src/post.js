// 이미지 파이프라인: HDR 장면(MSAA) → 블룸 → 톤매핑/sRGB(OutputPass) → 디스플레이 공간 그레이드(비네트·그레인·페이드)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uFade: { value: 1 },
    uGrain: { value: 0.035 },
    uVignette: { value: 0.55 },
    uAberr: { value: 0.006 },
    uRes: { value: new THREE.Vector2(1920, 1080) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uFade, uGrain, uVignette, uAberr; uniform vec2 uRes;
    varying vec2 vUv;
    float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main(){
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 off = c * uAberr * r2 * 4.0;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv - off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv + off).b;
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      // 누아르 스플릿 톤: 그림자는 청록-남색, 하이라이트는 그대로
      col = mix(col, col * vec3(0.86, 0.98, 1.12) + vec3(0.0, 0.004, 0.012), (1.0 - smoothstep(0.0, 0.5, l)) * 0.6);
      col *= 1.0 - uVignette * smoothstep(0.06, 0.5, r2 * 1.25);
      float n = hash(floor(vUv * uRes) + floor(uTime * 24.0) * 17.0) - 0.5;
      col += n * uGrain * (1.0 - l * 0.5);
      col *= uFade;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`,
};

export function createPost(renderer, scene, camera, params) {
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(16, 16), params.bloomStrength.value, params.bloomRadius.value, params.bloomThreshold.value);
  composer.addPass(bloom);
  const output = new OutputPass();
  composer.addPass(output);
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);
  return {
    composer, bloom, grade,
    setSize(w, h, pr) {
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
      grade.uniforms.uRes.value.set(w * pr, h * pr);
    },
    render(t, fade, { noPost = false } = {}) {
      bloom.strength = params.bloomStrength.value;
      bloom.radius = params.bloomRadius.value;
      bloom.threshold = params.bloomThreshold.value;
      bloom.enabled = !noPost;
      grade.uniforms.uTime.value = t;
      grade.uniforms.uFade.value = fade;
      grade.uniforms.uGrain.value = noPost ? 0 : 0.035;
      grade.uniforms.uVignette.value = noPost ? 0 : 0.55;
      grade.uniforms.uAberr.value = noPost ? 0 : 0.006;
      composer.render();
    },
  };
}
