// Weather-shaped volumetric cloud sea (bounded slab on a curved deck),
// marched at reduced resolution against the scene depth, plus screen-space
// sun shafts. Field textures are generated once (deterministic seed).
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { perlin3, worley3, fbm2 } from './noise.js';
import { ATMO_GLSL } from './atmosphere.js';

export const CLOUD = {
  bottom: -320, top: 55,           // slab bounds (m, world y)
  shapeScale: 1300, detailScale: 230, weatherScale: 9000,
  coverageMin: 0.74, coverageMax: 1.0,
  density: 0.075,                  // extinction per metre at d = 1
  maxMarch: 3600, steps: 64, lightSteps: 5,
  wind: [3.2, 0, 1.1],             // m/s, per-field multipliers below
};

function remap(v, a, b, c, d) { return c + ((v - a) * (d - c)) / (b - a); }

export function buildCloudTextures(seed) {
  // Base shape: Perlin-Worley (R) + Worley fbm (G), tileable 64^3
  const N = 64;
  const shape = new Uint8Array(N * N * N * 2);
  let o = 0;
  for (let k = 0; k < N; k++)
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = i / N, y = j / N, z = k / N;
        let p = 0.5 * perlin3(x * 4, y * 4, z * 4, 4, seed) + 0.25 * perlin3(x * 8, y * 8, z * 8, 8, seed + 1) + 0.125 * perlin3(x * 16, y * 16, z * 16, 16, seed + 2);
        p = Math.min(1, Math.max(0, p * 0.9 + 0.5));
        const wf = (1 - worley3(x, y, z, 4, seed + 3)) * 0.625 + (1 - worley3(x, y, z, 8, seed + 4)) * 0.25 + (1 - worley3(x, y, z, 16, seed + 5)) * 0.125;
        const pw = Math.min(1, Math.max(0, remap(p, wf - 1, 1, 0, 1)));
        shape[o++] = Math.round(pw * 255);
        shape[o++] = Math.round(Math.min(1, wf) * 255);
      }
  const tShape = new THREE.Data3DTexture(shape, N, N, N);
  tShape.format = THREE.RGFormat; tShape.type = THREE.UnsignedByteType;
  tShape.minFilter = tShape.magFilter = THREE.LinearFilter;
  tShape.wrapS = tShape.wrapT = tShape.wrapR = THREE.RepeatWrapping;
  tShape.unpackAlignment = 1; tShape.needsUpdate = true;

  // Detail: Worley fbm, tileable 32^3
  const M = 32;
  const det = new Uint8Array(M * M * M);
  o = 0;
  for (let k = 0; k < M; k++)
    for (let j = 0; j < M; j++)
      for (let i = 0; i < M; i++) {
        const x = i / M, y = j / M, z = k / M;
        const w = (1 - worley3(x, y, z, 3, seed + 9)) * 0.625 + (1 - worley3(x, y, z, 6, seed + 10)) * 0.25 + (1 - worley3(x, y, z, 12, seed + 11)) * 0.125;
        det[o++] = Math.round(Math.min(1, w) * 255);
      }
  const tDetail = new THREE.Data3DTexture(det, M, M, M);
  tDetail.format = THREE.RedFormat; tDetail.type = THREE.UnsignedByteType;
  tDetail.minFilter = tDetail.magFilter = THREE.LinearFilter;
  tDetail.wrapS = tDetail.wrapT = tDetail.wrapR = THREE.RepeatWrapping;
  tDetail.unpackAlignment = 1; tDetail.needsUpdate = true;

  // Weather: R coverage, G local deck-top height; tileable 256^2
  const W = 256;
  const wd = new Uint8Array(W * W * 4);
  for (let j = 0; j < W; j++)
    for (let i = 0; i < W; i++) {
      const x = (i / W) * 4, y = (j / W) * 4;
      const c = fbm2(x, y, seed + 20, 5, 4) * 1.3 + 0.5;
      const h = fbm2(x * 1.5, y * 1.5, seed + 30, 4, 6) * 1.3 + 0.5;
      const q = (j * W + i) * 4;
      wd[q] = Math.round(Math.min(1, Math.max(0, c)) * 255);
      wd[q + 1] = Math.round(Math.min(1, Math.max(0, h)) * 255);
      wd[q + 2] = 0; wd[q + 3] = 255;
    }
  const tWeather = new THREE.DataTexture(wd, W, W, THREE.RGBAFormat, THREE.UnsignedByteType);
  tWeather.wrapS = tWeather.wrapT = THREE.RepeatWrapping;
  tWeather.minFilter = tWeather.magFilter = THREE.LinearFilter;
  tWeather.needsUpdate = true;
  // Cirrus sheet field for the sky dome: R billow fbm, G streak fbm (mipmapped)
  const C = 256;
  const cd = new Uint8Array(C * C * 4);
  for (let j = 0; j < C; j++)
    for (let i = 0; i < C; i++) {
      const x = (i / C) * 4, y = (j / C) * 4;
      const a = fbm2(x, y, seed + 40, 5, 4) * 1.4 + 0.5;
      const b = fbm2(x * 2, y * 2, seed + 50, 5, 8) * 1.4 + 0.5;
      const q = (j * C + i) * 4;
      cd[q] = Math.round(Math.min(1, Math.max(0, a)) * 255);
      cd[q + 1] = Math.round(Math.min(1, Math.max(0, b)) * 255);
      cd[q + 2] = 0; cd[q + 3] = 255;
    }
  const tCirrus = new THREE.DataTexture(cd, C, C, THREE.RGBAFormat, THREE.UnsignedByteType);
  tCirrus.wrapS = tCirrus.wrapT = THREE.RepeatWrapping;
  tCirrus.minFilter = THREE.LinearMipmapLinearFilter; tCirrus.magFilter = THREE.LinearFilter;
  tCirrus.generateMipmaps = true; tCirrus.anisotropy = 4; tCirrus.needsUpdate = true;
  return { tShape, tDetail, tWeather, tCirrus };
}

const CLOUD_FRAG = /* glsl */ `
precision highp float;
precision highp sampler3D;
uniform sampler2D tDepth, tWeather, tHeight, tSkyLUT;
uniform sampler3D tShape, tDetail;
uniform mat4 uInvProj, uInvView;
uniform vec3 uCamPos, uSunDir, uSunE, uAmbTop, uAmbBottom, uHazeBeta;
uniform float uTime, uBottom, uTop, uDensity, uCovMin, uCovMax, uMaxMarch, uShapeScale, uDetailScale, uWeatherScale, uFrame;
uniform vec3 uWind;
uniform int uSteps, uDebug;
uniform float uHeightExtent;
varying vec2 vUv;
const float RE = 6360e3;

float remap(float v, float a, float b, float c, float d){ return c + (v - a) * (d - c) / (b - a); }
float hg(float c, float g){ float g2 = g*g; return (1.0 - g2) / (4.0 * PI_A * pow(1.0 + g2 - 2.0*g*c, 1.5)); }
float phase(float c, float k){ return mix(hg(c, -0.2*k), hg(c, 0.75*k), 0.72); }

// height above the curved deck datum
float yEff(vec3 p){ vec2 dxz = p.xz - uCamPos.xz; return p.y + dot(dxz, dxz) / (2.0 * RE); }

float densityAt(vec3 p, bool detail, out float hf){
  float y = yEff(p);
  hf = clamp((y - uBottom) / (uTop - uBottom), 0.0, 1.0);
  vec3 wind = uWind * uTime;
  vec2 w = texture2D(tWeather, (p.xz + wind.xz * 0.6) / uWeatherScale).rg;
  float cov = mix(uCovMin, uCovMax, w.r);
  float topH = mix(0.74, 0.97, w.g);
  float prof = smoothstep(0.0, 0.22, hf) * (1.0 - smoothstep(topH - 0.32, topH, hf));
  if (prof * cov < 0.02) return 0.0;
  vec2 s = texture(tShape, (p + wind) / uShapeScale).rg;
  float base = s.r * 0.6 + s.g * 0.4;
  float d = remap(base * prof, 1.0 - cov, 1.0, 0.0, 1.0);
  if (d <= 0.0) return 0.0;
  if (detail){
    float dn = texture(tDetail, (p + wind * 1.6) / uDetailScale).r;
    float er = mix(1.0 - dn, dn, smoothstep(0.25, 0.6, hf));
    d = remap(d, er * 0.42, 1.0, 0.0, 1.0);
  }
  return clamp(d, 0.0, 1.0) * uDensity;
}

float terrainH(vec2 xz){ return texture2D(tHeight, xz / uHeightExtent + 0.5).r * 1100.0 - 700.0; }
float terrainShadow(vec3 p){
  if (uSunDir.y > 0.6) return 1.0;
  float s = 1.0, d = 18.0;
  for (int i = 0; i < 16; i++){
    vec3 q = p + uSunDir * d;
    if (abs(q.x) > uHeightExtent*0.5 || abs(q.z) > uHeightExtent*0.5) break;
    float h = terrainH(q.xz);
    s = min(s, clamp((q.y - h) / (d * 0.035 + 4.0) + 0.5, 0.0, 1.0));
    d *= 1.42;
  }
  return s;
}

// solve k t^2 + b t + c = 0 for curved horizontal plane y = Y (camera above)
float hitDeck(vec3 ro, vec3 rd, float Y, out float tFar){
  float k = (1.0 - rd.y*rd.y) / (2.0 * RE);
  float b = rd.y, c = ro.y - Y;
  float D = b*b - 4.0*k*c;
  tFar = -1.0;
  if (c <= 0.0) { // inside / below: only far root
    tFar = (-b + sqrt(max(D, 0.0))) / (2.0 * k);
    return 0.0;
  }
  if (b >= 0.0 || D <= 0.0) return -1.0;
  float t1 = 2.0 * c / (-b + sqrt(D));
  tFar = c / (k * t1);
  return t1;
}

float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

void main(){
  vec2 ndc = vUv * 2.0 - 1.0;
  vec4 vp = uInvProj * vec4(ndc, 1.0, 1.0); vp /= vp.w;
  vec3 rd = normalize((uInvView * vec4(vp.xyz, 0.0)).xyz);
  float depth = texture2D(tDepth, vUv).r;
  float sceneDist = 1e9;
  if (depth < 1.0){
    vec4 sp = uInvProj * vec4(ndc, depth * 2.0 - 1.0, 1.0); sp /= sp.w;
    sceneDist = length(sp.xyz);
  }
  vec3 ro = uCamPos;
  float tTopFar, tBotFar;
  float t0 = hitDeck(ro, rd, uTop, tTopFar);
  if (t0 < 0.0 || t0 > sceneDist || t0 > 60000.0){ gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float tb = hitDeck(ro, rd, uBottom, tBotFar);
  float tExit = tb > 0.0 ? tb : tTopFar;
  float t1 = min(min(tExit, sceneDist), t0 + uMaxMarch);
  bool truncated = (t0 + uMaxMarch) < min(tExit, sceneDist);

  int N = uSteps;
  float dt = (t1 - t0) / float(N);
  float jitter = ign(gl_FragCoord.xy + mod(uFrame, 8.0) * 0.0);
  float t = t0 + dt * jitter;
  float T = 1.0; vec3 L = vec3(0.0);
  float mu = dot(rd, uSunDir);
  float tSh = -1.0;
  float repNum = 0.0, repDen = 0.0;
  vec3 lastSrc = vec3(0.0);
  bool hadSrc = false;
  for (int i = 0; i < 160; i++){
    if (i >= N || T < 0.015) break;
    vec3 p = ro + rd * t;
    float hf;
    float sig = densityAt(p, true, hf);
    if (sig > 1e-4){
      if (tSh < 0.0) tSh = terrainShadow(p);
      // short optical-depth march toward the sun
      float od = 0.0, ls = 7.0, lt = 0.0;
      for (int j = 0; j < 6; j++){
        if (j >= ${CLOUD.lightSteps}) break;
        float lh;
        lt += ls;
        od += densityAt(p + uSunDir * (lt - ls * 0.5), false, lh) * ls;
        ls *= 2.0;
      }
      // octave multiple-scattering approximation
      vec3 sunL = vec3(0.0);
      float a = 1.0, b = 1.0, c = 1.0;
      for (int k = 0; k < 4; k++){
        sunL += a * exp(-od * b) * phase(mu, c);
        a *= 0.5; b *= 0.45; c *= 0.55;
      }
      float powder = 1.0 - exp(-sig * 60.0);
      vec3 amb = mix(uAmbBottom, uAmbTop, smoothstep(0.2, 1.0, hf)) * (0.35 + 0.65 * hf);
      vec3 src = uSunE * sunL * tSh * mix(0.55, 1.0, powder) + amb;
      float sT = exp(-sig * dt);
      vec3 Sint = src * (1.0 - sT); // (S - S*T)/sigma with S = sigma*src
      L += T * Sint;
      repNum += t * T * (1.0 - sT); repDen += T * (1.0 - sT);
      T *= sT;
      lastSrc = src; hadSrc = true;
    }
    t += dt;
  }
  if (truncated && hadSrc && T > 0.015){ L += T * lastSrc; repNum += t1 * T; repDen += T; T = 0.0; }
  float dRep = repDen > 0.0 ? repNum / repDen : t0;
  // aerial perspective from the shared atmosphere model
  vec3 Tair = exp(-uHazeBeta * dRep);
  vec3 hd = normalize(vec3(rd.x, max(rd.y, 0.015), rd.z));
  vec3 ins = texture2D(tSkyLUT, skyUV(hd)).rgb;
  L = L * Tair + ins * (1.0 - Tair) * (1.0 - T);
  if (uDebug == 3) { gl_FragColor = vec4(vec3(1.0 - T), 0.0); return; }
  if (uDebug == 4) { gl_FragColor = vec4(vec3(tSh < 0.0 ? 1.0 : tSh) * (1.0 - T), 0.0); return; }
  gl_FragColor = vec4(L, T);
}
`;

const RAYS_FRAG = /* glsl */ `
uniform sampler2D tScene, tDepth, tCloud;
uniform vec2 uSunUV; uniform float uSunVis, uAspect, uThreshold;
varying vec2 vUv;
vec3 src(vec2 uv){
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec3(0.0);
  float d = texture2D(tDepth, uv).r;
  if (d < 1.0) return vec3(0.0);
  vec3 c = texture2D(tScene, uv).rgb * texture2D(tCloud, uv).a;
  vec2 dd = (uv - uSunUV) * vec2(uAspect, 1.0);
  float fall = exp(-dot(dd, dd) * 9.0);
  return min(max(c - uThreshold, 0.0), vec3(40.0)) * fall;
}
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){
  if (uSunVis <= 0.0){ gl_FragColor = vec4(0.0); return; }
  const int S = 48;
  vec2 delta = (uSunUV - vUv) / float(S) * 0.92;
  vec2 uv = vUv + delta * ign(gl_FragCoord.xy);
  vec3 acc = vec3(0.0); float decay = 1.0;
  for (int i = 0; i < S; i++){ acc += src(uv) * decay; decay *= 0.968; uv += delta; }
  gl_FragColor = vec4(acc / float(S) * uSunVis, 1.0);
}
`;

export class CloudPass {
  constructor(shared, textures, heightTex) {
    this.target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.raysTarget = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.uniforms = {
      tDepth: { value: null }, tWeather: { value: textures.tWeather }, tShape: { value: textures.tShape }, tDetail: { value: textures.tDetail },
      tHeight: { value: heightTex }, tSkyLUT: shared.tSkyLUT, uHazeBeta: shared.uHazeBeta,
      uInvProj: { value: new THREE.Matrix4() }, uInvView: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() },
      uSunDir: shared.uSunDir, uSunE: shared.uSunECloud, uAmbTop: { value: new THREE.Vector3() }, uAmbBottom: { value: new THREE.Vector3() },
      uTime: shared.uTime, uBottom: { value: CLOUD.bottom }, uTop: { value: CLOUD.top }, uDensity: { value: CLOUD.density },
      uCovMin: { value: CLOUD.coverageMin }, uCovMax: { value: CLOUD.coverageMax }, uMaxMarch: { value: CLOUD.maxMarch },
      uShapeScale: { value: CLOUD.shapeScale }, uDetailScale: { value: CLOUD.detailScale }, uWeatherScale: { value: CLOUD.weatherScale },
      uWind: { value: new THREE.Vector3(...CLOUD.wind) }, uSteps: { value: CLOUD.steps }, uDebug: shared.uDebug, uFrame: { value: 0 },
      uHeightExtent: { value: 16000 },
    };
    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: ATMO_GLSL + CLOUD_FRAG, depthTest: false, depthWrite: false,
    });
    this.quad = new FullScreenQuad(this.material);
    this.raysUniforms = {
      tScene: { value: null }, tDepth: { value: null }, tCloud: { value: this.target.texture },
      uSunUV: { value: new THREE.Vector2() }, uSunVis: { value: 0 }, uAspect: { value: 16 / 9 }, uThreshold: { value: 2.0 },
    };
    this.raysQuad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: this.raysUniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: RAYS_FRAG, depthTest: false, depthWrite: false,
    }));
  }
  setSize(w, h, scale) {
    this.target.setSize(Math.ceil(w * scale), Math.ceil(h * scale));
    this.raysTarget.setSize(Math.ceil(w * 0.5), Math.ceil(h * 0.5));
  }
  render(renderer, camera, sceneTarget, ambTop, ambBottom, sunUV, sunVis) {
    const u = this.uniforms;
    u.tDepth.value = sceneTarget.depthTexture;
    u.uInvProj.value.copy(camera.projectionMatrixInverse);
    u.uInvView.value.copy(camera.matrixWorld);
    u.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
    u.uAmbTop.value.set(...ambTop);
    u.uAmbBottom.value.set(...ambBottom);
    u.uFrame.value++;
    renderer.setRenderTarget(this.target);
    this.quad.render(renderer);
    const r = this.raysUniforms;
    r.tScene.value = sceneTarget.texture; r.tDepth.value = sceneTarget.depthTexture;
    r.uSunUV.value.copy(sunUV); r.uSunVis.value = sunVis; r.uAspect.value = camera.aspect;
    renderer.setRenderTarget(this.raysTarget);
    this.raysQuad.render(renderer);
    renderer.setRenderTarget(null);
  }
}
