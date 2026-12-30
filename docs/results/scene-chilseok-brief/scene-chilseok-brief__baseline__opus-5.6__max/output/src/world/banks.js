// 은하수 양쪽 기슭. 왼쪽(동)은 견우의 소와 소나무, 오른쪽(서)은 직녀의 베틀과 배롱나무
import {
  Group, Mesh, Vector3, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, CatmullRomCurve3,
} from 'three';
import { paint, DoubleSide } from '../core/paint.js';
import { Bin, Sheet } from '../core/geo.js';
import { meshSDF, ellipsoid, capsule, smin } from '../core/sdf.js';
import { drawn, Ribbon } from '../actors/hanbok.js';
import { rockGroup, groundOn, grass, bellflowers, limb, pine, crape } from './land.js';
import { lin, mix3 } from '../core/palette.js';
import { perlin, TAU, clamp, lerp, smooth } from '../core/util.js';

const V = (x, y, z) => new Vector3(x, y, z);

/* ── 누렁소 ── */
function ox() {
  const g = new Group();
  const f = (x, y, z) => {
    const az = Math.abs(z);
    let d = ellipsoid(x, y, z, -0.10, 0.90, 0, 0.72, 0.350, 0.325);
    d = smin(d, ellipsoid(x, y, z, 0.38, 0.97, 0, 0.32, 0.350, 0.265), 0.16);
    d = smin(d, ellipsoid(x, y, z, -0.62, 0.97, 0, 0.27, 0.310, 0.275), 0.14);
    d = smin(d, capsule(x, y, z, 0.50, 1.03, 0, 0.93, 1.22, 0, 0.250, 0.180), 0.16);
    d = smin(d, capsule(x, y, z, 0.62, 0.80, 0, 0.90, 1.06, 0, 0.085, 0.080), 0.16);
    d = smin(d, ellipsoid(x, y, z, 1.02, 1.285, 0, 0.165, 0.155, 0.150), 0.08);
    d = smin(d, capsule(x, y, z, 1.08, 1.235, 0, 1.34, 1.010, 0, 0.128, 0.098), 0.07);
    d = smin(d, ellipsoid(x, y, z, 1.380, 0.980, 0, 0.080, 0.078, 0.108), 0.05);
    d = smin(d, capsule(x, y, az, 0.40, 0.84, 0.165, 0.43, 0.42, 0.170, 0.135, 0.078), 0.09);
    d = smin(d, capsule(x, y, az, 0.43, 0.42, 0.170, 0.42, 0.10, 0.170, 0.066, 0.062), 0.04);
    d = smin(d, capsule(x, y, az, -0.64, 0.86, 0.165, -0.76, 0.47, 0.170, 0.180, 0.082), 0.10);
    d = smin(d, capsule(x, y, az, -0.76, 0.47, 0.170, -0.68, 0.10, 0.170, 0.070, 0.062), 0.04);
    d = smin(d, capsule(x, y, az, 0.42, 0.055, 0.170, 0.450, 0.040, 0.170, 0.070, 0.062), 0.02);
    d = smin(d, capsule(x, y, az, -0.68, 0.055, 0.170, -0.650, 0.040, 0.170, 0.070, 0.062), 0.02);
    d = smin(d, capsule(x, y, az, 0.945, 1.335, 0.120, 0.900, 1.300, 0.285, 0.040, 0.026), 0.035);
    d = smin(d, ellipsoid(x, y, az, 0.915, 1.300, 0.255, 0.030, 0.052, 0.080), 0.03);
    return d;
  };
  const tan = lin('#cf8f4e'), dk = lin('#8f5629'), lt = lin('#eccd9c'), hoof = lin('#2c2024');
  const geo = meshSDF(f, [-1.02, -0.04, -0.40], [1.52, 1.52, 0.40], 0.031, (x, y, z, nx, ny) => {
    let c = mix3(tan, dk, clamp(ny * 0.35 + 0.10 + 0.5 * perlin(x * 3, y * 3, z * 3)));
    c = mix3(c, lt, clamp((-ny - 0.25) * 1.4) * clamp((y - 0.45) * 5));
    c = mix3(c, lt, smooth(1.27, 1.37, x) * 0.85);
    c = mix3(c, lin('#d98f86'), smooth(1.415, 1.450, x) * 0.6);
    return mix3(c, hoof, smooth(0.120, 0.095, y));
  });
  g.add(drawn(geo, paint({ vcol: true, rim: 0.65, wash: 1.2, frag: 'float hr = texture2D(uNoise, vec2(vO.x*2.2, vO.y*9.0+vO.z*3.0)).g; alb *= 0.90+0.22*hr;' }), { width: 0.013 }));
  const eyeM = paint({ color: '#120d14', rim: 1.4 });
  for (const s of [-1, 1]) {
    const e = new Mesh(new SphereGeometry(0.0310, 14, 10), eyeM); e.scale.set(1.15, 0.9, 0.7); e.position.set(1.150, 1.265, s * 0.124); g.add(e);
    const h = new Mesh(new SphereGeometry(0.0070, 8, 6), paint({ color: '#ffffff', frag: 'emi += vec3(0.5);' })); h.position.set(1.166, 1.278, s * 0.146); g.add(h);
    const lid = new Mesh(new TorusGeometry(0.031, 0.0065, 6, 14, Math.PI), paint({ color: '#5a321d' })); lid.position.set(1.150, 1.268, s * 0.132); lid.rotation.set(0, s > 0 ? 0 : Math.PI, 0.12 * s); g.add(lid);
    const nn = new Mesh(new SphereGeometry(0.0155, 8, 6), eyeM); nn.scale.set(0.7, 1, 0.8); nn.position.set(1.444, 0.990, s * 0.050); g.add(nn);
    const hb = new Bin({ position: 3, normal: 3, uv: 2 });
    limb(hb, [[0.980, 1.385, s * 0.090], [0.975, 1.450, s * 0.185], [1.015, 1.545, s * 0.235], [1.085, 1.620, s * 0.215]], 0.042, 0.007, 12, 9);
    g.add(drawn(hb.build(), paint({ color: '#e9d8b4', rim: 0.6, frag: 'alb = mix(alb, vec3(0.16,0.11,0.12), smoothstep(0.22,0.36,vUv.y));' }), { width: 0.008 }));
  }
  // 코뚜레, 워낭, 꼬리
  const ring = new Mesh(new TorusGeometry(0.066, 0.0095, 8, 24), paint({ color: '#7c4a2b', rim: 0.6 }));
  ring.position.set(1.440, 0.915, 0); ring.rotation.y = Math.PI / 2; g.add(ring);
  const strap = new Sheet(49, 3, { wrapU: true });                          // 목둘레를 따라 붙는 끈
  strap.update((u, v, o) => {
    const a = u * TAU, ax = 0.42, ay = 0.91, cx = 0.735, cy = 1.085, dy = Math.cos(a), dz = Math.sin(a);
    let lo = 0.05, hi = 0.5;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; f(cx - ax * dy * m, cy + ay * dy * m, dz * m) < 0 ? (lo = m) : (hi = m); }
    const m = lo + 0.012, w = (v - 0.5) * 0.040;
    o[0] = cx - ax * dy * m + w * ay; o[1] = cy + ay * dy * m + w * ax; o[2] = dz * m;
  });
  g.add(drawn(strap.geo, paint({ color: '#b3323a', rim: 0.5, side: DoubleSide }), { width: 0.006 }));
  const bell = drawn(new CylinderGeometry(0.030, 0.052, 0.088, 14), paint({ color: '#d8a848', rim: 1.0, frag: 'emi += vec3(0.16,0.10,0.03);' }), { width: 0.006 });
  bell.position.set(0.862, 0.772, 0); g.add(bell);
  const eye = new Mesh(new TorusGeometry(0.015, 0.005, 6, 14), paint({ color: '#b3323a', rim: 0.5 })); eye.position.set(0.862, 0.824, 0); g.add(eye);
  const tail = new Ribbon({ n: 16, width: 0.055, color: '#a9682f', color2: '#4a2a1c', edge: 0.3 }); g.add(tail.mesh);
  return {
    group: g,
    update(t) {
      tail.update((q, c) => {
        const w = Math.sin(TAU * (t * 0.35 - q * 0.35));
        c[0] = -0.870 - 0.11 * Math.sin(q * 2.2) - 0.03 * q; c[1] = 1.14 - 0.76 * q; c[2] = 0.18 * q * q * w;
      }, (q, d) => { d[0] = 0.4; d[1] = 0; d[2] = 0.9; }, (q) => (q < 0.72 ? 0.55 : 0.55 + 2.2 * Math.sin((q - 0.72) / 0.28 * 2.7)));
      bell.rotation.x = 0.16 * Math.sin(TAU * t * 0.5);
      g.scale.y = g.scale.x * (1 + 0.006 * Math.sin(TAU * t * 0.25));
    },
  };
}

/* ── 베틀 ── */
function loom() {
  const g = new Group();
  const wood = paint({ color: '#b27a4c', rim: 0.6, wash: 1.1, frag: 'alb *= 0.82+0.30*texture2D(uNoise, vec2(vO.x*0.9+vO.z*0.9, vO.y*5.0+vO.z*4.0)).g;' });
  const bar = (x, y, z, w, h, d, rz = 0) => { const m = drawn(new BoxGeometry(w, h, d), wood, { width: 0.010 }); m.position.set(x, y, z); m.rotation.z = rz; g.add(m); };
  const rod = (x, y, z, r, L) => { const m = drawn(new CylinderGeometry(r, r, L, 12), wood, { width: 0.008 }); m.position.set(x, y, z); m.rotation.x = Math.PI / 2; g.add(m); };
  // 누운다리 두 개는 앞이 낮고 뒤가 높다
  for (const s of [-1, 1]) {
    bar(-0.02, 0.60, s * 0.36, 1.72, 0.075, 0.075, 0.13);
    bar(-0.62, 0.26, s * 0.36, 0.080, 0.54, 0.080);
    bar(0.56, 0.66, s * 0.36, 0.085, 1.36, 0.085);
    bar(0.20, 1.30, s * 0.30, 0.86, 0.050, 0.050, 0.06);                     // 용두머리에서 뻗은 눈썹대
  }
  bar(-0.62, 0.40, 0, 0.055, 0.055, 0.70); bar(0.56, 0.32, 0, 0.055, 0.055, 0.70);
  bar(-0.72, 0.535, 0, 0.34, 0.035, 0.80, 0.13);                             // 앉을깨
  rod(0.56, 1.345, 0, 0.040, 0.86); rod(0.80, 0.780, 0, 0.062, 0.92); rod(-0.36, 0.700, 0, 0.040, 0.80); rod(-0.18, 1.265, 0, 0.018, 0.70);
  // 잉아와 바디
  bar(0.03, 0.80, 0, 0.030, 0.20, 0.66); rod(0.26, 0.98, 0, 0.014, 0.64); rod(0.26, 0.74, 0, 0.014, 0.64);
  // 날실
  const thr = (x0, y0, x1, y1, a) => {
    const s = new Sheet(2, 2);
    s.update((u, v, o) => { o[0] = lerp(x0, x1, v); o[1] = lerp(y0, y1, v); o[2] = (u - 0.5) * 0.60; });
    const m = new Mesh(s.geo, paint({
      color: '#fff6e0', side: DoubleSide, transparent: true, depthWrite: false, rim: 0.2, wash: 0.1,
      frag: `float l = abs(fract(vUv.x*44.0)-0.5)*2.0; float w = fwidth(vUv.x*44.0);
        alpha = mix(smoothstep(0.42+w,0.42-w,l), 0.42, clamp(w*1.6-0.4,0.0,1.0))*${a.toFixed(2)}; emi += vec3(0.10,0.09,0.07);`,
    }));
    m.renderOrder = 25; g.add(m);
  };
  thr(0.80, 0.838, 0.03, 0.800, 0.95); thr(0.26, 0.98, 0.26, 0.74, 0.5);
  // 짜인 비단: 은하수를 잣아 짠 천이 무릎 아래로 흘러내려 벼랑 끝까지 이어진다
  const silk = new Sheet(11, 60);
  const path = new CatmullRomCurve3([
    V(0.03, 0.800, 0), V(-0.18, 0.752, 0), V(-0.36, 0.742, 0), V(-0.420, 0.66, 0.02), V(-0.46, 0.34, 0.05), V(-0.66, 0.095, 0.14), V(-1.10, 0.055, 0.36),
    V(-1.75, 0.050, 0.62), V(-2.40, 0.035, 0.74), V(-2.95, -0.03, 0.84), V(-3.32, -0.45, 0.92), V(-3.50, -1.50, 0.90), V(-3.70, -3.2, 0.95)]);
  const pts = path.getSpacedPoints(59), tg = pts.map((_, i) => path.getTangentAt(i / 59));
  g.add(new Mesh(silk.geo, paint({
    color: '#eaf0f5', side: DoubleSide, rim: 0.8, wash: 0.6,
    frag: /* glsl */ `
      vec3 fl = texture2D(uFlow, vec2(vUv.y*2.4 - uLoop*2.0, vUv.x*0.45)).rgb;
      alb = mix(vec3(0.70,0.78,0.88), vec3(0.95,0.93,0.88), 0.5+0.5*sin(vUv.x*9.0+vUv.y*12.0));
      alb *= 0.62; emi += vec3(0.20,0.25,0.36)*(0.10+0.55*smoothstep(0.25,1.0,vUv.y)) + vec3(1.0,0.72,0.36)*fl.r*0.34 + vec3(1.0,0.95,0.85)*fl.b*0.45;
      alb *= 1.0-0.35*smoothstep(0.90,1.0,abs(vUv.x*2.0-1.0));`,
  })));
  const sh = drawn(new SphereGeometry(0.030, 12, 8), paint({ color: '#e0b26a', rim: 0.8 }), { width: 0.006 });      // 북
  sh.scale.set(1.0, 0.7, 3.6); sh.position.set(-0.14, 0.805, 0.08); g.add(sh);
  return {
    group: g,
    update(t) {
      silk.update((u, v, o) => {
        const i = Math.min(59, Math.round(v * 59)), p = pts[i], T = tg[i], k = (u - 0.5) * 0.58 * (1 + 0.25 * smooth(0.3, 0.8, v));
        const lay = smooth(0.12, 0.3, v);
        o[0] = p.x - T.z * k * lay * 0.9;
        o[1] = p.y + 0.030 * lay * Math.sin(u * 7 + v * 20 + TAU * t * 0.4) + 0.012 * lay;
        o[2] = p.z + k + 0.03 * lay * Math.sin(v * 16 + TAU * t * 0.3);
      });
    },
  };
}

/* ── 청사초롱 ── */
function lantern(x, y, z, s) {
  const g = new Group();
  const sh = new Sheet(33, 17, { wrapU: true });
  sh.update((u, v, o) => {
    const a = u * TAU, r = 0.150 * (0.80 + 0.20 * Math.sin(Math.PI * clamp(v * 0.92 + 0.04))) * (1 + 0.012 * Math.cos(a * 8));
    o[0] = Math.sin(a) * r; o[1] = 0.20 - 0.40 * v; o[2] = Math.cos(a) * r;
  });
  g.add(drawn(sh.geo, paint({
    side: DoubleSide, rim: 0.2, wash: 0.5,
    frag: /* glsl */ `
      vec3 red = vec3(0.80,0.075,0.070), blue = vec3(0.050,0.150,0.52);
      alb = mix(red, blue, smoothstep(0.495,0.505,vUv.y));
      float gl = exp(-sq((vUv.y-0.55)/0.34));
      emi += mix(vec3(1.0,0.36,0.12), vec3(0.32,0.46,0.95), smoothstep(0.40,0.60,vUv.y))*gl*0.62*(0.94+0.06*sin(6.2831*uLoop*31.0));
      float rib = smoothstep(0.90,1.0,cos(vUv.x*6.2831*8.0)); alb *= 1.0-0.4*rib; emi *= 1.0-0.35*rib;`,
  }), { width: 0.006 }));
  const wood = paint({ color: '#3a2218', rim: 0.5 });
  for (const yy of [0.205, -0.205]) { const c = new Mesh(new CylinderGeometry(0.128, 0.128, 0.022, 20), wood); c.position.y = yy; g.add(c); }
  const st = new Mesh(new CylinderGeometry(0.004, 0.004, 0.34, 5), wood); st.position.y = 0.38; g.add(st);
  const tas = new Ribbon({ n: 8, width: 0.05, color: '#c23a3a', color2: '#8c1f33', edge: 0.2, across: 5 });
  tas.update((q, c) => { c[0] = 0; c[1] = -0.22 - 0.20 * q; c[2] = 0; }, (q, d) => { d[0] = 1; d[1] = 0; d[2] = 0; }, (q) => 0.4 + 0.7 * q);
  g.add(tas.mesh);
  g.position.set(x, y, z); g.scale.setScalar(s);
  return g;
}

const ROCK = {
  L: { cx: -13.9, cz: -0.6, rx: 4.7, rz: 3.9, top: 0.05, bottom: -6.6, seed: 3.1, dome: 0.16 },
  Lb: { cx: -17.2, cz: -4.6, rx: 3.2, rz: 2.5, top: 1.55, bottom: -6.6, seed: 8.4, dome: 0.30 },
  Lf: { cx: -11.4, cz: 3.9, rx: 1.9, rz: 1.5, top: -1.55, bottom: -6.6, seed: 5.2, dome: 0.30 },
  Ls: { cx: -19.5, cz: 2.4, rx: 3.0, rz: 2.6, top: -0.7, bottom: -6.6, seed: 12.4, dome: 0.4 },
  R: { cx: 14.0, cz: -0.6, rx: 4.8, rz: 3.9, top: 0.05, bottom: -6.6, seed: 21.7, dome: 0.16 },
  Rb: { cx: 17.4, cz: -4.9, rx: 3.2, rz: 2.5, top: 1.9, bottom: -6.6, seed: 27.4, dome: 0.30 },
  Rf: { cx: 11.6, cz: 4.0, rx: 1.7, rz: 1.4, top: -1.9, bottom: -6.6, seed: 24.2, dome: 0.30 },
  Rs: { cx: 19.8, cz: 2.2, rx: 3.0, rz: 2.6, top: -0.5, bottom: -6.6, seed: 30.4, dome: 0.4 },
};
/** 기슭 위 (x,z)의 땅 높이 */
export const bankY = (x, z) => groundOn(x < 0 ? ROCK.L : ROCK.R, x, z) ?? 0;

export function createBanks() {
  const L = new Group(), R = new Group(), K = ROCK;
  const on = (list, rk) => list.map(([x, z]) => [x, groundOn(rk, x, z) ?? 0, z]);
  L.add(rockGroup([K.L, K.Lb, K.Lf, K.Ls]));
  L.add(pine({ x: -16.6, y: groundOn(K.Lb, -16.6, -4.1), z: -4.1, s: 1.12, dir: 1, seed: 5 }));
  const cow = ox();
  cow.group.position.set(-12.75, bankY(-12.75, -0.75) - 0.02, -0.75); cow.group.rotation.y = 0.16; cow.group.scale.setScalar(1.05);
  L.add(cow.group);
  L.add(grass([[-13.6, K.L, 3.8, -0.6, 3.2], [-11.2, K.L, 1.7, 1.7, 0.9, 1.15], [-15.8, K.L, 1.8, -2.2, 1.2, 1.2], [-17, K.Lb, 2.4, -4.4, 1.9], [-11.4, K.Lf, 1.4, 3.9, 1.1]], 17, 900));
  L.add(bellflowers(on([[-10.9, 1.55], [-11.3, 1.95], [-11.7, 1.70], [-12.4, 2.2], [-10.7, -1.1], [-11.2, -1.7], [-13.9, 1.9], [-14.6, 1.4], [-12.0, 2.4]], K.L), 3));
  const l1 = lantern(-14.05, 3.36, -3.72, 1.10); L.add(l1);

  R.add(rockGroup([K.R, K.Rb, K.Rf, K.Rs]));
  R.add(crape({ x: 14.75, y: bankY(14.75, -1.95), z: -1.95, s: 1.42, dir: -1, seed: 9 }));
  const lm = loom();
  lm.group.position.set(12.85, bankY(12.85, -0.55) - 0.02, -0.55); lm.group.rotation.y = 0.20; lm.group.scale.setScalar(1.08);
  R.add(lm.group);
  R.add(grass([[13.8, K.R, 3.8, -0.6, 3.2], [11.3, K.R, 1.7, 1.7, 0.9, 1.15], [15.8, K.R, 1.8, -2.2, 1.2, 1.2], [17.2, K.Rb, 2.4, -4.6, 1.9], [11.6, K.Rf, 1.3, 4.0, 1.0]], 23, 900));
  R.add(bellflowers(on([[11.0, 1.60], [11.5, 1.95], [11.9, 1.62], [12.7, 2.2], [10.8, -1.2], [14.1, 1.9], [14.8, 1.3], [12.2, 2.4], [16.2, 0.8]], K.R), 6));
  const l2 = lantern(13.30, 2.62, -1.60, 1.10); R.add(l2);
  const g = new Group(); g.add(L, R);
  return {
    group: g, left: L, right: R,
    update(t) {
      cow.update(t); lm.update(t);
      [l1, l2].forEach((l, i) => { l.rotation.z = 0.06 * Math.sin(TAU * (t * 0.30 + i * 0.4)); l.rotation.x = 0.04 * Math.sin(TAU * (t * 0.25 + i * 0.7)); });
    },
  };
}
