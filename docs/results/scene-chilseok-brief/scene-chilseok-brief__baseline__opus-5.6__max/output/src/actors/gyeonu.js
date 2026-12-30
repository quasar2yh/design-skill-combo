// 견우: 옥색 두루마기에 흰 바지, 상투와 무명 머리띠, 짚신
import { Group, Mesh, Vector3, SphereGeometry } from 'three';
import { paint, DoubleSide } from '../core/paint.js';
import { Sheet } from '../core/geo.js';
import { meshSDF, ellipsoid, capsule, smin, smax } from '../core/sdf.js';
import { lin } from '../core/palette.js';
import { TAU, clamp, lerp, smooth } from '../core/util.js';
import { drawn, torsoPoint, strapOn, solveArm, Sleeve, handGeometry, buildHead, Ribbon, NECK_GLSL, V3 } from './hanbok.js';

const YP = 0.92;
const TAB = [
  [1.486, 0.046, 0.046, -0.025], [1.456, 0.070, 0.063, -0.014], [1.428, 0.124, 0.077, -0.012], [1.394, 0.172, 0.090, -0.008],
  [1.340, 0.188, 0.107, 0.000], [1.265, 0.181, 0.118, 0.006], [1.185, 0.171, 0.117, 0.006], [1.110, 0.163, 0.113, 0.004], [1.060, 0.166, 0.117, 0.002],
];
const COAT = '#cfe0cf', TRIM = '#2b4c8c';

export function createGyeonu() {
  const root = new Group(), upper = new Group(), inner = new Group();
  upper.position.y = YP; inner.position.y = -YP; upper.add(inner); root.add(upper);

  const surf = torsoPoint(TAB, 2.35);
  const body = new Sheet(57, 30, { wrapU: true });
  body.update((u, v, o) => surf(u * TAU, v, 0, o));
  const cloth = (extra = '', o = {}) => paint({
    color: COAT, side: DoubleSide, rim: 0.55, wash: 1.0, fragHead: NECK_GLSL, ...o,
    frag: extra + 'if (!gl_FrontFacing) alb *= 0.34;',
  });
  inner.add(drawn(body.geo, cloth(/* glsl */ `
    ao = mix(0.68,1.0,smoothstep(1.465,1.38,vO.y));
    float seam = exp(-sq((vO.x + 0.044)/0.0022))*step(0.0,vO.z)*smoothstep(1.285,1.27,vO.y);
    alb *= 1.0 - 0.42*seam;
    alb = mix(alb, vec3(0.80,0.55,0.36)*0.88, neck(vUv));
    float cr = sin(vO.y*70.0 + vO.x*26.0*sign(vO.x) + 2.0*sin(vO.x*20.0)); alb *= 1.0 - 0.09*smoothstep(0.6,1.0,cr)*smoothstep(1.28,1.12,vO.y);`)));
  const trim = () => paint({ color: '#b5cdb9', side: DoubleSide, rim: 0.4, wash: 0.5 });
  const navy = () => paint({ color: TRIM, side: DoubleSide, rim: 0.5, wash: 0.5 });
  const snow = () => paint({ color: '#fffaf0', side: DoubleSide, rim: 0.3, wash: 0.2 });
  const PL = [[Math.PI, 0.055], [2.2, 0.060], [1.45, 0.085], [0.80, 0.175], [0.36, 0.330], [0.02, 0.475], [-0.28, 0.600]];
  const PR = [[-Math.PI, 0.055], [-2.2, 0.060], [-1.45, 0.085], [-0.86, 0.165], [-0.50, 0.265], [-0.20, 0.375], [0.05, 0.470]];
  const wide = (v) => 0.74 + 0.30 * smooth(0.3, 0.75, v);
  inner.add(drawn(strapOn(surf, PR, 0.044, 0.0035, 0.004, 44, wide), trim(), { width: 0.003 }));
  inner.add(drawn(strapOn(surf, PL, 0.046, 0.0075, 0.005, 44, wide), trim(), { width: 0.003 }));
  inner.add(new Mesh(strapOn(surf, PR.slice(0, 6), 0.0200, 0.0085, 0.003, 44, null, 1.15), snow()));
  inner.add(new Mesh(strapOn(surf, PL.slice(0, 6), 0.0200, 0.0135, 0.003, 44, null, -1.15), snow()));

  /* 두루마기 아랫자락 */
  const NU = 97, NV = 22;
  const coat = new Sheet(NU, NV, { wrapU: true });
  const foldC = (th) => 0.6 * Math.sin(9 * th + 0.8 * Math.sin(2 * th)) + 0.4 * Math.sin(5 * th + 1.7);
  root.add(drawn(coat.geo, cloth(/* glsl */ `
    float th = vUv.x*6.2831853;
    float f = 0.6*sin(9.0*th+0.8*sin(2.0*th)) + 0.4*sin(5.0*th+1.7);
    alb *= 1.0 - 0.36*smoothstep(-0.42,-0.92,f)*smoothstep(0.02,0.3,vUv.y);
    float fd = abs(f+0.80)/(fwidth(f)+0.030);                                                    // 자락을 따라 내려 그은 옷주름
    alb = mix(alb, alb*vec3(0.40,0.47,0.56), smoothstep(1.0,0.2,fd)*smoothstep(0.03,0.35,vUv.y)*smoothstep(1.0,0.75,vUv.y)*0.62);
    float dx = vUv.x > 0.5 ? vUv.x-1.0 : vUv.x;
    alb *= 1.0 - 0.45*exp(-sq((dx+0.050)/0.0028));
    ao = mix(0.62,1.0,smoothstep(0.0,0.10,vUv.y));
    alb = mix(alb, alb*0.80, smoothstep(0.965,0.975,vUv.y));`), { width: 0.007 }));

  /* 세조대 */
  const belt = new Sheet(49, 5, { wrapU: true });
  belt.update((u, v, o) => { surf(u * TAU, 0.985, 0.006 + 0.007 * Math.sin(v * Math.PI), o); o[1] = 1.092 - 0.030 * v + 0.004 * Math.cos(u * TAU); });
  inner.add(drawn(belt.geo, navy(), { width: 0.0032 }));
  const kn = [0, 0, 0]; surf(-0.14, 0.97, 0.020, kn);
  const knot = drawn(new SphereGeometry(0.0190, 14, 10), navy(), { width: 0.003 });
  knot.scale.set(1.25, 1, 0.75); knot.position.set(kn[0], 1.078, kn[2]); inner.add(knot);
  const tA = new Ribbon({ n: 18, width: 0.020, color: TRIM, edge: 0.3 }), tB = new Ribbon({ n: 18, width: 0.020, color: TRIM, edge: 0.3 });
  const tasA = new Ribbon({ n: 8, width: 0.040, color: '#3a62ab', color2: '#24447f', edge: 0.2, across: 7 }), tasB = new Ribbon({ n: 8, width: 0.040, color: '#3a62ab', color2: '#24447f', edge: 0.2, across: 7 });
  root.add(tA.mesh, tB.mesh, tasA.mesh, tasB.mesh);
  // 고름
  const gk = [0, 0, 0]; surf(-0.27, 0.585, 0.014, gk);
  const gA = new Ribbon({ n: 14, width: 0.046, color: '#bfd3c0', color2: '#adc6b0', edge: 0.45 }), gB = new Ribbon({ n: 14, width: 0.046, color: '#bfd3c0', color2: '#adc6b0', edge: 0.45 });
  const loop = new Ribbon({ n: 20, width: 0.040, color: '#bfd3c0', edge: 0.45 });
  root.add(gA.mesh, gB.mesh); inner.add(loop.mesh);
  loop.update((s, c) => { const a = s * TAU, x = 0.050 * (1 - Math.cos(a)); c[0] = gk[0] + x; c[1] = gk[1] + 0.003 + 0.012 * Math.sin(a) + x * 0.10; c[2] = gk[2] + 0.006 - x * x * 1.1; }, (s, d) => { d[0] = -0.1; d[1] = 0.86; d[2] = 0.5; });
  const gkn = drawn(new SphereGeometry(0.0165, 12, 9), trim(), { width: 0.003 }); gkn.scale.set(1, 1.2, 0.7); gkn.position.set(gk[0], gk[1], gk[2] + 0.004); inner.add(gkn);

  /* 바지와 짚신 */
  const legMat = () => paint({
    color: '#f0e6d2', side: DoubleSide, rim: 0.5, wash: 0.9,
    frag: /* glsl */ `
      float tie = exp(-sq((vUv.y-0.905)/0.014)) + exp(-sq((vUv.y-0.60)/0.010));
      alb = mix(alb, vec3(0.045,0.085,0.24), clamp(tie*1.4,0.0,1.0));
      alb *= 1.0 - 0.16*smoothstep(0.5,1.0,sin(vUv.x*6.2831*5.0+sin(vUv.y*14.0)*1.5));
      ao = mix(0.55,1.0,smoothstep(0.30,0.55,vUv.y));`,
  });
  const legs = [0, 1].map(() => { const sh = new Sheet(21, 24, { wrapU: true }); root.add(drawn(sh.geo, legMat(), { width: 0.0055 })); return sh; });
  const shoeG = meshSDF((x, y, z) => {
    let d = ellipsoid(x, y, z, 0, 0.034, 0.045, 0.046, 0.040, 0.118);
    d = smin(d, ellipsoid(x, y, z, 0, 0.060, -0.030, 0.038, 0.050, 0.050), 0.04);
    d = smin(d, capsule(x, y, z, 0, 0.030, 0.120, 0, 0.046, 0.160, 0.022, 0.012), 0.03);
    return smax(d, -(y - 0.006), 0.010);
  }, [-0.06, -0.01, -0.1], [0.06, 0.125, 0.19], 0.0095, (x, y, z) => {
    const sole = y < 0.026 || z > 0.108 || (Math.abs(x) > 0.031 && y < 0.044);
    return sole ? lin('#c79a56') : lin('#f3ead8');
  });
  const shoes = [0, 1].map(() => { const m = drawn(shoeG, paint({ vcol: true, rim: 0.4, frag: 'alb *= 0.88+0.24*step(0.5,fract(vO.z*46.0+vO.x*18.0))*step(vO.y,0.03);' }), { width: 0.0045 }); root.add(m); return m; });

  /* 소매와 손 */
  const mkS = () => new Sleeve({ color: COAT, cuff: '#f3ead6', r0: 0.080, r1: 0.056, sag: 0.105, cuffAt: 0.925, open: 0.02 });
  const SL = mkS(), SR = mkS(); inner.add(SL.group, SR.group);
  const hg = handGeometry();
  const mkH = (mir) => { const h = drawn(hg, paint({ color: '#ecc49e', rim: 0.35, wash: 0.3 }), { width: 0.0035, color: '#2a1420' }); const w = new Group(); h.scale.set(mir, 1, 1); w.add(h); inner.add(w); w.matrixAutoUpdate = false; return w; };
  const HL = mkH(-1), HR = mkH(1);

  /* 머리 */
  const pivot = new Group(); pivot.position.set(0, 1.498, -0.026);
  const head = buildHead('m'); head.group.position.set(0, 0.124, 0.026); pivot.add(head.group); inner.add(pivot);
  const bA = new Ribbon({ n: 16, width: 0.030, color: '#f1e6cf', edge: 0.35 }), bB = new Ribbon({ n: 16, width: 0.030, color: '#e8dabd', edge: 0.35 });
  root.add(bA.mesh, bB.mesh);

  const S1 = V3(0.152, 1.322, -0.006), S2 = V3(-0.152, 1.322, -0.006);
  const E = V3(), W = V3(), H = V3(), dn = V3(), pole = V3(), zz = V3(), yy = V3(), xx = V3(), _m = new Vector3();
  const feet = [{ x: 0, z: 0, w: 1 }, { x: 0, z: 0, w: 1 }];
  const hip = [V3(0.085, 0.90, 0), V3(-0.085, 0.90, 0)], K = V3(), A = V3(), AW = V3();

  const footAt = (p, st, lift) => {
    const q = p - Math.floor(p);
    if (q < 0.6) { const u = q / 0.6; return [st * (0.5 - u), 0, u < 0.18 ? -0.32 * (1 - u / 0.18) : u > 0.72 ? 0.75 * ((u - 0.72) / 0.28) ** 1.4 : 0]; }
    const u = (q - 0.6) / 0.4; return [st * (-0.5 + smooth(0, 1, u)), lift * Math.sin(Math.PI * Math.pow(u, 0.8)), lerp(0.75, -0.32, smooth(0, 0.85, u))];
  };

  function update(s) {
    const { t, walk = 0, phase = 0, lean = 0 } = s;
    const [fx, fz] = s.flow || [0, 0];
    const cl = Math.cos(lean), sl = Math.sin(lean);
    const u2r = (p, o) => { const dy = p.y - YP; return o.set(p.x, YP + dy * cl - p.z * sl, dy * sl + p.z * cl); };
    const r2u = (p, o) => { const dy = p.y - YP; return o.set(p.x, YP + dy * cl + p.z * sl, -dy * sl + p.z * cl); };
    upper.rotation.x = lean;
    root.position.y = (s.y ?? 0) - walk * 0.030 * (0.5 + 0.5 * Math.cos(TAU * phase * 2)) - 0.006;
    const [hy, hp, hr] = s.head || [0, 0, 0];
    pivot.rotation.set(-hp - lean * 0.55, hy, hr, 'YXZ');
    head.setFace(s.face);

    /* 다리 */
    const lim = s.press ?? 9;
    const st = (s.stride ?? 0.72) * walk, kn2 = [];
    for (let i = 0; i < 2; i++) {
      const [z, y, pit] = footAt(phase + i * 0.5, st, 0.15 * walk);
      const g = s.ground ? s.ground(z) : 0;
      const sd = i ? -1 : 1;
      const q0 = phase + i * 0.5, qf = q0 - Math.floor(q0);
      feet[i].x = sd * 0.078; feet[i].z = z + 0.03; feet[i].w = walk < 0.05 ? 1 : qf < 0.6 ? smooth(0, 0.08, qf) * smooth(0.6, 0.5, qf) : 0; feet[i].q = qf < 0.6 ? qf / 0.6 : 1; feet[i].glow = walk;
      A.set(sd * 0.078, 0.095 + y + g + Math.max(0, pit) * 0.10 * walk, z - 0.03 + (walk < 0.05 ? sd * 0.035 : 0));
      solveArm(hip[i], A, 0.425, 0.415, V3(sd * 0.10, 0, 1), K, AW);
      kn2.push([K.x, K.y, K.z, AW.x, AW.y, AW.z, hip[i].x, hip[i].y, hip[i].z]);
      const hp0 = hip[i], cx = 2 * K.x - 0.5 * (hp0.x + AW.x), cy = 2 * K.y - 0.5 * (hp0.y + AW.y), cz = 2 * K.z - 0.5 * (hp0.z + AW.z);
      const ax = AW.x, ay = AW.y, az = AW.z;
      legs[i].update((u, v, o) => {
        const q = 1 - v, th = u * TAU;
        const x = q * q * hp0.x + 2 * q * v * cx + v * v * ax, yy2 = q * q * hp0.y + 2 * q * v * cy + v * v * ay, zz2 = q * q * hp0.z + 2 * q * v * cz + v * v * az;
        let r = v < 0.60 ? lerp(0.115, 0.108, v / 0.6) : v < 0.9 ? lerp(0.100, 0.068, smooth(0.60, 0.9, v)) : lerp(0.066, 0.046, smooth(0.9, 1, v));
        r *= 1 + 0.045 * Math.sin(5 * th + v * 8) * smooth(1, 0.7, v);
        o[0] = x + Math.sin(th) * r; o[1] = yy2 - Math.cos(th) * r * 0.25 * (az - hp0.z > 0 ? 1 : -1) * Math.min(1, Math.abs(az - hp0.z) * 1.6); o[2] = zz2 + Math.cos(th) * r;
      });
      const m = shoes[i];
      m.position.set(ax, ay - 0.078, az - 0.012); m.rotation.set(pit, sd * 0.10, 0);
    }

    /* 두루마기 자락: 무릎이 밀고 바람이 끈다 */
    coat.update((u, v, o) => {
      const th = u * TAU, a = th > Math.PI ? th - TAU : th, f = foldC(th), sn = Math.sin(th), cs = Math.cos(th);
      const e = 1 - Math.pow(1 - v, 1.5);
      const p = surf(th, 1, 0, o);
      const k = 1 + (0.02 + 0.055 * v) * f;
      let x = lerp(p[0], sn * 0.300, e) * k, z = lerp(p[2], cs * 0.245, e) * k, y = lerp(1.066, 0.405, v);
      const push = (i, sd) => Math.max(0, kn2[i][2] + 0.03) * Math.exp(-(a - sd * 0.55) * (a - sd * 0.55) / 0.30);
      const pull = (i, sd) => Math.min(0, kn2[i][2] - 0.02) * Math.exp(-(Math.abs(a) - 2.64) * (Math.abs(a) - 2.64) / 0.5) * (Math.sign(a) === sd ? 1 : 0.3);
      z += (push(0, 1) + push(1, -1)) * v * 0.95 + (pull(0, 1) + pull(1, -1)) * v * 0.9;
      for (const q of kn2) {                                                  // 다리가 옷자락을 뚫지 않게 앞뒤로 밀어낸다
        const up = y > q[1], k = clamp(up ? (q[7] - y) / (q[7] - q[1]) : (q[1] - y) / (q[1] - q[4]));
        const lx = up ? lerp(q[6], q[0], k) : lerp(q[0], q[3], k), lz = up ? lerp(q[8], q[2], k) : lerp(q[2], q[5], k), r = 0.128 - 0.018 * (up ? 0 : k);
        const w = smooth(r * 2.0, r * 0.95, Math.abs(x - lx)) * smooth(0.02, 0.20, v);
        if (cs > 0) { const tz = lz + r + 0.012; if (tz > z) z = lerp(z, tz, w); } else { const tz = lz - r - 0.012; if (tz < z) z = lerp(z, tz, w); }
      }
      if (z > lim - 0.08) z = lim - 0.08 + 0.08 * Math.tanh((z - lim + 0.08) / 0.08);
      const lag = Math.pow(v, 1.7), wv = 0.022 * v * v * Math.sin(TAU * t * 0.85 - v * 3 + th * 2);
      x += fx * lag + wv * cs; z += fz * lag * (cs > 0 ? 0.45 : 1.15) + wv * sn; y += Math.max(0, -cs) * Math.abs(fz) * 0.35 * lag;
      const dy = y - YP; if (dy > 0) { const l = lean * smooth(0, 0.16, dy), c2 = Math.cos(l), s2 = Math.sin(l); const y2 = YP + dy * c2 - z * s2; z = dy * s2 + z * c2; y = y2; }
      o[0] = x; o[1] = y; o[2] = z;
    });

    /* 팔 */
    const arm = (S, target, sleeve, hand, up, pol, side) => {
      r2u(target, H); pole.copy(pol);
      solveArm(S, H, 0.272, 0.262, pole, E, W);
      dn.set(0, -cl, sl);
      sleeve.update(S, E, W, dn);
      zz.copy(W).sub(E).normalize();
      if (s.handDir) zz.lerp(s.handDir[side], s.handDir.k).normalize();
      yy.copy(up).addScaledVector(zz, -up.dot(zz)).normalize(); xx.crossVectors(yy, zz);
      hand.matrix.makeBasis(xx, yy, zz).setPosition(W.x + zz.x * 0.012, W.y + zz.y * 0.012, W.z + zz.z * 0.012);
    };
    arm(S1, s.hl, SL, HL, s.upL, s.polL, 0);
    arm(S2, s.hr, SR, HR, s.upR, s.polR, 1);

    /* 끈과 고름 */
    const w = TAU * phase;
    const frontZ = (y) => Math.min(lim - 0.005, (y > 1.06 ? 0.122 : lerp(0.122, 0.262, 1 - Math.pow(1 - clamp((1.066 - y) / 0.61), 1.5))) + 0.010);
    const hang = (rb, X, Y, Z, L, ph, dx, wdt) => rb.update((q, c) => {
      const y = Y - L * q, wv = Math.sin(TAU * (t * 0.6 - q * 0.8) + ph) * q;
      c[0] = X + dx * q + 0.018 * wv + fx * 0.8 * q * q;
      c[1] = y; c[2] = Math.max(Z, frontZ(y) + fz * 0.3 * q + walk * 0.055 * q * Math.abs(Math.sin(w))) + 0.006 * wv;
    }, (q, d) => { d[0] = 1; d[1] = 0; d[2] = -0.1; }, wdt);
    u2r(_m.set(gk[0], gk[1] - 0.010, gk[2] + 0.008), _m); let X = _m.x, Y = _m.y, Z = _m.z;
    hang(gA, X, Y, Z, 0.34, 0.4, 0.030, (q) => 0.6 + 0.4 * smooth(0, 0.25, q)); hang(gB, X, Y, Z, 0.28, 2.0, -0.024, (q) => 0.6 + 0.4 * smooth(0, 0.25, q));
    u2r(_m.set(kn[0], 1.070, kn[2]), _m); X = _m.x; Y = _m.y; Z = _m.z;
    hang(tA, X, Y, Z, 0.36, 0.9, 0.030); hang(tB, X, Y, Z, 0.31, 2.6, -0.020);
    const ts = (rb, dx, L, ph) => rb.update((q, c) => { const y = Y - L - 0.105 * q; c[0] = X + dx + 0.018 * Math.sin(TAU * (t * 0.6 - 0.8) + ph) + fx * 0.8; c[1] = y; c[2] = Math.max(Z, frontZ(y) + fz * 0.3 + walk * 0.055 * Math.abs(Math.sin(w))) + 0.004; }, (q, d) => { d[0] = 1; d[1] = 0; d[2] = 0; }, (q) => 0.45 + 0.6 * q);
    ts(tasA, 0.030, 0.36, 0.9); ts(tasB, -0.020, 0.31, 2.6);

    /* 머리띠 자락 */
    pivot.updateMatrix(); head.group.updateMatrix();
    _m.set(0, 0.022, -0.128).applyMatrix4(head.group.matrix).applyMatrix4(pivot.matrix); u2r(_m, _m);
    const bx = _m.x, by = _m.y, bz = _m.z;
    const bt = (rb, sd, L, ph) => rb.update((q, c) => {
      const wv = Math.sin(TAU * (t * 0.85 - q * 0.9) + ph) * q;
      c[0] = bx + sd * 0.045 * q + 0.040 * wv + fx * 1.6 * q; c[1] = by - L * q * (1 - 0.45 * clamp(Math.abs(fz) * 3)) + 0.030 * wv; c[2] = bz - 0.012 - 0.035 * q + fz * 1.25 * q;
    }, (q, d) => { const a = 0.5 * Math.sin(TAU * (t * 0.6 - q * 0.8) + ph) * q; d[0] = Math.cos(a) * 0.55; d[1] = 0.80; d[2] = Math.sin(a) * 0.4; });
    bt(bA, 1, 0.34, 0.2); bt(bB, -1, 0.28, 1.7);
  }
  return { root, update, feet };
}
