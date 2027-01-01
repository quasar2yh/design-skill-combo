// 가는 비(눈물). 붓끝으로 내리그은 실선과 그 끝에 맺힌 빛 한 점.
import * as THREE from 'three';
import { mat, mesh, quadGeo, rng, U } from './core.js';
import { STREAK_VS } from './sky.js';

export function makeRain() {
  const N = 2600, r = rng(1616), A = [], B = [];
  for (let i = 0; i < N; i++) {
    const near = i < 1500, rad = near ? Math.sqrt(r()) * 6.5 : 6.5 + Math.sqrt(r()) * 15, a = r() * Math.PI * 2;
    A.push(Math.cos(a) * rad, r(), Math.sin(a) * rad, r()); B.push(r.range(.86, 1.14), i / N, r() < .22 ? 1 : 0);
  }
  const R = { uRainAmt: { value: 0 }, uRainK: { value: 1 }, uMid: { value: new THREE.Vector3() }, uTall: { value: 7 }, tDep: { value: null }, uNF: { value: null } };
  const geo = quadGeo(N, { aA: [new Float32Array(A), 4], aB: [new Float32Array(B), 3] });
  const DEP = /* glsl */`uniform sampler2D tDep; uniform vec2 uNF; flat in float vZ;
    float seen(){ float d = texelFetch(tDep, ivec2(gl_FragCoord.xy), 0).r; return step(vZ, uNF.x*uNF.y/(uNF.y - d*(uNF.y - uNF.x))); }`;
  const head = STREAK_VS + /* glsl */`flat out float vZ;
    in vec4 aA; in vec3 aB; out float vA; flat out vec3 vC; uniform float uRainAmt, uRainK, uTall; uniform vec3 uMid;
    vec3 fall(float w){ float y = fract(aA.y - w*(7.6/uTall)*aB.x); vec3 p = vec3(aA.x, y*uTall - .6, aA.z); p.x += p.y*.045; return p + uMid; }
    float gate(){ return smoothstep(fract(aA.w*17.3), fract(aA.w*17.3) + .10, uRainAmt*1.1); }`;
  // 빗줄기
  const line = mesh(geo, mat({
    name: 'rain', blend: 'over', depthWrite: false, depthTest: false, uniforms: R,
    vs: head + /* glsl */`
    void main(){
      vec3 p = fall(uW); vec4 v = viewMatrix*vec4(p, 1.); float z = -v.z, g = gate(); vZ = z;
      float ln = mix(.20, .42, aA.w); vec3 q = p + vec3(.045*ln, ln, 0.);                                     // 잔상까지 그은 획의 길이
      if (g < .01 || z < .5 || p.y + .6 - uMid.y > uTall - .32) { gl_Position = vec4(3., 3., 3., 1.); vA = 0.; return; }
      float w = clamp(.0022*projectionMatrix[1][1]*uRes.y*.5/z, .75*uPix, 1.9*uPix);
      vec4 v1 = viewMatrix*vec4(q, 1.); streak(projectionMatrix*v, projectionMatrix*v1, w, aA.w, 0.); vK = max(vK, .8);   // 카메라가 돌아도 비는 곧게 내린다
      vec4 c = projectionMatrix*v; gl_Position.z = c.z/c.w;
      vA = g*uRainK*mix(.80, .42, smoothstep(2., 16., z))*(.55 + .45*aA.w)*smoothstep(.5, 1.3, z); vC = mix(vec3(.80, .87, .96), vec3(1., .88, .68), aB.z);
    }`,
    fs: DEP + /* glsl */`in vec3 vQ; in float vK, vA; flat in float vSeed, vR; flat in vec3 vC;
    void main(){ float x = vQ.x/(vQ.z + 1.)*.5 + .5, e = smoothstep(1., .35, abs(vQ.y)); float a = e*vA*smoothstep(0., .85, x)*smoothstep(1., .97, x); a *= seen(); if (a < .004) discard; oCol = vec4(vC*a, a*.9); oInk = vec4(0., 0., 0., a*.5); }`,
  }), 40);
  // 빗방울 끝에 맺힌 빛
  const bead = mesh(geo, mat({
    name: 'bead', blend: 'add', depthWrite: false, depthTest: false, uniforms: R,
    vs: /* glsl */`out vec2 vP;` + head + /* glsl */`
    void main(){
      vec3 p = fall(uW); vec4 v = viewMatrix*vec4(p, 1.); float z = -v.z, g = gate(); vZ = z; float tw = pow(.5 + .5*sin(aA.w*90. + p.y*11.), 4.);
      if (g < .01 || z < .6 || fract(aA.w*41.) > .55) { gl_Position = vec4(3., 3., 3., 1.); vA = 0.; return; }
      vec4 c = projectionMatrix*v; float px = clamp(.0062*projectionMatrix[1][1]*uRes.y*.5/z, 1.3*uPix, 5.5*uPix);
      vP = position.xy*3.; gl_Position = vec4(c.xy/c.w + position.xy*3.*px/(uRes*.5), c.z/c.w, 1.);
      vA = g*uRainK*(.25 + 1.1*tw)*smoothstep(13., 4., z)*smoothstep(.6, 1.4, z); vC = mix(vec3(.84, .92, 1.), vec3(1., .80, .50), aB.z);
    }`,
    fs: DEP + /* glsl */`in vec2 vP; in float vA; flat in vec3 vC;
    void main(){ float d = length(vP); oCol = vec4((mix(vC, vec3(1.), .6)*smoothstep(1., .45, d) + vC*exp(-d*1.9)*.55*smoothstep(3., 1.8, d))*vA*seen(), 0.); oInk = vec4(0.); }`,
  }), 41);
  return { R, list: [line, bead], set(amt, x, y, z) { R.uRainAmt.value = amt; R.uMid.value.set(x, y, z); line.visible = bead.visible = amt > 0; } };
}
