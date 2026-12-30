// 강기슭의 땅과 식물: 청록 바위, 풀, 도라지꽃, 소나무, 배롱나무
import {
  Group, Mesh, InstancedMesh, BufferGeometry, BufferAttribute, Matrix4, Quaternion, Vector3, Euler, CatmullRomCurve3, InstancedBufferAttribute,
} from 'three';
import { paint, ink, DoubleSide } from '../core/paint.js';
import { Bin } from '../core/geo.js';
import { drawn } from '../actors/hanbok.js';
import { lin, mix3, mul3 } from '../core/palette.js';
import { rng, perlin, fbm, TAU, clamp, lerp, smooth } from '../core/util.js';

const V = (x, y, z) => new Vector3(x, y, z);

/* ── 청록 바위 ── */
function rock({ cx, cz, rx, rz, top, bottom, seed, taper = 0.12, dome = 0.25, nTh = 150 }) {
  const rowsTop = 9, rowsSide = 30, rows = rowsTop + rowsSide;
  const P = [], C = [], A = [], idx = [];
  const moss = lin('#4f9a7e'), moss2 = lin('#2f6f6c'), azure = lin('#3a7fa0'), deep = lin('#1c3a70');
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i <= nTh; i++) {
      const th = (i / nTh) * TAU, c = Math.cos(th), s = Math.sin(th);
      const q = perlin(c * 1.6 + seed, s * 1.6, seed * 1.7), q2 = perlin(c * 4.2 + seed, s * 4.2, seed);
      const out = 1 + 0.20 * q + 0.07 * q2;
      let r, y, rid = 0, k = 0;
      if (j < rowsTop) {
        const u = j / (rowsTop - 1);
        r = out * Math.pow(u, 0.8) * 0.985;
        y = top + dome * (1 - u * u) + 0.10 * fbm(c * u * 3 + seed, s * u * 3, 2.2, 3) - 0.10 * Math.pow(u, 8);
      } else {
        k = (j - rowsTop + 1) / rowsSide;
        const yy = lerp(top - 0.10, bottom, k);
        // 도끼로 찍어 내린 듯 세로로 접힌 주름
        const f = perlin(c * 3.4 + seed * 2, s * 3.4, yy * 0.16 + seed), g = perlin(c * 8.5 + seed, s * 8.5, yy * 0.30 + 5);
        rid = 1 - Math.abs(f) * 3.4;
        const fold = (1 - Math.abs(f) * 2.6) * 0.18 + (1 - Math.abs(g) * 2.4) * 0.055;
        const shelf = 0.05 * Math.sin(yy * 2.1 + q * 6 + seed) * smooth(0, 0.15, k);
        r = out * (1 - taper * Math.pow(k, 0.8)) + (fold - 0.12) * smooth(0, 0.12, k) + shelf + 0.02 * smooth(0.12, 0.0, k);
        y = yy;
      }
      P.push(cx + c * rx * r, y, cz + s * rz * r);
      let col;
      if (j < rowsTop) col = mix3(moss, moss2, clamp(0.5 + 1.2 * perlin(c * j * 0.6 + seed, s * j * 0.6, 7)));
      else {
        const m = clamp(k * 1.5 + 0.25 * q2);
        col = mix3(mix3(moss, azure, smooth(0.0, 0.30, m)), deep, smooth(0.25, 1.0, m));
        col = mul3(col, 0.62 + 0.55 * clamp(rid));
      }
      C.push(...col);
      A.push(j < rowsTop - 1 ? -1 : k, rid);                                   // 윗면 끝줄부터 벼랑으로 친다
      if (j < rows - 1 && i < nTh) { const a = j * (nTh + 1) + i, b = a + 1, d = a + nTh + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(Float32Array.from(P), 3));
  g.setAttribute('color', new BufferAttribute(Float32Array.from(C), 3));
  g.setAttribute('uv', new BufferAttribute(Float32Array.from(A), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const N = g.attributes.normal;
  for (let j = 0; j < rows; j++) {                                          // 이음매 법선 맞춤
    const a = j * (nTh + 1), b = a + nTh;
    const n = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
    N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z);
  }
  return g;
}

/** 바위 윗면 높이: 소품을 땅에 붙일 때 쓴다 */
export function groundOn(o, x, z) {
  const dx = (x - o.cx) / o.rx, dz = (z - o.cz) / o.rz, d = Math.hypot(dx, dz) || 1e-5, c = dx / d, s = dz / d;
  const out = 1 + 0.20 * perlin(c * 1.6 + o.seed, s * 1.6, o.seed * 1.7) + 0.07 * perlin(c * 4.2 + o.seed, s * 4.2, o.seed);
  const u = Math.pow(d / (out * 0.985), 1 / 0.8);
  if (u > 1) return null;
  return o.top + (o.dome ?? 0.25) * (1 - u * u) + 0.10 * fbm(c * u * 3 + o.seed, s * u * 3, 2.2, 3) - 0.10 * Math.pow(u, 8);
}

export function rockGroup(list) {
  const g = new Group();
  const mat = paint({
    vcol: true, rim: 0.55, wash: 1.3, side: DoubleSide,
    frag: /* glsl */ `
      float k = vUv.x, rid = vUv.y;
      float n = texture2D(uNoise, vO.xz*0.30+vO.y*0.11).r, n2 = texture2D(uNoise, vec2(vO.x+vO.z, vO.y*0.35)*0.9).g;
      if (k >= 0.0) {
        float rr = rid + (n2-0.5)*0.22, w = fwidth(rr)*1.2 + 0.006;
        float ln = (smoothstep(w,0.0,abs(rr-0.74)) + 0.6*smoothstep(w,0.0,abs(rr-0.42)))*smoothstep(0.034,0.060,k);        // 바위 주름을 따라 넣은 금선
        float cq = vO.y*0.75 + n*1.1, cw = fwidth(cq)*1.2 + 0.004;
        float con = smoothstep(cw,0.0,abs(fract(cq)-0.5))*0.45;                                // 가로 준법
        alb = mix(alb, alb*1.7+vec3(0.02,0.045,0.05), smoothstep(0.55,1.0,rr)*0.55);
        alb = mix(alb, vec3(0.66,0.47,0.21), clamp((ln*0.62+con*0.5)*smoothstep(1.0,0.25,k),0.0,0.85));
        float lip = smoothstep(0.110+0.05*(n2-0.5),0.0,k);
        alb = mix(alb, vec3(0.30,0.55,0.40), lip*0.60);
      } else {
        float dots = smoothstep(0.60,0.68,texture2D(uNoise, vO.xz*0.62).g);
        alb = mix(alb*(0.86+0.34*n), alb*0.52, dots*0.55);                                      // 태점
        alb = mix(alb, vec3(0.30,0.52,0.36), smoothstep(0.58,0.80,texture2D(uNoise, vO.xz*0.23+0.3).r)*0.40);
      }
      ao = k < 0.0 ? 1.0 : mix(1.0,0.72,smoothstep(0.0,0.6,k));`,
  });
  for (const o of list) {
    const geo = rock(o);
    g.add(new Mesh(geo, mat), new Mesh(geo, ink({ color: '#b98a45', width: 0.026, minPx: 0.7, maxPx: 3.0 })));
  }
  return g;
}

/* ── 풀과 도라지꽃 ── */
/** spots: [x, 바위, rx, z, rz, 키] */
export function grass(spots, seed, count) {
  const r = rng(seed);
  const bin = new Bin({ position: 3, normal: 3, uv: 2 });
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1, ca = Math.cos(a), sa = Math.sin(a), h = 1 - k * 0.18, ln = 0.35 + 0.2 * k;
    let p = null;
    for (let i = 0; i <= 4; i++) {
      const t = i / 4, w = 0.045 * (1 - t) + 0.002, x = ln * t * t * 0.5;
      const L = bin.vert({ position: [ca * x - sa * w, t * h, sa * x + ca * w], normal: [ca * -0.4, 0.8, sa * -0.4], uv: [0, t] });
      const R = bin.vert({ position: [ca * x + sa * w, t * h, sa * x - ca * w], normal: [ca * -0.4, 0.8, sa * -0.4], uv: [1, t] });
      if (p) bin.quad(p[0], p[1], R, L);
      p = [L, R];
    }
  }
  const mat = paint({
    side: DoubleSide, rim: 0.2, wash: 0.5,
    vert: /* glsl */ `
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x*1.7 + instanceMatrix[3].z*2.3;
        float sw = sin(6.2831853*(uLoop*7.0) + ph) * 0.16 + sin(6.2831853*(uLoop*13.0) + ph*1.7)*0.06;
        p.x += sw*uv.y*uv.y; p.z += sw*0.5*uv.y*uv.y;
      #endif`,
    frag: 'N = normalize(mix(N, vec3(0.0,1.0,0.0), 0.75)); alb = mix(vec3(0.030,0.120,0.090), vec3(0.26,0.60,0.38), clamp(vUv.y,0.0,1.0)); alb = mix(alb, vec3(0.80,0.66,0.34), smoothstep(0.80,1.0,vUv.y)*0.55);',
  });
  const mesh = new InstancedMesh(bin.build(), mat, count);
  const M = new Matrix4(), Q = new Quaternion(), E = new Euler(), S = V(1, 1, 1), P = V(0, 0, 0);
  for (let i = 0; i < count; i++) {
    const s = r.pick(spots), a = r() * TAU, d = Math.sqrt(r());
    P.set(s[0] + Math.cos(a) * d * s[2], 0, s[3] + Math.sin(a) * d * s[4]);
    const gy = groundOn(s[1], P.x, P.z);
    P.y = (gy ?? -50) - 0.02;
    const h = r.range(0.14, 0.34) * (s[5] ?? 1);
    M.compose(P, Q.setFromEuler(E.set(r.range(-0.2, 0.2), r() * TAU, r.range(-0.2, 0.2))), S.set(h, h, h));
    mesh.setMatrixAt(i, M);
  }
  mesh.frustumCulled = false;
  return mesh;
}

/** 도라지꽃: 별처럼 다섯 갈래로 벌어지는 칠월의 꽃 */
export function bellflowers(points, seed) {
  const r = rng(seed);
  const bin = new Bin({ position: 3, normal: 3, uv: 2 });
  const c = bin.vert({ position: [0, 0.0, 0], normal: [0, 1, 0], uv: [0, 0] });
  const ring = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU, m = i % 4;
    const rr = m === 0 ? 1 : m === 2 ? 0.46 : 0.66;
    ring.push(bin.vert({ position: [Math.cos(a) * rr, 0.34 * rr, Math.sin(a) * rr], normal: [-Math.cos(a) * 0.4, 0.9, -Math.sin(a) * 0.4], uv: [rr, m === 0 ? 1 : 0] }));
  }
  for (let i = 0; i < 20; i++) bin.tri(c, ring[(i + 1) % 20], ring[i]);
  const geo = bin.build();
  const mat = paint({
    side: DoubleSide, rim: 0.2, wash: 0.3,
    vertHead: 'attribute vec3 iC; varying vec3 vI;', vert: 'vI = iC;', fragHead: 'varying vec3 vI;',
    frag: 'alb = mix(vI*1.15, vI*0.7, smoothstep(0.35,0.0,vUv.x)); alb = mix(alb, vec3(0.96,0.86,0.55), smoothstep(0.16,0.10,vUv.x)); emi += vI*0.03;',
  });
  const mesh = new InstancedMesh(geo, mat, points.length);
  const col = new Float32Array(points.length * 3);
  const M = new Matrix4(), Q = new Quaternion(), E = new Euler(), S = V(1, 1, 1);
  const stems = new Bin({ position: 3, normal: 3, uv: 2 });
  points.forEach(([x, y, z], i) => {
    const h = r.range(0.24, 0.42), s = r.range(0.055, 0.078);
    M.compose(V(x, y + h, z), Q.setFromEuler(E.set(r.range(0.2, 0.7), r() * TAU, r.range(-0.4, 0.4))), S.set(s, s, s));
    mesh.setMatrixAt(i, M);
    col.set(r() < 0.72 ? lin('#8f7fe0') : lin('#b9a6e6'), i * 3);
    const w = 0.006, n = [0, 0, 1];
    const a = stems.vert({ position: [x - w, y - 0.03, z], normal: n }), b = stems.vert({ position: [x + w, y - 0.03, z], normal: n });
    const d = stems.vert({ position: [x + w * 0.7, y + h, z], normal: n }), e = stems.vert({ position: [x - w * 0.7, y + h, z], normal: n });
    stems.quad(a, b, d, e);
  });
  geo.setAttribute('iC', new InstancedBufferAttribute(col, 3));
  mesh.frustumCulled = false;
  const g = new Group();
  g.add(mesh, new Mesh(stems.build(), paint({ color: '#2f6b57', side: DoubleSide })));
  return g;
}

/* ── 나무 ── */
export function limb(bin, pts, r0, r1, seg = 14, sides = 9, ph = 0) {
  const curve = new CatmullRomCurve3(pts.map((p) => V(...p)));
  const fr = curve.computeFrenetFrames(seg, false);
  const rows = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = curve.getPointAt(t), n = fr.normals[i], b = fr.binormals[i];
    const rad = lerp(r0, r1, Math.pow(t, 0.8)) * (1 + 0.10 * Math.sin(t * 19 + ph));
    const row = [];
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * TAU, c = Math.cos(a), s = Math.sin(a);
      const nx = n.x * c + b.x * s, ny = n.y * c + b.y * s, nz = n.z * c + b.z * s;
      row.push(bin.vert({ position: [p.x + nx * rad, p.y + ny * rad, p.z + nz * rad], normal: [nx, ny, nz], uv: [j / sides, t * curve.getLength()] }));
    }
    rows.push(row);
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) bin.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
  return curve;
}

export function pine(o) {
  const g = new Group(), r = rng(o.seed), s = o.s;
  const bin = new Bin({ position: 3, normal: 3, uv: 2 });
  const T = (a) => a.map(([x, y, z]) => [o.x + x * s * o.dir, o.y + y * s, o.z + z * s]);
  limb(bin, T([[0, -0.3, 0], [-0.10, 0.8, 0.05], [0.42, 1.75, 0.10], [0.20, 2.75, -0.05], [0.78, 3.65, 0.0], [1.15, 4.25, 0.05]]), 0.30 * s, 0.085 * s, 30, 11, 1);
  const br = [
    [[0.36, 1.95, 0.1], [1.05, 2.15, 0.25], [1.75, 2.02, 0.35], [2.45, 2.22, 0.30]],
    [[0.22, 2.65, 0], [-0.55, 2.95, -0.12], [-1.25, 2.92, -0.05], [-1.75, 3.12, 0.0]],
    [[0.40, 3.10, 0], [1.15, 3.25, -0.18], [1.95, 3.18, -0.10], [2.60, 3.36, -0.05]],
    [[0.72, 3.60, 0], [0.12, 3.95, 0.12], [-0.45, 4.05, 0.15]],
    [[1.10, 4.18, 0], [1.60, 4.35, 0.10], [2.10, 4.38, 0.10]],
  ];
  const pads = [];
  br.forEach((b, i) => {
    const c = limb(bin, T(b), (0.115 - i * 0.012) * s, 0.030 * s, 14, 7, i);
    for (const u of i === 3 ? [0.55, 1] : [0.42, 0.72, 1]) { const p = c.getPointAt(u); pads.push([p.x, p.y + 0.10 * s, p.z, lerp(0.82, 0.66, u)]); }
  });
  pads.push([o.x + 1.15 * s * o.dir, o.y + 4.40 * s, o.z, 0.85]);
  const bark = paint({
    color: '#a2503a', rim: 0.55, wash: 1.2,
    frag: /* glsl */ `
      vec2 q = vec2(vUv.x*7.0, vUv.y*3.4); q.x += 0.5*mod(floor(q.y),2.0);
      vec2 f = abs(fract(q)-0.5); float cr = smoothstep(0.36,0.49,max(f.x,f.y) + (texture2D(uNoise,vUv*vec2(2.0,0.6)).g-0.5)*0.22);
      alb = mix(alb, vec3(0.105,0.040,0.055), cr*0.75);
      alb = mix(alb, vec3(0.70,0.36,0.24), smoothstep(0.55,0.75,texture2D(uNoise,vUv*vec2(3.0,1.1)+0.2).r)*0.35);`,
  });
  g.add(drawn(bin.build(), bark, { width: 0.018 * s, maxPx: 3 }));
  // 솔잎: 부챗살처럼 퍼지는 다발
  const nb = new Bin({ position: 3, normal: 3, uv: 2 });
  for (let i = 0; i < 52; i++) {
    const a = i * 2.39996, e = lerp(0.10, 1.45, Math.pow((i + 0.5) / 52, 0.85));
    const d = V(Math.cos(a) * Math.cos(e), Math.sin(e) * 0.85, Math.sin(a) * Math.cos(e)).normalize(), L = r.range(0.82, 1.08);
    const sd = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.027), n = [d.x * 0.5, 0.8, d.z * 0.5];
    const A = nb.vert({ position: [sd.x, 0, sd.z], normal: n, uv: [0, 0] }), B = nb.vert({ position: [-sd.x, 0, -sd.z], normal: n, uv: [1, 0] });
    nb.tri(A, B, nb.vert({ position: [d.x * L, d.y * L, d.z * L], normal: n, uv: [0.5, 1] }));
  }
  const list = [];
  for (const [x, y, z, w] of pads) {
    const n = 17;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + r() * 0.5, d = Math.sqrt(i / n) * w * 1.08 * s;
      list.push([x + Math.cos(a) * d, y - 0.10 * s * (d / (w * s)) ** 2 + r.range(-0.03, 0.05) * s, z + Math.sin(a) * d * 0.8, r.range(0.36, 0.48) * s, a, d / (w * s)]);
    }
  }
  const nm = new InstancedMesh(nb.build(), paint({
    side: DoubleSide, rim: 0.25, wash: 0.4,
    vert: '#ifdef USE_INSTANCING\n float ph = instanceMatrix[3].x*0.9+instanceMatrix[3].z; p.x += 0.05*uv.y*sin(6.2831853*uLoop*6.0+ph); \n#endif',
    frag: 'float h = clamp(vUv.y,0.0,1.0); alb = mix(vec3(0.010,0.040,0.050), vec3(0.13,0.36,0.27), h); alb = mix(alb, vec3(0.62,0.58,0.30), smoothstep(0.88,1.0,h)*0.45);',
  }), list.length);
  const M = new Matrix4(), Q = new Quaternion(), E = new Euler();
  list.forEach(([x, y, z, k, a, d], i) => {
    M.compose(V(x, y, z), Q.setFromEuler(E.set(Math.sin(a) * d * 0.7, a, -Math.cos(a) * d * 0.7, 'YXZ')), V(k, k, k));
    nm.setMatrixAt(i, M);
  });
  nm.frustumCulled = false;
  g.add(nm);
  return g;
}

/** 배롱나무: 칠석 무렵 백 일 동안 피는 붉은 꽃 */
export function crape(o) {
  const g = new Group(), r = rng(o.seed), s = o.s;
  const bin = new Bin({ position: 3, normal: 3, uv: 2 });
  const T = (a) => a.map(([x, y, z]) => [o.x + x * s * o.dir, o.y + y * s, o.z + z * s]);
  const tips = [];
  const stems = [
    [[0, -0.3, 0], [0.12, 0.7, 0.05], [0.55, 1.55, 0.15], [0.62, 2.25, 0.18]],
    [[0, -0.2, 0], [-0.22, 0.6, -0.08], [-0.42, 1.45, -0.18], [-0.95, 2.20, -0.10]],
    [[0.05, 0.25, 0], [0.10, 1.05, -0.18], [-0.05, 1.95, -0.25], [0.18, 2.75, -0.12]],
  ];
  stems.forEach((st, i) => {
    const e = limb(bin, T(st), (0.155 - i * 0.02) * s, 0.055 * s, 18, 9, i * 2).getPointAt(1);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + i, l = r.range(0.7, 1.15) * s;
      const q = [e.x + Math.cos(a) * l, e.y + r.range(0.18, 0.62) * s, e.z + Math.sin(a) * l * 0.85];
      limb(bin, [[e.x, e.y - 0.05 * s, e.z], [lerp(e.x, q[0], 0.5), lerp(e.y, q[1], 0.62), lerp(e.z, q[2], 0.45)], q], 0.042 * s, 0.014 * s, 7, 6, k);
      tips.push(q, [lerp(e.x, q[0], 0.55), lerp(e.y, q[1], 0.72) + 0.12 * s, lerp(e.z, q[2], 0.5)]);
    }
  });
  g.add(drawn(bin.build(), paint({
    color: '#c7a483', rim: 0.6, wash: 1.2,
    frag: 'alb = mix(alb, vec3(0.42,0.24,0.18), smoothstep(0.52,0.66,texture2D(uNoise,vUv*vec2(1.0,0.45)).r)*0.7);',
  }), { width: 0.012 * s, maxPx: 2.6 }));
  // 꽃송이: 오글오글한 꽃잎을 원추 모양으로 뭉친다
  const pb = new Bin({ position: 3, normal: 3, uv: 2 });
  const N = 18, c0 = pb.vert({ position: [0, 0, 0], normal: [0, 1, 0], uv: [0, 0] }), rg = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU, q = 0.66 + 0.34 * Math.sqrt(Math.abs(Math.sin(a * 3)));
    rg.push(pb.vert({ position: [Math.cos(a) * q, 0.30 * q + 0.10 * Math.sin(i * 2.1), Math.sin(a) * q], normal: [Math.cos(a) * 0.4, 0.9, Math.sin(a) * 0.4], uv: [q, i / N] }));
  }
  for (let i = 0; i < N; i++) pb.tri(c0, rg[(i + 1) % N], rg[i]);
  const list = [];
  for (const t of tips) {
    const w = r.range(0.32, 0.50) * s;
    for (let i = 0; i < 46; i++) {
      const a = r() * TAU, e = Math.acos(r.range(-0.55, 1)), q = w * Math.pow(r(), 0.35);
      const d = [Math.sin(e) * Math.cos(a), Math.cos(e) * 1.15, Math.sin(e) * Math.sin(a)];
      list.push([t[0] + d[0] * q, t[1] + d[1] * q, t[2] + d[2] * q, d, r.range(0.044, 0.076) * s, r()]);
    }
  }
  const geo = pb.build(), col = new Float32Array(list.length * 3);
  const im = new InstancedMesh(geo, paint({
    side: DoubleSide, rim: 0.15, wash: 0.5,
    vertHead: 'attribute vec3 iC; varying vec3 vI;', vert: 'vI = iC;', fragHead: 'varying vec3 vI;',
    frag: 'alb = vI*mix(0.62,1.12,vUv.x); emi += vI*0.05;',
  }), list.length);
  const M = new Matrix4(), Q = new Quaternion(), up = V(0, 1, 0);
  const A = lin('#ee6f95'), B = lin('#c23767'), C = lin('#f9b9cc'), L = lin('#4c8a62');
  list.forEach(([x, y, z, d, k, q], i) => {
    M.compose(V(x, y, z), Q.setFromUnitVectors(up, V(...d).normalize()), V(k, k, k)); im.setMatrixAt(i, M);
    const cc = q > 0.86 ? L : q < 0.4 ? mix3(A, B, q * 2) : mix3(A, C, (q - 0.4) * 1.8);
    col.set(mul3(cc, 0.62 + 0.45 * clamp(d[1] * 0.5 + 0.5)), i * 3);
  });
  geo.setAttribute('iC', new InstancedBufferAttribute(col, 3));
  im.frustumCulled = false;
  g.add(im);
  return g;
}
