// Sky backdrop (drawn last, only where nothing else is) and stars that go out one by one.
import * as THREE from 'three';
import { uni, mat, HASH, rng, v3 } from './gl.js';
import { SKY } from './shade.js';

uni('uStarT', 0);        // star clock in seconds: every star has its own moment to vanish between ~0.3 and 5.5
uni('uStarK', 1);        // overall star strength
uni('uCamR', v3()); uni('uCamU', v3()); uni('uCamF', v3());   // camera basis scaled by the half-FOV tangents
uni('uPx', 1);           // render height / 1080

export function makeSky(scene) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = mat(/* glsl */`in vec3 position; out vec3 vD; uniform vec3 uCamR, uCamU, uCamF; void main(){ vD = uCamF + uCamR*position.x + uCamU*position.y; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
    /* glsl */`${SKY}${HASH} in vec3 vD; out vec4 o; uniform sampler2D tN2; uniform float uTime;
    void main(){
      vec3 d = normalize(vD); vec3 c = skyBase(d);
      // high cirrus: streaks combed by the wind, brighter towards the sun
      if (uSkyK.w > 0.001 && d.y > 0.0){
        vec2 q = d.xz/(d.y + 0.16); q = mat2(0.93, 0.36, -0.36, 0.93)*q;
        vec2 w = vec2(textureLod(tN2, q*0.031 + 0.2, 0.0).r, textureLod(tN2, q*0.027 + 0.7, 0.0).r) - 0.5;
        float s = texture(tN2, vec2(q.x*0.045, q.y*0.17) + w*0.16).b, t = texture(tN2, vec2(q.x*0.11, q.y*0.52) + w*0.25).b, b = textureLod(tN2, q*0.02 + 0.45, 0.0).r;
        float a = smoothstep(0.42, 0.86, s*0.62 + t*0.26 + b*0.30)*smoothstep(0.015, 0.16, d.y)*uSkyK.w;
        float mu = max(dot(d, uSunDir), 0.0); vec3 lit = mix(uHor, uGlowC, 0.45)*(0.75 + 1.1*pow(mu, 8.0)) + uMid*0.25;
        c = mix(c, lit, a*0.75);
      }
      float mu = dot(d, uSunDir), r = 0.0098;                    // the disc, a little larger than life
      float disc = smoothstep(cos(r*1.12), cos(r*0.90), mu);
      c += uSunCol*uGlowK.w*disc*step(-0.02, d.y);
      c += (h21(gl_FragCoord.xy) - 0.5)*0.0022*(c + 0.02);       // dither the gradient
      o = vec4(min(c, vec3(60.0)), 1.0);
    }`, {}, { depthTest: true, depthFunc: THREE.LessEqualDepth, depthWrite: false });
  const sky = new THREE.Mesh(g, m); sky.frustumCulled = false; sky.renderOrder = 100; scene.add(sky);

  // stars: position on the dome, magnitude, vanish time, colour
  const N = 3600, R = rng(77), P = new Float32Array(N * 3), A = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const az = R() * Math.PI * 2, y = Math.pow(R(), .85), r = Math.sqrt(1 - y * y); P.set([Math.cos(az) * r, y, Math.sin(az) * r], i * 3);
    const mag = Math.pow(R(), 5.5), low = 1 - Math.min(1, y * 3.2);                        // few bright, many faint
    // faint and low stars go first; the brightest hold on until just before sunrise
    const t = .30 + 4.5 * Math.pow(Math.min(1, Math.max(0, .10 + mag * .95 + R() * .34 - low * .22)), 1.15) + R() * .55; A.set([mag, Math.max(.3, t), R(), R()], i * 4);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(P, 3)); sg.setAttribute('aS', new THREE.BufferAttribute(A, 4));
  const sm = mat(/* glsl */`in vec3 position; in vec4 aS; uniform mat4 projectionMatrix, viewMatrix; uniform float uStarT, uStarK, uTime, uPx; out vec4 vC; out float vR;
    void main(){ vec4 p = projectionMatrix*vec4(mat3(viewMatrix)*position*100.0, 1.0); gl_Position = p; gl_Position.z = p.w*0.99999;
      float left = aS.y - uStarT, on = smoothstep(0.0, 0.32, left), fl = exp(-pow((left - 0.34)/0.10, 2.0))*0.7;         // a last small flare, then gone
      float tw = 0.80 + 0.20*sin(uTime*(5.0 + aS.z*9.0) + aS.w*40.0);
      float b = (0.075 + aS.x*1.75)*uStarK*(on*tw + fl); vR = (1.15 + aS.x*1.35)*uPx; gl_PointSize = vR*2.0 + 2.0;
      vC = vec4(mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.90, 0.78), step(0.72, aS.z)), b); if (b < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    /* glsl */`in vec4 vC; in float vR; out vec4 o; void main(){ vec2 q = (gl_PointCoord - 0.5)*(vR*2.0 + 2.0); float r = length(q)/vR; o = vec4(vC.rgb*vC.a*exp(-r*r*2.6), 1.0); }`,
    {}, { depthTest: true, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending });
  const stars = new THREE.Points(sg, sm); stars.frustumCulled = false; stars.renderOrder = -99; scene.add(stars);
  return { sky, stars };
}
