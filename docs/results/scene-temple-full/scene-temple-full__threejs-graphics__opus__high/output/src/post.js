// 최종 이미지 파이프라인
// scene(HDR, MSAA, depth) → [빛기둥 적분 + 습한 안개 + CoC] → 물리 렌즈 DOF → 블룸 → 노출/AgX/그레이드/흰빛 → 화면
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SENSOR_H } from './layout.js';
import { NB } from './world.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const NOISE = /* glsl */`
float h13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h13(i), h13(i + vec3(1,0,0)), f.x), mix(h13(i + vec3(0,1,0)), h13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h13(i + vec3(0,0,1)), h13(i + vec3(1,0,1)), f.x), mix(h13(i + vec3(0,1,1)), h13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;

export class Post {
  constructor(renderer, U, quality) {
    this.r = renderer; this.U = U; this.q = quality;
    const opt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false };
    this.sceneRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: quality.msaa, depthTexture: new THREE.DepthTexture(4, 4) });
    this.rtA = new THREE.WebGLRenderTarget(4, 4, opt);
    this.rtB = new THREE.WebGLRenderTarget(4, 4, opt);

    this.pre = new FullScreenQuad(new THREE.ShaderMaterial({
      defines: { NB },
      uniforms: {
        tColor: { value: null }, tDepth: { value: null },
        uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() },
        uBA: U.uBA, uBU: U.uBU, uBR: U.uBR, uBC: U.uBC, uTime: U.uTime,
        uMist: { value: new THREE.Vector4(0.07, -0.5, 1.6, 1) }, uMistCol: { value: new THREE.Color() },
        uFocal: U.uFocal, uN: U.uN, uFocus: U.uFocus, uSensorH: U.uSensorH, uResY: U.uResY, uMaxCoc: U.uMaxCoc,
        uBeamOnly: { value: 0 },
      },
      vertexShader: VS,
      fragmentShader: /* glsl */`
        uniform sampler2D tColor, tDepth;
        uniform mat4 uInvProj, uCamWorld; uniform vec3 uCamPos;
        uniform vec3 uBA[NB]; uniform vec3 uBU[NB]; uniform vec4 uBR[NB]; uniform vec4 uBC[NB];
        uniform float uTime; uniform vec4 uMist; uniform vec3 uMistCol;
        uniform float uFocal, uN, uFocus, uSensorH, uResY, uMaxCoc; uniform float uBeamOnly;
        varying vec2 vUv;
        ${NOISE}
        float hg(float c, float g){ float g2 = g * g; return (1.0 - g2) / pow(1.0 + g2 - 2.0 * g * c, 1.5); }
        vec3 beam(int i, vec3 ro, vec3 rd, float tMax, float jit){
          vec4 C = uBC[i]; if (dot(C.rgb, C.rgb) <= 0.0) return vec3(0.0);
          vec3 A = uBA[i], U = uBU[i]; vec4 R = uBR[i];
          float Rm = max(R.x, R.x + R.y * (R.w - R.z));
          vec3 oc = ro - A; float bU = dot(rd, U), cU = dot(oc, U);
          vec3 dp = rd - bU * U, op = oc - cU * U;
          float a = dot(dp, dp); if (a < 1e-6) return vec3(0.0);
          float b = dot(dp, op), c = dot(op, op) - Rm * Rm;
          float disc = b * b - a * c; if (disc <= 0.0) return vec3(0.0);
          float sq = sqrt(disc); float t0 = (-b - sq) / a, t1 = (-b + sq) / a;
          if (abs(bU) > 1e-5) { float ta = (R.z - cU) / bU, tb = (R.w - cU) / bU; t0 = max(t0, min(ta, tb)); t1 = min(t1, max(ta, tb)); }
          else if (cU < R.z || cU > R.w) return vec3(0.0);
          t0 = max(t0, 0.0); t1 = min(t1, tMax);
          if (t1 <= t0) return vec3(0.0);
          float dt = (t1 - t0) / 12.0, acc = 0.0;
          for (int k = 0; k < 12; k++) {
            float t = t0 + (float(k) + jit) * dt; vec3 p = ro + rd * t;
            vec3 q = p - A; float s = dot(q, U); float rho = length(q - s * U);
            float Rs = R.x + R.y * (s - R.z);
            float prof = 1.0 - smoothstep(Rs * 0.5, Rs, rho);
            float ends = smoothstep(R.z, R.z + 0.5, s) * (1.0 - smoothstep(R.w - 1.4, R.w, s));
            float n = vn3(p * 1.6 + vec3(0.0, -uTime * 0.07, uTime * 0.05)) * 0.6 + vn3(p * 4.1 + uTime * 0.11) * 0.4;
            acc += prof * ends * (0.45 + 1.1 * n);
          }
          return C.rgb * acc * dt * hg(dot(rd, U), C.a);
        }
        void main(){
          vec4 col = texture2D(tColor, vUv);
          float z = texture2D(tDepth, vUv).x;
          vec4 vp = uInvProj * vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); vp /= vp.w;
          vec3 wp = (uCamWorld * vec4(vp.xyz, 1.0)).xyz;
          vec3 rd = normalize(wp - uCamPos);
          bool sky = z >= 0.99999;
          float tMax = sky ? 1e4 : length(vp.xyz);
          // 습한 안개 (밀림, 신전 정면 z>0 영역만)
          if (uMist.w > 0.0 && uCamPos.z > 0.0) {
            float tl = tMax; if (rd.z < -1e-4) tl = min(tl, uCamPos.z / -rd.z);
            float H = uMist.z, k = rd.y / H, base = uMist.x * exp(-(uCamPos.y - uMist.y) / H);
            float od = abs(k) < 1e-4 ? base * tl : base * (1.0 - exp(-k * tl)) / k;
            float T = exp(-od * uMist.w);
            col.rgb = col.rgb * T + uMistCol * (1.0 - T);
          }
          float jit = ign(gl_FragCoord.xy);
          vec3 add = vec3(0.0);
          for (int i = 0; i < NB; i++) add += beam(i, uCamPos, rd, tMax, jit);
          col.rgb = uBeamOnly > 0.5 ? add : col.rgb + add;
          // 물리 렌즈 착란원 (부호: 앞 -, 뒤 +), 픽셀 반지름
          float D = sky ? 1e4 : -vp.z;
          float f = uFocal * 0.001, A = f / uN;
          float coc = A * f * (D - uFocus) / (D * max(uFocus - f, 1e-4)) / (uSensorH * 0.001) * uResY * 0.5;
          gl_FragColor = vec4(col.rgb, clamp(coc, -uMaxCoc, uMaxCoc));
        }`,
    }));

    // DOF: 절반 해상도에서 산란형 수집(gather) → 전해상도 합성. 착란원(CoC)은 전해상도 픽셀 단위로 저장되어 있음
    this.rtH = new THREE.WebGLRenderTarget(4, 4, opt);
    this.dof = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tIn: { value: null }, uTexel: { value: new THREE.Vector2() }, uMaxR: { value: 10 }, uRad: { value: quality.dofStep } },
      vertexShader: VS,
      fragmentShader: /* glsl */`
        uniform sampler2D tIn; uniform vec2 uTexel; uniform float uMaxR; uniform float uRad;
        varying vec2 vUv;
        ${NOISE}
        void main(){
          vec4 c = texture2D(tIn, vUv);
          float cc = c.a * 0.5, cs = abs(cc);          // 절반 해상도 픽셀 단위
          vec3 acc = c.rgb; float tot = 1.0, near = 0.0;
          float radius = uRad;
          float ang = ign(gl_FragCoord.xy) * 6.2831853;
          for (int i = 0; i < 300; i++) {
            if (radius >= uMaxR) break;
            vec2 tc = vUv + vec2(cos(ang), sin(ang)) * uTexel * radius;
            vec4 s = texture2D(tIn, tc);
            float sa = s.a * 0.5, ss = abs(sa);
            if (sa > cc) ss = min(ss, cs * 2.0);
            float m = smoothstep(radius - 0.5, radius + 0.5, ss);
            acc += mix(acc / tot, s.rgb, m);
            near += m * step(sa, cc - 0.5) * step(sa, -0.5);
            tot += 1.0;
            ang += 2.39996323;
            radius += uRad / radius;
          }
          gl_FragColor = vec4(acc / tot, clamp(near / tot * 2.5, 0.0, 1.0));
        }`,
    }));
    this.comp = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tSharp: { value: null }, tBlur: { value: null }, uHT: { value: new THREE.Vector2() } },
      vertexShader: VS,
      fragmentShader: /* glsl */`
        uniform sampler2D tSharp, tBlur; uniform vec2 uHT; varying vec2 vUv;
        void main(){
          vec4 s = texture2D(tSharp, vUv);
          // 절반 해상도 블러의 회전 디더를 텐트 필터 업샘플로 정리
          vec4 b = 0.25 * (texture2D(tBlur, vUv + uHT * vec2(-0.75, -0.75)) + texture2D(tBlur, vUv + uHT * vec2(0.75, -0.75))
                         + texture2D(tBlur, vUv + uHT * vec2(-0.75, 0.75)) + texture2D(tBlur, vUv + uHT * vec2(0.75, 0.75)));
          float w = max(smoothstep(0.6, 2.4, abs(s.a)), b.a);
          gl_FragColor = vec4(mix(s.rgb, b.rgb, w), 1.0);
        }`,
    }));

    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 1.6);

    this.fin = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: {
        tIn: { value: null }, tA: { value: null }, tDepth: { value: null }, uDebug: { value: 0 }, uMaxCoc: U.uMaxCoc,
        uExposure: { value: 1 }, uWhite: { value: 0 }, uVignette: { value: 0.3 }, uTime: U.uTime, uRes: { value: new THREE.Vector2() },
        uGrade: { value: 0 }, uNear: { value: 0.05 }, uFar: { value: 140 },
      },
      vertexShader: VS,
      fragmentShader: /* glsl */`
        uniform sampler2D tIn, tA, tDepth; uniform int uDebug; uniform float uMaxCoc;
        uniform float uExposure, uWhite, uVignette, uTime, uGrade, uNear, uFar; uniform vec2 uRes;
        varying vec2 vUv;
        ${NOISE}
        // AgX (Troy Sobotka) 최소 구현 + punchy look
        vec3 agxCurve(vec3 x){ vec3 x2 = x * x, x4 = x2 * x2;
          return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; }
        vec3 agx(vec3 v){
          const mat3 m = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051,
                              0.0784335999999992, 0.878468636469772, 0.0784336,
                              0.0792237451477643, 0.0791661274605434, 0.879142973793104);
          v = m * v; v = clamp(log2(max(v, 1e-10)), -12.47393, 4.026069);
          v = (v + 12.47393) / 16.499999; return agxCurve(v); }
        vec3 agxLook(vec3 v, float sat, float pw){ float l = dot(v, vec3(0.2126, 0.7152, 0.0722)); v = pow(max(v, 0.0), vec3(pw)); return l + sat * (v - l); }
        vec3 agxEotf(vec3 v){
          const mat3 mi = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438,
                               -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
                               -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
          return pow(max(mi * v, 0.0), vec3(2.2)); }
        vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
        void main(){
          vec3 c = texture2D(tIn, vUv).rgb;
          if (uDebug == 3) { float k = texture2D(tA, vUv).a / uMaxCoc; gl_FragColor = vec4(srgb(vec3(max(-k, 0.0), 1.0 - abs(k), max(k, 0.0)) * 0.8), 1.0); return; }
          if (uDebug == 4) { float z = texture2D(tDepth, vUv).x; float d = 2.0 * uNear * uFar / (uFar + uNear - (z * 2.0 - 1.0) * (uFar - uNear)); gl_FragColor = vec4(vec3(1.0 - clamp(log2(d) / 6.0, 0.0, 1.0)), 1.0); return; }
          if (uDebug == 6) { gl_FragColor = vec4(srgb(clamp(texture2D(tA, vUv).rgb * uExposure * 0.5, 0.0, 1.0)), 1.0); return; }
          c *= uExposure;
          vec2 q = vUv - 0.5; q.x *= 16.0 / 9.0;
          c *= 1.0 - uVignette * smoothstep(0.15, 0.95, dot(q, q) * 2.2);
          // 장면별 그레이드: 밀림(녹색 그늘) → 복도(호박색) → 홀(차가운 빛/따뜻한 불 대비)
          float gJ = 1.0 - clamp(uGrade, 0.0, 1.0), gC = 1.0 - abs(uGrade - 1.0), gH = clamp(uGrade - 1.0, 0.0, 1.0);
          float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
          vec3 sh = vec3(0.92, 1.04, 0.96) * gJ + vec3(1.05, 0.98, 0.9) * gC + vec3(0.94, 0.98, 1.06) * gH;
          c *= mix(sh, vec3(1.0), smoothstep(0.0, 0.6, lum));
          vec3 t = agxEotf(agxLook(agx(c), 1.18 + 0.08 * gH, 1.12));
          t = mix(t, vec3(1.0, 0.985, 0.955), uWhite);
          vec3 s = srgb(clamp(t, 0.0, 1.0));
          s += (h13(vec3(gl_FragCoord.xy, floor(uTime * 24.0))) - 0.5) * 0.018;
          gl_FragColor = vec4(s, 1.0);
        }`,
    }));
  }

  setSize(w, h) {
    this.w = w; this.h = h;
    this.sceneRT.setSize(w, h);
    this.sceneRT.depthTexture.image.width = w; this.sceneRT.depthTexture.image.height = h;
    this.rtA.setSize(w, h); this.rtB.setSize(w, h);
    const hw = Math.max(2, Math.ceil(w / 2)), hh = Math.max(2, Math.ceil(h / 2));
    this.rtH.setSize(hw, hh);
    this.bloom.setSize(w, h);
    this.U.uResY.value = h;
    this.dof.material.uniforms.uTexel.value.set(1 / hw, 1 / hh);
    this.comp.material.uniforms.uHT.value.set(1 / hw, 1 / hh);
    this.fin.material.uniforms.uRes.value.set(w, h);
    this.U.uMaxCoc.value = this.q.dofMax * h / 1080;
  }

  render(scene, camera, P) {
    const r = this.r, U = this.U;
    r.setRenderTarget(this.sceneRT); r.clear(); r.render(scene, camera);
    const debug = P.debug;
    // 1) 빛기둥 + 안개 + CoC
    const pu = this.pre.material.uniforms;
    pu.tColor.value = this.sceneRT.texture; pu.tDepth.value = this.sceneRT.depthTexture;
    pu.uInvProj.value.copy(camera.projectionMatrixInverse); pu.uCamWorld.value.copy(camera.matrixWorld);
    pu.uCamPos.value.copy(camera.position);
    pu.uMist.value.w = P.mist; pu.uMistCol.value.copy(P.mistCol);
    pu.uBeamOnly.value = debug === 6 ? 1 : 0;
    r.setRenderTarget(this.rtA); this.pre.render(r);
    // 2) DOF: 이번 프레임에 나올 수 있는 최대 착란원까지만 샘플
    const f = U.uFocal.value * 0.001, A = f / U.uN.value, S = U.uFocus.value;
    const px = (c) => Math.abs(c) / (U.uSensorH.value * 0.001) * U.uResY.value * 0.5;
    const cNear = px(A * f * (0.35 - S) / (0.35 * (S - f))), cFar = px(A * f / (S - f));
    const maxR = debug === 1 || debug === 2 ? 0 : Math.min(U.uMaxCoc.value, Math.max(cNear, cFar));
    this.dof.material.uniforms.tIn.value = this.rtA.texture;
    this.dof.material.uniforms.uMaxR.value = maxR * 0.5;
    r.setRenderTarget(this.rtH); this.dof.render(r);
    this.comp.material.uniforms.tSharp.value = this.rtA.texture;
    this.comp.material.uniforms.tBlur.value = maxR > 0 ? this.rtH.texture : this.rtA.texture;
    r.setRenderTarget(this.rtB); this.comp.render(r);
    // 3) 블룸 (rtB에 더해짐)
    if (debug !== 1) {
      this.bloom.strength = P.bloom;
      this.bloom.render(r, null, this.rtB, 0, false);
    }
    // 4) 출력
    const fu = this.fin.material.uniforms;
    fu.tIn.value = debug === 1 ? this.sceneRT.texture : this.rtB.texture;
    fu.tA.value = this.rtA.texture; fu.tDepth.value = this.sceneRT.depthTexture;
    fu.uDebug.value = debug; fu.uExposure.value = P.exposure; fu.uWhite.value = debug === 1 ? 0 : P.white;
    fu.uVignette.value = P.vignette; fu.uGrade.value = P.grade;
    fu.uNear.value = camera.near; fu.uFar.value = camera.far;
    r.setRenderTarget(null); this.fin.render(r);
  }
}
