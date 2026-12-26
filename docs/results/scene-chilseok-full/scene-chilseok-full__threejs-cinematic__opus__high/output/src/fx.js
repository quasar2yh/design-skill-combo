// Fine rain (tears) with glints, and the light grains the two figures dissolve into.
import * as THREE from 'three';
import { U, rng, deckY } from './core.js';

const RAIN_VERT = `
in vec2 aCorner; in vec4 aSeed;
uniform float uTime; uniform float uRain; uniform vec2 uRes; uniform vec3 uCenter;
uniform vec3 uLanternPos; uniform float uLanternI;
out vec2 vC; out float vA; out vec3 vTint; out float vGl;
void main(){
  float H = 16.0;
  vec3 p = uCenter + vec3((aSeed.x - 0.5)*30.0, 0.0, (aSeed.y - 0.5)*22.0);
  float fall = 6.5 + aSeed.w*2.0;
  p.y = uCenter.y + 9.0 - mod(aSeed.z*H + uTime*fall, H);
  vec3 vel = vec3(0.55, -fall, 0.2);
  vec3 tail = p - normalize(vel) * (0.32 + 0.2*aSeed.w);
  vec4 ch = projectionMatrix * viewMatrix * vec4(p, 1.0);
  vec4 ct = projectionMatrix * viewMatrix * vec4(tail, 1.0);
  if (ch.w < 0.1 || ct.w < 0.1){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 sh = ch.xy/ch.w*0.5*uRes, st = ct.xy/ct.w*0.5*uRes;
  vec2 d = sh - st; float l = max(length(d), 1.0); vec2 dir = d / l; vec2 nrm = vec2(-dir.y, dir.x);
  float w = max(0.7, 0.9 * uRes.y / 1080.0);
  vec2 sc = mix(st, sh, aCorner.x) + nrm * aCorner.y * w + dir * (aCorner.x - 0.5) * 2.0 * w;
  vec4 c = mix(ct, ch, aCorner.x);
  gl_Position = vec4(sc / (0.5*uRes) * c.w, c.z, c.w);
  vC = aCorner;
  float act = step(aSeed.w, uRain);   // density ramps with uRain
  float ld = length(p - uLanternPos);
  vTint = mix(vec3(0.62, 0.72, 0.95), vec3(1.0, 0.72, 0.42), clamp(uLanternI*2.2/(1.0 + ld*ld*0.08), 0.0, 1.0));
  vGl = step(0.86, fract(aSeed.x*91.7 + aSeed.y*13.1)) * (0.5 + 0.5*sin(uTime*7.0 + aSeed.z*50.0));
  vA = act * (0.22 + 0.3*aSeed.w) * smoothstep(0.0, 0.2, uRain);
}`;
const RAIN_FRAG = `
in vec2 vC; in float vA; in vec3 vTint; in float vGl;
layout(location = 0) out highp vec4 outColor;
layout(location = 1) out highp vec4 outInfo;
void main(){
  float across = 1.0 - abs(vC.y);
  float along = smoothstep(0.0, 0.7, vC.x);
  float head = smoothstep(0.8, 1.0, vC.x);
  vec3 col = vTint * (along * across * 0.9 + head * vGl * 2.2);
  outColor = vec4(col, vA);
  outInfo = vec4(0.0);
}`;

const SPARK_VERT = `
in vec2 aCorner; in vec4 aSeed; in vec3 aCol;
uniform float uTime; uniform vec2 uRes; uniform vec3 uSrcA; uniform vec3 uSrcB; uniform float uPxScale;
out vec2 vC; out vec3 vCol; out float vA;
void main(){
  float t0 = 18.35 + aSeed.w*0.8;
  float tau = uTime - t0;
  vec3 src = aSeed.z < 0.5 ? uSrcA : uSrcB;
  float ang = aSeed.x * 6.2831;
  vec3 base = src + vec3(cos(ang)*0.22, 0.1 + aSeed.y*1.6, sin(ang)*0.22);
  vec3 p = base + vec3(cos(ang + tau*1.5)*0.6*tau, 1.3*tau + 1.4*tau*tau, sin(ang + tau*1.5)*0.6*tau);
  vec4 c = projectionMatrix * viewMatrix * vec4(p, 1.0);
  float vis = step(0.0, tau) * (1.0 - smoothstep(0.9, 1.6, tau));
  float r = (1.6 + 2.2*fract(aSeed.x*17.0)) * uPxScale * vis;
  gl_Position = c + vec4(aCorner * r / (0.5*uRes) * c.w, 0.0, 0.0);
  vC = aCorner; vCol = aCol; vA = vis * smoothstep(0.0, 0.15, tau);
}`;
const SPARK_FRAG = `
in vec2 vC; in vec3 vCol; in float vA;
layout(location = 0) out highp vec4 outColor;
layout(location = 1) out highp vec4 outInfo;
void main(){
  float d = length(vC);
  float b = (1.0 - smoothstep(0.4, 1.0, d)) + (1.0 - smoothstep(0.0, 0.3, d));
  if (b < 0.01) discard;
  outColor = vec4(vCol * b * vA * 1.6, 1.0);
  outInfo = vec4(0.0);
}`;

function quadInstanced(n, seedFn, extra) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
  g.setAttribute('aCorner', new THREE.Float32BufferAttribute([0, -1, 1, -1, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const s = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) s.set(seedFn(i), i * 4);
  g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(s, 4));
  if (extra) extra(g);
  g.instanceCount = n;
  return g;
}

export function createFx(scene) {
  const R = rng(5);
  const rainU = { ...U, uCenter: { value: new THREE.Vector3(0, deckY(0), 0) } };
  const rain = new THREE.Mesh(quadInstanced(2600, () => [R(), R(), R(), R()]),
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: rainU, vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  rain.frustumCulled = false; rain.renderOrder = 8;
  scene.add(rain);
  // centre the rain cylinder; corner x must run 0..1 along the streak, y -1..1 across
  rain.geometry.attributes.aCorner.array.set([0, -1, 1, -1, 1, 1, 0, 1]);

  const sparkU = { ...U, uSrcA: { value: new THREE.Vector3() }, uSrcB: { value: new THREE.Vector3() } };
  const sp = new THREE.Mesh(quadInstanced(520, (i) => [R(), R(), i % 2, R()], (g) => {
    const c = new Float32Array(520 * 3);
    for (let i = 0; i < 520; i++) c.set(i % 2 ? [0.95, 0.82, 0.95] : [1.0, 0.82, 0.5], i * 3);
    g.setAttribute('aCol', new THREE.InstancedBufferAttribute(c, 3));
    g.attributes.aCorner.array.set([-1, -1, 1, -1, 1, 1, -1, 1]);
  }), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: sparkU, vertexShader: SPARK_VERT, fragmentShader: SPARK_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  sp.frustumCulled = false; sp.renderOrder = 9;
  scene.add(sp);

  return {
    update(t, shot, srcA, srcB) {
      let r = 0;
      if (shot === 5) r = THREE.MathUtils.smoothstep(t, 16.0, 17.2);
      if (shot === 6) r = 1 - THREE.MathUtils.smoothstep(t, 18.7, 19.5);
      U.uRain.value = r;
      rain.visible = r > 0.001;
      sp.visible = shot === 6 && t > 18.4;
      sparkU.uSrcA.value.copy(srcA); sparkU.uSrcB.value.copy(srcB);
    },
  };
}
