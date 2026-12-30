// 직녀: 노랑 회장저고리에 다홍치마, 쪽머리에 비녀와 도투락댕기, 하늘 사람의 표대
import { Group, Mesh, Vector3, BufferAttribute, SphereGeometry, TorusGeometry } from 'three';
import { paint, DoubleSide } from '../core/paint.js';
import { Sheet } from '../core/geo.js';
import { meshSDF, ellipsoid, capsule, smin, smax } from '../core/sdf.js';
import { lin } from '../core/palette.js';
import { TAU, clamp, lerp, smooth } from '../core/util.js';
import { drawn, torsoPoint, strapOn, solveArm, Sleeve, handGeometry, buildHead, Ribbon, goldPattern, GOLD_GLSL, NECK_GLSL, V3 } from './hanbok.js';

const YP = 0.84;
const TAB = [
  [1.394, 0.038, 0.038, -0.022], [1.366, 0.062, 0.055, -0.010], [1.340, 0.108, 0.066, -0.009], [1.308, 0.146, 0.078, -0.005],
  [1.262, 0.157, 0.092, 0.002], [1.205, 0.146, 0.105, 0.009], [1.152, 0.143, 0.111, 0.009], [1.106, 0.158, 0.124, 0.006], [1.098, 0.150, 0.116, 0.006],
];

const foldAt = (th) =>
  0.55 * Math.sin(13 * th + 0.9 * Math.sin(2 * th + 1)) + 0.30 * Math.sin(8 * th + 2.1 + 0.6 * Math.sin(3 * th)) + 0.15 * Math.sin(21 * th + 0.7);

export function createJiknyeo() {
  const root = new Group(), upper = new Group(), inner = new Group();
  upper.position.y = YP; inner.position.y = -YP;
  upper.add(inner); root.add(upper);

  /* 저고리 */
  const surf = torsoPoint(TAB, 2.25);
  const body = new Sheet(57, 30, { wrapU: true });
  body.update((u, v, o) => {
    surf(u * TAU, v, 0, o);
    if (v > 0.8) o[1] += 0.010 * (1 - Math.cos(u * TAU)) * smooth(0.8, 1, v) * 0.5;            // 앞도련은 처지고 옆은 들린 곡선
  });
  const cJ = '#f0cf6e', cJa = '#7a2350';
  inner.add(drawn(body.geo, paint({
    color: cJ, side: DoubleSide, rim: 0.5, fragHead: NECK_GLSL,
    frag: /* glsl */ `
      ao = mix(0.70,1.0,smoothstep(1.375,1.30,vO.y));
      float arm = smoothstep(0.128,0.142,abs(vO.x))*smoothstep(1.31,1.27,vO.y)*smoothstep(1.13,1.17,vO.y);
      alb = mix(alb, vec3(${lin(cJa).map((v) => v.toFixed(4)).join()}), arm*0.92);           // 곁마기
      float front = step(0.0, vO.z);
      float seam = exp(-sq((vO.x + 0.036)/0.0022))*front*smoothstep(1.215,1.20,vO.y);
      alb *= 1.0 - 0.45*seam;
      alb = mix(alb, vec3(0.93,0.735,0.60)*0.86, neck(vUv));
      if (!gl_FrontFacing) alb *= 0.35;`,
  })));
  const jaju = () => paint({ color: cJa, side: DoubleSide, rim: 0.45, wash: 0.5 });
  const snow = () => paint({ color: '#fffaf0', side: DoubleSide, rim: 0.3, wash: 0.2 });
  const PL = [[Math.PI, 0.055], [2.2, 0.060], [1.45, 0.085], [0.80, 0.170], [0.36, 0.330], [0.02, 0.485], [-0.27, 0.615]];
  const PR = [[-Math.PI, 0.055], [-2.2, 0.060], [-1.45, 0.085], [-0.86, 0.160], [-0.50, 0.265], [-0.20, 0.375], [0.05, 0.470]];
  const wide = (v) => 0.72 + 0.34 * smooth(0.3, 0.75, v);
  inner.add(drawn(strapOn(surf, PR, 0.036, 0.0035, 0.004, 44, wide), jaju(), { width: 0.003 }));
  inner.add(drawn(strapOn(surf, PL, 0.038, 0.0075, 0.005, 44, wide), jaju(), { width: 0.003 }));
  const PLs = PL.slice(0, 6), PRs = PR.slice(0, 6);
  inner.add(new Mesh(strapOn(surf, PRs, 0.0165, 0.0085, 0.003, 44, null, 1.15), snow()));
  inner.add(new Mesh(strapOn(surf, PLs, 0.0165, 0.0135, 0.003, 44, null, -1.15), snow()));

  /* 치마 */
  const NU = 169, NV = 30;
  const skirt = new Sheet(NU, NV, { wrapU: true });
  const aF = new Float32Array(NU * NV);
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) aF[j * NU + i] = foldAt((i / (NU - 1)) * TAU);
  skirt.geo.setAttribute('aF', new BufferAttribute(aF, 1));
  const skirtMat = paint({
    color: '#cf2f3b', side: DoubleSide, rim: 0.62, wash: 1.15,
    uniforms: { uGold: { value: goldPattern() } },
    vertHead: 'attribute float aF; varying float vF;', vert: 'vF = aF;',
    fragHead: 'varying float vF;' + GOLD_GLSL,
    frag: /* glsl */ `
      float v = vUv.y;
      alb = mix(vec3(0.66,0.050,0.075), vec3(0.50,0.022,0.060), smoothstep(0.15,0.95,v));
      alb = mix(alb, vec3(0.80,0.13,0.13), smoothstep(0.35,0.95,vF)*0.55);
      float val = smoothstep(-0.52,-0.88,vF);
      alb *= 1.0 - val*mix(0.30,0.62,smoothstep(0.0,0.35,v));
      ao = mix(0.55,1.0,smoothstep(0.0,0.10,v))*(1.0-0.25*val);
      vec2 g = vec2(vUv.x*11.0, (v-0.845)/0.098);
      float band = step(0.0,g.y)*step(g.y,1.0);
      float gm = texture2D(uGold, vec2(g.x,1.0-g.y)).r*band;
      alb = mix(alb, alb*0.72, band*0.6);
      alb = gilt(alb, gm*(0.86-0.4*val), N, V, emi);
      alb = mix(alb, vec3(0.90,0.84,0.74), smoothstep(0.984,0.990,v));       // 속치마 자락
      if (!gl_FrontFacing) alb *= 0.22;`,
  });
  root.add(drawn(skirt.geo, skirtMat, { width: 0.0075 }));
  const skirtY = (v) => lerp(1.170, 0.012, v);
  const shapeF = (v) => (1 - Math.pow(1 - v, 2.35)) * smooth(-0.02, 0.17, v);
  const base = (v) => [lerp(0.126, 0.440, shapeF(v)), lerp(0.106, 0.425, shapeF(v))];
  const vOfY = (y) => clamp((1.170 - y) / (1.170 - 0.012));

  /* 신 */
  const shoeG = meshSDF((x, y, z) => {
    let d = ellipsoid(x, y, z, 0, 0.026, 0, 0.036, 0.030, 0.092);
    d = smin(d, capsule(x, y, z, 0, 0.028, 0.070, 0, 0.056, 0.112, 0.016, 0.007), 0.03);
    d = smin(d, capsule(x, y, z, 0, 0.040, -0.048, 0, 0.215, -0.085, 0.029, 0.036), 0.030);              // 버선목
    return smax(d, -(y - 0.004), 0.008);
  }, [-0.05, -0.012, -0.135], [0.05, 0.255, 0.135], 0.0075);
  const shoeMat = paint({                                                    // 당혜: 붉은 비단에 금선을 두르고 코와 뒤축에 청록을 덧댄 꽃신
    color: '#ffffff', rim: 0.45, wash: 0.5,
    frag: /* glsl */ `
      float ed = mix(0.031, 0.054, smoothstep(-0.015,-0.078,vO.z));
      float s1 = ed - vO.y, s2 = vO.z - 0.040 + (vO.y-0.04)*0.25, sd = max(s1, s2), aw = fwidth(sd)+0.0006;
      float on = smoothstep(-aw,aw,sd);
      alb = mix(vec3(0.90,0.80,0.66), vec3(0.60,0.045,0.070), on);
      float cap = max(smoothstep(0.083-aw,0.083+aw, vO.z - 0.35*abs(vO.x)), smoothstep(0.074-aw,0.074+aw, -vO.z - 0.35*abs(vO.x)*step(0.0,on-0.5)));
      alb = mix(alb, vec3(0.030,0.200,0.215), cap*on);
      float gl = max(smoothstep(0.0024+aw,0.0024-aw*0.2,abs(sd-0.0030)), on*smoothstep(0.0020+aw,0.0020-aw*0.2,abs(vO.z-0.35*abs(vO.x)-0.080)));
      alb = mix(alb, vec3(0.80,0.56,0.24), gl*0.95); emi += vec3(0.30,0.19,0.06)*gl*0.5;
      alb = mix(alb, vec3(0.82,0.72,0.56), smoothstep(0.0075+aw,0.0075-aw,vO.y));`,
  });
  const shoes = [0, 1].map(() => { const m = drawn(shoeG, shoeMat, { width: 0.004 }); root.add(m); return m; });

  /* 소매와 손 */
  const mkS = () => new Sleeve({ color: cJ, cuff: cJa, r0: 0.069, r1: 0.044, sag: 0.092, cuffAt: 0.83 });
  const SL = mkS(), SR = mkS();
  inner.add(SL.group, SR.group);
  const hg = handGeometry();
  const skin = () => paint({ color: '#fbdfc9', rim: 0.35, wash: 0.3 });
  const mkH = (mir) => { const h = drawn(hg, skin(), { width: 0.0032, color: '#2a1420' }); const w = new Group(); h.scale.set(mir * 0.86, 0.86, 0.86); w.add(h); inner.add(w); return w; };
  // 왼손(+x)은 엄지가 안쪽(-x)
  const HL = mkH(-1), HR = mkH(1);

  /* 머리 */
  const pivot = new Group(); pivot.position.set(0, 1.408, -0.022);
  const head = buildHead('f'); head.group.position.set(0, 0.118, 0.024);
  pivot.add(head.group); inner.add(pivot);

  /* 고름, 노리개, 댕기, 표대 */
  const gA = new Ribbon({ n: 22, width: 0.047, color: '#7a2350', color2: '#8a2a5c', gold: 0.0 });
  const gB = new Ribbon({ n: 22, width: 0.047, color: '#7a2350', color2: '#8a2a5c', gold: 0.0 });
  const loop = new Ribbon({ n: 22, width: 0.043, color: '#7a2350', edge: 0.5 });
  root.add(gA.mesh, gB.mesh); inner.add(loop.mesh);
  const kn = [0, 0, 0]; surf(-0.255, 0.60, 0.014, kn);
  loop.update((s, c) => {
    const a = s * TAU, x = 0.047 * (1 - Math.cos(a)), y = 0.016 * Math.sin(a) * (0.4 + 0.6 * Math.sin(a * 0.5));
    c[0] = kn[0] + x * 0.98; c[1] = kn[1] + 0.006 + y - x * 0.10; c[2] = kn[2] + 0.006 + 0.010 * Math.sin(a * 0.5) - x * x * 1.1;
  }, (s, d) => { d[0] = -0.10; d[1] = 0.86; d[2] = 0.50; });
  const knot = drawn(new SphereGeometry(0.0165, 14, 10), jaju(), { width: 0.003 });
  knot.scale.set(1.0, 1.25, 0.7); knot.position.set(kn[0], kn[1], kn[2] + 0.004); inner.add(knot);

  const nori = new Group();
  const jade = new Mesh(new TorusGeometry(0.0135, 0.0062, 8, 20), paint({ color: '#7fd0b4', rim: 1.1, wash: 0.2 }));
  nori.add(jade); root.add(nori);
  const tassel = new Sheet(17, 14, { wrapU: true });                        // 금실로 묶은 쪽빛 술
  root.add(drawn(tassel.geo, paint({
    rim: 0.55, wash: 0.4,
    frag: /* glsl */ `
      float cap = 1.0 - smoothstep(0.205,0.225,vUv.y);
      alb = mix(vec3(0.040,0.190,0.520), vec3(0.014,0.070,0.270), vUv.y);
      alb *= 0.72 + 0.60*smoothstep(-0.2,0.8,sin(vUv.x*6.2831853*9.0));
      alb = mix(alb, vec3(0.80,0.55,0.20)*(0.75+0.25*step(0.5,fract(vUv.y*22.0))), cap); emi += vec3(0.16,0.10,0.03)*cap;`,
  }), { width: 0.0026, maxPx: 2.4 }));

  const daeng = new Ribbon({ n: 26, width: 0.078, color: '#a81e30', color2: '#8c1530', gold: 0.95, goldRep: 5.0 });
  root.add(daeng.mesh);
  const scarfL = new Ribbon({ n: 54, width: 0.26, color: '#d8f0e6', color2: '#f3c9d2', alpha: 0.42, across: 9, glow: 0.10 });
  const scarfR = new Ribbon({ n: 54, width: 0.26, color: '#d8f0e6', color2: '#f3c9d2', alpha: 0.42, across: 9, glow: 0.10 });
  root.add(scarfL.mesh, scarfR.mesh);

  const S1 = V3(0.128, 1.246, -0.004), S2 = V3(-0.128, 1.246, -0.004);
  const E = V3(), W = V3(), H = V3(), dn = V3(), pole = V3(), zz = V3(), yy = V3(), xx = V3();
  const _m = new Vector3();
  const feet = [{ x: 0, z: 0, w: 1 }, { x: 0, z: 0, w: 1 }];

  /**
   * s: { t, walk, phase, flow:[x,z], lean, head:[yaw,pitch,roll], hl, hr (root 좌표 Vector3), upL, upR, polL, polR, face, lift, ground }
   */
  function update(s) {
    const { t, walk = 0, phase = 0, lean = 0 } = s;
    const [fx, fz] = s.flow || [0, 0];
    const cl = Math.cos(lean), sl = Math.sin(lean);
    const u2r = (p, o) => { const dy = p.y - YP; return o.set(p.x, YP + dy * cl - p.z * sl, dy * sl + p.z * cl); };
    const r2u = (p, o) => { const dy = p.y - YP; return o.set(p.x, YP + dy * cl + p.z * sl, -dy * sl + p.z * cl); };
    upper.rotation.x = lean;
    root.position.y = (s.y ?? 0) + walk * 0.014 * Math.abs(Math.cos(TAU * phase)) - 0.004;
    const [hy, hp, hr] = s.head || [0, 0, 0];
    pivot.rotation.set(-hp - lean * 0.55, hy, hr, 'YXZ');
    head.setFace(s.face);

    /* 치마. press: 마주 선 사람에게 닿으면 눌리는 앞자락 */
    const lim = s.press ?? 9;
    const press = (z) => (z > lim - 0.10 ? lim - 0.10 + 0.10 * Math.tanh((z - lim + 0.10) / 0.10) : z);
    const w = TAU * phase, kL = Math.max(0, Math.cos(w - 0.35)), kR = Math.max(0, -Math.cos(w - 0.35));          // 앞으로 나온 발 쪽 치맛자락이 부푼다
    const hike = s.hike ?? 0;
    skirt.update((u, v, o) => {
      const th = u * TAU, f = foldAt(th), [rx, rz] = base(v);
      const A = lerp(0.022, 0.082, smooth(0.0, 0.5, v));
      const m = 1 + A * f * (0.45 + 0.55 * smooth(0, 0.15, v)) + 0.02 * v * Math.sin(3 * th + TAU * t * 0.55);
      const sn = Math.sin(th), cs = Math.cos(th);
      let x = sn * rx * m, z = cs * rz * m + (cs < 0 ? 0.016 * smooth(0.12, 0.03, v) : 0), y = skirtY(v);                     // 뒤 말기는 저고리 도련 안으로 들인다
      const back = Math.pow(Math.max(0, -cs), 1.3);
      z -= back * 0.30 * Math.pow(v, 3.2); x *= 1 + 0.10 * back * v * v;
      const knee = (0.095 + 0.050 * hike) * walk * v * (1.15 - 0.4 * v);
      const a = th > Math.PI ? th - TAU : th;
      z += knee * (kL * Math.exp(-(a - 0.5) * (a - 0.5) / 0.22) + kR * Math.exp(-(a + 0.5) * (a + 0.5) / 0.22));
      const lag = Math.pow(v, 1.8);
      const wv = 0.018 * v * v * Math.sin(TAU * t * 0.8 - v * 3.2 + th * 2);
      x += fx * lag + wv * cs + 0.016 * walk * v * Math.sin(w); z += fz * lag * (cs > 0 ? 0.55 : 1.0) + wv * sn;
      y += 0.016 * Math.pow(v, 6) * (0.4 + Math.sin(3 * th + TAU * t * 0.6) + walk * 1.6 * Math.max(0, cs) * Math.abs(Math.sin(w)));
      if (hike) { const fr = Math.pow(Math.max(0, 0.5 + 0.5 * cs), 1.6); y += hike * fr * 0.150 * Math.pow(v, 2.2); z -= hike * fr * 0.030 * v * v; }      // 손으로 걷어 든 앞자락
      if (s.ground) y += s.ground(z) * v * v;
      z = press(z);
      if (y > YP) { const dy = y - YP, k = smooth(0, 0.22, dy), l = lean * k, c2 = Math.cos(l), s2 = Math.sin(l); const y2 = YP + dy * c2 - z * s2; z = dy * s2 + z * c2; y = y2; }
      o[0] = x; o[1] = y; o[2] = z;
    });
    const front = (y, x) => { const [rx, rz] = base(vOfY(y)); const q = clamp(1 - (x / rx) ** 2, 0.05); return press(rz * 1.075 * Math.sqrt(q)); };

    shoes.forEach((m, i) => {
      const p = phase + i * 0.5, q = p - Math.floor(p), st = q < 0.6;
      const z = st ? 0.3225 * (0.5 - q / 0.6) * 2 : 0.3225 * (-1 + 2 * smooth(0, 1, (q - 0.6) / 0.4));       // 디딘 발은 땅에 붙어 미끄러지지 않는다
      m.position.set((i ? -1 : 1) * 0.075, (st ? 0 : 0.045 * Math.sin(Math.PI * (q - 0.6) / 0.4)) * walk, press(0.250 - walk * (0.050 + 0.045 * hike) + z * walk * 0.8) - (s.press ? 0.06 : 0));
      if (s.ground) m.position.y += s.ground(m.position.z);
      m.rotation.x = st ? 0 : -0.25 * walk;
      feet[i].z = m.position.z - 0.05; feet[i].x = m.position.x; feet[i].w = st ? smooth(0, 0.08, q) * smooth(0.6, 0.5, q) : 0; feet[i].q = st ? q / 0.6 : 1; feet[i].glow = walk;
      if (walk < 0.05) feet[i].w = 1;
    });

    /* 팔 */
    const arm = (S, target, sleeve, hand, up, pol, side) => {
      r2u(target, H);
      pole.copy(pol);
      solveArm(S, H, 0.238, 0.236, pole, E, W);
      dn.set(0, -cl, sl);
      sleeve.update(S, E, W, dn);
      zz.copy(W).sub(E).normalize();
      if (s.handDir) zz.lerp(s.handDir[side], s.handDir.k).normalize();
      yy.copy(up).addScaledVector(zz, -up.dot(zz)).normalize();
      xx.crossVectors(yy, zz);
      hand.matrixAutoUpdate = false;
      hand.matrix.makeBasis(xx, yy, zz).setPosition(W.x + zz.x * 0.010, W.y + zz.y * 0.010, W.z + zz.z * 0.010);
    };
    arm(S1, s.hl, SL, HL, s.upL, s.polL, 0);
    arm(S2, s.hr, SR, HR, s.upR, s.polR, 1);

    /* 고름 두 가닥 */
    u2r(_m.set(kn[0], kn[1] - 0.010, kn[2] + 0.008), _m);
    const kx = _m.x, ky = _m.y, kz = _m.z;
    const tail = (rb, L, ph, dx) => rb.update((q, c) => {
      const y = ky - L * q, wv = Math.sin(TAU * (t * 0.62 - q * 0.9) + ph) * q;
      const x = kx + dx * q + 0.020 * wv + fx * 0.9 * q * q;
      c[0] = x; c[1] = y + 0.12 * q * q * Math.max(0, Math.abs(fz)) * 1.2;
      c[2] = Math.max(kz, front(y, x) + fz * Math.pow(vOfY(y), 1.8) * 0.55 + 0.014) + 0.006 * wv + walk * 0.02 * q * Math.abs(Math.sin(w));
    }, (q, d) => { const a = 0.35 * Math.sin(TAU * (t * 0.5 - q * 0.7) + ph) * q; d[0] = Math.cos(a); d[1] = 0; d[2] = -Math.sin(a) - 0.10; }, (q) => 0.62 + 0.38 * smooth(0, 0.25, q));
    tail(gA, 0.60, 0.3, 0.050); tail(gB, 0.52, 1.9, -0.030);
    const ny = ky - 0.150, nx = kx + 0.070;
    nori.position.set(nx, ny, Math.max(kz, front(ny, nx) + 0.018));
    let row = -1, tx = 0, ty = 0, tz = 0, tr = 0;
    tassel.update((u, q, o, i, j) => {
      if (j !== row) {
        row = j; ty = ny - 0.016 - 0.160 * q; tx = nx + 0.012 * q * Math.sin(TAU * t * 0.7) + fx * q * q;
        tr = q < 0.21 ? 0.0046 + 0.0050 * Math.sin((q / 0.21) * 2.6) : lerp(0.0086, 0.0150, smooth(0.21, 0.95, q));
        tz = Math.max(kz, front(ty, nx) + 0.008 + tr) + fz * 0.25 * q;
      }
      const a = u * TAU; o[0] = tx + Math.sin(a) * tr; o[1] = ty; o[2] = tz + Math.cos(a) * tr;
    });

    /* 도투락댕기 */
    pivot.updateMatrix(); head.group.updateMatrix();
    _m.set(0, -0.070, -0.172).applyMatrix4(head.group.matrix).applyMatrix4(pivot.matrix); u2r(_m, _m);
    const bx = _m.x, by = _m.y, bz = _m.z, LD = 0.82;
    daeng.update((q, c) => {
      const y = by - LD * q, wv = Math.sin(TAU * (t * 0.55 - q * 0.8)) * q;
      const back = -(y > 1.15 ? 0.118 + 0.03 * smooth(1.3, 1.15, y) : base(vOfY(y))[1] * 1.08 + 0.30 * Math.pow(vOfY(y), 3.2)) - 0.012;
      c[0] = bx + 0.030 * wv + fx * 1.4 * q * q; c[1] = y - fz * 0.30 * q * q;
      c[2] = Math.min(lerp(bz, back, smooth(0, 0.35, q)), back) + fz * 1.5 * q * q + 0.012 * wv - 0.004;
    }, (q, d) => { const a = 0.4 * Math.sin(TAU * (t * 0.45 - q * 0.6)) * q + (s.twist ?? 0) * (0.7 + 0.3 * smooth(0.02, 0.30, q)); d[0] = Math.cos(a); d[1] = 0; d[2] = Math.sin(a); }, (q) => 0.55 + 0.45 * smooth(0, 0.12, q));

    /* 표대: 어깨 뒤에서 흘러나와 두 갈래로 나부낀다 */
    const lift = s.lift ?? 0.3, spread = s.spread ?? 1;
    u2r(_m.set(0, 1.205, -0.045), _m);
    const sx = _m.x, sy = _m.y, sz = _m.z;
    const scarf = (rb, sd) => rb.update((k, c) => {
      const L = 1.95 * k, p1 = TAU * (t * 0.36 - k * 0.95) + sd * 1.1, p2 = TAU * (t * 0.27 - k * 0.7) + sd * 2.3;
      c[0] = sx + sd * (0.040 + spread * (0.31 * Math.pow(k, 0.9) + 0.12 * k * Math.sin(p2))) + fx * 2.6 * k * k;
      c[1] = sy - 0.050 * smooth(0, 0.10, k) - 0.54 * k * (1 - lift) + lift * 0.62 * Math.pow(k, 1.25) + 0.17 * k * Math.sin(p1);
      c[2] = sz - 0.10 * smooth(0, 0.10, k) - L * (0.42 + 0.30 * lift) + fz * 1.7 * k + 0.12 * k * Math.cos(p2);
    }, (q, d) => {
      const a = 0.85 + 0.75 * Math.sin(TAU * (q * 0.95 - t * 0.31) + sd), k = smooth(0.0, 0.3, q);
      d[0] = sd * Math.cos(a) * 0.55 * k; d[1] = Math.sin(a) * lerp(0.9, 1, k); d[2] = -Math.cos(a) * 0.35 * k;
    }, (q) => 0.22 + 0.78 * smooth(0.02, 0.42, q));
    scarf(scarfL, 1); scarf(scarfR, -1);
  }
  return { root, update, feet };
}
