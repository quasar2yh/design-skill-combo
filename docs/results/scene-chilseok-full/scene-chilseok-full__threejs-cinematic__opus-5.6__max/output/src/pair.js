// 다리가 흩어지면 두 사람은 빛 두 줄기가 되어 은하수 양쪽의 견우성과 직녀성으로 돌아간다.
// 출발점(다리 위)과 도착점(별)은 화면 좌표로 받아, 늦게 출발하는 알갱이들이 꼬리를 만든다.
import * as THREE from 'three';
import { mat, mesh, quadGeo, rng, v2, clamp } from './core.js';
import { GRAIN_TINTS } from './sky.js';

export function makePair() {
  const N = 2 * 190, r = rng(77), A = [], B = [];
  for (let i = 0; i < N; i++) { const k = i >> 1; A.push(i & 1, k ? r() : 0, r.gauss(), r.gauss()); B.push(k ? 1.0 + Math.pow(r(), 2.6) * 3.4 : 8.5, r()); }
  const Q = { uA0: { value: v2() }, uA1: { value: v2() }, uB0: { value: v2() }, uB1: { value: v2() }, uK: { value: 0 }, uOn: { value: 0 }, uC0: { value: GRAIN_TINTS[3] }, uC1: { value: GRAIN_TINTS[5] } };
  const m = mesh(quadGeo(N, { aA: [new Float32Array(A), 4], aB: [new Float32Array(B), 2] }), mat({
    name: 'pair', blend: 'add', depthWrite: false, depthTest: false, uniforms: Q,
    vs: /* glsl */`
    in vec4 aA; in vec2 aB; out vec2 vQ; flat out vec3 vT; flat out float vA; uniform vec2 uA0, uA1, uB0, uB1; uniform float uK, uOn; uniform vec3 uC0, uC1;
    void main(){
      float lag = aA.y*.50, k = clamp((uK - lag*.55)/(1. - .50*.55), 0., 1.), e = k*k*(3. - 2.*k), sd = aA.x < .5 ? -1. : 1.;
      vec2 a = aA.x < .5 ? uA0 : uA1, b = aA.x < .5 ? uB0 : uB1, c = mix(a, b, .42) + vec2(sd*.20, -.04);
      vec2 p = mix(mix(a, c, e), mix(c, b, e), e);
      float body = smoothstep(.10, .0, uK);                                            // 떠나기 전에는 몸의 높이만큼 퍼져 있다
      p += aA.zw*vec2(.006, .020 + .018*body)*mix(1., .15, e)*step(.001, aA.y) + vec2(sin(e*9. + aA.z*4.), cos(e*8. + aA.w*4.))*.009*aA.y*(1. - e)*e*3.;
      vQ = position.xy*4.; vT = mix(aA.x < .5 ? uC0 : uC1, vec3(1., .98, .94), aB.y*.5);
      vA = uOn*(aA.y < .0005 ? 1. : mix(.34, .78, smoothstep(.06, .34, k))*(1. - smoothstep(.80, 1., k)))*(.7 + .3*sin(uT*9. + aB.y*60.));
      gl_Position = vec4(p + position.xy*4.*aB.x*uPix/(uRes*.5), 0., 1.);
    }`,
    fs: /* glsl */`in vec2 vQ; flat in vec3 vT; flat in float vA;
    void main(){ float d = length(vQ); oCol = vec4((mix(vT, vec3(1.), .5)*smoothstep(1., .55, d) + vT*exp(-d*1.15)*.5*smoothstep(4., 2.4, d))*vA, 0.); oInk = vec4(0.); }`,
  }), 42);
  return { Q, mesh: m };
}
