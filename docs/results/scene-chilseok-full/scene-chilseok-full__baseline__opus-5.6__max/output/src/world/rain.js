import * as THREE from 'three';
import { HEAD } from '../ink/glsl.js';
import { grainGeometry, PIGMENT } from './sky.js';
import { rng } from '../util.js';

// 가는 비. 첫 방울은 정확히 16초에 화면에 든다. 빗줄기 끝에 등불빛과 달빛이 맺힌다
const VERT = /* glsl */`
${HEAD}
in vec2 position; in vec4 iDrop, iLook;
uniform mat4 viewMatrix, projectionMatrix;
uniform float uTime, uStart, uAmt, uGround, uPxM, uSpread, uSpan; uniform vec2 uRes; uniform vec3 uCenter;
out vec2 vP; out float vA, vL, vZ, vBead, vW; out vec3 vCol;
void main(){
  float fall = iLook.x, len = iLook.y, seed = iLook.z, born = uStart + iDrop.w;
  float age = uTime - born;
  float span = uSpan;
  float y = span - mod(age * fall, span), run = floor(age * fall / span);
  vec3 o = uCenter + vec3((iDrop.x + fract(run * .37 + seed) * .8) * uSpread, uGround + y, iDrop.z * uSpread);
  len *= mix(1., uSpread, .5);
  vec3 dir = normalize(vec3(.085, -1., .02));
  vec4 a = viewMatrix * vec4(o, 1.), b = viewMatrix * vec4(o - dir * len, 1.);
  if (age < 0. || a.z > -.35 || b.z > -.35) { gl_Position = vec4(0., 0., 2., 1.); return; }
  vec4 A = projectionMatrix * a, B = projectionMatrix * b;
  vec2 pa = A.xy / A.w * uRes * .5, pb = B.xy / B.w * uRes * .5, d = pb - pa; float L = max(length(d), .001); d /= L;
  float k = uRes.y / 1080., z = -a.z;
  float line = clamp(.0016 * uPxM / z, .55 * k, 2.2 * k), bead = clamp(.0052 * uPxM / z, 1.0 * k, 6.5 * k) * (.7 + .6 * fract(seed * 9.1));
  float w = bead * 2.4 + 1.;
  float u = position.y * .5 + .5;
  vec2 p = pa + d * mix(-w, L, u) + vec2(-d.y, d.x) * position.x * w;
  gl_Position = vec4(p / (uRes * .5), 0., 1.);
  vP = vec2(position.x * w, mix(-w, L, u)); vL = L; vZ = z; vBead = bead; vW = line;
  float near = smoothstep(.5, 1.5, z);
  vA = uAmt * near * smoothstep(0., .5, y) * (.55 + .45 * fract(seed * 5.7));
  // 서쪽(등불)은 따뜻하게, 동쪽(달)은 차갑게
  float side = smoothstep(-1.6, 1.6, o.x - uCenter.x + (fract(seed * 3.3) - .5) * 1.6);
  vCol = mix(vec3(1., .80, .50), vec3(.84, .92, 1.), side);
}`;
const FRAG = /* glsl */`
${HEAD}
in vec2 vP; in float vA, vL, vZ, vBead, vW; in vec3 vCol;
uniform sampler2D tInfo; out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  if (z < vZ) discard;
  float t = clamp(vP.y / vL, 0., 1.);
  float ln = smoothstep(vW + .6, vW - .4, abs(vP.x)) * step(0., vP.y) * step(vP.y, vL) * pow(1. - t, 1.4) * .50;
  float r = length(vP * vec2(1., .82)) / vBead;
  float bead = smoothstep(1.15, .7, r), halo = exp(-r * r * .9) * .35;
  float a = clamp(max(ln, bead), 0., 1.) * vA;
  vec3 c = mix(vec3(.80, .86, .94), vCol, clamp(bead + .3, 0., 1.));
  o = vec4(c * (a + halo * vA * .5), a * .8);
}`;
export class Rain {
  constructor(stage) {
    const r = rng(1616), N = 1500, d = new Float32Array(N * 4), l = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      const a = r() * Math.PI * 2, R = 0.5 + 6.5 * Math.sqrt(r());
      // 처음에는 드문드문, 1.2초에 걸쳐 차츰 촘촘해진다
      d.set([Math.cos(a) * R, 0, Math.sin(a) * R, 1.35 * Math.pow(r(), 0.62)], i * 4);
      l.set([6.4 + 2.2 * r(), 0.13 + 0.17 * r(), r(), 0], i * 4);
    }
    const c = stage.common;
    this.u = { uTime: c.uTime, uRes: c.uRes, uPxM: c.uPxM, tInfo: c.tInfo, uStart: { value: 15.28 }, uAmt: { value: 1 }, uGround: { value: 0 }, uSpread: { value: 1 }, uSpan: { value: 7.5 }, uCenter: { value: new THREE.Vector3() } };
    this.mesh = new THREE.Mesh(grainGeometry({ iDrop: new THREE.InstancedBufferAttribute(d, 4), iLook: new THREE.InstancedBufferAttribute(l, 4) }, N),
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, ...PIGMENT }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 20;
  }
}
