import * as THREE from 'three';
import { mat, R as RR, rng } from '../engine/core.js';
import { heightToTex } from '../engine/bake.js';
import { Mesh3, M4, fbm3 } from '../engine/geo.js';
import { stoneMat, reliefMat, reliefGeo } from '../engine/materials.js';
import { friezeArt, bakeRelief } from '../engine/relief.js';
import { paintMural, MURAL } from '../engine/mural.js';
import { DISC_H, VS_GOLD, FS_GOLD, VS_MURAL, FS_MURAL, UNIT, SPAN, HMAX } from '../engine/gold.js';
import { SET, TREASURE } from '../timeline.js';
import { pol, ALTAR_TONE } from './hall.js';

const RAD = Math.PI / 180, T2 = Math.PI * 2, F = SET.hall.floor, FACE = 60, WALL = 240;
const TOP = -2.49, BASE = F + 0.66;                 // 제단 윗면, 제단이 놓인 단의 높이

export function buildTreasure(hall, torches) {
  const g = hall.group, q = rng(4242);
  const face = new THREE.Group(); face.position.set(TREASURE[0], 0, TREASURE[2]); face.rotation.y = FACE * RAD; g.add(face); // 이 안에서 +z가 카메라 쪽

  /* ---------------------------------------------------------------- 제단 */
  {
    const m = new Mesh3(), r = rng(9), o = { rnd: r, res: 0.13, r: 0.03, bump: 0.012, chip: 0.07, skip: 'y', front: 2, aoK: 2 };
    m.block([0, BASE + 0.09, 0], [1.62, 0.18, 1.12], { ...o, breakage: 1 });
    for (let i = 0; i < 3; i++) m.block([(i - 1) * 0.46, BASE + 0.525, 0], [0.455, 0.69, 0.84], { ...o, ground: 0.25, aoK: 0.6, breakage: 0.2 });
    m.block([0, TOP - 0.085, 0], [1.56, 0.17, 1.06], { ...o, aoK: 1.2, breakage: 1, breakSize: 1.3 });
    m.block([0, TOP + 0.045, -0.02], [0.50, 0.09, 0.34], { ...o, r: 0.015, breakage: 0.5 });
    const k = new THREE.Mesh(m.build(), stoneMat(-0.20, 0.14, 0, F, false, { tone: ALTAR_TONE })); face.add(k); torches.caster(k, { zone: 'h' }); hall.casters.push(k);
    const fz = bakeRelief(friezeArt(1500, 560, 77, true), [1.34, 0.50], 0.035, { seed: 17, ra: 0.014, rb: 0.008, ero: 0.7 });
    const p = new THREE.Mesh(reliefGeo(1.34, 0.50, 110, 40), reliefMat(fz, [1.34, 0.50], 0.035, -0.2, 0.1, { floorY: F, tone: ALTAR_TONE })); p.position.set(0, BASE + 0.52, 0.428); face.add(p);
  }

  /* ---------------------------------------------------------------- 금 */
  const big = 2048, disc = heightToTex(big, big, DISC_H, {}, HMAX / (2 * SPAN / big), { wrap: THREE.ClampToEdgeWrapping, type: THREE.HalfFloatType });
  const env = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const envK = { value: 1.5 }, uni = () => ({ tEnv: { value: env.texture }, uEnvK: envK, uCol: { value: new THREE.Color(1, 1, 1) }, tDisc: { value: disc } });
  const discMat = mat({ vs: VS_GOLD, fs: FS_GOLD, defines: { DISC: 1, INLAY: '0.' }, uniforms: uni(), side: THREE.DoubleSide });
  const gold = mat({ vs: VS_GOLD, fs: FS_GOLD, defines: { INLAY: '0.' }, uniforms: uni(), side: THREE.DoubleSide });
  const turq = mat({ vs: VS_GOLD, fs: FS_GOLD, defines: { INLAY: '1.' }, uniforms: uni() });
  const put = (m, mt, parent = face, cast = true) => { const k = new THREE.Mesh(m.build(), mt); parent.add(k); if (cast) hall.casters.push(k); return k; };
  const sun = new THREE.Group(); sun.position.set(0, TREASURE[1], 0); sun.rotation.x = -0.10; face.add(sun);
  {
    const m = new Mesh3(), R0 = UNIT * 1.655;
    m.grid(220, 120, (u, v) => { const a = -u * T2, r = R0 * Math.pow(v, 0.9); return [Math.cos(a) * r, Math.sin(a) * r, 0]; }, { uv: (u, v, p) => [p[0] / SPAN + 0.5, p[1] / SPAN + 0.5] });
    put(m, discMat, sun);
  }
  { // 햇살 24가닥
    const m = new Mesh3(), n = 24, r0 = UNIT * 1.60;
    for (let i = 0; i < n; i++) {
      const a = i / n * T2 + Math.PI / 2, wavy = i % 2, L = wavy ? 0.082 : 0.108 + (i % 6 === 0 ? 0.014 : 0), w0 = wavy ? 0.0105 : 0.0165;
      m.grid(8, 16, (u, v) => {
        const t = u * T2, wv = wavy ? Math.sin(v * 9.5) * 0.0065 * (1 - v * 0.3) : 0, w = w0 * (wavy ? (1 - Math.pow(v, 2.5)) * 0.85 + 0.02 : (1 - v) * 0.98 + 0.02);
        const rr = r0 + v * L, lat = Math.cos(t) * w + wv, dz = Math.sin(t) * 0.0075 * (1 - v * 0.7) + 0.006 + Math.max(0, Math.sin(t)) * 0.004 * (1 - v);
        return [Math.cos(a) * rr - Math.sin(a) * lat, Math.sin(a) * rr + Math.cos(a) * lat, dz];
      }, { uv: (u, v) => [u * 0.05 + i * 0.13, v * 0.12] });
    }
    m.grid(48, 1, (u, v) => [Math.cos(u * T2) * UNIT * 1.66 * v, Math.sin(u * T2) * UNIT * 1.66 * v, -0.004], { uv: (u, v, p) => [p[0], p[1]] });
    put(m, gold, sun);
  }
  { // 받침: 계단 대좌에서 뱀 두 마리가 몸을 말아 원반을 받든다
    const m = new Mesh3(), y = TOP + 0.09;
    m.lathe([[0, y], [0.150, y], [0.152, y + 0.010], [0.143, y + 0.014], [0.120, y + 0.016], [0.118, y + 0.030], [0.108, y + 0.034], [0.082, y + 0.036], [0.070, y + 0.050], [0.0, y + 0.054]], { seg: 48, sub: 2, post: (x, yy, z) => [x, yy, z * 0.72] });
    for (const s of [-1, 1]) {
      const key = [[0.022, 0.040], [0.085, 0.062], [0.148, 0.120], [0.176, 0.200], [0.160, 0.278], [0.136, 0.330], [0.150, 0.376], [0.186, 0.386], [0.206, 0.360], [0.194, 0.334], [0.176, 0.342], [0.178, 0.356]].map(([x, h], i) => new THREE.Vector3(s * x, y + h, i < 3 ? 0.004 : -0.014 + (i > 6 ? 0.012 : 0)));
      const pts = new THREE.CatmullRomCurve3(key, false, 'centripetal').getPoints(150).map(p => [p.x, p.y, p.z]);
      m.tube(pts, f => 0.0125 * (1 - f * 0.48) + (f > 0.05 && f < 0.5 ? 0.0016 * Math.pow(Math.abs(Math.sin(f * 88)), 0.6) : 0), { seg: 12 });
    }
    m.tube([[0, y + 0.04, -0.016], [0, y + 0.16, -0.020], [0, y + 0.30, -0.022], [0, y + 0.42, -0.014]], f => 0.011 - 0.003 * f, { seg: 10 }); // 뒤에서 받치는 기둥
    m.lathe([[0, 0.100], [0.020, 0.104], [0.026, 0.116], [0.020, 0.128], [0, 0.132]], { seg: 16, sub: 2, c: [0, y, -0.018] });
    put(m, gold);
  }
  /* ---------------------------------------------------------------- 공물: 동전, 잔, 구슬 목걸이 */
  {
    const cm = new Mesh3(), list = [];
    cm.lathe([[0.004, 0.0016], [0.0045, -0.0016], [0.0185, -0.0018], [0.0205, 0], [0.0195, 0.0018], [0.0175, 0.0018], [0.0168, 0.0010], [0.0085, 0.0010], [0.0078, 0.0019], [0.004, 0.0016]], { seg: 20 });
    const heap = (x, z, n, sp, hh) => {
      for (let i = 0; i < n; i++) {
        const e = Math.pow(q(), 0.6) * sp, a = q() * T2, X = x + Math.cos(a) * e, Z = z + Math.sin(a) * e * 0.8, k = 1 - e / sp;
        if ((Math.abs(X) < 0.26 && Z < 0.17) || Math.abs(X) > 0.74 || Z > 0.50 || Math.hypot(Math.abs(X) - 0.51, Z - 0.35) < 0.075) continue;
        list.push(M4(X, TOP + 0.003 + hh * k * q(), Z, q.r(-0.5, 0.5) * (0.25 + k), q() * 6, q.r(-0.5, 0.5) * (0.25 + k), q.r(0.85, 1.15)));
      }
    };
    const bw = new Mesh3(); bw.lathe([[0, 0], [0.070, 0], [0.073, 0.007], [0.058, 0.016], [0.024, 0.030], [0.018, 0.075], [0.026, 0.088], [0.018, 0.101], [0.026, 0.118], [0.075, 0.142], [0.110, 0.180], [0.120, 0.222], [0.127, 0.232], [0.120, 0.233], [0.113, 0.222], [0.100, 0.186], [0.06, 0.160], [0, 0.152]], { seg: 48, sub: 2 });
    const bg = bw.build();
    for (const [x, z, k0] of [[-0.50, 0.36, 1], [0.52, 0.34, 0.94]]) {
      const k = new THREE.Mesh(bg, gold); k.position.set(x, TOP + 0.002, z); k.scale.setScalar(k0); face.add(k); hall.casters.push(k);
      for (let i = 0; i < 95; i++) { const e = Math.sqrt((i + 0.5) / 95) * 0.108, a = i * 2.39996 + q() * 0.4, cap = 0.070 * (1 - (e / 0.115) ** 2); list.push(M4(x + Math.cos(a) * e * k0, TOP + (0.214 + cap + 0.006 * q()) * k0, z + Math.sin(a) * e * k0, Math.sin(a) * e * 9 * 0.9 + q.r(-0.35, 0.35), 0, -Math.cos(a) * e * 9 * 0.9 + q.r(-0.35, 0.35), q.r(0.9, 1.1))); }
    }
    heap(-0.43, 0.20, 150, 0.24, 0.085); heap(0.45, 0.16, 130, 0.22, 0.075); heap(-0.10, 0.36, 34, 0.26, 0.008); heap(0.20, 0.40, 26, 0.2, 0.006); heap(0.34, 0.42, 20, 0.14, 0.006);
    const inst = (geo, mt, l) => { const n = new THREE.InstancedMesh(geo, mt, l.length); l.forEach((x, i) => n.setMatrixAt(i, x)); n.computeBoundingSphere(); face.add(n); };
    inst(cm.build(), gold, list);
    const cup = new Mesh3();
    cup.lathe([[0, 0], [0.040, 0], [0.042, 0.004], [0.030, 0.010], [0.010, 0.020], [0.0085, 0.052], [0.014, 0.060], [0.009, 0.068], [0.014, 0.078], [0.036, 0.096], [0.047, 0.125], [0.049, 0.158], [0.052, 0.166], [0.049, 0.167], [0.045, 0.158], [0.042, 0.125], [0.030, 0.100], [0, 0.092]], { seg: 40, sub: 2 });
    const ug = cup.build();
    for (const [x, z, s, rx, rz] of [[-0.335, 0.05, 1.15, 0, 0], [0.37, 0.00, 1.0, 0, 0], [0.545, 0.30, 0.9, 0.3, 1.45]]) { const k = new THREE.Mesh(ug, gold); k.position.set(x, TOP + 0.002 + (rz ? 0.045 : 0), z); k.rotation.set(rx, 0.6, rz); k.scale.setScalar(s); face.add(k); hall.casters.push(k); }
    const bm = new Mesh3(); bm.grid(14, 9, (u, v) => { const a = -u * T2, b = (v - 0.5) * Math.PI; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; }, { wrapU: true });
    const sg = bm.build(), beads = [[], []], path = f => [-0.06 + 0.46 * (f - 0.5) + 0.05 * Math.sin(f * 12), 0.30 + 0.075 * Math.sin(f * 7.5 + 0.6) + 0.02 * Math.cos(f * 17)];
    let pl = null, acc = 0, i = 0;
    for (let f = 0; f <= 1; f += 0.0015) { const c = path(f); if (pl) acc += Math.hypot(c[0] - pl[0], c[1] - pl[1]); pl = c; if (acc > 0.0165) { acc = 0; const k = i % 5 === 0, s = k ? 0.0105 : 0.0074; beads[k ? 0 : 1].push(M4(c[0], TOP + s, c[1], 0, i, 0, s)); i++; } }
    inst(sg, gold, beads[0]); inst(sg, turq, beads[1]);
  }

  /* ---------------------------------------------------------------- 벽화 */
  {
    const art = paintMural(), tex = [art.color, art.gold].map(c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; });
    const m = new Mesh3(), R = SET.hall.R - 0.02;
    m.grid(64, 12, (u, v) => pol(WALL + (u - 0.5) * MURAL.W / R / RAD, R - 0.012 * fbm3(u * 7, v * 4, 3, 2), F + 0.80 + v * MURAL.H), { uv: (u, v) => [1 - u, v], flip: true });
    const k = new THREE.Mesh(m.build(), mat({ vs: VS_MURAL, fs: FS_MURAL, uniforms: { tPaint: { value: tex[0] }, tGoldM: { value: tex[1] }, uSize: { value: new THREE.Vector2(MURAL.W, MURAL.H) } } })); g.add(k);
  }

  return {
    face, env, sun,
    capture(scene) { // 금에 비칠 홀의 모습을 한 번 담는다
      const c = new THREE.CubeCamera(0.45, 40, env); c.position.set(TREASURE[0] + Math.sin(FACE * RAD) * 0.1, TREASURE[1] + 0.12, TREASURE[2] + Math.cos(FACE * RAD) * 0.1);
      face.visible = false; c.update(RR.gl, scene); face.visible = true;
    },
  };
}
