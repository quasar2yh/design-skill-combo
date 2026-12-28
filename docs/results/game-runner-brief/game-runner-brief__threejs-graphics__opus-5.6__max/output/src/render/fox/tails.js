/**
 * 꼬리 아홉. 뿌리에서 마디를 이어 가며 곡선을 만든다. 여우가 움직이면 맞바람을 받아 휘는데,
 * 끝으로 갈수록 바람이 늦게 닿아 채찍처럼 따라온다. 마디 길이는 변하지 않아 접히거나 뭉치지 않는다.
 * 그릴 때는 마디 위치를 텍스처로 넘기고 정점 셰이더가 부드러운 관으로 편다.
 */
import * as THREE from 'three';
import { TAU, clamp, damp, lerp, smoothstep } from '../../core/math.js';
import { env, patchMaterial } from '../env.js';

export const MAX_TAILS = 9;
const NODES = 12;
const RINGS = 22;
const SEGMENTS = 12;
const UP = new THREE.Vector3(0, 1, 0);
const WIND = 0.075; // 몸이 1 m/s로 움직일 때 꼬리가 눕는 정도
const OPEN = 2.3; // 아홉 꼬리를 모두 찾았을 때 부채가 열리는 각도(rad). 0은 아래, π/2는 옆, π는 위

const TUBE_GLSL = /* glsl */ `
attribute vec2 aTube;   // x: 뿌리 0 → 끝 1, y: 둘레 각도
attribute vec2 aStrand; // x: 꼬리 번호, y: 털 층 0..1
uniform sampler2D uNodes;
uniform vec3 uAcross; // 부채가 펼쳐진 면의 법선
varying vec3 vTail;     // x: 길이 방향, y: 둘레, z: 털 층
varying float vTailId;
vec4 tailNode(float k) { return texelFetch(uNodes, ivec2(int(k), int(aStrand.x)), 0); }
void tailPoint(out vec3 p, out vec3 n) {
  float f = aTube.x * ${(NODES - 1).toFixed(1)};
  float i = min(floor(f), ${(NODES - 2).toFixed(1)});
  float w = f - i;
  vec4 a = tailNode(max(i - 1.0, 0.0)), b = tailNode(i), c = tailNode(i + 1.0), d = tailNode(min(i + 2.0, ${(NODES - 1).toFixed(1)}));
  vec3 center = 0.5 * (2.0 * b.xyz + (c.xyz - a.xyz) * w + (2.0 * a.xyz - 5.0 * b.xyz + 4.0 * c.xyz - d.xyz) * w * w
    + (3.0 * b.xyz - a.xyz - 3.0 * c.xyz + d.xyz) * w * w * w);
  vec3 tangent = normalize((c.xyz - a.xyz) * (1.0 - w) + (d.xyz - b.xyz) * w + vec3(0.0, 0.0, 1e-4));
  float grow = mix(b.w, c.w, w);
  vec3 up = normalize(cross(uAcross, tangent));
  vec3 side = cross(tangent, up);
  vec3 radial = side * cos(aTube.y) + up * sin(aTube.y);
  float u = aTube.x;
  // 뿌리는 가늘고 가운데가 북슬북슬하며 끝은 붓처럼 모인다.
  float r = 0.142 * smoothstep(-0.28, 0.52, u) * pow(max(1.0 - u, 0.0), 0.62) * 1.32;
  float lick = texture2D(uNoise, vec2(aTube.y * 0.1 + aStrand.x * 0.37, u * 0.35 - uTime * 0.32)).r - 0.5;
  r *= 1.0 + lick * 0.9 * u;
  r = r * grow * (0.8 + 0.42 * aStrand.y);
  p = center + radial * r + tangent * aStrand.y * 0.075 * grow;
  n = normalize(radial + tangent * mix(-0.25, 0.5, u));
}
`;

const FRAG_HEAD = /* glsl */ `
varying vec3 vTail;
varying float vTailId;
uniform float uSpirit;
uniform float uDissolve;
uniform float uGhost;
uniform float uPulse;
`;

const COLOR = /* glsl */ `
float tipGlow;
{
  float u = vTail.x;
  float h = vTail.z;
  // 결은 꼬리를 따라 길게 흐른다.
  vec2 comb = vec2(vTail.y * 1.35 + vTailId * 0.73, u * 0.62 - uTime * 0.05);
  float strand = texture2D(uNoise, comb).a * 0.55 + texture2D(uNoise, comb * vec2(2.3, 1.6) + 0.4).a * 0.45;
  float flame = texture2D(uNoise, vec2(vTail.y * 0.33 + vTailId * 0.41, u * 0.55 - uTime * 0.42)).r;
  float fray = mix(0.36, 0.64, h) + smoothstep(0.72, 1.0, u) * 0.34 * flame;
  if (h > 0.01) {
    diffuseColor.a = smoothstep(fray - 0.035, fray + 0.035, strand);
    // 비스듬히 보이는 바깥 층은 점선처럼 끊기므로 옅게 지운다.
    float face = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    diffuseColor.a *= smoothstep(0.02, 0.4, face + (1.0 - h) * 0.25);
    if (diffuseColor.a < 0.02) discard;
  }
  if (strand * 0.5 + flame * 0.5 < uDissolve * 1.1 - 0.05) discard;
  if (uGhost > 0.0 && fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.25))) < uGhost * 0.5) discard;
  tipGlow = smoothstep(0.52, 0.96, u + (flame - 0.5) * 0.3);
  vec3 ivory = mix(vec3(0.34, 0.36, 0.42), vec3(0.86, 0.85, 0.82), 0.35 + 0.65 * h);
  diffuseColor.rgb = ivory * (0.72 + 0.5 * strand);
}
`;

const LIGHTS = /* glsl */ `
{
  float nv = saturate(dot(normal, geometryViewDir));
  vec3 moonView = (viewMatrix * vec4(uMoonDir, 0.0)).xyz;
  float back = saturate(dot(-geometryViewDir, moonView) * 0.6 + 0.4);
  float rim = pow(1.0 - nv, 2.0);
  reflectedLight.directDiffuse += (moonLit * 0.16 + uAirMoon * 0.1) * rim * back * diffuseColor.rgb;
  vec3 fire = mix(vec3(0.16, 0.62, 0.95), vec3(0.72, 0.98, 1.0), tipGlow * tipGlow);
  // 맨 안쪽 층의 가장자리가 검은 테두리로 남지 않게 여우불로 밝힌다.
  totalEmissiveRadiance += fire * uSpirit * (tipGlow * 1.2 + rim * (0.14 + 0.5 * (1.0 - vTail.z)));
  float sky = 0.5 + 0.5 * dot(normal, viewMatrix[1].xyz);
  totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(0.10, 0.17, 0.24), vec3(0.34, 0.42, 0.50), sky * sky) * uSpirit;
  totalEmissiveRadiance += vec3(1.0, 0.66, 0.24) * uPulse * (0.2 + tipGlow * 1.6);
}
`;

export class Tails {
  constructor(shared) {
    this.count = MAX_TAILS;
    this.data = new Float32Array(NODES * MAX_TAILS * 4);
    this.texture = new THREE.DataTexture(this.data, NODES, MAX_TAILS, THREE.RGBAFormat, THREE.FloatType);
    this.uniforms = { uNodes: { value: this.texture }, uAcross: { value: new THREE.Vector3(1, 0, 0) }, ...shared };
    this.slot = new Float32Array(MAX_TAILS); // 부채에서의 자리. -1 왼쪽 끝, 1 오른쪽 끝
    this.grow = new Float32Array(MAX_TAILS).fill(1);
    this.node = Array.from({ length: MAX_TAILS }, () => Array.from({ length: NODES }, () => new THREE.Vector3()));
    this.settled = false;
    this.size = MAX_TAILS; // 서서히 따라가는 꼬리 수
    this.flat = 0; // 땅에 붙은 정도
    this.before = { x: 0, height: 0 }; // 앞 프레임의 꼬리뿌리와 높이
    this.bob = 0; // 걸음마다 들썩이는 엉덩이 높이를 고르게 편 값
    this.wind = Array.from({ length: NODES }, () => new THREE.Vector2()); // 마디마다 늦게 닿는 맞바람
    this.material = patchMaterial(
      new THREE.MeshLambertMaterial({ color: 0xffffff, alphaToCoverage: true }),
      'tails',
      {
        self: true,
        vertexHead: TUBE_GLSL,
        vertexNormal: 'vec3 tailP; tailPoint(tailP, objectNormal);',
        vertexBody: 'transformed = tailP; vTail = vec3(aTube.x, aTube.y / 6.2832, aStrand.y); vTailId = aStrand.x;',
        fragmentHead: FRAG_HEAD,
        color: COLOR,
        lights: LIGHTS,
      },
      this.uniforms,
    );
    this.depth = new THREE.MeshDepthMaterial();
    this.depth.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uNodes: this.uniforms.uNodes, uAcross: this.uniforms.uAcross, uNoise: env.uNoise, uTime: env.uTime });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nuniform sampler2D uNoise; uniform float uTime;\n${TUBE_GLSL}`)
        .replace('#include <begin_vertex>', 'vec3 tailN; vec3 transformed; tailPoint(transformed, tailN); vTail = vec3(0.0); vTailId = 0.0;');
    };
    this.depth.customProgramCacheKey = () => 'yeou:tails-depth';
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
    this.shade = new THREE.Mesh(new THREE.BufferGeometry(), this.material);
    this.shade.customDepthMaterial = this.depth;
    this.shade.frustumCulled = false;
    this.shade.castShadow = true;
  }

  setLayers(layers) {
    const make = (count) => {
      const g = new THREE.InstancedBufferGeometry();
      const tube = [];
      const index = [];
      for (let r = 0; r <= RINGS; r++) for (let s = 0; s <= SEGMENTS; s++) tube.push(r / RINGS, (s / SEGMENTS) * TAU);
      for (let r = 0; r < RINGS; r++) {
        for (let s = 0; s < SEGMENTS; s++) {
          const a = r * (SEGMENTS + 1) + s;
          index.push(a, a + SEGMENTS + 1, a + 1, a + 1, a + SEGMENTS + 1, a + SEGMENTS + 2);
        }
      }
      const strand = [];
      for (let l = 0; l < count; l++) for (let t = 0; t < MAX_TAILS; t++) strand.push(t, count > 1 ? l / (count - 1) : 0);
      g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((tube.length / 2) * 3), 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array((tube.length / 2) * 3), 3));
      g.setAttribute('aTube', new THREE.Float32BufferAttribute(tube, 2));
      g.setAttribute('aStrand', new THREE.InstancedBufferAttribute(new Float32Array(strand), 2));
      g.setIndex(index);
      return g;
    };
    this.mesh.geometry.dispose();
    this.mesh.geometry = make(Math.max(1, layers));
    if (!this.shade.geometry.index) this.shade.geometry = make(1);
  }

  /**
   * base: 꼬리뿌리(여우 좌표계, z는 달린 거리를 뺀 값)
   * count: 꼬리 수, run: 0 서 있음 → 1 질주, yaw: 몸이 향한 쪽, flat: 바닥에 붙는 정도, height: 뛰어오른 높이
   */
  update(dt, time, base, { count, run, yaw, flat, height }) {
    // 꼬리 수가 바뀌어도 부채는 서서히 열리고 닫힌다.
    const size = (this.size = this.settled ? damp(this.size, count, 3, dt) : count);
    const many = smoothstep(1, MAX_TAILS, size);
    const spread = Math.min(1.42, 0.24 + 0.17 * (size - 1)); // 서 있을 때 펼친 각도
    const open = (OPEN * (1 - Math.exp((1 - size) / 2.6))) / (1 - Math.exp((1 - MAX_TAILS) / 2.6)); // 달릴 때 열린 각도
    // 달릴 때는 꼬리가 늘수록 길고 날씬해져 사이가 벌어진다.
    const slim = lerp(1, 0.72, run * many);
    const reach = lerp(1.42, lerp(1.3, 1.52, many), run);
    const loose = lerp(1.9, 1, smoothstep(1, 4, size));
    this.flat = this.settled ? damp(this.flat, flat, 11, dt) : flat;
    flat = this.flat;
    // 뿌리는 엉덩이와 함께 들썩이지만 끝은 떨리지 않게 한다.
    const bob = base.y - height;
    this.bob = this.settled ? damp(this.bob, bob, 9, dt) : bob;
    const steady = this.bob - bob;
    if (!this.settled) this.wind.forEach((w) => w.set(0, 0));
    else if (dt > 1e-4) {
      const vx = clamp((base.x - this.before.x) / dt, -12, 12) * WIND;
      const vy = clamp((height - this.before.height) / dt, -10, 10) * WIND;
      this.wind.forEach((w, k) => {
        const lambda = lerp(42, 8.5, (k / (NODES - 1)) ** 0.8);
        w.set(damp(w.x, -vx, lambda, dt), damp(w.y, -vy, lambda, dt));
      });
    }
    this.before.x = base.x;
    this.before.height = height;
    this.uniforms.uAcross.value.set(Math.cos(yaw), 0, -Math.sin(yaw));
    const d0 = new THREE.Vector3();
    const d1 = new THREE.Vector3();
    const s0 = new THREE.Vector3();
    const s1 = new THREE.Vector3();
    const d = new THREE.Vector3();
    const p = new THREE.Vector3();
    for (let i = 0; i < MAX_TAILS; i++) {
      const alive = i < count;
      // 새 꼬리는 가운데에서 바깥으로 번갈아 자리를 잡는다. 짝수일 때는 가운데를 비워 좌우를 맞춘다.
      const order = i === 0 ? 0 : Math.ceil(i / 2) * (i % 2 ? 1 : -1);
      const seat = (order - (count % 2 ? 0 : 0.5)) / Math.max((count - 1) / 2, 0.5);
      const wanted = alive ? seat : this.slot[i];
      this.slot[i] = this.settled ? damp(this.slot[i], wanted, 4, dt) : wanted;
      this.grow[i] = this.settled ? damp(this.grow[i], alive ? 1 : 0, alive ? 3.2 : 5, dt) : alive ? 1 : 0;
      const g = this.grow[i];
      const beat = time * lerp(1.15, 5.2, run) + i * 1.37;
      const nodes = this.node[i];
      const length = (reach * (0.92 + 0.08 * Math.cos(i * 2.1)) * (0.25 + 0.75 * g)) / (NODES - 1);
      // 달릴 때: 하나일 때는 뒤로 낮게 흐르고, 늘어날수록 몸을 둘러 옆과 위로 열린다.
      // 머리 위는 비워 두어 여우의 머리와 앞길을 가리지 않는다.
      const phi = this.slot[i] * open;
      const out = Math.sin(phi);
      const up = -Math.cos(phi);
      d0.set(out * 0.55, 0.42 + 0.22 * Math.max(up, 0), 0.62).normalize();
      d1.set(out * 0.76, up * (up > 0 ? 0.66 : 0.42), 0.66).normalize();
      if (flat > 0) {
        // 미끄러질 때는 땅 위에 부채로 펼쳐진다.
        const a = this.slot[i] * Math.min(1.25, open);
        d.set(Math.sin(a), 0.05, Math.cos(a));
        d0.lerp(d, flat).normalize();
        d1.lerp(d, flat).normalize();
      }
      if (run < 0.999) {
        // 서 있을 때: 공작처럼 위로 펼친다. 옆에서 보아도 부채가 읽히도록 앞뒤 방향으로 벌린다.
        const a = this.slot[i] * spread;
        const tilt = 0.96 + a * 0.54;
        s0.set(Math.sin(a) * 0.3, Math.sin(tilt * 0.82), Math.cos(tilt * 0.82)).normalize();
        s1.set(Math.sin(a) * 0.42, Math.sin(tilt * 1.05), Math.cos(tilt * 1.05)).normalize();
        d0.lerp(s0, 1 - run);
        d1.lerp(s1, 1 - run);
      }
      const curl = run * (1 - flat) * (0.34 + 0.14 * Math.sin(beat * 0.6 + i * 2.4));
      p.copy(base);
      for (let k = 0; k < NODES; k++) {
        const u = k / (NODES - 1);
        if (k > 0) {
          d.copy(d0).lerp(d1, smoothstep(0, 0.75, u)).applyAxisAngle(UP, yaw);
          d.x += this.wind[k].x;
          d.y += this.wind[k].y + curl * smoothstep(0.45, 1, u); // 끝은 불꽃처럼 살짝 들린다
          d.normalize();
          p.addScaledVector(d, length);
        }
        const sway = u * u * lerp(0.2, 0.15 * loose, run);
        const side = Math.sin(beat - u * 3.1) * sway;
        const n = nodes[k].set(
          p.x + side * Math.cos(yaw),
          p.y + steady * smoothstep(0, 0.6, u) + Math.cos(beat * 0.83 - u * 2.6 + i) * sway * 0.6 + (1 - run) * 0.05 * Math.sin(u * 5 + i) * u,
          p.z - side * Math.sin(yaw) + Math.sin(beat * 0.7 + i) * sway * 0.4,
        );
        n.y = Math.max(n.y, 0.07);
        const o = (i * NODES + k) * 4;
        this.data[o] = n.x;
        this.data[o + 1] = n.y;
        this.data[o + 2] = n.z;
        this.data[o + 3] = g < 0.02 ? 0 : g * slim;
      }
    }
    this.settled = true;
    this.texture.needsUpdate = true;
  }

  /** i번 꼬리 끝의 위치 */
  tip(i, out) {
    return out.copy(this.node[i][NODES - 1]);
  }
}
