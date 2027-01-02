// 눈가루, 물방울, 물기둥, 반짝임. 모두 시간 t 로 계산해서 되감아도 똑같이 보인다.
import * as THREE from 'three';
import { TAU, clamp, ease, lerp, rng } from './anim.js';
import { ball, blob, ring, sdfVolume, smin } from './shapes.js';
import { addInk, toon } from './toon.js';

const UP = new THREE.Vector3(0, 1, 0);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), vel = new THREE.Vector3(), scl = new THREE.Vector3();

/** 같은 모양의 알갱이 떼. 알갱이마다 태어나는 시각과 초기 속도가 정해져 있다 */
class Swarm {
  constructor(geometry, material, inkOptions) {
    this.items = [];
    this.geometry = geometry;
    this.material = material;
    this.inkOptions = inkOptions;
  }

  add(item) {
    this.items.push({ life: 0.6, size: 0.1, gravity: 0, drag: 0, floor: -99, stretch: 0, squat: 0, ...item });
  }

  build(group) {
    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, this.items.length);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    if (this.inkOptions) addInk(this.mesh, this.inkOptions);
    group.add(this.mesh);
  }

  update(t) {
    let n = 0;
    for (const p of this.items) {
      const a = t - p.t;
      if (a < 0 || a > p.life) continue;
      const k = a / p.life;
      if (p.drag > 0) {
        const d = (1 - Math.exp(-p.drag * a)) / p.drag;
        pos.set(p.x + p.vx * d, p.y + p.vy * d - 0.5 * p.gravity * a * a, p.z + p.vz * d);
        vel.set(p.vx, p.vy, p.vz).multiplyScalar(Math.exp(-p.drag * a));
      } else {
        pos.set(p.x + p.vx * a, p.y + p.vy * a - 0.5 * p.gravity * a * a, p.z + p.vz * a);
        vel.set(p.vx, p.vy - p.gravity * a, p.vz);
      }
      if (pos.y < p.floor && vel.y < 0) continue;
      const s = p.size * p.shape(k);
      if (s < 0.002) continue;
      const speed = vel.length();
      const long = 1 + Math.min(1.1, speed * p.stretch) - p.squat;
      q.setFromUnitVectors(UP, speed > 0.01 ? vel.divideScalar(speed) : UP);
      scl.set(s / Math.sqrt(long), s * long, s / Math.sqrt(long));
      this.mesh.setMatrixAt(n++, m4.compose(pos, q, scl));
    }
    this.mesh.count = n;
    if (this.inkOptions) this.mesh.children[0].count = n;
    this.mesh.visible = n > 0;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// 크기 변화: 펑 하고 커졌다가 서서히 사그라든다
const puffShape = (k) => ease.out3(clamp(k / 0.22)) * (1 - ease.in2(clamp((k - 0.3) / 0.7)));
const dropShape = (k) => clamp(k / 0.06) * (1 - ease.in3(clamp((k - 0.7) / 0.3)));
const bubbleShape = (k) => ease.outBack(clamp(k / 0.7)) * (k < 0.92 ? 1 : 0);

// ── 물보라 ─────────────────────────────────────────────────
// 얼음 결정과 헷갈리지 않게 흰색은 바닥 거품에만 쓰고, 물은 맑은 하늘색으로 칠한다
const waterInk = { color: '#2380b4', width: 0.9 };
const waterPaint = (low, high) => ({
  rim: 0.7, gloss: 0.55, glossEdge: 0.955,
  emissive: new THREE.Color('#2aa6d8').multiplyScalar(0.22),
  uniforms: { uDeep: { value: new THREE.Color('#4cc4ec') }, uClear: { value: new THREE.Color('#a6ecfb') } },
  patternHead: 'uniform vec3 uDeep; uniform vec3 uClear;',
  pattern: /* glsl */ `
    { float s = vRest.y + 0.05 * sin( atan( vRest.x, vRest.z ) * 9.0 ); float w = fwidth( s );
      diffuseColor.rgb = mix( uDeep, uClear, 0.55 * smoothstep( ${low} - w, ${low} + w, s ) + 0.45 * smoothstep( ${high} - w, ${high} + w, s ) ); }`,
});

/** 왕관 모양: 낮은 물벽에서 물줄기들이 솟고 끝마다 물방울이 맺힌다 */
function crownGeometry() {
  const r = rng(77), n = 9;
  const jets = Array.from({ length: n }, (_, i) => ({
    a: ((i + 0.34 * (r() - 0.5)) / n) * TAU, h: 0.66 + 0.5 * r(), out: 0.24 + 0.2 * r(), drop: 0.082 + 0.04 * r(),
  })).map((f) => ({ ...f, c: Math.cos(f.a), s: Math.sin(f.a) }));
  const sdf = (x, y, z) => {
    const wallT = clamp((y + 0.3) / 0.52);
    let d = Math.hypot(Math.hypot(x, z) - lerp(0.56, 0.7, wallT), y - lerp(-0.3, 0.22, wallT)) - 0.078;
    for (const f of jets) {
      const u = x * f.c + z * f.s, w = z * f.c - x * f.s;
      if (u < 0.1 || Math.abs(w) > 0.5) continue;
      const t = clamp((y - 0.08) / (f.h - 0.08));
      const stem = Math.hypot(u - 0.68 - f.out * t * t, w, y - lerp(0.08, f.h, t)) - lerp(0.135, 0.04, t ** 0.65);
      d = smin(d, stem, 0.17);
      d = smin(d, Math.hypot(u - 0.69 - f.out, w, y - f.h - f.drop * 0.6) - f.drop, 0.055);
    }
    return d;
  };
  return sdfVolume(sdf, [-1.36, -0.42, -1.36], [1.36, 1.42, 1.36], 0.04);
}

/** 물기둥: 아래는 넓고 목은 가늘며 꼭대기에 동그란 물방울이 얹힌다. y=1 위쪽은 늘어나지 않는 머리 */
function columnGeometry() {
  const neck = 0.085, head = 0.2, turn = Math.asin(neck / head);
  return blob((s, a) => {
    if (s < 0.66) {
      const y = s / 0.66;
      const k = (0.4 * (1 - y) ** 2.6 + neck) * Math.sqrt(clamp(s * 30));
      return [Math.cos(a) * k, y, Math.sin(a) * k];
    }
    const f = lerp(turn, Math.PI, (s - 0.66) / 0.34);
    return [Math.cos(a) * head * Math.sin(f), 1 + head * (Math.cos(turn) - Math.cos(f)), Math.sin(a) * head * Math.sin(f)];
  }, 44, 20);
}

/** 무언가 솟구치기 직전에 부풀어 오르는 물 언덕 */
function swellGeometry() {
  return blob((s, a) => {
    const f = s * (Math.PI / 2);
    const k = (0.6 * Math.cos(f) ** 0.8 + 0.3 * (1 - s) ** 4) * Math.sqrt(clamp(s * 30));
    return [Math.cos(a) * k, Math.sin(f) ** 1.2, Math.sin(a) * k];
  }, 30, 40);
}

/** 물보라 하나: 왕관 + 물기둥 + 하얀 거품 고리 */
class Splash {
  constructor(group) {
    // 왕관은 떨어지면서 우산처럼 바깥으로 벌어진다
    this.uOpen = { value: 0 };
    const open = {
      vertexHead: 'uniform float uOpen;',
      vertexMove: /* glsl */ `
        { float up = max( position.y, 0.0 ); float far = length( position.xz );
          transformed.xz *= 1.0 + uOpen * up * up * 0.55 / max( far, 0.2 );
          transformed.y -= uOpen * up * up * 0.34; }`,
    };
    // 물기둥은 몸통만 늘어나고 머리는 동그랗게 남는다
    this.uTall = { value: 1 };
    const tall = {
      vertexHead: 'uniform float uTall;',
      vertexMove: 'transformed.y = min( position.y, 1.0 ) * uTall + max( position.y - 1.0, 0.0 );',
    };
    const part = (geo, paint, inkOptions) => {
      const m = new THREE.Mesh(geo, toon(paint));
      addInk(m, inkOptions);
      m.castShadow = true;
      m.frustumCulled = false;
      group.add(m);
      return m;
    };
    const wet = (motion, uniforms, key, low, high) => {
      const paint = waterPaint(low, high);
      return [{ ...paint, ...motion, uniforms: { ...paint.uniforms, ...uniforms } }, { ...waterInk, ...motion, uniforms, key }];
    };
    this.crown = part(crownGeometry(), ...wet(open, { uOpen: this.uOpen }, 'crown', '0.12', '0.5'));
    this.column = part(columnGeometry(), ...wet(tall, { uTall: this.uTall }, 'column', '0.18', '0.52'));
    this.foam = part(
      ring((u, v) => {
        const lump = 0.1 * (0.55 + 0.45 * Math.abs(Math.sin(u * 6.5 + 0.8 * Math.sin(u * 3))));
        const r = 0.82 + Math.cos(v) * lump * 1.25;
        return [Math.cos(u) * r, Math.sin(v) * lump, Math.sin(u) * r];
      }, 156, 12),
      { color: '#ffffff', rim: 0 }, { color: '#8fc3e6', width: 0.8 },
    );
    this.swell = part(swellGeometry(), ...wet({}, {}, 'swell', '0.3', '0.72'));
    this.parts = [this.crown, this.column, this.foam, this.swell];
    this.bursts = [];
    this.swelling = null;
  }

  burst(t, options) {
    this.bursts.push({ t, power: 1, wide: 1, column: 1, life: 0.8, turn: 0, ...options });
  }

  update(t) {
    for (const m of this.parts) m.visible = false;
    if (this.swelling) {
      const { from, to, x, y, z, height } = this.swelling;
      const k = (t - from) / (to - from);
      this.swell.visible = k > 0 && k < 1;
      if (this.swell.visible) {
        // 점점 커지면서 점점 세게 부들거린다
        const wob = 0.09 * k * Math.sin((t - from) * 46), wide = lerp(0.45, 1, ease.out2(k)) * (1 - wob);
        this.swell.position.set(x, y - 0.02, z);
        this.swell.scale.set(wide, Math.max(0.02, height * ease.io2(k) * (1 + wob)), wide);
      }
    }
    for (const b of this.bursts) {
      const k = (t - b.t) / b.life;
      if (k > 0 && k < 1) {
        // 솟구쳤다가, 벌어지며 물속으로 가라앉는다
        const wide = b.wide * lerp(0.74, 1.02, ease.out2(k));
        this.crown.visible = true;
        this.crown.position.set(b.x, b.y - 1.55 * b.power * ease.in2(clamp((k - 0.34) / 0.66)), b.z);
        this.crown.rotation.y = b.turn;
        this.crown.scale.set(wide, Math.max(0.02, b.power * ease.out3(clamp(k / 0.3))), wide);
        this.uOpen.value = ease.io2(clamp((k - 0.16) / 0.74));
      }
      const c = (t - b.t - 0.06) / (b.life * 1.1);
      if (b.column > 0 && c > 0 && c < 1) {
        const rise = c < 0.42 ? ease.out3(c / 0.42) : 1 - ease.in2((c - 0.42) / 0.58);
        this.column.visible = true;
        this.column.position.set(b.x, b.y - 0.06 - 0.5 * ease.in2(clamp((c - 0.55) / 0.45)), b.z);
        this.column.scale.set(1.15 - 0.25 * c, 1, 1.15 - 0.25 * c);
        this.uTall.value = Math.max(0.02, 1.85 * b.column * rise);
      }
      const f = (t - b.t) / (b.life * 1.35);
      if (f > 0 && f < 1) {
        const s = lerp(0.62, 1.2, ease.out3(f)) * b.wide;
        this.foam.visible = true;
        this.foam.position.set(b.x, b.y + 0.02 - 0.14 * ease.in2(clamp((f - 0.4) / 0.6)), b.z);
        this.foam.rotation.y = b.turn + f * 0.5;
        this.foam.scale.set(s, 1.15 - 0.5 * f, s);
      }
    }
  }
}

/** 생선 둘레에서 반짝이는 별 모양 빛 */
class Twinkles {
  constructor(group, list) {
    const s = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + Math.PI / 2, r = i % 2 ? 0.2 : 1;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else {
        const b = a - TAU / 16;
        s.quadraticCurveTo(Math.cos(b) * 0.3, Math.sin(b) * 0.3, Math.cos(a) * r, Math.sin(a) * r);
      }
    }
    s.closePath();
    const geo = new THREE.ShapeGeometry(s, 4);
    const white = new THREE.MeshBasicMaterial({ color: '#fffef4', fog: false, depthTest: false });
    const warm = new THREE.MeshBasicMaterial({ color: '#ff9d3c', fog: false, depthTest: false });
    this.list = list.map((d, i) => {
      const g = new THREE.Group();
      const back = new THREE.Mesh(geo, warm), front = new THREE.Mesh(geo, white);
      back.scale.setScalar(1.28);
      back.renderOrder = 40 + i * 2;
      front.renderOrder = 41 + i * 2;
      g.add(back, front);
      group.add(g);
      return { ...d, g };
    });
  }

  update(t, camera) {
    for (const d of this.list) {
      const k = (t - d.t) / d.life;
      d.g.visible = k > 0 && k < 1;
      if (!d.g.visible) continue;
      d.g.position.set(d.x, d.y, d.z);
      d.g.quaternion.copy(camera.quaternion);
      d.g.rotateZ(0.35 * (k - 0.5));
      d.g.scale.setScalar(d.size * Math.sin(Math.PI * k) ** 0.7);
    }
  }
}

export function createEffects() {
  const group = new THREE.Group();
  const round = ball();
  const puffs = new Swarm(round, toon({ color: '#ffffff', rim: 0 }), { color: '#9dbbe6', width: 0.8 });
  // 눈물방울 모양: 둥근 머리가 날아가는 쪽, 뾰족한 꼬리가 뒤쪽
  const tear = blob((s, a) => {
    const tail = s < 0.56, f = tail ? 0 : ((s - 0.56) / 0.44) * (Math.PI / 2);
    const k = tail ? Math.sin((s / 0.56) * (Math.PI / 2)) ** 1.35 : Math.cos(f);
    return [Math.cos(a) * k, tail ? lerp(-1.9, 0, s / 0.56) : Math.sin(f), Math.sin(a) * k];
  }, 18, 12);
  const drops = new Swarm(tear, toon({ color: '#93e2fa', rim: 0.6, gloss: 0.6, glossEdge: 0.965, emissive: new THREE.Color('#2aa6d8').multiplyScalar(0.2) }), { color: '#2380b4', width: 0.75 });
  const bubbles = new Swarm(round, toon({ color: '#d8f6ff', rim: 0.5, gloss: 0.5, glossEdge: 0.9 }), { color: '#2f7fb0', width: 0.75 });
  const chips = new Swarm(new THREE.OctahedronGeometry(1, 0), toon({ color: '#e9faff', rim: 0 }), { color: '#5aa6d6', width: 0.6 });
  const splash = new Splash(group);
  const snowRing = new THREE.Mesh(
    ring((u, v) => {
      const lump = 0.115 * (0.62 + 0.38 * Math.abs(Math.sin(u * 4.5 + 0.7 * Math.sin(u * 2))));
      const r = 0.47 + Math.cos(v) * lump * 1.15;
      return [Math.cos(u) * r, Math.sin(v) * lump + 0.03 * Math.sin(u * 3 + 1), Math.sin(u) * r];
    }, 180, 18),
    toon({ color: '#f9fcff', rim: 0.15 }),
  );
  addInk(snowRing, { color: '#a9c4ea', width: 0.8 });
  snowRing.castShadow = snowRing.receiveShadow = true;
  group.add(snowRing);
  let ringTime = [99, 99], ringY = 0;
  let twinkles = null;

  return {
    group,

    /** 눈가루 뭉치: 사방으로 밀려 나갔다가 사라진다 */
    puff(t, { x, y = 0.05, z, n = 12, size = 0.2, speed = 2.2, up = 0.8, life = 0.7, seed = 1, arc = TAU, from = 0, drag = 4.2, flat = 0.7 }) {
      const r = rng(seed);
      for (let i = 0; i < n; i++) {
        const a = from + ((i + r() * 0.7) / n) * arc;
        const v = speed * lerp(0.55, 1.1, r());
        puffs.add({
          t: t + r() * 0.05, x: x + Math.cos(a) * 0.12, y, z: z + Math.sin(a) * 0.12 * flat,
          vx: Math.cos(a) * v, vy: up * lerp(0.4, 1.3, r()), vz: Math.sin(a) * v * flat,
          drag, gravity: 0, life: life * lerp(0.7, 1.15, r()), size: size * lerp(0.55, 1.1, r()), shape: puffShape,
        });
      }
    },

    /** 숨결처럼 한 방향으로 나가는 작은 김 */
    breath(t, { x, y, z, dx, dy, dz, n = 4, size = 0.09, life = 0.6 }) {
      for (let i = 0; i < n; i++) {
        const late = i * 0.055;
        puffs.add({ t: t + late, x, y, z, vx: dx * (1 - i * 0.12), vy: dy + i * 0.06, vz: dz * (1 - i * 0.12), drag: 2.6, life: life - late, size: size * (1 - i * 0.13), shape: puffShape });
      }
    },

    /** 물방울: 포물선을 그리며 튄다 */
    spray(t, { x, y, z, n = 30, size = 0.1, out = [0.5, 2.4], up = [3, 6.5], seed = 2, life = 1.4, gravity = 13, radius = 0.5, floor = -0.25, span = 0.08, arc = TAU, from = 0 }) {
      const r = rng(seed);
      for (let i = 0; i < n; i++) {
        const a = from + r() * arc, o = lerp(out[0], out[1], r());
        drops.add({
          t: t + r() * span, x: x + Math.cos(a) * radius * r(), y, z: z + Math.sin(a) * radius * r(),
          vx: Math.cos(a) * o, vy: lerp(up[0], up[1], r()), vz: Math.sin(a) * o,
          gravity, life, floor: o * 0.8 > 1.05 ? 0.02 : floor, size: size * lerp(0.4, 1.15, r() ** 1.7), stretch: 0.11, squat: 0.3, shape: dropShape,
        });
      }
    },

    /** 물방울 하나 (땀, 침) */
    drop(t, p) {
      drops.add({ t, gravity: 9, life: 0.7, size: 0.05, stretch: 0.2, floor: 0.02, shape: dropShape, ...p });
    },

    bubble(t, p) {
      bubbles.add({ t, vx: 0, vy: 0.05, vz: 0, life: 0.3, size: 0.12, shape: bubbleShape, ...p });
    },

    /** 얼음 부스러기 */
    chip(t, p) {
      chips.add({ t, gravity: 11, life: 0.55, size: 0.05, floor: 0.015, shape: dropShape, ...p });
    },

    /** 눈덩이: 포물선을 그리며 튀어 나간다 */
    clump(t, p) {
      puffs.add({ t, gravity: 11, life: 0.8, size: 0.06, floor: 0.02, shape: dropShape, ...p });
    },

    /** 눈더미에 박힌 목 둘레로 밀려 올라온 눈. t0 에 봉긋 솟고 t1 에 흩어진다 */
    collar(t0, t1, { x, y, z }) {
      snowRing.position.set(x, y, z);
      ringY = y;
      ringTime = [t0, t1];
    },

    splash: (t, options) => splash.burst(t, options),

    /** 물이 볼록하게 부풀어 오른다. from 에 시작해 to 에 터진다 */
    swell(from, to, options) {
      splash.swelling = { from, to, height: 0.6, ...options };
    },

    twinkle(list) {
      twinkles = new Twinkles(group, list);
    },

    build() {
      for (const s of [puffs, drops, bubbles, chips]) s.build(group);
    },

    update(t, camera) {
      for (const s of [puffs, drops, bubbles, chips]) s.update(t);
      splash.update(t);
      twinkles?.update(t, camera);
      const [t0, t1] = ringTime;
      const gone = ease.out2(clamp((t - t1) / 0.1));
      const grow = ease.outBack(clamp((t - t0) / 0.14)) * (1 - gone);
      const wide = lerp(1.32, 1, ease.out2(clamp((t - t0) / 0.3))) - 0.3 * gone;
      snowRing.visible = t > t0 && grow > 0.02;
      if (snowRing.visible) {
        snowRing.scale.set(wide, grow, wide);
        // 눈더미가 눌려 있는 동안은 함께 내려가 있고, 펭귄이 빠져나가면 눈 속으로 가라앉는다
        snowRing.position.y = ringY - 0.19 * (1 - clamp((t - t0) / 0.1)) - 0.2 * gone;
      }
    },
  };
}

/** 미끄러지며 남긴 자국. from→to 로 길어졌다가 서서히 지워진다 */
export function createSkid(group, { z = [0.17, -0.17], width = 0.055 }) {
  const mat = new THREE.MeshBasicMaterial({ color: '#f4fcff', transparent: true, depthWrite: false });
  const geo = new THREE.PlaneGeometry(1, width).rotateX(-Math.PI / 2).translate(0.5, 0, 0);
  const marks = z.map((dz) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(0, 0.009, dz);
    group.add(m);
    return m;
  });
  return (from, to, alpha) => {
    mat.opacity = alpha * 0.9;
    for (const m of marks) {
      m.visible = alpha > 0.01 && to > from;
      m.position.x = from;
      m.scale.x = Math.max(0.001, to - from);
    }
  };
}
