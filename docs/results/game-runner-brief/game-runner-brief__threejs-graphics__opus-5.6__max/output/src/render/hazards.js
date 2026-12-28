/**
 * 장애물. 멀리서도 무엇을 해야 할지 보이도록 종류마다 고유한 빛이 있다.
 *   가시덤불        붉은 가시와 열매   → 비켜 간다
 *   쓰러진 통나무   옥빛 버섯          → 뛰어넘는다
 *   걸쳐진 나무     늘어진 보랏빛 등꽃 → 아래로 미끄러진다
 */
import * as THREE from 'three';
import { PLAY } from '../config.js';
import { Rng, TAU, lerp } from '../core/math.js';
import { patchMaterial } from './env.js';
import { MeshSink, PERTURB_GLSL } from './geometry.js';
import { SHADOW_LAYER } from './forest.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const CAPACITY = 24;

/** 색과 발광을 정점에 칠하는 조립 도구. glow가 -1이면 나무껍질 텍스처를 쓴다. */
class Sculpt extends MeshSink {
  constructor() {
    super();
    this.tint = [];
  }
  paint(r, g, b, glow = 0) {
    while (this.tint.length / 4 < this.vertexCount) this.tint.push(r, g, b, glow);
  }
  bark(value = 1) {
    this.paint(value, value, value, -1);
  }
  /** 네 면짜리 뾰족한 가시. 끝으로 갈수록 붉게 달아오른다. */
  thorn(at, direction, length, width) {
    const side = V().crossVectors(direction, Math.abs(direction.y) > 0.9 ? V(1, 0, 0) : UP).normalize();
    const other = V().crossVectors(direction, side);
    const tip = at.clone().addScaledVector(direction, length);
    const ring = [side, other, side.clone().negate(), other.clone().negate()];
    for (let i = 0; i < 4; i++) {
      const a = at.clone().addScaledVector(ring[i], width);
      const b = at.clone().addScaledVector(ring[(i + 1) % 4], width);
      const n = ring[i].clone().add(ring[(i + 1) % 4]).normalize();
      const base = this.vertex(a, n, 0, 0);
      this.vertex(b, n, 0, 0);
      this.paint(0.12, 0.028, 0.032, 0.6);
      this.vertex(tip, n, 0, 0);
      this.paint(0.66, 0.05, 0.075, 2.3);
      this.index.push(base, base + 1, base + 2);
    }
  }
  /** 접힌 잎 한 장 */
  leaf(at, direction, normal, length, width, color, glow = 0) {
    const side = V().crossVectors(direction, normal).normalize();
    const mid = at.clone().addScaledVector(direction, length * 0.45);
    const base = this.vertex(at, normal, 0, 0);
    this.vertex(mid.clone().addScaledVector(side, width / 2).addScaledVector(normal, width * 0.18), normal, 0, 0);
    this.vertex(mid.clone().addScaledVector(side, -width / 2).addScaledVector(normal, width * 0.18), normal, 0, 0);
    this.vertex(at.clone().addScaledVector(direction, length), normal, 0, 0);
    this.index.push(base, base + 1, base + 3, base, base + 3, base + 2);
    this.paint(...color, glow);
  }
  blob(at, radius, color, glow, squash = 1) {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    const base = this.vertexCount;
    for (let i = 0; i < p.count; i++) {
      const n = V().fromBufferAttribute(p, i);
      this.vertex(at.clone().add(n.clone().multiply(V(radius, radius * squash, radius))), n.normalize(), 0, 0);
      this.index.push(base + i);
    }
    this.paint(...color, glow);
  }
  build() {
    const g = super.build();
    g.setAttribute('aTint', new THREE.Float32BufferAttribute(this.tint, 4));
    return g;
  }
}

/** 땅에서 솟아 활처럼 휘었다가 다시 땅으로 파고드는 가시 줄기들. x0는 덤불의 중심 */
function canesInto(g, rng, canes, x0, tall, z0 = 0) {
  for (let i = 0; i < canes; i++) {
    const az = rng.range(0, TAU);
    const span = rng.range(0.5, 1.0);
    const height = lerp(tall, tall * 0.44, (i / canes) ** 1.1) * rng.range(0.88, 1.06);
    const cx = rng.range(-0.34, 0.34);
    const cz = rng.range(-0.22, 0.22);
    const twist = rng.range(-0.5, 0.5);
    const points = [];
    const rows = 14;
    for (let k = 0; k <= rows; k++) {
      const t = k / rows;
      const u = (t - 0.5) * 2;
      const lift = (1 - Math.abs(u) ** 2.3) * height;
      const a = az + twist * u;
      points.push(V(
        x0 + THREE.MathUtils.clamp(cx + Math.cos(a) * span * u, -0.98, 0.98),
        lift - 0.08 + 0.05 * Math.sin(t * 17 + i),
        z0 + (cz + Math.sin(a) * span * u) * 0.62,
      ));
    }
    const thick = rng.range(0.022, 0.04);
    g.tube(points, points.map((_, k) => thick * (1 - 0.45 * (k / rows))), 5, { vScale: 1.2 });
    g.paint(0.085, 0.052, 0.052, 0);
    for (let k = 1; k < rows; k++) {
      for (let j = 0; j < 2; j++) {
        const t = V().subVectors(points[k + 1] ?? points[k], points[k - 1]).normalize();
        const d = V(rng.range(-1, 1), rng.range(-0.5, 1), rng.range(-1, 1));
        d.addScaledVector(t, -d.dot(t)).normalize().addScaledVector(t, 0.25).normalize();
        const at = points[k].clone().lerp(points[k + 1] ?? points[k], rng.next());
        g.thorn(at, d, rng.range(0.07, 0.15), 0.013);
      }
      if (rng.chance(0.42)) {
        const d = V(rng.range(-1, 1), rng.range(-0.3, 0.9), rng.range(-1, 1)).normalize();
        const n = V().crossVectors(d, V(rng.range(-1, 1), 0.2, rng.range(-1, 1))).normalize();
        g.leaf(points[k], d, n.y < 0 ? n.negate() : n, rng.range(0.09, 0.16), 0.07, [0.035, 0.06, 0.035]);
      }
    }
    if (rng.chance(0.75)) {
      const top = points[rng.int(4, 10)];
      for (let j = 0; j < 3; j++) {
        g.blob(top.clone().add(V(rng.range(-0.07, 0.07), rng.range(-0.09, 0.0), rng.range(-0.07, 0.07))), 0.034, [0.8, 0.06, 0.08], 3.0);
      }
    }
  }
}

function brambleShape(rng) {
  const g = new Sculpt();
  canesInto(g, rng, 14, 0, 1.62);
  return g.build();
}

/** 옥빛 버섯 무리 */
function mushrooms(g, rng, at, normal, count, size) {
  for (let i = 0; i < count; i++) {
    const p = at.clone().add(V(rng.range(-0.16, 0.16), 0, rng.range(-0.1, 0.1)));
    const h = size * rng.range(0.7, 1.4);
    const top = p.clone().addScaledVector(normal, h);
    g.tube([p.clone().addScaledVector(normal, -0.05), top], [size * 0.17, size * 0.12], 5, {});
    g.paint(0.34, 0.5, 0.48, 0.4);
    g.blob(top, size * rng.range(0.5, 0.75), [0.13, 0.66, 0.58], 1.7, 0.5);
  }
}

function brokenEnd(g, rng, center, axis, radius) {
  // 부러진 단면: 속살이 드러난 들쭉날쭉한 고리
  const side = V().crossVectors(axis, UP).normalize();
  const up = V().crossVectors(side, axis);
  const points = 13;
  const c = g.vertex(center, axis, 0.5, 0.5);
  const first = g.vertexCount;
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * TAU;
    const jag = i === points ? 0.1 : 0.08 + 0.2 * rng.next();
    g.vertex(
      center.clone().addScaledVector(side, Math.cos(a) * radius * 0.98).addScaledVector(up, Math.sin(a) * radius * 0.98).addScaledVector(axis, jag),
      axis.clone().addScaledVector(side, Math.cos(a) * 0.5).normalize(), 0, 0,
    );
    if (i > 0) g.index.push(c, first + i - 1, first + i);
  }
  g.paint(0.36, 0.27, 0.18, 0);
}

function trunk(g, rng, points, radii, moss) {
  g.tube(points, radii, 16, {
    uRepeat: 2,
    vScale: 0.27,
    shade: () => moss,
    wobble: (a, i) => 1 + 0.05 * Math.cos(a * 3 + i * 0.7) + 0.035 * Math.cos(a * 7 + i * 1.9),
  });
  g.bark();
}

function logShape(rng, root) {
  const g = new Sculpt();
  const reach = 4.5;
  const rows = 20;
  const points = [];
  const radii = [];
  // root가 있으면 그 쪽 끝이 두꺼운 밑동이다. 없으면 왼쪽이 굵다.
  const heavy = root || -1;
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const x = lerp(-reach, reach, t);
    const thick = (x * heavy + reach) / (2 * reach);
    const r = lerp(0.36, 0.46, thick);
    points.push(V(x, r - 0.05 + 0.03 * Math.sin(x * 0.9 + 1), 0.1 * Math.sin(x * 0.55 + heavy)));
    radii.push(r);
  }
  trunk(g, rng, points, radii, 0.25);
  brokenEnd(g, rng, points[0], V(-1, 0, 0), radii[0]);
  brokenEnd(g, rng, points.at(-1), V(1, 0, 0), radii.at(-1));
  for (let i = 0; i < 5; i++) {
    const k = rng.int(2, rows - 2);
    const a = rng.range(-0.6, 0.6) + (rng.chance(0.5) ? 0 : Math.PI);
    const d = V(rng.range(-0.5, 0.5), 0.35, Math.cos(a)).normalize();
    const from = points[k].clone().addScaledVector(d, radii[k] * 0.7);
    if (root && Math.abs(from.x - root * PLAY.laneWidth) < 1.2) continue;
    g.tube([from, from.clone().addScaledVector(d, rng.range(0.16, 0.42))], [0.06, 0.028], 6, { vScale: 0.5, cap: true });
    g.bark(0.9);
  }
  for (let i = 0; i < 9; i++) {
    const k = 2 + Math.round((i / 8) * (rows - 4));
    const p = points[k];
    if (root && Math.abs(p.x - root * PLAY.laneWidth) < 1.1) continue;
    const a = rng.range(-0.75, 0.95);
    const n = V(0, Math.cos(a), Math.sin(a));
    mushrooms(g, rng, p.clone().addScaledVector(n, radii[k] * 0.98), n, rng.int(2, 4), rng.range(0.1, 0.17));
  }

  if (root) {
    // 뿌리째 뽑힌 원반: 흙덩이와 사방으로 뻗은 뿌리
    const c = V(root * PLAY.laneWidth, 0.92, 0);
    const soil = new THREE.IcosahedronGeometry(1, 3);
    const p = soil.attributes.position;
    const base = g.vertexCount;
    for (let i = 0; i < p.count; i++) {
      const n = V().fromBufferAttribute(p, i);
      const lump = 1 + 0.1 * Math.sin(n.x * 7 + n.y * 5) + 0.09 * Math.sin(n.y * 9 - n.z * 6);
      g.vertex(c.clone().add(n.clone().multiply(V(0.72, 0.9, 0.6)).multiplyScalar(lump)), n.normalize(), n.z * 1.2, n.y * 0.6);
      g.index.push(base + i);
    }
    g.paint(0.075, 0.055, 0.042, 0);
    for (let i = 0; i < 17; i++) {
      const a = (i / 17) * TAU + rng.range(-0.15, 0.15);
      const outward = V(Math.cos(a), Math.sin(a), rng.range(-0.5, 0.9)).normalize();
      if (outward.y < -0.5) continue;
      const pts = [c.clone().addScaledVector(outward, 0.6)];
      const l = rng.range(0.4, 0.8);
      for (let k = 1; k <= 4; k++) {
        pts.push(pts.at(-1).clone().addScaledVector(outward, l / 4).add(V(rng.range(-0.08, 0.08), rng.range(-0.1, 0.05), rng.range(-0.08, 0.08))));
      }
      g.tube(pts, [0.095, 0.075, 0.052, 0.032, 0.01], 6, { vScale: 0.6 });
      g.bark(0.75);
    }
    // 비켜 가야 하는 칸이라는 뜻으로 붉은 가시가 감고 있다.
    canesInto(g, rng, 11, root * PLAY.laneWidth, 2.1, 0.5);
  }
  return g.build();
}

function archShape(rng) {
  const g = new Sculpt();
  const reach = 7.6;
  const rows = 26;
  const points = [];
  const radii = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const x = lerp(-reach, reach, t);
    const r = lerp(0.42, 0.28, t);
    // 길 위에서는 떠 있고, 양 끝은 둔덕으로 내려가 박힌다.
    const sink = 0.05 * Math.max(0, Math.abs(x) - 3.1) ** 2;
    points.push(V(x, 1.08 + r - sink + 0.05 * Math.sin(x * 1.3), 0.12 * Math.sin(x * 0.5)));
    radii.push(r);
  }
  trunk(g, rng, points, radii, 0.35);
  brokenEnd(g, rng, points[0], V(-1, 0, 0), radii[0]);
  // 위로 솟은 가지와 솔잎 뭉치. 뛰어넘을 수 없다는 표시이기도 하다.
  for (let i = 0; i < 14; i++) {
    const k = Math.round(lerp(4, rows - 4, i / 13));
    const lean = rng.range(0.25, 0.95) * (i % 2 ? 1 : -1);
    const d = V(lean, 1, rng.range(-0.55, 0.55)).normalize();
    const l = rng.range(1.0, 1.75);
    const from = points[k].clone().addScaledVector(UP, radii[k] * 0.5);
    const mid = from.clone().addScaledVector(d, l * 0.5);
    const end = mid.clone().addScaledVector(d, l * 0.42).add(V(lean * 0.35, -0.12, 0));
    g.tube([from, mid, end], [0.07, 0.045, 0.014], 6, { vScale: 0.8 });
    g.bark(0.85);
    for (let j = 0; j < 30; j++) {
      const u = rng.next();
      const at = (u < 0.35 ? from.clone().lerp(mid, 0.45 + u * 1.5) : mid.clone().lerp(end, (u - 0.35) / 0.65)).add(V(rng.range(-0.16, 0.16), rng.range(-0.12, 0.14), rng.range(-0.16, 0.16)));
      const ld = V(rng.range(-1, 1), rng.range(-0.1, 0.9), rng.range(-1, 1)).normalize();
      const n = V().crossVectors(ld, V(rng.range(-1, 1), 0.3, rng.range(-1, 1))).normalize();
      g.leaf(at, ld, n.y < 0 ? n.negate() : n, rng.range(0.24, 0.42), 0.12, [0.03, 0.055, 0.036]);
    }
  }
  // 등꽃: 나무 아랫면에서 늘어지는 보랏빛 꽃타래
  for (let i = 0; i < 24; i++) {
    const x = lerp(-3.6, 3.6, (i + rng.range(0.2, 0.8)) / 24);
    const k = ((x + reach) / (2 * reach)) * rows;
    const i0 = Math.floor(k);
    const p = points[i0].clone().lerp(points[Math.min(rows, i0 + 1)], k - i0);
    const r = radii[i0];
    const start = p.clone().add(V(0, -r * 0.75, rng.sign() * r * 0.55));
    const length = rng.range(0.24, 0.52);
    const n = Math.round(length / 0.03);
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const w = 0.105 * (1 - t) + 0.026;
      const a = j * 2.4 + i;
      const at = start.clone().add(V(Math.cos(a) * w * 0.5, -t * length, Math.sin(a) * w * 0.5));
      const d = V(Math.cos(a), -0.55, Math.sin(a)).normalize();
      const tone = lerp(1, 0.55, t);
      g.leaf(at, d, V(Math.cos(a) * 0.3, 0.8, Math.sin(a) * 0.3).normalize(), w * 1.25, w, [0.44 * tone + 0.1, 0.3 * tone + 0.05, 0.9], 1.15 + 0.5 * t);
    }
  }
  return g.build();
}

function makeMaterial(textures) {
  return patchMaterial(
    new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, side: THREE.DoubleSide }),
    'hazard',
    {
      vertexHead: 'attribute vec4 aTint; attribute float aShade; varying vec4 vTint; varying float vShade; varying vec2 vBark; varying vec3 vWorldN;',
      vertexBody: 'vTint = aTint; vShade = aShade; vBark = uv;',
      vertexWorld: 'vWorldN = mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal;',
      fragmentHead: `varying vec4 vTint; varying float vShade; varying vec2 vBark; varying vec3 vWorldN; uniform sampler2D uBark; uniform sampler2D uBarkN; vec4 gBarkN; float gIsBark;\n${PERTURB_GLSL}`,
      color: /* glsl */ `
        // 여우가 지나간 장애물은 카메라에 닿기 전에 흩어져 사라진다.
        float close = smoothstep(2.3, 4.2, length(vWorld - cameraPosition));
        if (close < 1.0 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= close) discard;
        gIsBark = step(vTint.a, -0.5);
        vec4 bark = texture2D(uBark, vBark);
        gBarkN = texture2D(uBarkN, vBark);
        vec3 wood = mix(vec3(0.044, 0.035, 0.034), vec3(0.37, 0.285, 0.23), bark.r);
        wood = mix(wood, mix(vec3(0.10, 0.072, 0.052), vec3(0.46, 0.365, 0.275), bark.r), bark.b) * vTint.rgb;
        // 위를 보는 면에는 이끼가 앉는다.
        float moss = smoothstep(0.35, 0.85, normalize(vWorldN).y + (bark.g - 0.5) * 0.7) * vShade * 2.4;
        wood = mix(wood, mix(vec3(0.03, 0.055, 0.03), vec3(0.11, 0.17, 0.075), bark.r), clamp(moss, 0.0, 0.85));
        wood *= 0.4 + 0.6 * gBarkN.z;
        diffuseColor.rgb = mix(vTint.rgb, wood, gIsBark);`,
      normal: 'normal = normalize(mix(normal, perturbNormal(normal, -vViewPosition, vBark, (gBarkN.xy - 0.5) * 2.0), gIsBark));',
      lights: /* glsl */ `
        {
          float nv = saturate(dot(normal, geometryViewDir));
          float rim = pow(1.0 - nv, 3.0);
          // 그늘 속에서도 윤곽이 읽히도록 차가운 테두리를 남긴다.
          reflectedLight.directDiffuse += (moonLit * 0.14 + uAirMoon * 0.16) * rim * (0.22 + diffuseColor.rgb);
          float breathe = 0.82 + 0.18 * sin(uTime * 2.2 + vWorld.x * 1.7 + vWorld.z * 0.6);
          totalEmissiveRadiance += vTint.rgb * max(vTint.a, 0.0) * breathe;
        }`,
    },
    { uBark: { value: textures.log.map }, uBarkN: { value: textures.log.normal } },
  );
}

const VARIANTS = 3;

export class Hazards {
  constructor(textures) {
    this.group = new THREE.Group();
    const material = makeMaterial(textures);
    const rng = new Rng(777);
    const make = (geometry) => {
      const mesh = new THREE.InstancedMesh(geometry, material, CAPACITY);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.layers.enable(SHADOW_LAYER);
      mesh.count = 0;
      this.group.add(mesh);
      return mesh;
    };
    const many = (shape) => Array.from({ length: VARIANTS }, () => make(shape(rng)));
    this.sets = {
      bramble: many(brambleShape),
      arch: many(archShape),
      log: many((r) => logShape(r, 0)),
      rootL: many((r) => logShape(r, -1)),
      rootR: many((r) => logShape(r, 1)),
    };
    this.all = Object.values(this.sets).flat();
    this.matrix = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.p = new THREE.Vector3();
    this.scale = new THREE.Vector3();
  }

  update(hazards) {
    for (const mesh of this.all) mesh.count = 0;
    for (const h of hazards) {
      const key = h.type === 'log' && h.root ? (h.root < 0 ? 'rootL' : 'rootR') : h.type;
      const mesh = this.sets[key][Math.floor(h.seed * VARIANTS) % VARIANTS];
      if (mesh.count >= CAPACITY) continue;
      const r = (h.seed * 97) % 1;
      const bramble = h.type === 'bramble';
      this.p.set(bramble ? h.x : 0, 0, -h.s);
      this.q.setFromAxisAngle(UP, bramble ? (r - 0.5) * 0.7 : (r - 0.5) * 0.14);
      const s = bramble ? 0.95 + r * 0.12 : 1;
      this.scale.set(bramble && r > 0.5 ? -s : s, s, s);
      this.matrix.compose(this.p, this.q, this.scale);
      mesh.setMatrixAt(mesh.count++, this.matrix);
    }
    for (const mesh of this.all) {
      mesh.visible = mesh.count > 0;
      if (mesh.count) mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

