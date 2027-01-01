import * as THREE from 'three';
import { HEAD } from '../ink/glsl.js';
import { grainGeometry, PIGMENT, pickTint } from './sky.js';
import { rng, gauss } from '../util.js';

// 다리 아래로 흐르는 은하수의 빛 알갱이. 물살을 따라 남쪽(화면 앞)으로 흐른다
const LEN = 170, BACK = -125;
const VERT = /* glsl */`
${HEAD}
in vec2 position;
in vec4 iStar, iTint; in vec2 iKind;
uniform mat4 projectionMatrix, viewMatrix;
uniform float uTime, uAmt, uSpeed, uLift, uSide;
uniform vec2 uRes; uniform float uPxM, uPan; uniform mat4 uPrevView;
out vec2 vP, vT; out vec3 vCol; out float vA, vW, vZ, vRun;
void main(){
  float seed = iTint.a;
  float z = mod(iStar.z + uTime * uSpeed * (.6 + .8 * fract(seed * 7.7)), ${LEN.toFixed(1)});
  float wz = ${BACK.toFixed(1)} + z;
  float w = 8.2 + .27 * abs(wz);
  vec3 p = vec3(iStar.x * w, -6.3 + iStar.y + .35 * sin(uTime * .7 + seed * 50.), wz);
  p.x += .6 * sin(wz * .09 + uTime * .25 + seed * 6.);
  vec4 mv = viewMatrix * vec4(p, 1.);
  if (mv.z > -.6) { gl_Position = vec4(0., 0., 2., 1.); return; }
  float k = uRes.y / 1080.;
  float wpx = iStar.w * uPxM / -mv.z;
  float cap = 9. * k; wpx = wpx > cap ? cap + (wpx - cap) * .25 : wpx;
  float ww = max(wpx, .8);
  float a = seed * 50., c = cos(a), s = sin(a);
  vec4 clip = projectionMatrix * mv;
  float pad = ww * 1.55 + .6;
  vP = position * pad / (ww * 1.55); vRun = 0.;
  vec2 off = mat2(c, s, -s, c) * position * pad; float thin = 1.;
  if (uPan > 0.) {
    vec4 was = projectionMatrix * uPrevView * vec4(p, 1.);
    vec2 run = (was.xy / was.w - clip.xy / clip.w) * uRes * .5; float L = length(run);
    if (was.w > .5 && L > .5 && L < 400. * k) { vec2 e = run / L, n = vec2(-e.y, e.x); float h = L * .5; off = run * .5 + e * position.x * (h + pad) + n * position.y * pad; vRun = h / (ww * 1.55); vP.x = position.x * (vRun + abs(vP.x)); thin = mix(1., clamp(2.2 * ww / (ww + h), 0., 1.), .75); }
  }
  clip.xy += off / (uRes * .5) * clip.w;
  gl_Position = clip; vT = vec2(mod(iKind.y, 4.), floor(iKind.y / 4.));
  vCol = iTint.rgb; vW = ww; vZ = -mv.z;
  float ends = smoothstep(0., 22., z) * smoothstep(0., 12., ${LEN.toFixed(1)} - z);
  vA = uAmt * ends * min(1., wpx / .8) * (.74 + .26 * sin(uTime * (1.3 + 3. * fract(seed * 5.3)) + seed * 40.)) * thin;
}`;
const FRAG = /* glsl */`
${HEAD}
in vec2 vP, vT; in vec3 vCol; in float vA, vW, vZ, vRun;
uniform sampler2D tSplat, tInfo;
out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  if (z < vZ) discard;
  vec2 uv = (clamp(vP, -.96, .96) * .5 + .5 + vT) / 4.;
  vec4 t = texture(tSplat, uv);
  float soft = 1. - smoothstep(.55, 1., length(vP));
  if (vRun > 0.) { float e = abs(vP.x) / (vRun + 1.); soft = (1. - smoothstep(.35, 1., abs(vP.y) * (1. + 1.4 * e * e))) * (1. - smoothstep(.45, 1., e)); } // 양 끝이 가늘어지는 짧은 획
  float open = z > 9000. ? (z - 10000.) / 10000. : 1.;           // 앞쪽 구름에 가린다
  float a = mix(soft, t.r, smoothstep(2., 3.6, vW) * step(vRun, 0.)) * vA * mix(.12, 1., open);
  vec3 c = vCol * (.86 + .28 * t.g * smoothstep(1.5, 4., vW));
  o = vec4(c * a, a * .9);
}`;

export class River {
  constructor(stage, splats, pan) {
    const r = rng(808), N = 9000;
    const star = new Float32Array(N * 4), tint = new Float32Array(N * 4), kind = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      star[i * 4] = gauss(r) * 0.40;
      star[i * 4 + 1] = gauss(r) * 0.55 + Math.pow(r(), 6) * 6;
      star[i * 4 + 2] = r() * LEN;
      star[i * 4 + 3] = 0.022 + 0.030 * r() * r() + Math.pow(r(), 9) * 0.13;
      const c = pickTint(r), v = 0.6 + 0.4 * r();
      tint[i * 4] = c[0] * v; tint[i * 4 + 1] = c[1] * v; tint[i * 4 + 2] = c[2] * v; tint[i * 4 + 3] = r();
      kind[i * 2] = r(); kind[i * 2 + 1] = Math.floor(r() * 14);
    }
    const B = (a, n) => new THREE.InstancedBufferAttribute(a, n), c = stage.common;
    this.u = { uPan: pan.uPan, uPrevView: pan.uPrevView, uTime: c.uTime, uRes: c.uRes, uPxM: c.uPxM, tInfo: c.tInfo, tSplat: { value: splats }, uAmt: { value: 1 }, uSpeed: { value: 2.2 } };
    this.mesh = new THREE.Mesh(grainGeometry({ iStar: B(star, 4), iTint: B(tint, 4), iKind: B(kind, 2) }, N),
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, ...PIGMENT }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -5;
  }
}
