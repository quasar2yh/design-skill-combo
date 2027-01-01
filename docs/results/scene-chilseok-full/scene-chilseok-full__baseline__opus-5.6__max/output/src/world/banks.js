import * as THREE from 'three';
import { HEAD } from '../ink/glsl.js';
import { rng, gauss } from '../util.js';
import { HALF } from './bridge.js';

// 다리 양 끝을 받치는 구름 언덕과 화면 앞을 지나는 구름. 공을 겹쳐 뭉게구름을 만들고 먹선은 공통 단계에서 긋는다
const VERT = /* glsl */`
${HEAD}
in vec3 position; in vec4 iPuff; in vec2 iSeed;
uniform mat4 viewMatrix, projectionMatrix; uniform float uTime;
out vec3 vN, vW; out float vZ, vLow; flat out float vId;
void main(){
  float s = iSeed.x;
  float r = iPuff.w * (1. + .035 * sin(uTime * (.7 + s) + s * 40.));
  vec3 o = iPuff.xyz + vec3(.16 * sin(uTime * .31 + s * 30.), .07 * sin(uTime * .8 + s * 50.), 0.) * iPuff.w;
  // 가장자리가 부채꼴로 겹치게 공 표면에 잔구릉을 둔다
  vec3 n = normalize(position);
  float lobe = abs(sin(n.x * 4.1 + s * 17.)) * abs(cos(n.y * 3.7 + s * 29.)) * .5 + .5 * abs(sin(n.z * 4.6 + n.y * 2. + s * 11.));
  vec3 w = o + n * r * (.90 + .13 * lobe) * vec3(1.12, .86, 1.);
  vec4 mv = viewMatrix * vec4(w, 1.);
  gl_Position = projectionMatrix * mv;
  vN = normalize(n * vec3(.9, 1.15, 1.)); vW = w; vZ = -mv.z; vId = 120. + iSeed.y; vLow = n.y;
}`;
const FRAG = /* glsl */`
${HEAD}
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gInfo;
in vec3 vN, vW; in float vZ, vLow; flat in float vId;
uniform mat4 viewMatrix; uniform vec3 uEye, uLit, uInk, uMist, uTint; uniform vec3 uTintAt; uniform sampler2D tNoise;
void main(){
  vec3 v = normalize(uEye - vW), n = normalize(vN);
  float g = texture(tNoise, gl_FragCoord.xy / 700.).g, big = texture(tNoise, vW.xy * .023 + vW.z * .015).r;
  float edge = 1. - max(dot(n, v), 0.);
  float lit = smoothstep(.12, .95, edge + (g - .5) * .10 + (big - .5) * .25) * smoothstep(-.55, .55, n.y + (big - .5) * .5);
  vec3 c = mix(uInk, uLit, clamp(lit * 1.05 + .12 * big, 0., 1.));
  c = mix(c, uMist, smoothstep(.25, -.75, vLow) * .85);
  c = mix(c, uMist * .82, smoothstep(-2.5, -11., vW.y) * .8);
  c += uTint * exp(-length(vW - uTintAt) * .42) * (.35 + .65 * lit);
  c *= .92 + .16 * g;
  gColor = vec4(c, 0.);
  vec3 vn = normalize(mat3(viewMatrix) * n);
  gInfo = vec4(vn.xy, vId, vZ);
}`;

export class Banks {
  constructor(stage) {
    const r = rng(6161), puffs = [], seeds = [];
    const put = (x, y, z, s, id) => { puffs.push(x, y, z, s); seeds.push(r(), id); };
    for (const s of [-1, 1]) {
      // 다리 끝이 내려앉는 구름 언덕
      for (let i = 0; i < 26; i++) { const a = r(), x = s * (HALF - 0.6 + 7.5 * a), z = -2.4 + gauss(r) * 2.0 - 1.2 * a; put(x, -1.55 - 0.5 * r() + 0.9 * a - Math.abs(z) * 0.05, z, 0.85 + 1.0 * r() + 0.9 * a, s > 0 ? 1 : 2); }
      for (let i = 0; i < 9; i++) put(s * (HALF + 1.2 + 6 * r()), -2.15 - 0.5 * r(), 2.2 + 1.3 * r(), 0.70 + 0.6 * r(), s > 0 ? 3 : 4);
      for (let i = 0; i < 12; i++) put(s * (HALF + 3 + 11 * r()), -3.4 + 2.6 * r(), -7 + gauss(r) * 3, 1.8 + 1.8 * r(), s > 0 ? 5 : 6);
      put(s * (HALF - 1.0), -0.98, -0.12, 0.96, s > 0 ? 1 : 2); // 두 사람이 기다리는 자리
      // 언덕 밑동: 구름바다까지 내려가며 넓어진다
      for (let i = 0; i < 46; i++) { const d = Math.pow(r(), 0.8), w = 2.5 + 6 * d; put(s * (HALF + 3.4 + (r() - 0.42) * w * 1.7), -3.2 - 10 * d, -1.0 + gauss(r) * (1.5 + 2 * d), 1.5 + 1.5 * r() + 1.5 * d, (s > 0 ? 7 : 8) + 2 * (i % 3)); }
    }
    this.count = puffs.length / 4;
    const base = new THREE.SphereGeometry(1, 22, 15), g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', base.attributes.position); if (base.index) g.setIndex(base.index);
    g.setAttribute('iPuff', new THREE.InstancedBufferAttribute(new Float32Array(puffs), 4)); g.setAttribute('iSeed', new THREE.InstancedBufferAttribute(new Float32Array(seeds), 2));
    g.instanceCount = this.count; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const C = (a, b, c) => ({ value: new THREE.Vector3(a, b, c) });
    this.u = { uTime: stage.common.uTime, tNoise: stage.common.tNoise, uEye: C(0, 0, 0), uLit: C(0.66, 0.73, 0.82), uInk: C(0.17, 0.225, 0.36), uMist: C(0.22, 0.29, 0.44), uTint: C(0, 0, 0), uTintAt: C(0, 0, 0) };
    this.mesh = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u }));
    this.mesh.frustumCulled = false;
    this.mesh.onBeforeRender = (a, b, cam) => this.u.uEye.value.setFromMatrixPosition(cam.matrixWorld);
  }
}
