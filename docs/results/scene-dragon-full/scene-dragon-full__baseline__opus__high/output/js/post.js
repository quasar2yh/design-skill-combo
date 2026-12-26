import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { G, ATMO_GLSL } from './shaders.js';

const VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

function rt(w, h, opts = {}) {
  return new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    depthBuffer: false, ...opts,
  });
}
function sceneRT(w, h) {
  const d = new THREE.DepthTexture(w, h);
  d.type = THREE.UnsignedIntType;
  return rt(w, h, { depthBuffer: true, depthTexture: d, samples: 4 });
}

const COC_GLSL = /* glsl */ `
#include <packing>
uniform float uNear; uniform float uFar; uniform float uFocus; uniform float uFocal; uniform float uFstop;
uniform float uPxPerMm; uniform float uMaxR; uniform float uCocScale;
float viewDist(float d){ return -perspectiveDepthToViewZ(d, uNear, uFar); }
// 착란원 반경(px, 부호: +뒤 / -앞). 35mm 풀프레임(가로 36mm) 기준.
float cocPx(float d){
  float D = viewDist(d) * 1000.0;
  float S = uFocus * 1000.0;
  float f = uFocal;
  float A = f / uFstop;
  float c = A * f * (D - S) / (D * (S - f));
  return clamp(0.5 * c * uPxPerMm * uCocScale, -uMaxR, uMaxR);
}
`;

export class Post {
  constructor(renderer) {
    this.renderer = renderer;
    this.quad = new FullScreenQuad();
    this.w = this.h = 0;

    this.compMat = new THREE.ShaderMaterial({
      uniforms: {
        ...G,
        tScene: { value: null }, tDepth: { value: null }, tClouds: { value: null },
        uProjInv: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() },
        uCamPos: { value: new THREE.Vector3() }, uExposure: { value: 1 },
      },
      vertexShader: VS,
      fragmentShader: /* glsl */ `
        ${ATMO_GLSL}
        uniform sampler2D tScene; uniform sampler2D tDepth; uniform sampler2D tClouds;
        uniform mat4 uProjInv; uniform mat4 uCamWorld; uniform vec3 uCamPos; uniform float uExposure;
        varying vec2 vUv;
        void main(){
          vec3 col = texture2D(tScene, vUv).rgb;
          float d = texture2D(tDepth, vUv).x;
          if (d < 0.9999999) {
            vec4 vp = uProjInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
            vp /= vp.w;
            vec3 rd = normalize((uCamWorld * vec4(normalize(vp.xyz), 0.0)).xyz);
            float dist = length(vp.xyz);
            col = mix(col, fogColorDir(rd), fogAmount(uCamPos, rd, dist));
          }
          vec4 cl = texture2D(tClouds, vUv);
          col = col * (1.0 - cl.a) + cl.rgb;
          gl_FragColor = vec4(col * uExposure, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });

    this.mixMat = new THREE.ShaderMaterial({
      uniforms: { tA: { value: null }, tB: { value: null }, uK: { value: 0 } },
      vertexShader: VS,
      fragmentShader: /* glsl */ `
        uniform sampler2D tA; uniform sampler2D tB; uniform float uK; varying vec2 vUv;
        void main(){
          // 어둠이 먼저 스며드는 디졸브: 숏 1의 어두운 실루엣(용)이 회색 유령처럼 비치지 않도록
          vec3 a = texture2D(tA, vUv).rgb, b = texture2D(tB, vUv).rgb;
          const vec3 W = vec3(0.2126, 0.7152, 0.0722);
          float la = dot(a, W), lb = dot(b, W);
          float dark = clamp((la - lb) / (la + lb + 1e-4), 0.0, 1.0);
          float kk = clamp(uK * (1.0 + 4.0 * dark * dark + 1.2 * dark), 0.0, 1.0);
          vec3 g = exp(mix(log(a + 0.002), log(b + 0.002), kk)) - 0.002;
          vec3 l = mix(a, b, kk);
          gl_FragColor = vec4(mix(g, l, 0.3), 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });

    this.maskMat = new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: null }, tDepth: { value: null }, tClouds: { value: null },
        uSun: { value: new THREE.Vector2() }, uAspect: { value: 16 / 9 }, uThresh: { value: 0.5 },
      },
      vertexShader: VS,
      fragmentShader: /* glsl */ `
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tClouds;
        uniform vec2 uSun; uniform float uAspect; uniform float uThresh;
        varying vec2 vUv;
        void main(){
          float d = texture2D(tDepth, vUv).x;
          float sky = step(0.9999999, d);
          float ca = texture2D(tClouds, vUv).a;
          float vis = sky * (1.0 - ca);
          vec3 c = texture2D(tColor, vUv).rgb;
          vec2 dv = (vUv - uSun) * vec2(uAspect, 1.0);
          float g = exp(-dot(dv, dv) * 9.0);
          vec3 b = max(c - uThresh, 0.0) * vis * g;
          gl_FragColor = vec4(b, vis);
        }`,
      depthTest: false, depthWrite: false,
    });

    this.godMat = new THREE.ShaderMaterial({
      uniforms: { tMask: { value: null }, uSun: { value: new THREE.Vector2() }, uDensity: { value: 0.92 }, uDecay: { value: 0.972 }, uWeight: { value: 1.35 } },
      vertexShader: VS,
      fragmentShader: /* glsl */ `
        uniform sampler2D tMask; uniform vec2 uSun; uniform float uDensity; uniform float uDecay; uniform float uWeight;
        varying vec2 vUv;
        void main(){
          const int N = 56;
          vec2 uv = vUv;
          vec2 delta = (vUv - uSun) * uDensity / float(N);
          float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
          uv -= delta * j;
          vec3 sum = vec3(0.0);
          float illum = 1.0;
          for (int i = 0; i < N; i++) {
            uv -= delta;
            sum += texture2D(tMask, uv).rgb * illum;
            illum *= uDecay;
          }
          gl_FragColor = vec4(sum * uWeight / float(N), 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });

    const dofUniforms = () => ({
      tColor: { value: null }, tDepth: { value: null }, tHalf: { value: null },
      uNear: { value: 0.1 }, uFar: { value: 1000 }, uFocus: { value: 10 }, uFocal: { value: 35 }, uFstop: { value: 4 },
      uPxPerMm: { value: 10 }, uMaxR: { value: 16 }, uCocScale: { value: 1 }, uTexel: { value: new THREE.Vector2() },
    });
    this.dofHalfMat = new THREE.ShaderMaterial({
      uniforms: dofUniforms(),
      vertexShader: VS,
      fragmentShader: /* glsl */ `
        ${COC_GLSL}
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 uTexel;
        varying vec2 vUv;
        void main(){
          const int NS = 48;
          float cd = texture2D(tDepth, vUv).x;
          float ca = abs(cocPx(cd));
          vec3 acc = texture2D(tColor, vUv).rgb;
          float wsum = 1.0;
          float fg = ca;
          float rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
          float zc = viewDist(cd);
          for (int i = 0; i < NS; i++) {
            float fi = float(i) + 0.5;
            float r = sqrt(fi / float(NS)) * uMaxR;
            float th = fi * 2.39996323 + rot;
            vec2 suv = vUv + vec2(cos(th), sin(th)) * r * uTexel;
            float sd = texture2D(tDepth, suv).x;
            float sa = abs(cocPx(sd));
            float zs = viewDist(sd);
            if (zs > zc) sa = min(sa, ca);
            float w = clamp(sa - r + 1.0, 0.0, 1.0);
            acc += texture2D(tColor, suv).rgb * w;
            wsum += w;
            if (zs < zc) fg = max(fg, sa * w);
          }
          gl_FragColor = vec4(acc / wsum, fg);
        }`,
      depthTest: false, depthWrite: false,
    });
    this.dofFullMat = new THREE.ShaderMaterial({
      uniforms: dofUniforms(),
      vertexShader: VS,
      fragmentShader: /* glsl */ `
        ${COC_GLSL}
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tHalf;
        varying vec2 vUv;
        void main(){
          vec3 sharp = texture2D(tColor, vUv).rgb;
          float ca = abs(cocPx(texture2D(tDepth, vUv).x));
          vec4 b = texture2D(tHalf, vUv);
          float k = smoothstep(0.35, 1.2, max(ca, b.a));
          gl_FragColor = vec4(mix(sharp, b.rgb, k), 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });

    this.finalMat = new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: null }, tGod: { value: null }, tMask: { value: null },
        uGod: { value: 1 }, uGodCol: { value: new THREE.Color(1, 0.8, 0.6) },
        uSun: { value: new THREE.Vector2(0.5, 0.5) }, uFlare: { value: 0 }, uSunCol: { value: new THREE.Color() },
        uAspect: { value: 16 / 9 }, uTime: { value: 0 }, uVignette: { value: 0.32 }, uGrain: { value: 0.018 },
        uRes: { value: new THREE.Vector2(1920, 1080) },
      },
      vertexShader: VS,
      fragmentShader: /* glsl */ `
        uniform sampler2D tColor; uniform sampler2D tGod; uniform sampler2D tMask;
        uniform float uGod; uniform vec3 uGodCol; uniform vec2 uSun; uniform float uFlare; uniform vec3 uSunCol;
        uniform float uAspect; uniform float uTime; uniform float uVignette; uniform float uGrain; uniform vec2 uRes;
        varying vec2 vUv;
        vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
        vec3 ACESFilmic(vec3 color){
          const mat3 ACESInputMat = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
          const mat3 ACESOutputMat = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
          color /= 0.6;
          color = ACESInputMat * color;
          color = RRTAndODTFit(color);
          color = ACESOutputMat * color;
          return clamp(color, 0.0, 1.0);
        }
        vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
        float disc(vec2 p, float r, float soft){ return smoothstep(r, r * soft, length(p)); }
        vec3 flare(vec2 uv){
          vec2 s = uSun;
          vec2 dir = vec2(0.5) - s;
          vec2 asp = vec2(uAspect, 1.0);
          vec3 f = vec3(0.0);
          f += vec3(1.0, 0.55, 0.25) * disc((uv - (s + dir * 0.55)) * asp, 0.045, 0.2) * 0.35;
          f += vec3(0.4, 0.8, 0.5) * disc((uv - (s + dir * 0.85)) * asp, 0.02, 0.4) * 0.45;
          f += vec3(0.6, 0.4, 1.0) * disc((uv - (s + dir * 1.25)) * asp, 0.075, 0.6) * 0.22;
          f += vec3(1.0, 0.7, 0.4) * disc((uv - (s + dir * 1.6)) * asp, 0.03, 0.3) * 0.35;
          f += vec3(0.5, 0.6, 1.0) * disc((uv - (s + dir * 2.0)) * asp, 0.12, 0.85) * 0.12;
          // 링 헤일로
          float rr = length((uv - s) * asp);
          f += vec3(1.0, 0.75, 0.5) * smoothstep(0.03, 0.0, abs(rr - 0.32)) * 0.06;
          // 가로 스트릭
          f += vec3(1.0, 0.8, 0.6) * exp(-abs(uv.y - s.y) * 160.0) * exp(-abs(uv.x - s.x) * uAspect * 2.6) * 0.5;
          return f;
        }
        void main(){
          vec3 col = texture2D(tColor, vUv).rgb;
          col += texture2D(tGod, vUv).rgb * uGod * uGodCol;
          if (uFlare > 0.001) {
            float vis = 0.0;
            for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) vis += texture2D(tMask, uSun + vec2(float(i), float(j)) * vec2(0.004 / uAspect, 0.004)).a;
            vis /= 9.0;
            col += flare(vUv) * uFlare * vis * uSunCol * 0.45;
          }
          col = ACESFilmic(col);
          vec2 vq = (vUv - 0.5) * vec2(1.0, 0.82);
          float vig = smoothstep(0.82, 0.18, length(vq));
          col *= mix(1.0, vig, uVignette);
          col = toSRGB(col);
          float n = fract(sin(dot(floor(vUv * uRes) + fract(uTime * 13.7) * 91.0, vec2(12.9898, 78.233))) * 43758.5453);
          float n2 = fract(sin(dot(floor(vUv * uRes) * 1.31 + fract(uTime * 7.3) * 57.0, vec2(39.346, 11.135))) * 24634.6345);
          col += (n + n2 - 1.0) * uGrain * (1.0 - col * 0.5);
          gl_FragColor = vec4(col, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });
  }

  setSize(w, h) {
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    const hw = Math.max(1, Math.floor(w / 2)), hh = Math.max(1, Math.floor(h / 2));
    const old = [this.sceneA, this.sceneB, this.cloudA, this.cloudB, this.compA, this.compB, this.mix, this.mask, this.god, this.dofHalf, this.dofFull];
    old.forEach((r) => r && r.dispose());
    this.sceneA = sceneRT(w, h); this.sceneB = sceneRT(w, h);
    this.cloudA = rt(hw, hh); this.cloudB = rt(hw, hh);
    this.compA = rt(w, h); this.compB = rt(w, h); this.mix = rt(w, h);
    this.mask = rt(hw, hh); this.god = rt(hw, hh);
    this.dofHalf = rt(hw, hh); this.dofFull = rt(w, h);
    if (!this.bloom) this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.2, 0.35, 0.95);
    this.bloom.setSize(w, h);
    this.finalMat.uniforms.uRes.value.set(w, h);
    this.bCached = false;
  }

  _pass(mat, target) {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.quad.render(this.renderer);
  }

  /** 장면 + 구름 + 안개 합성 → comp */
  renderState(scene, cloudScene, camera, cloudMat, slot, exposure) {
    const r = this.renderer;
    const sRT = slot === 'A' ? this.sceneA : this.sceneB;
    const cRT = slot === 'A' ? this.cloudA : this.cloudB;
    const comp = slot === 'A' ? this.compA : this.compB;
    r.setRenderTarget(sRT);
    r.setClearColor(0x000000, 1);
    r.clear(true, true, true);
    r.render(scene, camera);
    cloudMat.uniforms.tDepth.value = sRT.depthTexture;
    cloudMat.uniforms.uRes.value.set(cRT.width, cRT.height);
    r.setRenderTarget(cRT);
    r.setClearColor(0x000000, 0);
    r.clear(true, false, false);
    r.render(cloudScene, camera);
    const u = this.compMat.uniforms;
    u.tScene.value = sRT.texture; u.tDepth.value = sRT.depthTexture; u.tClouds.value = cRT.texture;
    u.uProjInv.value.copy(camera.projectionMatrixInverse);
    u.uCamWorld.value.copy(camera.matrixWorld);
    u.uCamPos.value.copy(camera.position);
    u.uExposure.value = exposure;
    this._pass(this.compMat, comp);
  }

  /** 후처리 체인 → 화면 */
  finish(p) {
    // p: { mixK, camera(near/far), dof:{focus,focal,fstop,cocScale}, sunUv, sunOn, god, flare, sunCol, godCol, time }
    let src = this.compA, depth = this.sceneA.depthTexture, clouds = this.cloudA.texture;
    if (p.mixK > 0) {
      this.mixMat.uniforms.tA.value = this.compA.texture;
      this.mixMat.uniforms.tB.value = this.compB.texture;
      this.mixMat.uniforms.uK.value = p.mixK;
      this._pass(this.mixMat, this.mix);
      src = this.mix;
      if (p.mixK > 0.5) { depth = this.sceneB.depthTexture; clouds = this.cloudB.texture; }
    }
    // 빛줄기
    const mu = this.maskMat.uniforms;
    mu.tColor.value = src.texture; mu.tDepth.value = depth; mu.tClouds.value = clouds;
    mu.uSun.value.copy(p.sunUv); mu.uAspect.value = this.w / this.h; mu.uThresh.value = p.godThresh;
    this._pass(this.maskMat, this.mask);
    const gu = this.godMat.uniforms;
    gu.tMask.value = this.mask.texture; gu.uSun.value.copy(p.sunUv);
    this._pass(this.godMat, this.god);
    // 피사계 심도 (착란원이 0.5px 미만이면 생략 — 깊은 초점 숏)
    const pxPerMm = this.w / 36;
    const S = p.dof.focus * 1000, f = p.dof.focal, Ap = f / p.dof.fstop;
    const coc = (Dm) => { const D = Dm * 1000; return 0.5 * Math.abs(Ap * f * (D - S) / (D * (S - f))) * pxPerMm * p.dof.cocScale; };
    const maxCoc = Math.max(Ap * f / (S - f) * 0.5 * pxPerMm * p.dof.cocScale, coc(Math.max(p.near * 4, 4)));
    let out = src;
    if (maxCoc > 0.5 || p.mixK > 0) {
      for (const [mat, scale] of [[this.dofHalfMat, 0.5], [this.dofFullMat, 1]]) {
        const u = mat.uniforms;
        u.tColor.value = src.texture; u.tDepth.value = depth;
        u.uNear.value = p.near; u.uFar.value = p.far;
        u.uFocus.value = p.dof.focus; u.uFocal.value = p.dof.focal; u.uFstop.value = p.dof.fstop;
        u.uCocScale.value = p.dof.cocScale;
        u.uPxPerMm.value = pxPerMm * scale;
        u.uMaxR.value = (this.w * 0.017) * scale;
        u.uTexel.value.set(1 / (this.w * scale), 1 / (this.h * scale));
      }
      this._pass(this.dofHalfMat, this.dofHalf);
      this.dofFullMat.uniforms.tHalf.value = this.dofHalf.texture;
      this._pass(this.dofFullMat, this.dofFull);
      out = this.dofFull;
    }
    // 블룸 (약하게)
    this.bloom.strength = p.bloom;
    this.bloom.render(this.renderer, null, out, 0, false);
    // 최종: 톤 매핑(ACES Filmic), 비네팅, 그레인, 플레어
    const fu = this.finalMat.uniforms;
    fu.tColor.value = out.texture; fu.tGod.value = this.god.texture; fu.tMask.value = this.mask.texture;
    fu.uGod.value = p.god; fu.uGodCol.value.copy(p.godCol);
    fu.uSun.value.copy(p.sunUv); fu.uFlare.value = p.flare; fu.uSunCol.value.copy(p.sunCol);
    fu.uAspect.value = this.w / this.h; fu.uTime.value = p.time;
    this._pass(this.finalMat, null);
  }
}
