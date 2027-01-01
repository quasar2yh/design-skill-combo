// 바깥: 신전 정면, 무화과 뿌리, 나무, 덩굴, 식생, 숲 바닥, 하늘
import { BackSide, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, Quaternion, ShaderMaterial, SphereGeometry, Vector3 } from 'three';
import { Mesher, spline } from './geo.js';
import { clamp, fbm3, mix, noise3, rng, smooth, TAU } from './math.js';
import { bark, COMMON, material, relief, stone, TRI, U } from './shading.js';
import { SHADOW_LAYER } from './shadows.js';
import { reliefMesh } from './interior.js';
import { cameraAt } from './timeline.js';

const cast = (o) => {
  o.layers.enable(SHADOW_LAYER);
  return o;
};
const fixed = (o) => {
  o.updateMatrixWorld();
  o.matrixAutoUpdate = false;
  return o;
};
export const FACE = { s: 0.93, z: 0.35 };

/** 숲 바닥 높이: 가운데 돌길은 낮고 양옆은 둔덕 */
export function groundY(x, z) {
  const px = x - pathX(z),
    side = smooth(1.5, 6.5, Math.abs(px));
  return (
    -0.05 +
    side * (0.55 + 0.5 * noise3(x * 0.16, 3, z * 0.16)) +
    0.11 * fbm3(x * 0.5, 1, z * 0.5, 3) * (0.35 + side) +
    0.25 * smooth(18, 30, z) -
    0.02
  );
}
/** 돌길의 가운데 선 (멀어질수록 옆으로 휜다) */
export const pathX = (z) => 2.6 * Math.pow(clamp((z - 5) / 17), 1.6);

// ---------------------------------------------------------------- 잎
/** 잎몸 하나를 Mesher 에 쌓는다. base 에서 dir 로 뻗고 nrm 이 윗면. flex: 흔들림 정도 */
function blade(
  m,
  base,
  dir,
  nrm,
  len,
  wid,
  { nu = 2, nv = 5, droop = 0.4, fold = 0.25, shape = 0, rnd = 0.5, flex = [0, 1], ao = [0.55, 1], wave = 0 } = {},
) {
  const side = new Vector3().crossVectors(dir, nrm).normalize(),
    D = dir.clone().normalize(),
    N = new Vector3().crossVectors(side, D).normalize(),
    p = base.clone(),
    st = m.count,
    rows = [];
  for (let j = 0; j <= nv; j++) {
    const t = j / nv;
    let w;
    if (shape === 0) w = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.72))), 0.85);
    else if (shape === 3)
      w =
        t < 0.3
          ? Math.sqrt(Math.max(0, 1 - ((0.3 - t) / 0.3) ** 2)) * 0.97 + 0.03
          : Math.pow(Math.max(0, 1 - Math.pow((t - 0.3) / 0.7, 1.35)), 0.95);
    else if (shape === 1) w = t < 0.18 ? mix(0.55, 1, t / 0.18) : Math.pow(Math.max(0, 1 - (t - 0.18) / 0.82), 0.72);
    else w = Math.sin(Math.PI * mix(0.12, 1, t)) * 0.9;
    w = Math.max(w, 0.02) * wid * 0.5;
    rows.push({ p: p.clone(), D: D.clone(), N: N.clone(), w, t });
    const a = -(droop / nv) * (0.4 + 1.2 * t);
    const c = Math.cos(a),
      s = Math.sin(a),
      D2 = D.clone().multiplyScalar(c).addScaledVector(N, s);
    N.multiplyScalar(c).addScaledVector(D, -s);
    D.copy(D2);
    p.addScaledVector(D, len / nv);
  }
  const n = new Vector3(),
    q = new Vector3();
  for (const r of rows)
    for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * 2 - 1,
        up = Math.abs(u) * fold * r.w + (wave ? Math.sin(r.t * 17 + u * 2 + rnd * 9) * wave * Math.abs(u) * r.w : 0);
      q.copy(r.p)
        .addScaledVector(side, u * r.w)
        .addScaledVector(r.N, up);
      n.copy(r.N)
        .addScaledVector(side, -Math.sign(u) * fold * 0.8 * Math.min(1, Math.abs(u) * 2))
        .normalize();
      m.vert(q.x, q.y, q.z, n.x, n.y, n.z, mix(ao[0], ao[1], r.t), 0.5, rnd, mix(flex[0], flex[1], r.t), i / nu, r.t);
    }
  const W = nu + 1;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const k = st + j * W + i;
      m.tri(k, k + 1, k + W + 1);
      m.tri(k, k + W + 1, k + W);
    }
}
const V = (x, y, z) => new Vector3(x, y, z);

/** lod=1 은 멀리 놓을 가벼운 판 */
function fern(seed, lod = 0) {
  const R = rng(seed),
    m = new Mesher(),
    n = 11;
  for (let f = 0; f < n; f++) {
    const a = (f / n) * TAU + R() * 0.5,
      el = 0.75 + R() * 0.5,
      len = 0.72 + R() * 0.42;
    let p = V(0, 0.02, 0),
      d = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
    const seg = 17,
      out = V(Math.cos(a), 0, Math.sin(a)),
      rn = R();
    for (let i = 1; i <= seg; i++) {
      const t = i / seg,
        side = V(-Math.sin(a), 0, Math.cos(a)),
        nn = new Vector3().crossVectors(side, d).multiplyScalar(-1).normalize();
      if (nn.y < 0) nn.negate();
      const pl = len * 0.3 * Math.pow(Math.sin(Math.PI * clamp(0.1 + t * 0.9)), 0.75) * (t < 0.14 ? 0.4 : 1);
      if (t > 0.1)
        for (const s of [-1, 1])
          blade(m, p, side.clone().multiplyScalar(s).addScaledVector(d, 0.42).normalize(), nn, pl, 0.05 * (0.6 + pl), {
            nu: lod ? 1 : 2,
            nv: lod ? 1 : 2,
            droop: 0.55,
            fold: lod ? 0 : 0.3,
            rnd: rn,
            flex: [t * 0.8, t],
            ao: [0.35 + 0.5 * t, 0.55 + 0.45 * t],
            shape: 1,
          });
      p = p.clone().addScaledVector(d, len / seg);
      d = d
        .clone()
        .addScaledVector(V(0, -1, 0), 0.085 + 0.06 * t)
        .addScaledVector(out, 0.03)
        .normalize();
    }
  }
  return m.geometry({ uv: true });
}
function broad(seed, { n = 7, tall = 0.75, L0 = 0.62, lod = 0 } = {}) {
  const R = rng(seed),
    m = new Mesher();
  for (let f = 0; f < n; f++) {
    const a = (f / n) * TAU + R() * 0.7,
      h = tall * (0.55 + R() * 0.7),
      r = 0.28 + R() * 0.42,
      rn = R(),
      e = V(Math.cos(a) * r, h, Math.sin(a) * r),
      pts = [
        [0, 0, 0, 0.014],
        [e.x * 0.22, h * 0.5, e.z * 0.22, 0.011],
        [e.x * 0.62, h * 0.88, e.z * 0.62, 0.009],
        [e.x, e.y, e.z, 0.007],
      ];
    const st = m.count;
    m.tube(spline(pts, 3), { sides: 4, lump: 0, rnd: rn, curv: 0 });
    for (let k = st; k < m.count; k++) m.A.a[k * 4 + 3] = clamp(m.P.a[k * 3 + 1] / h) * 120;
    const len = L0 * (0.75 + R() * 0.6),
      d = V(Math.cos(a + (R() - 0.5) * 0.6), -0.25 - R() * 0.45, Math.sin(a + (R() - 0.5) * 0.6)).normalize();
    blade(m, e, d, V(d.x * 0.35, 1, d.z * 0.35).normalize(), len, len * (0.62 + R() * 0.2), {
      nu: lod ? 2 : 6,
      nv: lod ? 6 : 12,
      droop: 0.95,
      fold: 0.16,
      shape: 3,
      rnd: rn,
      flex: [0.5, 1],
      ao: [0.75, 1],
      wave: 0.1,
    });
  }
  return m.geometry({ uv: true });
}
function palm(seed, lod = 0) {
  const R = rng(seed),
    m = new Mesher(),
    n = 8;
  for (let f = 0; f < n; f++) {
    const a = (f / n) * TAU + R() * 0.6,
      el = 1.0 + R() * 0.3,
      len = 1.9 + R() * 1.0,
      seg = 24,
      rn = R();
    let p = V(0, 0, 0),
      d = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
    const pts = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg,
        side = V(-Math.sin(a), 0, Math.cos(a)),
        nn = new Vector3().crossVectors(side, d).normalize();
      if (nn.y < 0) nn.negate();
      pts.push([p.x, p.y, p.z, mix(0.018, 0.003, t)]);
      if (t > 0.16)
        for (const s of [-1, 1])
          blade(
            m,
            p,
            side
              .clone()
              .multiplyScalar(s)
              .addScaledVector(d, 0.75 + t * 0.6)
              .addScaledVector(nn, 0.22)
              .normalize(),
            nn,
            0.62 * Math.pow(Math.sin(Math.PI * mix(0.2, 0.97, t)), 0.6) * (0.85 + R() * 0.25),
            0.045,
            {
              nu: lod ? 1 : 2,
              nv: lod ? 2 : 3,
              droop: 1.0,
              fold: 0.5,
              rnd: rn,
              flex: [t, Math.min(1, t + 0.35)],
              ao: [0.4 + 0.5 * t, 0.6 + 0.4 * t],
              shape: 1,
            },
          );
      p = p.clone().addScaledVector(d, len / seg);
      d = d
        .clone()
        .addScaledVector(V(0, -1, 0), 0.028 + 0.075 * t)
        .normalize();
    }
    const st = m.count;
    m.tube(pts, { sides: 4, lump: 0, rnd: rn, curv: 0 });
    for (let k = st; k < m.count; k++) m.A.a[k * 4 + 3] = clamp(m.P.a[k * 3 + 1] / 2) * 200;
  }
  return m.geometry({ uv: true });
}
/** 작은 잎 뭉치: 덩굴·나무 윗가지용 */
function cluster(seed, n, rad, len, wid) {
  const R = rng(seed),
    m = new Mesher();
  for (let i = 0; i < n; i++) {
    const a = R() * TAU,
      u = R() * 2 - 1,
      s = Math.sqrt(1 - u * u),
      r = rad * Math.cbrt(R()),
      p = V(Math.cos(a) * s * r, u * r * 0.7, Math.sin(a) * s * r),
      d = V(Math.cos(a) + (R() - 0.5), -0.3 - R() * 0.9, Math.sin(a) + (R() - 0.5)).normalize();
    blade(m, p, d, V((R() - 0.5) * 0.9, 1, (R() - 0.5) * 0.9).normalize(), len * (0.6 + R() * 0.7), wid * (0.7 + R() * 0.5), {
      nu: 2,
      nv: 2,
      droop: 0.7,
      fold: 0.3,
      rnd: R(),
      flex: [0.5, 1],
      ao: [0.55 + 0.45 * (r / rad), 1],
      shape: 0,
    });
  }
  return m.geometry({ uv: true });
}

const leafMat = (name, { tint = [0.05, 0.13, 0.025], tint2 = [0.11, 0.2, 0.035], rough = 0.42, veins = 9, amp = 0.05, part = 1 } = {}) =>
  material({
    name,
    zone: 'ext',
    aux: true,
    side: DoubleSide,
    defines: { LEAF: '' },
    use: ['tNoise2'],
    uniforms: { uPart: PART },
    vert: {
      pars: 'varying float vI; uniform vec4 uPart;',
      world: /* glsl */ `vI = fract(sin(dot(M[3].xz, vec2(12.9,78.2)))*437.5); { float ph = dot(wp.xyz, vec3(.6,.3,.5)); float w = (sin(uTime*1.15+ph*1.3)+.5*sin(uTime*2.7+ph*3.1))*${amp.toFixed(3)} + sin(uTime*6.3+ph*9.+vA.z*20.)*${(amp * 0.16).toFixed(4)}; wp.xyz += vec3(w*.8, -abs(w)*.35, w*.55)*vA.w;
    ${part ? 'vec3 d = wp.xyz - cameraPosition; float l = length(d); float k = smoothstep(1.35, .25, l)*vA.w; wp.xyz += normalize(d - uPart.xyz*dot(d,uPart.xyz) + vec3(0.,-.25,0.))*k*.62;' : ''} }`,
    },
    pars: 'varying float vI;',
    surface: /* glsl */ `float r1 = fract(vA.z*7.7 + vI*3.1); vec3 c = mix(vec3(${tint.join()}), vec3(${tint2.join()}), r1); float n = texture2D(tNoise2, vUv*vec2(.05,.09)+vI+vA.z).x; c *= .68 + .7*n; c = mix(c, vec3(.16,.125,.03), smoothstep(.80,.97, fract(vA.z*3.3+vI*5.))*.8);
    float u = vUv.x*2.-1., mid = exp(-abs(u)*26.); float vn = abs(fract(vUv.y*${veins.toFixed(1)} - abs(u)*1.3)-.5); float v = smoothstep(.10,.0,vn)*(1.-abs(u)); c *= 1. + mid*.9 + v*.35; s.N = normalize(s.N + (dFdx(vP)*0.) + .10*vec3(n-.5, 0., v*.5-.2));
    s.albedo = c; s.trans = c*vec3(1.9,2.1,.75)*(.55+.6*n)*(1.-mid*.5); s.rough = ${rough.toFixed(2)} + .2*n; s.ao = vA.x; s.direct = mix(.45, 1., vA.x);
    if(vA.y < .25){ s.albedo = vec3(.055,.060,.022)*(.7+.6*n); s.trans *= .04; s.rough = .6; s.N = normalize(vN); } // 줄기`,
  });
/** 카메라가 지날 때 잎을 밀어내는 방향(진행 방향) */
export const PART = { value: { x: 0, y: 0, z: -1, w: 0, isVector4: true } };

export function buildJungle({ sculpt }) {
  const g = new Group(),
    R = rng(20270),
    jit = (k) => (R() - 0.5) * 2 * k,
    dummy = new Matrix4(),
    q = new Quaternion(),
    q2 = new Quaternion(),
    up = V(0, 1, 0),
    P = V(0, 0, 0),
    S = V(1, 1, 1);

  // ---- 신전 본체
  const wall = new Mesher(),
    panels = [],
    rnd = () => R();
  const row = (x0, x1, y, h, z, d, w, o = {}) => {
    let x = x0;
    while (x < x1 - 0.02) {
      let bw = w * (0.7 + R() * 0.6);
      if (x1 - x - bw < w * 0.45) bw = x1 - x;
      const cx = x + bw / 2;
      if (!(o.hole && o.hole(cx, bw)) && !(o.drop && R() < o.drop))
        wall.block(cx, y + h / 2 + jit(0.008), z - d / 2 + jit(o.jz ?? 0.03), bw, h, d, {
          front: [0, 0, 1],
          skip: 16,
          rnd: rnd(),
          r: 0.06,
          seg: 0.42,
          fine: y < 5,
          chip: 0.13,
          amp: 0.028,
          moss: clamp(0.15 + (o.moss ?? 0) + y * 0.02),
          roll: jit(0.008),
          yaw: jit(0.012),
          ...o.b,
        });
      x += bw;
    }
  };
  const inFace = (y) => (x, w) => Math.abs(x) + w * 0.35 < 2.35 && y < 6.2;
  for (let y = -0.3, k = 0; k < 10; k++, y += 0.62) row(-9.6, 9.6, y, 0.62, 0, 0.9, 1.15, { hole: inFace(y), moss: 0.1 * (k < 2) });
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k++)
      row(s < 0 ? -9.9 : 2.7, s < 0 ? -2.7 : 9.9, -0.35 + k * 0.5, 0.5, 0.55 - k * 0.2, 0.9, 1.0, { moss: 0.3, b: { r: 0.08 } });
    for (const px of [4.35, 6.7, 9.0])
      for (let y = 0.55, k = 0; k < 9; k++, y += 0.56)
        wall.block(s * px + jit(0.015), y + 0.28, 0.14, 0.95, 0.56, 0.62, {
          front: [0, 0, 1],
          skip: 16,
          rnd: rnd(),
          r: 0.07,
          seg: 0.28,
          chip: 0.14,
          amp: 0.03,
          moss: 0.2,
        });
    for (const px of [5.52, 7.85]) {
      panels.push(
        { p: [s * px, 2.2, 0.04], s: 0, w: 1.3, h: 1.66, k: (px > 6 ? 0 : 1) + (s > 0 ? 1 : 0) },
        { p: [s * px, 3.75, 0.04], s: 0, w: 1.3, h: 0.56, band: true, k: 3 + s },
        { p: [s * px, 4.65, 0.04], s: 0, w: 1.3, h: 0.9, k: 2 },
      );
    }
  }
  const tier = (y, z, hw, n, ch) => {
    row(-hw - 0.5, hw + 0.5, y, 0.3, z + 2.15, 2.6, 1.3, { moss: 0.35, b: { front: [0, 0.6, 0.8] } });
    row(-hw - 0.75, hw + 0.75, y + 0.3, 0.34, z + 2.4, 2.9, 1.35, { moss: 0.5, drop: 0.05, b: { front: [0, 0.6, 0.8], r: 0.09 } });
    for (let k = 0; k < n; k++) row(-hw, hw, y + 0.64 + k * ch, ch, z, 0.9, 1.1, { moss: 0.25, drop: k > n - 2 ? 0.12 : 0 });
    for (let i = -3; i <= 3; i++)
      for (let k = 0; k < n; k++)
        if (Math.abs(i) * 1.9 < hw)
          wall.block(i * 1.9 + jit(0.02), y + 0.64 + (k + 0.5) * ch, z + 0.16, 0.7, ch, 0.5, {
            front: [0, 0, 1],
            skip: 16,
            rnd: rnd(),
            r: 0.07,
            seg: 0.3,
            chip: 0.14,
            amp: 0.03,
            moss: 0.3,
          });
  };
  tier(5.9, -1.9, 7.4, 5, 0.56);
  tier(9.34, -3.9, 5.4, 5, 0.56);
  tier(12.8, -5.9, 3.4, 4, 0.56);
  // 무너진 석재
  for (let i = 0; i < 46; i++) {
    const s = R() < 0.5 ? -1 : 1,
      x = s * (2.9 + R() * 6.5),
      z = 0.9 + R() * R() * 5.5,
      b = 0.22 + R() * R() * 0.62;
    if (Math.abs(x - pathX(z)) < 1.9) continue;
    wall.block(x, groundY(x, z) + b * 0.2, z, b * (1 + R()), b * (0.7 + R() * 0.4), b * (0.8 + R() * 0.6), {
      rnd: rnd(),
      r: 0.07 * b + 0.02,
      seg: 0.3,
      chip: 0.2,
      amp: 0.04,
      moss: 0.45,
      yaw: R() * 6,
      pitch: jit(0.4),
      roll: jit(0.4),
    });
  }
  // 돌길
  for (let z = 1.9; z < 26;) {
    const d = 0.75 + R() * 0.45;
    const cx = pathX(z + d / 2),
      a = Math.atan2(pathX(z + d) - pathX(z), d);
    let x = -1.35 + jit(0.15);
    while (x < 1.15) {
      const w = 0.65 + R() * 0.65;
      if (R() > 0.1 + 0.16 * Math.abs(x)) {
        const px = cx + x + w / 2;
        wall.block(px, groundY(px, z) * 0.5 - 0.055 + jit(0.028), z + d / 2, w - 0.05, 0.24, d - 0.05, {
          front: [0, 1, 0],
          skip: 4,
          rnd: rnd(),
          r: 0.06,
          seg: 0.17,
          chip: 0.13,
          amp: 0.026,
          moss: 0.32,
          yaw: a + jit(0.06),
          pitch: jit(0.03),
          roll: jit(0.035),
        });
      }
      x += w;
    }
    z += d;
  }
  const stoneMat = stone('temple', 'ext', { moss: 0.62, scale: 0.5, tint: 'vec3(.86,.9,.86)' });
  g.add(fixed(cast(new Mesh(wall.geometry(), stoneMat))));
  const rel = reliefMesh(panels, relief('reliefExt', 'ext', { moss: 0.4, depth: 0.11, tint: 'vec3(.86,.9,.86)', scale: 0.5 }), 60, 72);
  g.add(rel);
  const face = cast(
    new Mesh(sculpt.stoneFace, stone('stoneFace', 'ext', { moss: 0.3, scale: 0.55, tint: 'vec3(1.42,1.40,1.26)', bump: 0.9 })),
  );
  face.scale.setScalar(FACE.s);
  face.position.z = FACE.z;
  g.add(fixed(face));

  // ---- 얼굴 깊이맵: 뿌리가 표면을 타고 흐르게 한다
  const GX = 72,
    GY = 84,
    dep = new Float32Array(GX * GY).fill(-9),
    fp = sculpt.stoneFace.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const gx = Math.round((fp.getX(i) / 3.8 + 1) * 0.5 * (GX - 1)),
      gy = Math.round(((fp.getY(i) + 0.5) / 9) * (GY - 1));
    if (gx < 0 || gy < 0 || gx >= GX || gy >= GY) continue;
    const k = gy * GX + gx;
    dep[k] = Math.max(dep[k], fp.getZ(i));
  }
  const surf = (x, y) => {
    let z = y < 5.9 ? 0.05 : y < 6.55 ? 0.55 : y < 9.34 ? -1.85 : y < 10 ? -1.4 : -3.85;
    if (y < 0.65 && Math.abs(x) > 2.6) z = 0.5;
    const gx = Math.round((x / FACE.s / 3.8 + 1) * 0.5 * (GX - 1)),
      gy = Math.round(((y / FACE.s + 0.5) / 9) * (GY - 1));
    if (gx >= 0 && gy >= 0 && gx < GX && gy < GY) {
      const d = dep[gy * GX + gx];
      if (d > -5) z = Math.max(z, d * FACE.s + FACE.z);
    }
    return z;
  };
  const roots = new Mesher();
  const flow = (x, y0, r, { drift = 0, meander = 0.1, to = -0.25, branch = 0 } = {}) => {
    const pts = [];
    let y = y0,
      z = surf(x, y0) + r * 0.5,
      dx = jit(0.05);
    const st = 0.26 + r * 0.5;
    while (y > Math.max(to, to < 0 ? groundY(x, z) - 0.12 : to)) {
      const s = surf(x, y) + r * 0.45;
      z = s > z ? mix(z, s, 0.75) : mix(z, s, 0.38);
      const k = clamp((y0 - y) / (y0 - to));
      pts.push([x, y, z, r * (1 - 0.42 * k) * (0.85 + R() * 0.3)]);
      dx = dx * 0.75 + jit(meander);
      x += dx * 0.5 + drift * st;
      if (Math.abs(x) < 1.28 && y < 3.1) {
        x += Math.sign(x || 1) * 0.13;
        dx = Math.sign(x || 1) * 0.06;
      }
      y -= st * (0.8 + R() * 0.4);
      if (branch && R() < branch && r > 0.05)
        flow(x, y + 0.1, r * (0.35 + R() * 0.25), {
          drift: jit(0.35),
          meander: meander * 1.4,
          to: y - 0.8 - R() * 3,
          branch: branch * 0.4,
        });
    }
    if (to < 0) {
      const a = Math.PI / 2 - x * 0.14 + jit(0.6);
      let gx = x,
        gz = z;
      for (let i = 1; i < 6; i++) {
        gx += Math.cos(a) * 0.34;
        gz += Math.sin(a) * 0.34;
        if (Math.abs(gx) < 1.35) gx = Math.sign(gx || 1) * 1.35;
        pts.push([gx, groundY(gx, gz) + r * (0.35 - i * 0.16), gz, r * 0.58 * (1 - i * 0.13)]);
      }
    }
    if (pts.length > 2)
      roots.tube(spline(pts, 3), {
        sides: r > 0.1 ? 12 : r > 0.04 ? 8 : 5,
        rnd: rnd(),
        lump: 0.16,
        lobes: r > 0.09 ? 3 : 0,
        uvU: Math.max(1, Math.round(r * 16)) * 0.5,
        uvV: 0.55,
      });
  };
  for (const [x, r, d] of [
    [2.45, 0.15, 0.05],
    [2.95, 0.24, 0.015],
    [3.3, 0.2, 0.05],
    [3.9, 0.26, 0.06],
    [4.6, 0.16, 0.1],
    [1.15, 0.075, 0.1],
    [5.3, 0.13, 0.12],
    [-3.3, 0.14, -0.04],
    [-3.9, 0.2, -0.05],
    [-4.7, 0.12, -0.1],
  ])
    flow(x, x > 0 ? 9.6 : 9.0, r, { drift: d, meander: 0.13, branch: 0.16 });
  for (let i = 0; i < 46; i++) {
    const s = R() < 0.62 ? 1 : -1;
    flow(s * (2.5 + R() * 5.2), 6.3 + R() * 3.4, 0.015 + R() * R() * 0.05, {
      drift: jit(0.12),
      meander: 0.2,
      to: R() < 0.35 ? -0.1 : 1 + R() * 4.5,
      branch: 0.06,
    });
  }
  // 입가에 늘어진 잔뿌리
  for (let i = 0; i < 30; i++) {
    const x = jit(1.15),
      pts = [],
      top = 2.62 - 0.28 * x * x,
      len = 0.25 + R() * 1.0 + Math.abs(x) * 0.5;
    let xx = x,
      zz = 2.3 + jit(0.25);
    for (let k = 0; k <= 6; k++) {
      pts.push([xx, top - (len * k) / 6, zz, 0.011 * (1 - k / 7)]);
      xx += jit(0.03);
      zz += jit(0.03);
    }
    roots.tube(spline(pts, 3), { sides: 4, rnd: rnd(), lump: 0.2, uvU: 0.25 });
  }

  // ---- 나무
  const trunks = new Mesher();
  const tree = (x, z, r, h, { but = 5, lean = 0, base = null } = {}) => {
    const y0 = (base ?? groundY(x, z)) - 0.35,
      ph = R() * 6,
      rn = R(),
      ns = 34,
      nv = 30;
    trunks.sheet(
      ns,
      nv,
      (u, v) => {
        const t = Math.pow(v, 1.7),
          y = t * h,
          a = u * TAU,
          fl = Math.exp(-y / (1.5 * r + 0.5)),
          b = Math.pow(Math.max(0, Math.cos(a * but + ph + noise3(a, y * 0.2, rn) * 0.6)), 1.5);
        const rr = r * (1 - 0.35 * t) * (1 + fl * (0.35 + 1.55 * b) + 0.07 * noise3(Math.cos(a) * 2 + rn * 9, y * 0.5, Math.sin(a) * 2));
        const sway = lean * y + 0.3 * noise3(rn * 30, y * 0.12, 0);
        return [x + sway + Math.cos(a) * rr, y0 + y, z - Math.sin(a) * rr + 0.2 * noise3(rn * 50, y * 0.1, 5)];
      },
      (u, v) => [mix(0.45, 1, smooth(0, 0.12, v)), 0.5, rn, 0],
      false,
    );
    const n = trunks.UV.n;
    for (let i = n - (ns + 1) * (nv + 1) * 2; i < n; i += 2) {
      trunks.UV.a[i] *= Math.max(2, Math.round(r * 5));
      trunks.UV.a[i + 1] = Math.pow(trunks.UV.a[i + 1], 1.7) * h * 0.38;
    }
  };
  const TREES = [
    [-8.7, 10.4, 0.62, 19],
    [7.4, 6.4, 0.78, 20],
    [-10.4, 3.4, 0.7, 20],
    [11.5, 8.5, 0.6, 19],
    [-5.0, 14.6, 0.42, 18],
    [7.9, 14.2, 0.5, 18],
    [-13.5, 11, 0.8, 20],
    [15, 2.5, 0.8, 21],
    [10.8, 15.5, 0.5, 18],
    [-9.5, 17, 0.5, 18],
    [-16, 4, 0.7, 20],
    [18, 12, 0.7, 20],
    [-2.2, 21.8, 0.34, 17],
  ];
  for (const [x, z, r, h] of TREES) tree(x, z, r, h, { lean: jit(0.02), but: 4 + Math.floor(R() * 3) });
  for (let i = 0; i < 26; i++) {
    const s = R() < 0.5 ? -1 : 1;
    tree(s * (11 + R() * 17), -14 + R() * 26, 0.28 + R() * 0.5, 20, { lean: jit(0.03), base: 0 });
  }
  tree(3.5, -2.9, 1.05, 13, { base: 9.5, but: 6, lean: 0.03 });
  // 덩굴
  const vines = new Mesher(),
    hang = [];
  const vine = (a, b, sag, r) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push([
        mix(a[0], b[0], t) + jit(0.05),
        mix(a[1], b[1], t) - sag * 4 * t * (1 - t) + jit(0.04),
        mix(a[2], b[2], t) + jit(0.05),
        r * (0.8 + R() * 0.4),
      ]);
    }
    vines.tube(spline(pts, 3), { sides: 6, rnd: rnd(), lump: 0.2, uvU: 0.5, uvV: 0.8 });
  };
  const drop = (x, y, z, len, r) => {
    const pts = [];
    let xx = x,
      zz = z;
    for (let i = 0; i <= 9; i++) {
      const t = i / 9;
      pts.push([xx, y - len * t, zz, r * (1 - 0.6 * t)]);
      if (t > 0.15 && R() < 0.75) hang.push([xx, y - len * t, zz]);
      xx += jit(0.07);
      zz += jit(0.07);
    }
    vines.tube(spline(pts, 3), { sides: 5, rnd: rnd(), lump: 0.2, uvU: 0.25, uvV: 0.8 });
  };
  vine([-8.7, 8.5, 10.4], [-4.5, 9.2, 0.6], 2.2, 0.045);
  vine([7.4, 9, 6.4], [3.2, 9.3, 0.4], 1.8, 0.05);
  vine([-5, 7.5, 14.6], [-8.7, 9, 10.4], 2.0, 0.035);
  vine([7.9, 9, 14.2], [7.4, 8, 6.4], 2.6, 0.04);
  vine([-5, 8.2, 14.6], [1.5, 11, 12], 2.6, 0.03);
  vine([7.9, 7.4, 14.2], [3, 10.5, 17], 2.2, 0.03);
  vine([-8.7, 8.5, 10.4], [7.4, 11.5, 6.4], 3.0, 0.028);
  for (let i = 0; i < 40; i++) {
    const z = 1.5 + R() * 20,
      x = pathX(z) + (R() < 0.5 ? -1 : 1) * (1.9 + R() * 6.5),
      len = 2 + R() * 5.5;
    drop(x, 11.5 - R() * 1.5, z, Math.min(len + 2.5, 9.2), 0.01 + R() * 0.016);
  }
  for (let i = 0; i < 34; i++) {
    const x = jit(8.5);
    drop(x, 6.3, 0.95 + R() * 0.3, 0.7 + R() * 2.3, 0.008 + R() * 0.008);
  }
  for (let i = 0; i < 22; i++) {
    const x = jit(6.5);
    drop(x, 9.75, -1.0, 0.7 + R() * 2, 0.01);
  }
  for (let i = 0; i < 16; i++) {
    const x = jit(2.7);
    drop(x, surfTop(x), surf(x, surfTop(x) - 0.3) + 0.12, 0.5 + R() * 1.5, 0.008);
  }
  function surfTop(x) {
    return 7.2 - 0.12 * x * x;
  }
  const barkMat = bark('bark', 'ext', { moss: 0.62, tint: 'vec3(.82,.82,.72)' });
  g.add(
    fixed(cast(new Mesh(trunks.geometry({ uv: true }), barkMat))),
    fixed(cast(new Mesh(roots.geometry({ uv: true }), bark('figRoot', 'ext', { moss: 0.34, tint: 'vec3(1.25,1.18,1.0)' })))),
    fixed(cast(new Mesh(vines.geometry({ uv: true }), barkMat))),
  );

  // ---- 바닥
  const gm = new Mesher(),
    N = 170;
  gm.sheet(
    N,
    130,
    (u, v) => {
      const x = mix(-26, 26, u),
        z = mix(33, 0.0, v);
      return [x, groundY(x, z) - 0.05 - (Math.abs(x) < 1.5 && z < 2.4 ? 0.25 : 0), z];
    },
    () => [1, 0.5, 0.5, 0],
  );
  const ground = material({
    name: 'ground',
    zone: 'ext',
    use: ['tLitterN', 'tLitterC', 'tMossN', 'tMossC', 'tNoise2'],
    pars: TRI,
    surface: /* glsl */ `vec2 gu = vP.xz*.78; vec4 a = texture2D(tLitterN, gu), b = texture2D(tLitterC, gu); vec4 a2 = texture2D(tLitterN, gu*.63+.31), b2 = texture2D(tLitterC, gu*.63+.31); float pk = smoothstep(.0,.2,a2.z-a.z+.05); a = mix(a,a2,pk); b = mix(b,b2,pk); vec3 al = b.rgb*b.rgb; vec3 nn = vec3(a.x*2.-1.,0.,a.y*2.-1.);
    vec4 M; vec3 mn; float mc, mh; tri(tMossN, tMossC, vP*1.1, Ng, 1.3, M, mn, mc, mh); float m = smoothstep(.44,.62, fb2(vP.xz*1.5)+.25*(mh-.5)-.12*a.z); al = mix(al, M.rgb*.85, m); s.N = normalize(mix(normalize(Ng+nn*1.1), mn, m)); s.ao = mix(a.w, mc, m); s.rough = mix(b.a, .96, m); float wetp = smoothstep(.62,.42,fb2(vP.xz*.9+40.)); al *= mix(1.,.55,wetp); s.rough *= mix(1.,.62,wetp); s.albedo = al*.95; s.direct = mix(.5,1.,a.w);`,
  });
  const gmesh = new Mesh(gm.geometry({ uv: true }), ground);
  g.add(fixed(cast(gmesh)));

  // ---- 식생 배치
  const plants = (geo, mat, list, shadow = true) => {
    const m = new InstancedMesh(geo, mat, list.length);
    list.forEach(([x, y, z, s, yaw, tx = 0, tz = 0], i) => {
      q.setFromAxisAngle(up, yaw)
        .premultiply(q2.setFromAxisAngle(V(1, 0, 0), tx))
        .premultiply(q2.setFromAxisAngle(V(0, 0, 1), tz));
      m.setMatrixAt(i, dummy.compose(P.set(x, y, z), q, S.setScalar(s)));
    });
    m.frustumCulled = false;
    g.add(shadow ? cast(m) : m);
    return m;
  };
  const camPath = Array.from({ length: 50 }, (_, i) => cameraAt(i * 0.11, 0).p).map((p) => [p[0], p[2]]);
  const scatter = (n, lo, hi, s0, s1, keep = 1.55, clear = 1.25) => {
    const o = [];
    for (let i = 0; i < n * 3 && o.length < n; i++) {
      const z = 1.0 + R() * 24,
        sd = R() < 0.5 ? -1 : 1,
        x = pathX(z) + sd * (lo + (hi - lo) * Math.pow(R(), 1.35));
      if (Math.abs(x) < 3.6 && z < 3.6 && Math.abs(x) < 3.0) continue;
      if (Math.abs(x - pathX(z)) < keep) continue;
      if (camPath.some(([a, b]) => Math.hypot(a - x, b - z) < clear)) continue;
      if (TREES.some(([a, b, r]) => Math.hypot(a - x, b - z) < r * 1.6)) continue;
      const s = mix(s0, s1, R());
      o.push([x, groundY(x, z) - 0.04, z, s, R() * TAU, jit(0.16), jit(0.16)]);
    }
    return o;
  };
  // 카메라 길에서 먼 것은 가벼운 모형으로
  const split = (make, mat, list, far = 3.4) => {
    const d = (a) => Math.min(...camPath.map(([x, z]) => Math.hypot(x - a[0], z - a[2]))),
      n = list.filter((a) => d(a) < far),
      f = list.filter((a) => d(a) >= far);
    if (n.length) plants(make(0), mat, n);
    if (f.length) plants(make(1), mat, f);
  };
  const leafG = leafMat('leafBroad', { tint: [0.035, 0.105, 0.022], tint2: [0.085, 0.175, 0.03], rough: 0.34, veins: 8 }),
    leafF = leafMat('leafFern', { tint: [0.055, 0.14, 0.022], tint2: [0.13, 0.22, 0.035], rough: 0.5, veins: 3, amp: 0.035 }),
    leafP = leafMat('leafPalm', { tint: [0.04, 0.115, 0.022], tint2: [0.1, 0.19, 0.03], rough: 0.4, veins: 2, amp: 0.06 }),
    leafC = leafMat('leafCanopy', { tint: [0.03, 0.09, 0.018], tint2: [0.09, 0.17, 0.03], rough: 0.45, veins: 6, amp: 0.05, part: 0 });
  split((l) => fern(3, l), leafF, [
    ...scatter(190, 1.5, 9, 0.7, 1.35),
    [-4.2, 0.1, 3.1, 1.3, 0.2],
    [4.6, 0.1, 3.0, 1.35, 3.0],
    [3.5, 0.05, 2.0, 0.9, 1.0],
    [-3.3, 0.05, 2.0, 0.95, 2.0],
  ]);
  split((l) => fern(8, l), leafF, [
    ...scatter(150, 1.5, 6, 0.55, 1.1),
    ...Array.from({ length: 26 }, () => {
      const x = jit(7),
        t = R() < 0.5;
      return [x, t ? 6.5 : 9.9, t ? 0.3 + jit(0.3) : -1.6, 0.5 + R() * 0.5, R() * 6, 0.25];
    }),
  ]);
  const near = [
    [-0.55, 0, 15.2, 0.9, 0.6],
    [4.3, 0.1, 15.0, 0.95, 2.2],
    [0.55, 0.05, 16.6, 0.62, 4.1],
    [-2.3, 0.1, 13.2, 1.35, 1.1],
    [4.1, 0.1, 13.0, 1.2, 3.3],
    [-2.2, 0.1, 9.2, 1.2, 5.1],
    [3.1, 0.0, 9.0, 1.15, 0.3],
    [-3.6, 0.1, 4.6, 1.25, 2.0],
    [3.8, 0.1, 4.2, 1.2, 4.0],
  ];
  split((l) => broad(5, { lod: l }), leafG, [
    ...scatter(95, 1.9, 9, 0.8, 1.7, 1.9, 2.7),
    ...near.map((a) => [a[0], groundY(a[0], a[2]), a[2], a[3], a[4]]),
  ]);
  split((l) => broad(9, { n: 6, tall: 1.25, L0: 0.95, lod: l }), leafG, [
    ...scatter(46, 2.9, 10, 0.85, 1.45, 2.5, 3.3),
    [-3.0, 0.1, 15.6, 1.05, 0.4],
    [6.4, 0.2, 14.4, 1.1, 2.9],
  ]);
  split((l) => palm(4, l), leafP, [
    ...scatter(40, 3.2, 12, 0.8, 1.5, 2.9, 3.2).filter(([x, , z]) => z > 6.5 || Math.abs(x) > 8),
    [-3.9, 0.1, 11.0, 1.1, 1.0],
    [5.0, 0.2, 10.2, 1.15, 2.1],
  ]);
  // 덩굴 잎, 처마에 붙은 잎
  const ivy = cluster(12, 9, 0.17, 0.125, 0.085),
    iv = hang.map(([x, y, z]) => [x, y, z, 0.7 + R() * 0.8, R() * TAU]);
  for (let i = 0; i < 620; i++) {
    const s = R();
    let x, y;
    if (s < 0.45) {
      x = jit(8.8);
      y = 5.95 + R() * 0.75;
    } else if (s < 0.65) {
      x = jit(7.5);
      y = 9.5 + R() * 0.6;
    } else {
      x = (R() < 0.66 ? 1 : -1) * (1.5 + R() * 5);
      y = 1 + R() * 6.8;
    }
    iv.push([x, y, surf(x, y) + 0.05 + R() * 0.05, 0.75 + R() * 1.1, R() * TAU, 0.7 + R() * 0.7]);
  }
  plants(ivy, leafC, iv);
  // 머리 위 나뭇가지와 잎
  const can = [];
  for (let i = 0; i < 520; i++) {
    const z = -8 + R() * 33,
      x = jit(19),
      y = 10.2 + R() * 6 + (z > 14 ? -2.2 : 0) + Math.abs(x) * 0.05;
    if (Math.abs(x - pathX(z)) < 2.5 && y < 9.6) continue;
    if (z < 4 && Math.abs(x) < 6.5 && y < 14) continue;
    can.push([x, y, z, 1.0 + R() * 1.2, R() * TAU, jit(0.5), jit(0.5)]);
  }
  for (const [x, z, r] of TREES)
    for (let i = 0; i < 14; i++) can.push([x + jit(2.6), 8.5 + R() * 5, z + jit(2.6), 1.0 + R() * 0.9, R() * TAU, jit(0.4), jit(0.4)]);
  plants(cluster(31, 34, 0.85, 0.36, 0.15), leafC, can, false);

  // ---- 하늘: 잎 틈으로 번지는 흐린 빛
  const sky = new Mesh(
    new SphereGeometry(70, 32, 20),
    new ShaderMaterial({
      name: 'sky',
      side: BackSide,
      depthWrite: false,
      uniforms: { uFogCol: SKYCOL, uSunDir: U.uSunDir, tNoise2: U.tNoise2 },
      vertexShader:
        'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); }',
      fragmentShader: `${COMMON} varying vec3 vD; uniform vec3 uFogCol, uSunDir; uniform sampler2D tNoise2; float n2(vec2 p){ return texture2D(tNoise2, p/256.).x; } float fb2(vec2 p){ return n2(p)*.5+n2(p*2.03+17.)*.27+n2(p*4.1+31.)*.15+n2(p*8.3+7.)*.08; }
      void main(){ vec3 d = normalize(vD); float a = atan(d.x,-d.z); float leaf = fb2(vec2(a*26., d.y*30.)); float gap = smoothstep(.50,.66, leaf + d.y*.22); float tr = smoothstep(.42,.5, fb2(vec2(a*44., 3.)))*.5+.5; float sun = pow(sat(dot(d,uSunDir)*.5+.5), 6.); vec3 c = uFogCol*(.35 + 1.4*gap*(.5+2.2*sun) + .5*sat(d.y))*mix(tr,1.,sat(d.y*2.)); gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  g.add(sky);
  return { group: g, face, ground: gmesh };
}
export const SKYCOL = { value: new Vector3(0.5, 0.62, 0.55) };
