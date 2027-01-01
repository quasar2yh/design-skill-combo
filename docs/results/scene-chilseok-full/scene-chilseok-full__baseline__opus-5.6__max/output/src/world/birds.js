import * as THREE from 'three';
import { HEAD } from '../ink/glsl.js';
import { INK_SHADE, light } from '../ink/light.js';
import { rng, TAU, lerp, smooth, clamp } from '../util.js';

const SPAN = 0.27; // 까치 날개 한쪽 길이(m). 까마귀는 셰이더에서 늘인다

// ── 새 모양 ──────────────────────────────────────────────
// 몸통은 단면을 이어 만들고, 날개는 (앞뒤 c, 높이 h, 날개폭 s) 좌표로 저장해 셰이더에서 접고 편다
class Shape {
  constructor() { this.p = []; this.n = []; this.a = []; this.i = []; }
  v(p, n, a) { this.p.push(...p); this.n.push(...n); this.a.push(...a); return this.p.length / 3 - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, c, b, d); }
  body(rows, sides) {
    const ring = [];
    rows.forEach(([x, y, ry, rz], k) => {
      const prev = rows[Math.max(0, k - 1)], next = rows[Math.min(rows.length - 1, k + 1)];
      const slope = -((next[2] + next[3]) - (prev[2] + prev[3])) * 0.5 / ((next[0] - prev[0]) || 1e-4);
      const row = [];
      for (let s = 0; s <= sides; s++) {
        const a = (s / sides) * TAU, c = Math.cos(a), q = Math.sin(a);
        const nx = slope, ny = c / (ry || 1e-3) * Math.max(ry, rz), nz = q / (rz || 1e-3) * Math.max(ry, rz), l = Math.hypot(nx, ny, nz);
        const Y = y + ry * c, Z = rz * q;
        const white = x < 0.052 && x > -0.075 && c < -0.05 ? 1 : 0;
        row.push(this.v([x, Y, Z], [nx / l, ny / l, nz / l], [0, 0, x > 0.132 ? 2 : white, 0]));
      }
      ring.push(row);
    });
    for (let k = 0; k < ring.length - 1; k++) for (let s = 0; s < sides; s++) this.quad(ring[k][s], ring[k + 1][s], ring[k][s + 1], ring[k + 1][s + 1]);
  }
  // 깃 한 장: 밑동(s0,c0)에서 ang 방향으로 len만큼 자란 버들잎 모양
  feather(side, s0, c0, ang, len, w, h, tone, kind = 1) {
    const ds = Math.cos(ang), dc = Math.sin(ang), rows = [[0, 0.55], [0.55, 1.0], [0.88, 0.80], [1, 0.14]];
    let prev = null;
    for (const [t, q] of rows) {
      const S = s0 * SPAN + ds * len * t, C = c0 + dc * len * t, hw = w * 0.5 * q, tn = typeof tone === 'function' ? tone(t) : tone;
      const mk = (e) => this.v([C + ds * hw * e, h, (S - dc * hw * e) / SPAN], [0, 1, 0], [kind, side, tn, e]);
      const cur = [mk(-1), mk(1)];
      if (prev) this.quad(prev[0], cur[0], prev[1], cur[1]);
      prev = cur;
    }
  }
  build() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(this.a), 4));
    g.setIndex(this.i);
    return g;
  }
}
const BODY = [
  [0.176, 0.024, 0.0015, 0.0015], [0.158, 0.030, 0.0075, 0.006], [0.138, 0.035, 0.0135, 0.0105], [0.128, 0.039, 0.0225, 0.0195],
  [0.106, 0.043, 0.0315, 0.0285], [0.080, 0.034, 0.0335, 0.0315], [0.050, 0.014, 0.0410, 0.0400], [0.012, 0.000, 0.0475, 0.0465],
  [-0.030, 0.000, 0.0430, 0.0420], [-0.066, 0.008, 0.0290, 0.0290], [-0.095, 0.014, 0.0140, 0.0170], [-0.110, 0.016, 0.0060, 0.0120],
];
function nearBird() {
  const s = new Shape();
  s.body(BODY, 10);
  const D = Math.PI / 180;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) s.feather(side, 0.05 + i * 0.082, 0.020, (88 - i * 2) * D, 0.098 + i * 0.002, 0.034, 0.0005 * i, 0);      // 둘째날개깃
    for (let i = 0; i < 7; i++) s.feather(side, 0.50 + i * 0.052, 0.014 - i * 0.002, (76 - i * 11.5) * D, 0.108 + i * 0.006, 0.027, 0.003 + 0.0006 * i, (t) => (t > 0.1 && t < 0.9 ? 1 : 0)); // 흰 첫째날개깃
    for (let i = 0; i < 8; i++) s.feather(side, 0.02 + i * 0.082, 0.004, (84 - i * 5) * D, 0.056, 0.032, 0.007, i < 3 ? 1 : 0);             // 어깨의 흰 무늬와 덮깃
    for (let i = 0; i < 5; i++) s.feather(side, 0.00 + i * 0.15, -0.006, 30 * D, 0.052, 0.026, 0.010, i < 1 ? 1 : 0);                      // 날개 앞전
  }
  for (const [k, z, L] of [[0, -2, 0.155], [1, 2, 0.155], [2, -1, 0.198], [3, 1, 0.198], [4, 0, 0.235]]) {
    // 꼬리깃은 (뒤로 c, 높이, 좌우) 그대로 쓴다
    s.feather(0, (z * 0.0075) / SPAN, 0, (90 - z * 3.2) * D, L, 0.030, 0.001 * k, 0, 2);
  }
  return s.build();
}
function farBird() {
  const s = new Shape();
  s.body([BODY[0], BODY[3], BODY[4], BODY[7], BODY[9], BODY[11]], 4);
  for (const side of [-1, 1]) {
    const P = (c, sp, tone, e = 0) => s.v([c, 0, sp], [0, 1, 0], [1, side, tone, e]);
    const a = P(-0.012, 0, 0), b = P(0.045, 0, 1), c = P(0.112, 0.02, 0), d = P(-0.018, 0.46, 0), e = P(0.045, 0.46, 0), f = P(0.128, 0.46, 0);
    s.quad(a, d, b, e); s.quad(b, e, c, f);
    // 끝이 갈라진 첫째날개깃
    const tips = [[-0.004, 1.06], [0.030, 1.07], [0.062, 1.0], [0.092, 0.88], [0.116, 0.72]];
    const mid = [[-0.010, 0.74], [0.014, 0.76], [0.045, 0.72], [0.078, 0.66], [0.108, 0.58]].map(([x, y]) => P(x, y, 1));
    s.quad(d, mid[0], e, mid[2]); s.i.push(mid[0], mid[1], mid[2]); s.quad(e, mid[2], f, mid[4]); s.i.push(mid[2], mid[3], mid[4]);
    tips.forEach(([x, y], k) => { const t = P(x, y, 1, 1), m0 = mid[Math.max(0, k - 1)], m1 = mid[k]; if (k) s.i.push(m0, t, m1); else s.i.push(d, t, m1); });
  }
  const T = (c, z) => s.v([c, 0, z / SPAN], [0, 1, 0], [2, 0, 0, 0]);
  const a = T(0, -0.012), b = T(0, 0.012), c = T(0.15, -0.030), d = T(0.15, 0.030), e = T(0.235, 0);
  s.quad(a, c, b, d); s.i.push(c, e, d);
  return s.build();
}

// ── 셰이더 ───────────────────────────────────────────────
const VERT = /* glsl */`
${HEAD}
in vec3 position, normal; in vec4 aPart;
in vec4 iPos, iFwd, iAnim;
uniform mat4 viewMatrix, projectionMatrix;
uniform float uTime, uCalm;
uniform vec4 uFeet[4];
out vec3 vN, vW; out vec4 vT; flat out vec2 vId; out float vZ, vShade, vWhite; uniform float uNear;
const float TAU = 6.2831853;
void main(){
  float seed = iAnim.x, fold = iAnim.y, crow = iPos.w;
  float hz = mix(5.6, 4.1, crow) + seed * 1.3;
  // 날갯짓 사이사이 미끄러지듯 난다
  float glide = .42 + .58 * smoothstep(-.5, .15, sin(uTime * 1.9 + seed * 61.));
  float flap = iAnim.z * mix(1., glide, step(.99, iAnim.z));
  // 앉은 새도 가끔 날개를 고쳐 편다
  float shrug = smoothstep(.93, 1., sin(uTime * (.9 + seed) + seed * 113.)) * step(.2, fold) * uCalm;
  flap = flap * mix(1., uCalm, step(.2, fold)) + shrug * .35;
  float ph = uTime * hz * TAU * mix(1., .62, step(.2, fold)) + seed * 97.;
  float span = mix(${SPAN.toFixed(3)}, .375, crow), chord = mix(1., 1.28, crow), body = mix(1., 1.13, crow);
  vec3 p, n = normal;
  float kind = aPart.x, tip = 0.;
  if (kind < .5) p = position * body;
  else if (kind < 1.5) {
    float s = position.z * span, sw = .47 * span, side = aPart.y;
    float a1 = flap * (.72 * sin(ph) + .10) + .10 + shrug * .5 + fold * .10;
    float a2 = a1 + flap * .74 * sin(ph - 1.15) - .05 - fold * .22;
    float y1 = mix(.02, .92, fold), y2 = mix(.20, 1.62, fold);
    vec3 d1 = vec3(-sin(y1) * cos(a1), sin(a1), cos(y1) * cos(a1));
    vec3 d2 = vec3(-sin(y2) * cos(a2), sin(a2), cos(y2) * cos(a2));
    float bend = smoothstep(sw * .8, sw * 1.2, s);
    float yy = mix(y1, y2, bend);
    vec3 back = vec3(-cos(yy), -.10, -sin(yy));
    p = vec3(.040, .030, .024) * body + d1 * min(s, sw) + d2 * max(s - sw, 0.);
    p += back * position.x * chord * mix(1., .80, fold) + vec3(0., position.y, 0.);
    n = normalize(cross(mix(d1, d2, bend), back)); n *= sign(n.y + 1e-4);
    p.z *= side; n.z *= side;
    tip = smoothstep(.62, 1.05, position.z);
  } else {
    float L = mix(1., .60, crow), W = mix(1., 1.9, crow), open = 1. + .35 * flap;
    float c = position.x * L;
    p = vec3(-.088 * body - c, .016 + position.y - c * .05 + c * flap * .10 * sin(ph + .7), position.z * ${SPAN.toFixed(3)} * W * open * (1. + c * 1.5));
    n = vec3(0., 1., 0.);
  }
  p *= iAnim.w;
  vec3 f = normalize(iFwd.xyz), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f);
  float cr = cos(iFwd.w), sr = sin(iFwd.w);
  vec3 r2 = r * cr + u * sr, u2 = u * cr - r * sr;
  mat3 B = mat3(f, u2, r2);
  vec3 o = iPos.xyz;
  // 떠서 버티는 몸의 잔물결, 발이 닿으면 살짝 가라앉는 등
  float still = step(.2, fold) * uCalm;
  o.y += still * (.010 * sin(uTime * (1.7 + seed * 1.6) + seed * 77.) + .010 * sin(uTime * 1.3 + o.x * 1.7));
  float press = 0.; vShade = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 q = o.xz - uFeet[i].xz; float d2 = dot(q, q);
    press += uFeet[i].w * exp(-d2 * 16.); vShade += uFeet[i].w * exp(-d2 * 9.);
  }
  o.y -= .034 * press;
  vec3 w = o + B * p;
  vec4 mv = viewMatrix * vec4(w, 1.);
  gl_Position = projectionMatrix * mv;
  vN = B * n; vW = w; vZ = -mv.z;
  vT = vec4(aPart.z, aPart.w, tip, crow);
  // 무리가 몸을 틀 때 흰 날개 끝이 물결처럼 차례로 번쩍인다
  float flash = pow(max(0., sin(o.x * .30 - o.y * .22 + o.z * .12 + uTime * 4.4 + seed * 1.5)), 7.) * (.35 + .65 * step(0., sin(ph + 1.)));
  vWhite = mix(1., mix(.25, 1., uNear), step(.2, fold));
  vId = vec2(300. + floor(seed * 84.) * 2. + step(.5, kind) * step(kind, 1.5), flash * (1. - step(.2, fold)));
  if (kind < .5) vT.y = position.x * 10. ;
}`;
const FRAG = /* glsl */`
${HEAD}
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gInfo;
in vec3 vN, vW; in vec4 vT; flat in vec2 vId; in float vZ, vShade, vWhite;
uniform mat4 viewMatrix;
uniform vec3 uEye;
uniform float uNear;
uniform sampler2D tNoise;
${INK_SHADE}
void main(){
  vec3 v = normalize(uEye - vW), n = normalize(vN);
  if (dot(n, v) < 0.) n = -n;
  float g = texture(tNoise, gl_FragCoord.xy / 640.).g;
  float white = step(.5, vT.x) * step(vT.x, 1.5) * (1. - step(.5, vT.w));
  float beak = step(1.5, vT.x);
  vec3 ink = mix(vec3(.088, .108, .165), vec3(.078, .084, .124), vT.w);
  vec3 base = mix(ink, mix(vec3(.60, .61, .62), vec3(.90, .90, .86), uNear), white * vWhite);
  base = mix(base, vec3(.20, .20, .24), beak);
  // 깃 사이를 비워 둔 옅은 틈
  float gap = smoothstep(.70, .96, abs(vT.y)) * uNear * step(.5, 1. - beak);
  float isBody = 1. - step(.5, mod(vId.x, 2.));
  gap *= 1. - isBody;
  base = mix(base, mix(vec3(.26, .31, .42), vec3(.52, .55, .60), white), gap * .75);
  vec3 edge, c = inkShade(base, n, v, vW, g, g, .45, edge);
  c += edge;
  // 검은 깃의 푸른 윤기
  vec3 h = normalize(uKeyDir + v);
  c += (1. - white) * vec3(.040, .068, .118) * uKeyCol * smoothstep(.84, .93, dot(n, h) + (g - .5) * .3);
  // 날개 끝에서 번쩍이는 흰 빛
  float tip = vT.z * (1.15 * vId.y + .05);
  c = mix(c, vec3(.96, .97, .98), clamp(tip * 1.6, 0., .9));
  c *= 1. - .45 * clamp(vShade, 0., 1.);
  gColor = vec4(c, clamp(tip * 1.5, 0., 1.));
  vec3 vn = normalize(mat3(viewMatrix) * n);
  gInfo = vec4(vn.xy, vId.x, vZ);
}`;

const buf = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; };

export class Birds {
  constructor(stage, slots) {
    this.slots = slots;
    this.free = 170;
    const N = slots.length + this.free;
    this.u = {
      ...light, uTime: stage.common.uTime, tNoise: stage.common.tNoise, uCalm: { value: 1 },
      uFeet: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
      uEye: { value: new THREE.Vector3() },
    };
    const mk = (geo, cap, near) => {
      const m = { pos: buf(cap), fwd: buf(cap), anim: buf(cap), cap };
      geo.setAttribute('iPos', m.pos); geo.setAttribute('iFwd', m.fwd); geo.setAttribute('iAnim', m.anim);
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); geo.instanceCount = 0;
      m.mesh = new THREE.Mesh(geo, new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
        uniforms: { ...this.u, uNear: { value: near } },
      }));
      m.mesh.frustumCulled = false;
      m.mesh.onBeforeRender = (r, s, cam) => { this.u.uEye.value.setFromMatrixPosition(cam.matrixWorld); };
      return m;
    };
    this.far = mk(farBird(), N, 0);
    this.near = mk(nearBird(), 1500, 1);
    this.meshes = [this.far.mesh, this.near.mesh];
    const r = rng(313);
    this.size = slots.map((s) => 0.94 + 0.16 * s.seed);
    this.loops = Array.from({ length: this.free }, () => ({ a: r() * TAU, sp: (0.22 + 0.2 * r()) * (r() < 0.5 ? -1 : 1), R: 9 + 15 * r(), h: 2 + 9 * r() * r() - 3 * r(), e: 0.35 + 0.4 * r(), cx: (r() - 0.5) * 16, w: 0.8 + r(), seed: r(), crow: r() < 0.45 ? 1 : 0 }));
    this.key = '';
  }

  write(set, j, x, y, z, crow, fx, fy, fz, roll, seed, fold, amp, size) {
    const o = j * 4, p = set.pos.array, f = set.fwd.array, a = set.anim.array;
    p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = crow;
    f[o] = fx; f[o + 1] = fy; f[o + 2] = fz; f[o + 3] = roll;
    a[o] = seed; a[o + 1] = fold; a[o + 2] = amp; a[o + 3] = size;
  }
  commit(set, n) {
    set.mesh.geometry.instanceCount = n; set.mesh.visible = n > 0;
    for (const b of [set.pos, set.fwd, set.anim]) { b.clearUpdateRanges(); b.addUpdateRange(0, n * 4); b.needsUpdate = true; }
  }

  // 다리에 앉지 않고 둘레를 도는 새들
  strays(j, t, keep = 1, grow = 1) {
    const n = Math.floor(this.free * keep);
    for (let i = 0; i < n; i++) {
      const q = this.loops[i], a = q.a + q.sp * t, c = Math.cos(a), s = Math.sin(a), d = Math.sign(q.sp);
      const x = q.cx + c * q.R, z = s * q.R * q.e, y = 2.5 + q.h + Math.sin(t * q.w + q.a * 3) * 0.7;
      this.write(this.far, j++, x, y, z, q.crow, -s * d, 0.06 * Math.cos(t * q.w + q.a * 3), c * q.e * d, -0.35 * d, q.seed, 0, 1, (1 + 0.2 * q.seed) * grow);
    }
    return j;
  }

  // 크레인을 타고 오르는 카메라 곁을 스쳐 지나가는 새 몇 마리
  flyby(cam, t, from) {
    const r = this.pass ||= (() => { const q = rng(5150); return Array.from({ length: 20 }, (_, i) => ({ t0: from + 0.06 + i * 0.027 + 0.04 * q(), x: (q() - 0.5) * 7.4, d: 4.2 + 5.5 * q(), vx: (q() - 0.5) * 5.5, vy: 9.5 + 4 * q(), vz: 2.2 * (q() - 0.2), seed: q(), crow: q() < 0.45 ? 1 : 0 })); })();
    const e = cam.matrixWorld.elements; let n = 0;
    for (const b of r) {
      const a = t - b.t0; if (a < 0 || a > 1.15) continue;
      // 화면 좌표계에서 아래에서 위로 가로지른다
      const x = b.x + b.vx * a, y = -0.62 * b.d - 0.6 + b.vy * a, z = -b.d + b.vz * a;
      const P = (k) => e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k], D = (k) => e[k] * b.vx + e[4 + k] * b.vy + e[8 + k] * (b.vz - 3.5), l = Math.hypot(D(0), D(1), D(2));
      this.write(this.near, n++, P(0), P(1), P(2), b.crow, D(0) / l, D(1) / l * 0.8, D(2) / l, (b.seed - 0.5) * 1.6, b.seed, 0, 1.15, 1.15 * smooth(19.86, 19.62, t));
    }
    this.commit(this.near, n);
  }

  // 나는 무리
  setFlock(flock, k, t, { strays = 1, size = 1, vanish = null } = {}) {
    this.key = '';
    const n = flock.n;
    for (let i = 0; i < n; i++) {
      const st = flock.settle[i], s = this.slots[i];
      let sz = this.size[i] * size;
      if (vanish) sz *= vanish(i);
      const perch = s.layer === 3 ? 0.34 : 0.03;
      this.write(this.far, i,
        lerp(flock.qx[i], flock.px[i], k), lerp(flock.qy[i], flock.py[i], k), lerp(flock.qz[i], flock.pz[i], k), s.crow ? 1 : 0,
        lerp(flock.ex[i], flock.fx[i], k), lerp(flock.ey[i], flock.fy[i], k), lerp(flock.ez[i], flock.fz[i], k), flock.roll[i],
        s.seed, st * (s.layer === 3 ? 0.34 : 0.76), lerp(1, perch, smooth(0.3, 1, st)), sz);
    }
    this.commit(this.far, this.strays(n, t, strays, vanish ? 0.9 : 1));
    this.commit(this.near, 0);
  }

  // 자리를 잡은 다리. focus에서 reach 안의 새만 깃까지 그리고, view 밖의 새는 아예 그리지 않는다
  setDeck(focus, reach, t, strays = 0.4, view = 99) {
    const key = focus + ':' + reach;
    const S = this.slots;
    if (this.key !== key) {
      this.key = key;
      let a = 0, b = 0;
      for (let i = 0; i < S.length; i++) {
        const s = S[i], d = Math.abs(s.x - focus), near = d < reach && (s.layer === 0 || s.layer === 3) && a < this.near.cap;
        if (d > view) continue;
        const amp = s.layer === 3 ? 0.34 : 0.03, fold = s.layer === 3 ? 0.30 + 0.1 * s.seed : 0.70 + 0.16 * s.seed;
        this.write(near ? this.near : this.far, near ? a++ : b++, s.x, s.y, s.z, s.crow ? 1 : 0, Math.cos(s.yaw), 0.05 * (s.seed - 0.3), -Math.sin(s.yaw), (s.seed - 0.5) * 0.2, s.seed, fold, amp, this.size[i]);
      }
      this.base = b; this.commit(this.near, a);
    }
    this.commit(this.far, this.strays(this.base, t, strays));
  }
}
