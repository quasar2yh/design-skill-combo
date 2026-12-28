/** 홍살문. 숲의 구간이 바뀌는 자리에 서서 달빛을 등지고 다음 숲을 연다. */
import * as THREE from 'three';
import { WORLD } from '../config.js';
import { TAU } from '../core/math.js';
import { patchMaterial } from './env.js';
import { MeshSink } from './geometry.js';
import { SHADOW_LAYER } from './forest.js';
import { groundHeight } from './terrain.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const POST = 3.75;

/** 문이 서는 자리(달린 거리) */
export const GATES = [30, ...Array.from({ length: 12 }, (_, i) => (i + 1) * WORLD.biomeLength)];

function buildGate() {
  const g = new MeshSink();
  const round = (a, b, r1, r2, segments, shade) => {
    const points = [0, 0.5, 1].map((t) => a.clone().lerp(b, t));
    g.tube(points, [r1, (r1 + r2) / 2, r2], segments, { shade: () => shade, vScale: 0.4, cap: true });
  };
  for (const side of [-1, 1]) {
    // 기둥은 위로 갈수록 가늘고 안쪽으로 살짝 기운다.
    round(V(side * POST, -0.6, 0), V(side * (POST - 0.12), 8.3, 0), 0.2, 0.15, 14, 0);
    // 화강암 주춧돌
    const y0 = -0.4;
    const ring = [[0.44, y0], [0.44, 0.5], [0.36, 0.62], [0.24, 0.66]];
    g.tube(ring.map(([, y]) => V(side * POST, y, 0)), ring.map(([r]) => r), 8, { shade: () => 1 });
    // 기둥머리의 연봉
    g.tube([8.28, 8.36, 8.5, 8.66, 8.8].map((y) => V(side * (POST - 0.12), y, 0)), [0.11, 0.17, 0.18, 0.1, 0.01], 12, { shade: () => 0 });
  }
  for (const [y, r] of [[6.35, 0.085], [7.35, 0.085]]) round(V(-POST - 0.35, y, 0), V(POST + 0.35, y, 0), r, r, 8, 0);
  // 살: 위쪽 끝이 창처럼 뾰족하다.
  const count = 17;
  for (let i = 0; i < count; i++) {
    const x = -3.2 + (6.4 * i) / (count - 1);
    const center = i === (count - 1) / 2;
    const top = center ? 9.35 : 8.35 + 0.35 * Math.cos((x / 3.2) * 1.35);
    g.tube([V(x, 6.0, 0), V(x, top - 0.36, 0), V(x, top - 0.3, 0), V(x, top - 0.2, 0), V(x, top, 0)], [0.034, 0.034, 0.03, 0.062, 0.004], 6, { shade: () => 0 });
  }
  // 가운데 삼태극과 세 갈래 불꽃
  const disc = V(0, 7.82, 0);
  for (let i = 0; i < 3; i++) {
    const arc = [];
    const radii = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const a = (i / 3) * TAU + t * 2.3;
      const r = 0.36 * (1 - t * 0.72);
      arc.push(V(disc.x + Math.cos(a) * r, disc.y + Math.sin(a) * r, 0));
      radii.push(0.095 * (1 - t * 0.75) + 0.012);
    }
    g.tube(arc, radii, 6, { shade: () => 2 + i * 0.1, cap: true });
  }
  const ring = [];
  for (let k = 0; k <= 24; k++) ring.push(V(Math.cos((k / 24) * TAU) * 0.5, disc.y + Math.sin((k / 24) * TAU) * 0.5, 0));
  g.tube(ring, ring.map(() => 0.034), 6, { shade: () => 0 });
  for (const s of [-1, 1]) {
    g.tube([V(s * 0.14, 8.36, 0), V(s * 0.34, 8.56, 0), V(s * 0.36, 8.85, 0), V(s * 0.22, 9.1, 0)], [0.045, 0.055, 0.04, 0.004], 6, { shade: () => 0 });
  }
  return g.build();
}

export class Landmarks {
  constructor(textures) {
    const material = patchMaterial(
      new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 }),
      'gate',
      {
        vertexHead: 'attribute float aShade; varying float vShade; varying vec2 vBark;',
        vertexBody: 'vShade = aShade; vBark = uv;',
        fragmentHead: 'varying float vShade; varying vec2 vBark;',
        color: /* glsl */ `
          vec4 grain = texture2D(uNoise, vec2(vBark.x * 0.9 + vWorld.x, vWorld.y * 0.11));
          vec3 red = mix(vec3(0.34, 0.026, 0.018), vec3(0.78, 0.085, 0.045), 0.35 + 0.8 * grain.a);
          red = mix(red, vec3(0.2, 0.09, 0.06), smoothstep(0.58, 0.74, grain.r) * 0.45);
          vec3 granite = vec3(0.26, 0.26, 0.27) * (0.5 + grain.a);
          vec3 emblem = vShade < 2.05 ? vec3(0.5, 0.06, 0.05) : vShade < 2.15 ? vec3(0.05, 0.10, 0.34) : vec3(0.62, 0.44, 0.10);
          diffuseColor.rgb = vShade > 1.5 ? emblem : mix(red, granite, step(0.5, vShade));`,
        rough: 'roughnessFactor = vShade > 0.5 && vShade < 1.5 ? 0.9 : 0.42 + 0.3 * grain.r;',
        lights: /* glsl */ `
          float nv = saturate(dot(normal, geometryViewDir));
          reflectedLight.directDiffuse += (moonLit * 0.2 + uAirMoon * 0.14) * pow(1.0 - nv, 3.0) * (0.12 + diffuseColor.rgb);
          // 역광에서도 단청의 붉은빛은 알아볼 수 있게 남긴다.
          totalEmissiveRadiance += diffuseColor.rgb * vec3(0.075, 0.05, 0.05);`,
      },
    );
    this.group = new THREE.Group();
    const geometry = buildGate();
    this.gates = Array.from({ length: 2 }, () => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.layers.enable(SHADOW_LAYER);
      this.group.add(mesh);
      return mesh;
    });
  }

  update(s) {
    let i = GATES.findIndex((g) => g > s - 12);
    if (i < 0) i = GATES.length;
    this.gates.forEach((mesh, k) => {
      const at = GATES[i + k];
      mesh.visible = at !== undefined && at - s < 190;
      if (mesh.visible) mesh.position.set(0, Math.max(0, groundHeight(POST, -at) - 0.1), -at);
    });
  }
}
