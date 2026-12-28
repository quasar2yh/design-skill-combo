/**
 * 길가의 풀, 고사리, 억새, 덤불.
 * 지형 조각마다 자리를 미리 구워 두고 조각 단위로 다시 쓴다. 매 프레임 CPU 갱신은 없다.
 * 인스턴스마다 보이는 거리가 달라서 멀어질수록 한 포기씩 가늘어진다. 갑자기 나타나거나 사라지지 않는다.
 */
import * as THREE from 'three';
import { WORLD } from '../config.js';
import { Rng, TAU, clamp, lerp } from '../core/math.js';
import { patchMaterial } from './env.js';
import { MeshSink } from './geometry.js';
import { blendNumber, biomeAt } from './biomes.js';
import { groundHeight } from './terrain.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

/** 휘어진 띠 하나(풀잎, 고사리 잎, 억새 이삭). uv.y는 뿌리 0, 끝 1. */
function ribbon(sink, { base, azimuth, height, reach, width, rows, uv, tip = 0, shade = 0, roll = 0 }) {
  const out = V(Math.cos(azimuth), 0, Math.sin(azimuth));
  const side = V(-out.z, 0, out.x).applyAxisAngle(out, roll);
  const first = sink.vertexCount;
  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    const bend = t * t;
    const p = base.clone().addScaledVector(out, reach * bend).addScaledVector(UP, height * (t - 0.32 * bend * t));
    const n = out.clone().multiplyScalar(-0.35).addScaledVector(UP, 1).normalize();
    const w = Array.isArray(uv) ? width / 2 : (width / 2) * lerp(1, tip, t ** 1.6);
    for (const s of [-1, 1]) {
      const u = Array.isArray(uv) ? lerp(uv[0], uv[1], (s + 1) / 2) : (s + 1) / 2;
      sink.vertex(p.clone().addScaledVector(side, s * w), n, u, t, shade);
    }
  }
  for (let r = 0; r < rows; r++) {
    const a = first + r * 2;
    sink.index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
}

function grassShape(rng) {
  const sink = new MeshSink();
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4 + rng.range(-0.4, 0.4);
    const d = Math.sqrt(i / 12) * 0.34;
    ribbon(sink, {
      base: V(Math.cos(a) * d, -0.03, Math.sin(a) * d),
      azimuth: a + rng.range(-0.6, 0.6),
      height: rng.range(0.3, 0.7),
      reach: rng.range(0.1, 0.4),
      width: rng.range(0.022, 0.034),
      rows: 3,
      shade: rng.next(),
      roll: rng.range(-0.3, 0.3),
    });
  }
  return sink.build();
}

function fernShape(rng) {
  const sink = new MeshSink();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + rng.range(-0.25, 0.25);
    ribbon(sink, {
      base: V(Math.cos(a) * 0.05, -0.02, Math.sin(a) * 0.05),
      azimuth: a,
      height: rng.range(0.42, 0.68),
      reach: rng.range(0.6, 0.85),
      width: rng.range(0.34, 0.42),
      rows: 4,
      uv: [0, 1],
      shade: rng.next(),
      roll: rng.range(-0.25, 0.25),
    });
  }
  return sink.build();
}

/** 억새: 긴 잎과 달빛을 머금는 이삭. shade 1 이상이면 이삭이다. */
function reedShape(rng) {
  const sink = new MeshSink();
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + rng.range(-0.4, 0.4);
    ribbon(sink, {
      base: V(Math.cos(a) * 0.1, -0.03, Math.sin(a) * 0.1),
      azimuth: a,
      height: rng.range(0.85, 1.35),
      reach: rng.range(0.3, 0.75),
      width: rng.range(0.022, 0.03),
      rows: 3,
      shade: rng.next() * 0.9,
    });
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 1.7 + rng.range(-0.5, 0.5);
    const height = rng.range(1.35, 1.95);
    const reach = rng.range(0.12, 0.4);
    ribbon(sink, { base: V(0, 0, 0), azimuth: a, height, reach, width: 0.016, rows: 2, tip: 0.6, shade: 0.5 });
    // 이삭은 줄기 끝에서 바람 쪽으로 늘어진다.
    const top = V(Math.cos(a) * reach, height * 0.68, Math.sin(a) * reach);
    const cell = rng.int(0, 1);
    for (const turn of [0, 1.45]) {
      ribbon(sink, {
        base: top.clone(),
        azimuth: a + turn * 0.12,
        height: rng.range(0.6, 0.8),
        reach: rng.range(0.22, 0.42),
        width: 0.29,
        rows: 2,
        uv: [cell / 2 + 0.01, cell / 2 + 0.49],
        shade: 1 + rng.next() * 0.9,
        roll: turn,
      });
    }
  }
  return sink.build();
}

function bushShape(rng) {
  const sink = new MeshSink();
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4;
    const e = Math.asin(lerp(0.02, 0.98, (i + 0.5) / 34));
    const dir = V(Math.cos(a) * Math.cos(e), Math.sin(e) * 0.85 + 0.1, Math.sin(a) * Math.cos(e)).normalize();
    const at = dir.clone().multiplyScalar(rng.range(0.16, 0.42));
    const right = V().crossVectors(dir, UP).normalize().applyAxisAngle(dir, rng.range(-1.4, 1.4));
    const size = rng.range(0.42, 0.62);
    sink.card(at, dir, right, size, size, dir.clone().add(UP).normalize(), rng.int(0, 3), rng.next());
  }
  return sink.build();
}

/** 종류별 배치 규칙. from/to: 길 중심에서의 거리, spread: 길가로 몰리는 정도 */
const KINDS = {
  grass: { count: 4200, from: 2.9, to: 24, spread: 2.5, far: 84, near: 20, scale: [0.55, 1.3], shape: grassShape },
  fern: { count: 230, from: 3.9, to: 24, spread: 1.5, far: 90, near: 40, scale: [0.7, 1.35], shape: fernShape },
  reed: { count: 1400, from: 3.4, to: 38, spread: 1.6, far: 130, near: 30, scale: [0.72, 1.18], shape: reedShape },
  bush: { count: 200, from: 4.6, to: 46, spread: 1.15, far: 150, near: 70, scale: [0.8, 2.0], shape: bushShape },
};

const VERT_HEAD = /* glsl */ `
attribute vec3 iPos;
attribute vec4 iData; // 크기, 방향, 난수, 보이는 거리
attribute float aShade;
varying float vShade;
varying float vT;
varying vec2 vCard;
varying float vSeed;
`;

const vertexBody = (far) => /* glsl */ `
  vShade = aShade;
  vT = uv.y;
  vCard = uv;
  vSeed = iData.z;
  float away = cameraPosition.z - (modelMatrix[3].z + iPos.z);
  float keep = smoothstep(iData.w, iData.w * 0.86 - 4.0, away);
  float cs = cos(iData.y), sn = sin(iData.y);
  transformed.xz = mat2(cs, sn, -sn, cs) * transformed.xz;
  float hold = smoothstep(0.0, 1.0, transformed.y * 1.1);
  transformed *= iData.x * keep;
  transformed += iPos;
`;

const vertexWorld = (sway) => /* glsl */ `
{
  float gust = texture2D(uNoise, mvPosition.xz * 0.019 - uWind.xy * uTime * 0.045).r - 0.36;
  float flutter = sin(uTime * 3.4 + iData.z * 40.0 + mvPosition.x * 2.0);
  vec2 push = uWind.xy * uWind.z * (gust * ${(sway * 1.5).toFixed(3)} + flutter * ${(sway * 0.13).toFixed(3)});
  // 여우가 스치면 길가의 풀이 바깥으로 눕는다.
  vec2 rel = mvPosition.xz - uFoxPos.xz - vec2(0.0, 0.7);
  float near = exp(-dot(rel, rel) * 0.42);
  push += normalize(rel + 1e-3) * near * ${(sway * 1.3).toFixed(3)};
  mvPosition.xz += push * hold;
  mvPosition.y -= dot(push, push) * hold * 0.45;
}
`;

const FRAG_HEAD = 'varying float vShade; varying float vT; varying vec2 vCard; varying float vSeed; uniform vec3 uTint;';

// 달을 마주 보는 얇은 잎은 뒤에서 온 빛으로 밝아진다.
const through = (gain) => /* glsl */ `
{
  vec3 moonView = (viewMatrix * vec4(uMoonDir, 0.0)).xyz;
  float t = pow(saturate(dot(-geometryViewDir, moonView)), 3.0);
  reflectedLight.directDiffuse += moonLit * diffuseColor.rgb * (0.10 + ${gain.toFixed(2)} * t) * smoothstep(0.05, 0.9, vT);
}
`;

function makeMaterials(textures, tint) {
  const lambert = (options = {}) => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...options });
  const cutout = { alphaTest: 0.4, alphaToCoverage: true };
  const parts = (kind, sway, color, gain) => ({
    vertexHead: VERT_HEAD,
    vertexBody: vertexBody(KINDS[kind].far),
    vertexWorld: vertexWorld(sway),
    fragmentHead: FRAG_HEAD,
    color,
    normal: 'normal = normalize(vNormal);',
    lights: through(gain),
  });
  const uniforms = { uTint: tint };
  return {
    grass: patchMaterial(lambert(), 'grass', parts('grass', 0.3, /* glsl */ `
      vec3 low = vec3(0.016, 0.030, 0.018);
      vec3 high = mix(vec3(0.105, 0.165, 0.085), vec3(0.185, 0.205, 0.135), fract(vSeed * 7.0 + vShade * 0.6) * 0.8);
      diffuseColor.rgb = mix(low, high, vT * vT) * uTint;`, 1.7), uniforms),
    fern: patchMaterial(lambert({ map: textures.fern, ...cutout }), 'fern', parts('fern', 0.16, /* glsl */ `
      diffuseColor.rgb = mix(vec3(0.010, 0.024, 0.013), vec3(0.085, 0.155, 0.06), diffuseColor.r * (0.35 + 0.65 * vT) * (0.7 + 0.3 * vShade)) * uTint;`, 0.6), uniforms),
    reed: patchMaterial(lambert({ map: textures.plume, ...cutout }), 'reed', parts('reed', 0.42, /* glsl */ `
      float plume = step(0.95, vShade);
      // 멀어지면 솜털이 밉맵에서 옅어지므로 그만큼 되살려 이삭의 크기를 지킨다.
      vec2 texel = fwidth(vCard) * vec2(256.0, 512.0);
      diffuseColor.a = plume < 0.5 ? 1.0 : diffuseColor.a * (1.15 + 0.4 * max(log2(max(texel.x, texel.y)), 0.0));
      vec3 blade = mix(vec3(0.016, 0.022, 0.014), mix(vec3(0.11, 0.13, 0.065), vec3(0.21, 0.18, 0.11), vShade), vT);
      vec3 silver = mix(vec3(0.07, 0.055, 0.05), vec3(0.62, 0.59, 0.55), diffuseColor.r) * (0.1 + 1.0 * vT) * (0.8 + 0.3 * fract(vSeed * 13.0));
      diffuseColor.rgb = mix(blade, silver, plume);`, 1.5), uniforms),
    bush: patchMaterial(lambert({ map: textures.twig, ...cutout }), 'bush', parts('bush', 0.12, /* glsl */ `
      diffuseColor.rgb = mix(vec3(0.008, 0.016, 0.012), vec3(0.075, 0.12, 0.06), diffuseColor.r * (0.3 + 0.7 * vT)) * uTint;`, 0.35), uniforms),
  };
}

export class Undergrowth {
  constructor(textures, tint) {
    this.group = new THREE.Group();
    this.density = 1;
    const materials = makeMaterials(textures, tint);
    const rng = new Rng(4242);
    this.kinds = Object.entries(KINDS).map(([name, kind]) => {
      const shape = kind.shape(rng);
      const templates = Array.from({ length: WORLD.templates }, (_, t) => this.scatter(kind, t, rng));
      const slots = Array.from({ length: WORLD.ahead + 1 }, () => {
        const g = new THREE.InstancedBufferGeometry();
        g.index = shape.index;
        for (const key of Object.keys(shape.attributes)) g.setAttribute(key, shape.attributes[key]);
        g.setAttribute('iPos', templates[0].iPos);
        g.setAttribute('iData', templates[0].iData);
        g.instanceCount = 0;
        const mesh = new THREE.Mesh(g, materials[name]);
        mesh.frustumCulled = false;
        mesh.receiveShadow = true;
        this.group.add(mesh);
        return mesh;
      });
      return { name, kind, templates, slots };
    });
  }

  scatter(kind, template, rng) {
    const pos = new Float32Array(kind.count * 3);
    const data = new Float32Array(kind.count * 4);
    for (let i = 0; i < kind.count; i++) {
      const u = rng.next();
      const x = rng.sign() * lerp(kind.from, kind.to, u ** kind.spread);
      const local = -rng.next() * WORLD.chunk;
      const y = groundHeight(x, -template * WORLD.chunk + local);
      pos.set([x, y, local], i * 3);
      // 앞 번호일수록 멀리서도 보인다. 뒤 번호는 가까울 때만 자라난다.
      const order = i / kind.count;
      const edge = clamp((Math.abs(x) - kind.from) / 1.2, 0, 1);
      data.set([rng.range(...kind.scale) * lerp(0.62, 1, edge), rng.range(0, TAU), rng.next(), lerp(kind.far, kind.near, order)], i * 4);
    }
    return {
      iPos: new THREE.InstancedBufferAttribute(pos, 3),
      iData: new THREE.InstancedBufferAttribute(data, 4),
    };
  }

  update(first, s) {
    const t = WORLD.templates;
    for (const { name, kind, templates, slots } of this.kinds) {
      const n = slots.length;
      for (let i = 0; i < n; i++) {
        const chunk = first + i;
        const mesh = slots[((chunk % n) + n) % n];
        if (mesh.userData.chunk !== chunk) {
          mesh.userData.chunk = chunk;
          const layout = templates[((chunk % t) + t) % t];
          mesh.geometry.setAttribute('iPos', layout.iPos);
          mesh.geometry.setAttribute('iData', layout.iData);
          mesh.position.z = -chunk * WORLD.chunk;
          mesh.updateMatrixWorld();
          mesh.userData.density = clamp(blendNumber(name, biomeAt((chunk + 0.5) * WORLD.chunk)), 0, 1);
        }
        const nearest = Math.max(0, chunk * WORLD.chunk - s);
        const visible = clamp((kind.far - nearest) / (kind.far - kind.near), 0, 1);
        const count = Math.floor(kind.count * mesh.userData.density * this.density * visible);
        mesh.geometry.instanceCount = count;
        mesh.visible = count > 0;
      }
    }
  }
}
