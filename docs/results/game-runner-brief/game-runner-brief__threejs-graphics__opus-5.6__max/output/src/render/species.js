/**
 * 나무 생성기. 각 종은 { near, far } 두 단계의 { wood, leaf } 지오메트리를 만든다.
 * far는 같은 골격에서 잔가지를 줄이고 잎 카드를 키워 전체 잎 면적을 유지한다.
 */
import * as THREE from 'three';
import { TAU, lerp, smoothstep } from '../core/math.js';
import { MeshSink } from './geometry.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const GOLDEN = 2.399963;

function sampleCurve(points, t) {
  const f = t * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(f));
  return points[i].clone().lerp(points[i + 1], f - i);
}

/** 가지 하나: 바깥으로 뻗다가 끝에서 하늘로 들린다. */
function limb(start, azimuth, elevation, length, lift, steps, rng) {
  const points = [start.clone()];
  const step = length / steps;
  let az = azimuth;
  let el = elevation;
  const p = start.clone();
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    az += rng.range(-0.22, 0.22);
    el = lerp(elevation, elevation + lift, t * t) + rng.range(-0.13, 0.13);
    p.x += Math.cos(az) * Math.cos(el) * step;
    p.z += Math.sin(az) * Math.cos(el) * step;
    p.y += Math.sin(el) * step;
    points.push(p.clone());
  }
  return points;
}

const taper = (from, to, count, power = 1) =>
  Array.from({ length: count }, (_, i) => lerp(from, to, (i / (count - 1)) ** power));

/** 납작한 솔잎 뭉치. 한국 소나무 특유의 층진 구름 모양을 만든다. */
function pineCloud(sink, center, radius, tufts, size, rng) {
  const dir = V();
  const right = V();
  const n = V();
  const p = V();
  for (let i = 0; i < tufts; i++) {
    const r = Math.sqrt((i + 0.5) / tufts) * radius;
    const a = i * GOLDEN + rng.range(-0.3, 0.3);
    p.set(Math.cos(a) * r, (1 - (r / radius) ** 2) * radius * 0.34 - radius * 0.1, Math.sin(a) * r);
    dir.set(Math.cos(a) * (0.35 + r / radius), 0.62 + rng.range(-0.15, 0.3), Math.sin(a) * (0.35 + r / radius)).normalize();
    p.add(center).addScaledVector(dir, -size * 0.3);
    right.crossVectors(dir, UP).normalize();
    right.applyAxisAngle(dir, rng.range(-0.5, 0.5));
    n.copy(dir).multiplyScalar(0.8).add(UP).normalize();
    const shade = 0.45 + 0.55 * rng.next();
    const s = size * rng.range(0.85, 1.2);
    sink.card(p, dir, right, s * 1.15, s, n, rng.int(0, 3), shade);
    right.applyAxisAngle(dir, Math.PI / 2);
    sink.card(p, dir, right, s * 1.15, s, n, rng.int(0, 3), shade);
  }
}

function buildPine(rng, far) {
  const wood = new MeshSink();
  const leaf = new MeshSink();
  const H = rng.range(11.5, 17);
  const r0 = rng.range(0.25, 0.38);
  const lean = [rng.range(-0.08, 0.08), rng.range(-0.08, 0.08)];
  // 아래쪽에서 한 번 크게 굽고 위로 갈수록 곧아진다.
  const bow = [rng.range(0.08, 0.42), rng.range(0.08, 0.42)];
  const wave = [TAU / rng.range(9, 16), TAU / rng.range(9, 16)];
  const phase = [rng.range(0, TAU), rng.range(0, TAU)];
  const spine = (h) => V(
    lean[0] * h + bow[0] * (Math.sin(wave[0] * h + phase[0]) - Math.sin(phase[0])),
    h,
    lean[1] * h + bow[1] * (Math.sin(wave[1] * h + phase[1]) - Math.sin(phase[1])),
  );
  const rows = far ? 12 : 19;
  const heights = Array.from({ length: rows }, (_, i) => {
    const t = i / (rows - 1);
    return lerp(-0.45, H, far ? t : t ** 1.25);
  });
  const lobes = rng.int(4, 6);
  const twist = rng.range(0, TAU);
  const radiusAt = (h) => r0 * (1 - 0.78 * (Math.max(h, 0) / H) ** 0.92);
  wood.tube(heights.map(spine), heights.map(radiusAt), far ? 7 : 14, {
    uRepeat: 3,
    vScale: 0.46,
    shade: (t) => smoothstep(0.3, 0.7, t),
    // 뿌리목: 밑동에서만 울퉁불퉁하게 벌어진다.
    wobble: (a, i) => {
      const flare = Math.exp(-Math.max(heights[i], 0) / 0.42);
      return 1 + flare * (0.42 + 0.34 * Math.cos(a * lobes + twist)) + 0.05 * Math.cos(a * 3 + heights[i]);
    },
  });

  const cloudSize = far ? 1.75 : 1.02;
  const addCloud = (at, radius) =>
    pineCloud(leaf, at, radius, far ? 4 : 11, cloudSize * (0.8 + radius * 0.22), rng);

  const limbs = rng.int(7, 9);
  let azimuth = rng.range(0, TAU);
  for (let i = 0; i < limbs; i++) {
    const u = (i + rng.range(0.1, 0.9)) / limbs;
    const h = lerp(0.5, 0.95, u) * H;
    azimuth += GOLDEN + rng.range(-0.35, 0.35);
    const length = lerp(4.1, 1.5, u) * rng.range(0.75, 1.18);
    const r = radiusAt(h) * lerp(0.5, 0.62, u);
    const points = limb(spine(h), azimuth, lerp(-0.08, 0.55, u), length, 0.55, far ? 3 : 6, rng);
    wood.tube(points, taper(r, r * 0.24, points.length, 0.8), far ? 3 : 6, { uRepeat: 1, vScale: 0.5, shade: () => 1 });
    addCloud(points.at(-1), lerp(1.25, 0.85, u) * rng.range(0.85, 1.15));
    const twigs = far ? 1 : rng.int(2, 3);
    for (let k = 0; k < twigs; k++) {
      const at = sampleCurve(points, lerp(0.42, 0.86, (k + rng.next() * 0.6) / twigs));
      const sideAz = azimuth + rng.sign() * rng.range(0.6, 1.25);
      const sub = limb(at, sideAz, rng.range(0.05, 0.45), length * rng.range(0.3, 0.5), 0.5, far ? 2 : 3, rng);
      wood.tube(sub, taper(r * 0.42, r * 0.12, sub.length), 3, { vScale: 0.5, shade: () => 1 });
      addCloud(sub.at(-1), rng.range(0.7, 1.05) * lerp(1, 0.8, u));
    }
  }
  addCloud(spine(H * 0.995), 1.05);

  // 오래된 가지가 부러진 자리
  if (!far) {
    for (let i = 0; i < rng.int(3, 5); i++) {
      const h = rng.range(0.2, 0.52) * H;
      const p = limb(spine(h), rng.range(0, TAU), rng.range(-0.2, 0.35), rng.range(0.3, 0.95), 0.2, 2, rng);
      wood.tube(p, taper(radiusAt(h) * 0.2, 0.012, 3), 4, { vScale: 0.5, shade: () => 0.6, cap: true });
    }
  }
  return { wood: wood.build(), leaf: leaf.build() };
}

function buildBirch(rng, far) {
  const wood = new MeshSink();
  const leaf = new MeshSink();
  const stems = rng.chance(0.35) ? 2 : 1;
  for (let s = 0; s < stems; s++) {
    const H = rng.range(10.5, 15.5);
    const r0 = rng.range(0.1, 0.165);
    const az = rng.range(0, TAU);
    const out = stems > 1 ? 0.09 + s * 0.05 : rng.range(0, 0.05);
    const base = stems > 1 ? V(Math.cos(az) * 0.22, 0, Math.sin(az) * 0.22) : V();
    const bow = rng.range(0.05, 0.3);
    const phase = rng.range(0, TAU);
    const spine = (h) => V(
      base.x + Math.cos(az) * out * h + bow * (Math.sin(h * 0.45 + phase) - Math.sin(phase)),
      h,
      base.z + Math.sin(az) * out * h + bow * (Math.cos(h * 0.38 + phase) - Math.cos(phase)),
    );
    const rows = far ? 6 : 12;
    const heights = Array.from({ length: rows }, (_, i) => lerp(-0.3, H, i / (rows - 1)));
    const radiusAt = (h) => r0 * (1 - 0.86 * Math.max(h, 0) / H) * (1 + 0.55 * Math.exp(-Math.max(h, 0) / 0.2));
    wood.tube(heights.map(spine), heights.map(radiusAt), far ? 5 : 9, {
      uRepeat: 1,
      vScale: 0.4,
      shade: (t) => 1 - smoothstep(0.0, 0.1, t) * 1,
    });
    const limbs = far ? 7 : 13;
    let a = rng.range(0, TAU);
    for (let i = 0; i < limbs; i++) {
      const u = (i + rng.next()) / limbs;
      const h = lerp(0.38, 0.96, u) * H;
      a += GOLDEN;
      const length = lerp(2.5, 0.8, u) * rng.range(0.8, 1.2);
      const points = limb(spine(h), a, lerp(0.55, 0.95, u), length, -0.35, far ? 2 : 4, rng);
      const r = radiusAt(h) * 0.34;
      wood.tube(points, taper(r, 0.006, points.length), 3, { vScale: 0.6, shade: () => 0.55 });
      const cards = far ? 2 : 6;
      const size = far ? 1.55 : 0.88;
      for (let c = 0; c < cards; c++) {
        const at = sampleCurve(points, lerp(0.3, 1, (c + rng.next()) / cards));
        const dir = V(Math.cos(a) + rng.range(-0.7, 0.7), rng.range(-0.15, 0.8), Math.sin(a) + rng.range(-0.7, 0.7)).normalize();
        const right = V().crossVectors(dir, UP).normalize().applyAxisAngle(dir, rng.range(-1.2, 1.2));
        const n = dir.clone().add(UP).normalize();
        const cell = rng.int(0, 3);
        const shade = rng.range(0.4, 1);
        leaf.card(at, dir, right, size, size, n, cell, shade);
        if (!far) leaf.card(at, dir, right.applyAxisAngle(dir, 1.4), size, size, n, cell, shade);
      }
    }
  }
  return { wood: wood.build(), leaf: leaf.build() };
}

/** 대나무는 한 포기(줄기 여럿)를 하나로 묶는다. */
function buildBamboo(rng, far) {
  const wood = new MeshSink();
  const leaf = new MeshSink();
  const culms = 6;
  for (let c = 0; c < culms; c++) {
    const a = c * GOLDEN + rng.range(-0.4, 0.4);
    const d = 0.25 + Math.sqrt(c / culms) * 1.25;
    const base = V(Math.cos(a) * d, 0, Math.sin(a) * d);
    const H = rng.range(8.5, 13);
    const r = rng.range(0.042, 0.066);
    const bendAz = rng.range(0, TAU);
    const bend = rng.range(0.6, 1.9);
    const spine = (h) => {
      const t = Math.max(h, 0) / H;
      return V(base.x + Math.cos(bendAz) * bend * t ** 2.6, h, base.z + Math.sin(bendAz) * bend * t ** 2.6);
    };
    const rows = far ? 6 : 14;
    const heights = Array.from({ length: rows }, (_, i) => lerp(-0.2, H, i / (rows - 1)));
    wood.tube(heights.map(spine), heights.map((h) => r * (1 - 0.72 * Math.max(h, 0) / H)), far ? 4 : 7, {
      uRepeat: 1,
      vScale: 1,
      shade: () => rng.next() * 0.02 + c / culms,
    });
    const cards = far ? 5 : 17;
    const size = far ? 1.75 : 0.95;
    for (let i = 0; i < cards; i++) {
      const t = lerp(0.36, 1, (i + rng.next()) / cards);
      const at = spine(H * t);
      const la = i * GOLDEN + a;
      const dir = V(Math.cos(la), rng.range(-0.25, 0.4), Math.sin(la)).normalize();
      const right = V().crossVectors(dir, UP).normalize().applyAxisAngle(dir, rng.range(-0.9, 0.9));
      const s = size * rng.range(0.75, 1.2) * (1.1 - t * 0.35);
      const n = dir.clone().multiplyScalar(0.6).add(UP).normalize();
      leaf.card(at, dir, right, s, s, n, rng.int(0, 3), rng.range(0.4, 1));
    }
  }
  return { wood: wood.build(), leaf: leaf.build() };
}

const BUILDERS = { pine: buildPine, birch: buildBirch, bamboo: buildBamboo };

/** 잎 카드마다 가지에 붙은 자리(xyz)를 적어 둔다. w: 1이면 가까운 단계, -1이면 먼 단계의 잎 */
function markRoots(leaf, stage) {
  const p = leaf.attributes.position;
  const root = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const card = i - (i % 4);
    root[i * 4] = (p.getX(card) + p.getX(card + 1)) / 2;
    root[i * 4 + 1] = (p.getY(card) + p.getY(card + 1)) / 2;
    root[i * 4 + 2] = (p.getZ(card) + p.getZ(card + 1)) / 2;
    root[i * 4 + 3] = stage;
  }
  leaf.setAttribute('aRoot', new THREE.BufferAttribute(root, 4));
}

export function buildSpecies(name, rng) {
  // 두 단계가 같은 난수 흐름에서 시작해야 골격이 이어진다.
  const seed = rng.state;
  const near = BUILDERS[name](rng, false);
  rng.state = seed;
  const far = BUILDERS[name](rng, true);
  markRoots(near.leaf, 1);
  markRoots(far.leaf, -1);
  return { near, far };
}
