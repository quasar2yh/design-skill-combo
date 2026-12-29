// Powder snow torn off the summit by the wings: once when they are thrown open, then with every beat of the take-off.
// Each flake and puff is a pure function of the story clock, so it is the same on every loop and in every frame rate.
import * as THREE from 'three';
import { uni, mat, rng, v2, smooth } from './gl.js';

uni('uStory', 0);                       // story seconds (runs at 0.4x in shot 4)
uni('uRes', v2(1920, 1080));

// time, centre x z, first and last radius, speed m/s, lift m/s, swirl rad, life s, puffs, sparks
const BURSTS = [
  [12.14, -1.2, -.8, 2.5, 13, 15, 2.6, .30, 1.55, 4200, 1300],
  [16.58, -1.0, -.8, 1.5, 12, 15, 3.4, .55, 1.50, 3600, 1300],
  [17.50, -1.1, 8, 2.0, 18, 13, 2.6, .60, 1.40, 2200, 700],
  [18.44, -2.6, 16, 1.0, 30, 30, 4.6, .95, 1.55, 6500, 2600],
];
const VS = /* glsl */`in vec3 position; in vec4 aV, aS; in vec3 aK; uniform mat4 projectionMatrix, viewMatrix; uniform float uStory; uniform vec2 uRes; out vec3 vP; out vec4 vC;
void main(){ float t = uStory - aS.x, a = t/aS.y; vC = vec4(0.0); if (t <= 0.0 || a >= 1.0){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
  float m = (1.0 - exp(-2.2*t))/2.2; vec3 p = position + vec3(aV.x, 0.0, aV.y)*aV.z*m; float w = aK.y*(1.0 - exp(-1.1*t)), c = cos(w), s = sin(w); p.xz = mat2(c, s, -s, c)*p.xz;
  p.y += aV.w*(1.0 - exp(-1.7*t))/1.7 - 0.5*t*t*(1.0 - aK.x*0.6) + 0.35*sin(t*4.0 + aS.w*50.0)*t; p.xz += 0.5*vec2(sin(t*3.1 + aS.w*80.0), cos(t*2.7 + aS.w*60.0))*t;
  float r = aK.x > 0.5 ? aS.z*(0.35 + 2.1*sqrt(a)) : aS.z; vec4 q = viewMatrix*vec4(p, 1.0); gl_Position = projectionMatrix*q; float px = r*projectionMatrix[1][1]*uRes.y/max(-q.z, 0.5); gl_PointSize = max(px, 1.6); vP = p;
  vC = vec4(smoothstep(0.0, 0.10, a)*pow(1.0 - a, 1.4)*smoothstep(19.75, 19.3, uStory)*aK.z*min(px*px/2.56, 1.0), aK.x, aS.w, a); }`;
const FS = /* glsl */`in vec3 vP; in vec4 vC; out vec4 o; uniform sampler2D tN2; uniform vec3 uSunCol, uSunDir, uAmbT, cameraPosition;
void main(){ vec2 q = gl_PointCoord*2.0 - 1.0; float r = length(q), mu = max(dot(normalize(vP - cameraPosition), uSunDir), 0.0), fw = 0.30 + 0.55*mu*mu + 1.5*pow(mu, 9.0), a;
  if (vC.y > 0.5){ float n = texture(tN2, gl_PointCoord*0.10 + vC.z*vec2(7.0, 13.0)).r - 0.5; a = smoothstep(1.0, 0.0, r + n*1.2)*smoothstep(1.0, 0.7, r)*vC.x; }
  else { a = exp(-r*r*3.0)*vC.x; fw *= 2.6*(0.3 + 0.7*pow(0.5 + 0.5*sin(vC.w*60.0 + vC.z*90.0), 6.0)*2.0); }
  o = vec4((uSunCol*fw*0.36 + uAmbT*(1.0 - 0.30*q.y))*a, a*(vC.y > 0.5 ? 1.0 : 0.35)); }`;

export class Powder {
  // nose: where the sleeping dragon breathes out (shot 1), out: which way
  constructor(scene, ground, nose, out) {
    const R = rng(4711), P = [], A = [], S = [], K = [], share = 1;
    for (let i = 0; i < 260; i++) { const u = R(), big = .14 + .24 * R(), a = Math.atan2(out[2], out[0]) + (R() - .5) * .5; P.push(nose[0], nose[1], nose[2]); A.push(Math.cos(a), Math.sin(a), 1.5 + 1.5 * R(), .45 + .95 * R()); S.push(1.62 + 1.75 * u, 1.5 + 1.1 * R(), big, R()); K.push(1, 0, .085 * (1 - .5 * u)); }      // breath
    for (const [t0, cx, cz, r0, r1, v, lift, sw, life, np, ns] of BURSTS) for (let i = 0, n = Math.round((np + ns) * share); i < n; i++) {
      const puff = i < np * share; let a = R() * 6.2832, r = r0 + (r1 - r0) * Math.sqrt(R()); if (puff) { const c = Math.floor(a / 6.2832 * 46), q = Math.sin(c * 12.9898 + t0 * 7) * 43758.5453, h = q - Math.floor(q); a += (((c + .5) / 46 * 6.2832) - a) * .55 * h; r *= .72 + .5 * h; if (R() > .25 + h) continue; }      // the gust tears the snow off in tongues, not evenly
      const x = cx + Math.cos(a) * r, z = Math.min(cz + Math.sin(a) * r, 40), l = Math.hypot(x, z) + 1e-3, y = ground(x, z), sp = v * (.35 + .75 * R()) * (puff ? .85 : 1.1);
      P.push(x, y + (puff ? .25 : .1), z); A.push(Math.cos(a) * .75 + x / l * .35, Math.sin(a) * .75 + z / l * .35, sp, lift * (.35 + 1.1 * R() * R()) * (1 + .4 * smooth(0, r1, r)));
      const big = puff ? (R() < .12 ? .8 + .8 * R() : .13 + .42 * R() * R()) : .030 + .045 * R(); S.push(t0 + r / (v * 5) + R() * .07, life * (.55 + .5 * R()), big, R()); K.push(puff ? 1 : 0, sw * (.5 + R()), puff ? Math.min(.16, .040 / big) * (.6 + .8 * R()) : 1);
    }
    const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['aV', A, 4], ['aS', S, 4], ['aK', K, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    this.mesh = new THREE.Points(g, mat(VS, FS, {}, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 40; scene.add(this.mesh);
  }
}
