// 최종 합성: 깊이 기반 먹선 + 톤 경계 먹선 + 한지 질감 + 디졸브. 모든 숏이 이 한 패스를 지난다.
// 한지·붓 떨림 같은 화면 고정 무늬는 해상도가 바뀔 때 한 번만 구워 두고(paper bake), 매 프레임은 조회만 한다.
import * as THREE from 'three';
import { NOISE_GLSL } from './toon.js';

export const DEBUG_MODES = ['final', 'nopost', 'edges', 'depth', 'paper', 'clay'];
export const DEBUG_LABELS = { final: '최종', nopost: '후처리 없음', edges: '먹선만', depth: '깊이', paper: '한지만', clay: '점토(형태 확인)' };

export function makeTarget(w, h, samples) {
  const depthTexture = new THREE.DepthTexture(w, h);
  depthTexture.type = THREE.UnsignedIntType;
  return new THREE.WebGLRenderTarget(w, h, { samples, depthTexture, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
}

const FS_QUAD_VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// 한지 굽기: mode 0 → (얼룩, 섬유, 붓 떨림, 비네트 잡음), mode 1 → (떨림 x, 떨림 y, 디졸브 잡음, 입자)
const BAKE_FS = /* glsl */ `
  ${NOISE_GLSL}
  uniform vec2 uRes; uniform float uMode;
  varying vec2 vUv;
  void main(){
    vec2 uv = vUv;
    vec2 asp = vec2(uRes.x/uRes.y, 1.0);
    vec2 p = uv*asp;
    if (uMode < 0.5) {
      float mottle = fbm(p*5.0)*0.6 + fbm(p*21.0)*0.4;
      float fib = 0.0;
      for (int k = 0; k < 5; k++) {
        float an = float(k)*1.17 + 0.3;
        mat2 R = mat2(cos(an), -sin(an), sin(an), cos(an));
        vec2 q = R*p;
        // 짧고 굽은 닥나무 섬유
        vec2 qq = q + vec2(0.0, 0.012*sin(q.x*40.0 + float(k)*2.0));
        float nn = vnoise(vec2(qq.x*16.0, qq.y*300.0) + float(k)*17.0);
        fib += smoothstep(0.86, 0.98, nn)*smoothstep(0.45, 0.8, vnoise(q*9.0 + float(k)*3.0));
      }
      float wob = vnoise(p*7.0);
      float vg = fbm(p*2.5);
      gl_FragColor = vec4(mottle, clamp(fib, 0.0, 1.0), wob, vg);
    } else {
      float jx = vnoise(p*23.0), jy = vnoise(p*23.0 + 7.0);
      float dn = fbm(p*3.0);
      float grain = hash12(floor(uv*uRes*0.5));
      gl_FragColor = vec4(jx, jy, dn, grain);
    }
  }`;

export function createCompositor() {
  const uniforms = {
    tA: { value: null }, dA: { value: null }, tB: { value: null }, dB: { value: null },
    tPaper: { value: null }, tJit: { value: null },
    uNearA: { value: 0.1 }, uFarA: { value: 4000 }, uNearB: { value: 0.1 }, uFarB: { value: 4000 },
    uMix: { value: 0 }, uRes: { value: new THREE.Vector2(1920, 1080) }, uLine: { value: 1.4 },
    uDebug: { value: 0 }, uInk: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false, depthWrite: false,
    vertexShader: FS_QUAD_VS,
    fragmentShader: /* glsl */ `
      uniform sampler2D tA, dA, tB, dB, tPaper, tJit;
      uniform float uNearA, uFarA, uNearB, uFarB, uMix, uLine, uInk;
      uniform vec2 uRes; uniform int uDebug;
      varying vec2 vUv;
      float invD(sampler2D d, vec2 uv, float n, float f){
        float z = texture2D(d, uv).x;
        return (f - (f - n)*z)/(n*f); // 1/거리: 평면에서 화면공간 선형 → 라플라시안 0
      }
      float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
      vec3 inkPass(sampler2D tc, sampler2D td, float n, float f, vec2 uv, vec4 pap, vec4 jit, out float edgeOut, out float depthOut){
        // 붓의 떨림: 화면에 고정된 저주파 잡음으로 선 굵기와 위치가 조금씩 흔들린다
        float w = uLine*(uRes.y/1080.0)*(0.55 + 1.0*pap.b);
        vec2 suv = uv + (jit.xy - 0.5)*1.6/uRes;
        vec2 o = w/uRes;
        float c = invD(td, suv, n, f);
        float l = invD(td, suv - vec2(o.x, 0.0), n, f), r = invD(td, suv + vec2(o.x, 0.0), n, f);
        float dn = invD(td, suv - vec2(0.0, o.y), n, f), up = invD(td, suv + vec2(0.0, o.y), n, f);
        float l2 = invD(td, suv + vec2(-o.x, o.y)*0.7, n, f), r2 = invD(td, suv + vec2(o.x, -o.y)*0.7, n, f);
        float u2 = invD(td, suv + vec2(o.x, o.y)*0.7, n, f), d2 = invD(td, suv - vec2(o.x, o.y)*0.7, n, f);
        float lap = abs(l + r - 2.0*c) + abs(dn + up - 2.0*c) + 0.5*(abs(l2 + r2 - 2.0*c) + abs(u2 + d2 - 2.0*c));
        float mx = max(max(max(l, r), max(dn, up)), c);
        float rel = lap/max(mx, 1e-6);
        float edge = smoothstep(0.035, 0.12, rel);
        float dist = 1.0/max(mx, 1e-6);
        edge *= mix(1.0, 0.45, smoothstep(60.0, 400.0, dist));
        // 톤 경계(툰 단계) 위의 가는 먹선: 물체 위에서만
        vec2 p1 = vec2(1.0)/uRes*(uRes.y/1080.0);
        float gx = lum(texture2D(tc, suv + vec2(p1.x, 0.0)).rgb) - lum(texture2D(tc, suv - vec2(p1.x, 0.0)).rgb);
        float gy = lum(texture2D(tc, suv + vec2(0.0, p1.y)).rgb) - lum(texture2D(tc, suv - vec2(0.0, p1.y)).rgb);
        float obj = step(texture2D(td, suv).x, 0.99995);
        float e2 = smoothstep(0.12, 0.32, length(vec2(gx, gy)))*obj*0.35*(1.0 - smoothstep(30.0, 120.0, 1.0/max(c,1e-6)));
        edgeOut = clamp(max(edge, e2), 0.0, 1.0);
        depthOut = 1.0/max(c, 1e-6);
        vec3 col = texture2D(tc, uv).rgb;
        // 먹선은 순흑이 아니라 남색이 섞인 먹
        vec3 ink = vec3(0.045, 0.042, 0.055);
        col = mix(col, ink, edgeOut*0.9*uInk);
        return col;
      }
      void main(){
        vec2 uv = vUv;
        vec4 pap = texture2D(tPaper, uv);
        vec4 jit = texture2D(tJit, uv);
        float eA, dpA, eB, dpB;
        vec3 a = inkPass(tA, dA, uNearA, uFarA, uv, pap, jit, eA, dpA);
        vec3 col = a; float e = eA; float dp = dpA;
        if (uMix > 0.0) {
          vec3 b = inkPass(tB, dB, uNearB, uFarB, uv, pap, jit, eB, dpB);
          // 먹이 번지듯 고르지 않은 디졸브(중심 = uMix 0.5 = 5.0초)
          float wgt = clamp((uMix - 0.5)*2.4 + (jit.b - 0.5)*0.9 + 0.5, 0.0, 1.0);
          wgt = mix(uMix, wgt, 4.0*uMix*(1.0 - uMix));
          col = mix(a, b, wgt); e = mix(eA, eB, wgt); dp = mix(dpA, dpB, wgt);
        }
        if (uDebug == 1) { gl_FragColor = vec4(texture2D(tA, uv).rgb, 1.0); return; }
        if (uDebug == 2) { gl_FragColor = vec4(vec3(1.0 - e), 1.0); return; }
        if (uDebug == 3) { gl_FragColor = vec4(vec3(1.0 - smoothstep(0.0, 1.0, log(dp)/log(4000.0))), 1.0); return; }
        float mottle = pap.r, fib = pap.g;
        float grain = jit.a - 0.5;
        if (uDebug == 4) { gl_FragColor = vec4(vec3(0.85 + 0.12*mottle + fib*0.12 + grain*0.03), 1.0); return; }
        // 한지 위 먹·채색: 어두운 곳은 종이가 비치고, 밝은 곳은 종이 결을 따라 안료가 고르지 않다
        vec3 paperCol = vec3(0.93, 0.90, 0.82);
        float L = lum(col);
        col = mix(vec3(L), col, 0.86);                       // 담채: 채도를 한 단계 눌러 물에 푼 안료처럼
        col *= 0.93 + 0.12*mottle*(0.5 + L);                 // 밝은 안료일수록 종이 얼룩(번짐)이 드러난다
        col = col*vec3(1.03, 1.0, 0.95);
        col += paperCol*(fib*(0.012 + 0.03*L) + 0.012)*(1.0 - L*0.5);
        col += grain*0.018;
        col = col*0.95 + vec3(0.022, 0.021, 0.028);
        // 가장자리 먹 번짐 비네트
        vec2 vc = (uv - 0.5)*vec2(1.0, 1.05);
        float vg = smoothstep(0.42, 0.85, length(vc) + (pap.a - 0.5)*0.12);
        col *= 1.0 - vg*0.42;
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const bakeMat = new THREE.ShaderMaterial({
    uniforms: { uRes: { value: new THREE.Vector2() }, uMode: { value: 0 } },
    vertexShader: FS_QUAD_VS, fragmentShader: BAKE_FS, depthTest: false, depthWrite: false,
  });
  const bakeScene = new THREE.Scene();
  const bakeQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bakeMat);
  bakeQuad.frustumCulled = false;
  bakeScene.add(bakeQuad);
  let paperRT = null, jitRT = null;

  return {
    uniforms,
    bake(renderer, w, h) {
      paperRT?.dispose(); jitRT?.dispose();
      const opt = { type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
      paperRT = new THREE.WebGLRenderTarget(w, h, opt);
      jitRT = new THREE.WebGLRenderTarget(w, h, opt);
      bakeMat.uniforms.uRes.value.set(w, h);
      bakeMat.uniforms.uMode.value = 0; renderer.setRenderTarget(paperRT); renderer.render(bakeScene, cam);
      bakeMat.uniforms.uMode.value = 1; renderer.setRenderTarget(jitRT); renderer.render(bakeScene, cam);
      renderer.setRenderTarget(null);
      uniforms.tPaper.value = paperRT.texture;
      uniforms.tJit.value = jitRT.texture;
    },
    render(renderer) { renderer.setRenderTarget(null); renderer.render(scene, cam); },
  };
}
