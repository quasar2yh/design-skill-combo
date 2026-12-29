import * as THREE from 'three';
import { createRng } from '../sim/rng';
import { ADDITIVE } from './Collectibles';
import { ATMOSPHERE_GLSL, BEND_GLSL, shared } from './shading';

/** 숲에 떠다니는 빛가루. 여우와 함께 순환하며, 빨라질수록 길게 늘어나 속도를 느끼게 한다. */
export class Motes {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;

  constructor(count: number) {
    const rng = createRng(77);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i += 1) seeds[i] = rng();
    const plane = new THREE.PlaneGeometry(2, 2);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setIndex(plane.getIndex());
    geometry.setAttribute('position', plane.getAttribute('position'));
    geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
    geometry.instanceCount = count;
    const material = new THREE.ShaderMaterial({
      ...ADDITIVE,
      side: THREE.DoubleSide,
      uniforms: { ...shared, uAhead: { value: 0 }, uStretch: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime;
        uniform float uAhead;
        uniform float uStretch;
        varying vec2 vQuad;
        varying float vGlow;
        varying float vGold;
        ${BEND_GLSL}
        ${ATMOSPHERE_GLSL}
        void main() {
          vQuad = position.xy;
          const float depth = 46.0;
          // 입자마다 정해진 자리(월드)에 떠 있고, 뒤로 지나가면 앞쪽 끝에서 다시 나타난다
          float ahead = mod(aSeed.z * depth - uAhead, depth);
          float side = aSeed.x * 2.0 - 1.0;
          vec3 p = vec3(side * 9.5, 0.35 + aSeed.y * 5.4, -uAhead - ahead + 8.0);
          p.x += sin(uTime * 0.5 + aSeed.w * 30.0) * 0.5;
          p.y += sin(uTime * 0.7 + aSeed.w * 50.0) * 0.35;
          vec4 head = viewMatrix * vec4(p, 1.0);
          vec4 tail = viewMatrix * vec4(p + vec3(0.0, 0.0, -uStretch), 1.0);
          bendView(head);
          bendView(tail);
          float size = 0.018 + 0.026 * aSeed.w;
          vec2 along = head.xy / max(0.1, -head.z) - tail.xy / max(0.1, -tail.z);
          vec2 dir = length(along) > 0.0005 ? normalize(along) : vec2(0.0, 1.0);
          vec4 mv = mix(tail, head, position.y * 0.5 + 0.5);
          mv.xy += (vec2(-dir.y, dir.x) * position.x + dir * position.y) * size;
          gl_Position = projectionMatrix * mv;
          float dist = length(mv.xyz);
          vGold = step(0.72, aSeed.w);
          float twinkle = 0.62 + 0.38 * sin(uTime * (1.0 + aSeed.x) + aSeed.w * 60.0);
          vGlow = twinkle * smoothstep(1.4, 4.0, -mv.z) * smoothstep(40.0, 18.0, dist);
          // 길 한가운데는 비워 장애물을 가리지 않는다
          vGlow *= mix(0.25, 1.0, smoothstep(2.0, 4.5, abs(p.x)));
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uMoonColor;
        varying vec2 vQuad;
        varying float vGlow;
        varying float vGold;
        void main() {
          float k = max(0.0, 1.0 - length(vQuad));
          vec3 color = mix(uMoonColor * 0.55, vec3(1.0, 0.68, 0.147), vGold);
          gl_FragColor = vec4(color * k * k * vGlow, 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 8;
  }

  update(distance: number, speed: number): void {
    const { uniforms } = this.mesh.material;
    uniforms.uAhead.value = distance;
    uniforms.uStretch.value = Math.max(0, speed - 9) * 0.045;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

const TRAIL_POINTS = 12;

/** 꼬리 끝이 그리는 빛의 궤적. 카메라를 향해 눕는 띠 하나로 그린다. */
export class TailTrail {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly points = new Float32Array(TRAIL_POINTS * 3);
  private readonly position = new THREE.BufferAttribute(new Float32Array(TRAIL_POINTS * 2 * 3), 3);
  private readonly along = new THREE.BufferAttribute(new Float32Array(TRAIL_POINTS * 2 * 3), 3);
  private started = false;
  private clock = 0;

  constructor() {
    this.position.setUsage(THREE.DynamicDrawUsage);
    this.along.setUsage(THREE.DynamicDrawUsage);
    const geometry = new THREE.BufferGeometry();
    const edge = new Float32Array(TRAIL_POINTS * 2 * 2);
    const index: number[] = [];
    for (let i = 0; i < TRAIL_POINTS; i += 1) {
      const t = i / (TRAIL_POINTS - 1);
      edge.set([-1, t, 1, t], i * 4);
      if (i > 0) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
    }
    geometry.setAttribute('position', this.position);
    geometry.setAttribute('aAlong', this.along);
    geometry.setAttribute('aEdge', new THREE.BufferAttribute(edge, 2));
    geometry.setIndex(index);
    const material = new THREE.ShaderMaterial({
      ...ADDITIVE,
      side: THREE.DoubleSide,
      uniforms: { ...shared, uTint: { value: new THREE.Color() }, uPower: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute vec3 aAlong;
        attribute vec2 aEdge;
        varying vec2 vEdge;
        varying float vNear;
        ${BEND_GLSL}
        void main() {
          vEdge = aEdge;
          vec4 mv = viewMatrix * vec4(position, 1.0);
          vNear = smoothstep(1.6, 4.2, -mv.z); // 카메라로 다가올수록 옅게
          vec3 along = mat3(viewMatrix) * aAlong;
          // 띠의 폭은 진행 방향과 시선에 모두 수직인 쪽으로 편다
          vec3 across = cross(along, mv.xyz);
          float l = length(across);
          across = l > 0.0001 ? across / l : vec3(1.0, 0.0, 0.0);
          mv.xyz += across * aEdge.x * mix(0.13, 0.02, aEdge.y);
          bendView(mv);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uTint;
        uniform float uPower;
        varying vec2 vEdge;
        varying float vNear;
        void main() {
          float across = 1.0 - abs(vEdge.x);
          float fade = (1.0 - vEdge.y) * (1.0 - vEdge.y);
          gl_FragColor = vec4(uTint * across * across * fade * vNear * uPower, 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 7;
    this.mesh.visible = false;
  }

  reset(): void {
    this.started = false;
    this.clock = 0;
    this.mesh.visible = false;
  }

  update(tip: THREE.Vector3, dt: number, power: number, color: THREE.Color): void {
    const { uniforms } = this.mesh.material;
    (uniforms.uTint.value as THREE.Color).copy(color);
    uniforms.uPower.value = power;
    const { points } = this;
    if (!this.started) {
      this.started = true;
      for (let i = 0; i < TRAIL_POINTS; i += 1) this.setPoint(i, tip);
    }
    this.clock = Math.min(this.clock + dt, 0.5);
    // 60분의 1초마다 한 칸씩 밀어, 화면 주사율이 달라도 길이가 같다
    while (this.clock >= 1 / 60) {
      this.clock -= 1 / 60;
      points.copyWithin(3, 0, (TRAIL_POINTS - 1) * 3);
      this.setPoint(0, tip);
      // 차선을 옮길 때 생기는 모서리를 한 칸씩 둥글린다
      for (let i = 1; i < TRAIL_POINTS - 1; i += 1) {
        for (let k = i * 3; k < i * 3 + 3; k += 1) points[k] += ((points[k - 3] + points[k + 3]) * 0.5 - points[k]) * 0.6;
      }
    }
    this.setPoint(0, tip);
    for (let i = 0; i < TRAIL_POINTS; i += 1) {
      const a = Math.max(0, i - 1) * 3;
      const b = Math.min(TRAIL_POINTS - 1, i + 1) * 3;
      const o = i * 3;
      for (let k = i * 2; k < i * 2 + 2; k += 1) {
        this.position.setXYZ(k, points[o], points[o + 1], points[o + 2]);
        this.along.setXYZ(k, points[a] - points[b], points[a + 1] - points[b + 1], points[a + 2] - points[b + 2]);
      }
    }
    this.position.needsUpdate = true;
    this.along.needsUpdate = true;
    this.mesh.visible = power > 0.01;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }

  private setPoint(i: number, tip: THREE.Vector3): void {
    this.points[i * 3] = tip.x;
    this.points[i * 3 + 1] = tip.y;
    this.points[i * 3 + 2] = tip.z;
  }
}

/** 달의 가호: 여우를 감싸는 달빛 막. 끝나기 1초 전부터 깜빡인다. */
export class MoonAura {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;

  constructor() {
    const material = new THREE.ShaderMaterial({
      ...ADDITIVE,
      uniforms: { ...shared, uPower: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec3 vFacing;
        varying vec3 vEye;
        varying vec3 vLocal;
        ${BEND_GLSL}
        void main() {
          vLocal = position;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vFacing = normalize(normalMatrix * normal);
          vEye = normalize(-mv.xyz);
          bendView(mv);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uPower;
        uniform vec3 uMoonColor;
        uniform sampler2D uNoise;
        varying vec3 vFacing;
        varying vec3 vEye;
        varying vec3 vLocal;
        void main() {
          float edge = 1.0 - abs(dot(normalize(vFacing), normalize(vEye)));
          float angle = atan(vLocal.x, vLocal.y) / 6.2831853;
          float flow = texture2D(uNoise, vec2(angle * 2.0, vLocal.z * 0.35 - uTime * 0.9)).r;
          float streak = smoothstep(0.5, 0.78, flow);
          // 막의 한쪽만 도톰하게 빛나 초승달이 여우를 감싸고 도는 듯 보인다
          vec3 n = normalize(vFacing);
          float lit = 0.5 + 0.5 * cos(atan(n.y, n.x) - 2.3 - 0.5 * sin(uTime * 1.1));
          float crescent = pow(max(edge, 0.0001), 1.5) * smoothstep(0.3, 1.0, lit);
          float shell = pow(max(edge, 0.0001), 3.0) * 0.5 + crescent * 0.95 + streak * 0.14 * (0.25 + edge);
          float open = smoothstep(1.0, 0.35, vLocal.z); // 뒤쪽은 열려 꼬리가 드러난다
          gl_FragColor = vec4(uMoonColor * shell * uPower * mix(0.35, 1.0, open), 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), material);
    this.mesh.scale.set(0.74, 0.82, 1.18);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 9;
    this.mesh.visible = false;
  }

  update(x: number, y: number, z: number, power: number, low: boolean): void {
    this.mesh.visible = power > 0.01;
    this.mesh.material.uniforms.uPower.value = power;
    this.mesh.position.set(x, y + (low ? 0.38 : 0.66), z + 0.05);
    this.mesh.scale.y = low ? 0.55 : 0.82;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
