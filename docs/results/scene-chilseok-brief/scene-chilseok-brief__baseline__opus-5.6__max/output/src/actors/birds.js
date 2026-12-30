// 까치와 까마귀: 깃 하나하나를 붙여 만든 몸, 오작교 자리와 날아드는 길
import {
  InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage, Matrix4, Quaternion, Vector3, Vector4, Group, ConeGeometry, SphereGeometry,
} from 'three';
import { paint, DoubleSide } from '../core/paint.js';
import { Bin } from '../core/geo.js';
import { meshSDF, ellipsoid, sphere, capsule, smin } from '../core/sdf.js';
import { lin, mix3 } from '../core/palette.js';
import { rng, TAU, clamp, lerp, smooth } from '../core/util.js';

const BLACK = [0.0085, 0.0110, 0.0260];
export const WAVE = { uWave: { value: -10 }, uWaveAmp: { value: 0 }, uStep: { value: [0, 1, 2, 3].map(() => new Vector4(0, 0, 0, 0)) } };
const WHITE = lin('#f7f1e2');

function feather(bin, x, z, ang, len, w, y, colf, tip = 0.5) {
  // ang: +x에서 -z(뒤) 쪽으로 돌린 각. 잎 모양 깃 한 장
  const dx = Math.cos(ang), dz = -Math.sin(ang), px = -dz, pz = dx;
  const rows = 6, ids = [];
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const wd = w * (t < tip ? 0.62 + 0.38 * (t / tip) : Math.sqrt(Math.max(0.0, 1 - Math.pow((t - tip) / (1 - tip), 2.4))) + 0.03);
    const row = [];
    for (const s of [-1, 1]) {
      row.push(bin.vert({
        position: [x + dx * len * t + px * wd * s, y - 0.004 * t * t, z + dz * len * t + pz * wd * s],
        normal: [px * s * 0.22, 1, pz * s * 0.22], uv: [s, t], color: colf(t, s), aK: 1,
      }));
    }
    ids.push(row);
  }
  for (let i = 0; i < rows - 1; i++) bin.quad(ids[i][0], ids[i][1], ids[i + 1][1], ids[i + 1][0]);
}

function birdGeometry(magpie) {
  const bin = new Bin({ position: 3, normal: 3, uv: 2, color: 3, aW: 1, aK: 1 });
  const hb = magpie ? 1 : 1.14;                                 // 까마귀는 몸이 더 굵다
  const body = (x, y, z) => {
    let d = ellipsoid(x, y, z, 0, 0.000, 0.000, 0.061 * hb, 0.057 * hb, 0.140);
    d = smin(d, capsule(x, y, z, 0, 0.006, 0.055, 0, 0.040, 0.148, 0.054 * hb, 0.041 * hb), 0.085);
    d = smin(d, sphere(x, y, z, 0, 0.046, 0.160, 0.0425 * hb), 0.045);
    d = smin(d, ellipsoid(x, y, z, 0, 0.008, -0.135, 0.036, 0.024, 0.085), 0.085);
    return d;
  };
  const paintBody = (x, y, z, nx, ny) => {
    let c = BLACK;
    if (magpie) {
      const belly = clamp((-ny - 0.05) * 2.4) * clamp((0.075 - z) * 18) * clamp((z + 0.135) * 16);
      const flank = clamp((Math.abs(x) - 0.030) * 40) * clamp((0.030 - y) * 40) * clamp((0.060 - z) * 18) * clamp((z + 0.10) * 18);
      const scap = clamp((Math.abs(x) - 0.026) * 60) * clamp((y - 0.018) * 60) * clamp(1.15 - Math.abs(z - 0.012) / 0.052);
      c = mix3(c, WHITE, clamp(Math.max(belly, flank, scap)));
    } else c = [0.0070, 0.0078, 0.0190];
    return c;
  };
  const b = meshSDF(body, [-0.1, -0.09, -0.245], [0.1, 0.12, 0.235], 0.0138, paintBody);
  bin.add(b, null, (o) => ({ uv: [o.position[0] * 9, o.position[2] * 9], aW: 0, aK: 0 }));
  // 부리와 눈
  const bk = new ConeGeometry(magpie ? 0.0165 : 0.021, magpie ? 0.075 : 0.092, 6, 1);
  const m = new Matrix4().makeRotationX(Math.PI / 2 + 0.16).setPosition(0, 0.040, 0.160 + (magpie ? 0.068 : 0.080));
  bin.add(bk, m, { color: [0.03, 0.035, 0.06], aW: 0, aK: 4 });
  for (const s of [-1, 1]) {                                    // 민화 까치처럼 동그란 눈
    const d = new Vector3(s * 0.80, 0.34, 0.50).normalize(), R = 0.0425 * hb - 0.0015;
    bin.add(new SphereGeometry(0.0118, 9, 7), new Matrix4().makeTranslation(d.x * R, 0.046 + d.y * R, 0.160 + d.z * R),
      (o) => ({ color: magpie ? [1.0, 0.84, 0.50] : [0.86, 0.90, 1.0], uv: [o.normal[0] * d.x + o.normal[1] * d.y + o.normal[2] * d.z, 0], aW: 0, aK: 2 }));
  }
  // 꼬리: 까치는 길게 층지고, 까마귀는 짧은 부채꼴
  const gloss = (t) => (magpie ? mix3([0.010, 0.045, 0.075], [0.016, 0.105, 0.120], t) : mix3([0.012, 0.016, 0.040], [0.028, 0.030, 0.085], t));
  const nT = 7;
  for (let i = 0; i < nT; i++) {
    const k = (i - (nT - 1) / 2) / ((nT - 1) / 2), ak = Math.abs(k);
    const len = magpie ? lerp(0.40, 0.20, Math.pow(ak, 0.8)) : lerp(0.205, 0.185, ak);
    const ang = Math.PI / 2 - k * (magpie ? 0.20 : 0.36);
    feather(bin, k * 0.016, -0.165, ang, len, magpie ? 0.0175 : 0.024, 0.012 - ak * 0.006, (t) => gloss(t), 0.72);
  }
  // 날개
  const X0 = 0.040, Y0 = 0.030;
  const S = [0.040, 0.060], E = [0.135, 0.022], Wr = [0.236, 0.082], Hn = [0.312, 0.060];
  const prim = (t, s, i) => {
    const base = magpie ? [0.012, 0.040, 0.075] : [0.013, 0.017, 0.045];
    if (magpie) {                                               // 까치 첫째날개깃의 흰 무늬
      const w = clamp((t - 0.14) * 8) * clamp((0.86 - t) * 8) * (s > 0 ? 1 : 0.35) * (i < 7 ? 1 : 0);
      return mix3(base, WHITE, w * 0.92);
    }
    return mix3(base, [0.03, 0.035, 0.10], t * 0.7);
  };
  for (const s of [1, -1]) {
    const st = bin.count;
    const F = (x, z, ang, len, w, y, cf, tip) => feather(bin, x, z, ang, len, w, y, cf, tip);
    const nP = 9;
    for (let i = nP - 1; i >= 0; i--) {
      const u = i / (nP - 1);
      const L = [0.200, 0.222, 0.230, 0.228, 0.220, 0.208, 0.196, 0.186, 0.180][i] * (magpie ? 0.94 : 1.10);
      F(lerp(Hn[0], Wr[0], u), lerp(Hn[1], Wr[1] - 0.02, u), lerp(0.02, 1.36, Math.pow(u, 0.92)), L, magpie ? 0.0175 : 0.0195, Y0 - 0.0012 * (nP - i), (t, q) => prim(t, q, i), 0.60);
    }
    const nS = 8;
    for (let i = 0; i < nS; i++) {
      const u = i / (nS - 1);
      F(lerp(Wr[0] - 0.012, E[0] - 0.05, u), lerp(Wr[1] - 0.030, E[1] + 0.012, u), lerp(1.42, 1.66, u), (magpie ? 0.160 : 0.176) * lerp(1.04, 0.94, u), 0.0205, Y0 + 0.0014 * i, (t) => gloss(t), 0.70);
    }
    // 덮깃: 앞전에서 뒤로 두 겹
    for (let layer = 0; layer < 2; layer++) {
      const nu = 25, nv = 4, nF = layer ? 10 : 8, y = Y0 + 0.008 + layer * 0.004, depth = layer ? 0.046 : 0.084;
      const grid = [];
      for (let j = 0; j < nv; j++) {
        const row = [];
        for (let i = 0; i < nu; i++) {
          const u = i / (nu - 1), v = j / (nv - 1);
          const lx = u < 0.62 ? lerp(S[0], Wr[0], u / 0.62) : lerp(Wr[0], Hn[0], (u - 0.62) / 0.38);
          const lz = u < 0.62 ? lerp(S[1], Wr[1], u / 0.62) + 0.010 * Math.sin((u / 0.62) * Math.PI) : lerp(Wr[1], Hn[1], (u - 0.62) / 0.38);
          const d = depth * (1 - 0.45 * u) * v * (0.86 + 0.22 * Math.sqrt(Math.abs(Math.sin(u * Math.PI * nF))) * v);
          const white = magpie ? clamp(1.2 - u * 5.2) * (layer ? 1 : 0.7) : 0;
          row.push(bin.vert({
            position: [lx, y - 0.010 * v * v - (v === 0 ? 0.011 : 0), lz + 0.004 - d], normal: [0, 1, v === 0 ? 0.9 : -0.25],
            uv: [u * nF, v], aK: 3,
            color: mix3(magpie ? [0.012, 0.026, 0.056] : [0.012, 0.015, 0.038], WHITE, white),
          }));
        }
        grid.push(row);
      }
      for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) bin.quad(grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]);
    }
    if (s < 0) {
      for (let v = st; v < bin.count; v++) { bin.data.position[v * 3] *= -1; bin.data.normal[v * 3] *= -1; }
    }
    for (let v = st; v < bin.count; v++) {
      const px = bin.data.position[v * 3];
      bin.data.aW[v] = s * Math.max(0.0001, Math.abs(px) - X0);
    }
  }
  return bin.build();
}

const FLAP_HEAD = /* glsl */ `attribute float aW, aK; attribute vec3 iF; varying float vK; varying vec2 vF;`;
const FLAP = /* glsl */ `
  vK = aK; vF = uv;
  if (aW != 0.0) {
    float sg = sign(aW), r = abs(aW), b1 = 0.175;
    float a1 = iF.x, a2 = iF.y;
    float t = smoothstep(b1-0.05, b1+0.05, r), yo = p.y - 0.030;
    vec2 pi = vec2(cos(a1)*r - sin(a1)*yo, sin(a1)*r + cos(a1)*yo);
    float a3 = a1 + a2*(1.0+0.6*smoothstep(b1,0.45,r));
    vec2 po = vec2(cos(a1)*b1, sin(a1)*b1) + vec2(cos(a3)*(r-b1) - sin(a3)*yo, sin(a3)*(r-b1) + cos(a3)*yo);
    vec2 q = mix(pi, po, t);
    p.x = sg*(0.040 + q.x); p.y = 0.030 + q.y;
    p.z -= iF.z*r*r*1.5;
    float an = mix(a1, a3, t); float nx = n.x*sg;
    n = vec3(sg*(cos(an)*nx - sin(an)*n.y), sin(an)*nx + cos(an)*n.y, n.z);
  }`;

function birdMaterial(magpie) {
  return paint({
    vcol: true, side: DoubleSide, rim: 0.42, wash: 0.35, uniforms: WAVE, vertHead: FLAP_HEAD, vert: FLAP,
    fragHead: 'varying float vK; varying vec2 vF; uniform float uWave, uWaveAmp; uniform vec4 uStep[4];',
    frag: /* glsl */ `
      float nv = abs(dot(N,V)), fr0 = sq(1.0-nv), ln = 0.0, sil = 0.0, wk = 0.0;
      vec3 line = ${magpie ? 'vec3(0.22,0.46,0.56)' : 'vec3(0.24,0.31,0.56)'};
      if (vK < 0.5 || vK > 3.5) {
        // 몸통: 비늘처럼 포갠 잔깃. 가까이서만 보이고 멀어지면 스러진다
        vec2 q = vec2(atan(vO.x, vO.y-0.010)*2.7056, -vO.z*50.0 - 7.0*smoothstep(0.06,0.20,vO.z));
        float r0 = floor(q.y), f = q.y-r0;
        float xa = fract(q.x+0.5*mod(r0+1.0,2.0))-0.5, xb = fract(q.x+0.5*mod(r0,2.0))-0.5;
        float ra = length(vec2(xa, f+1.0)*vec2(1.92,0.72)), rb = length(vec2(xb, f)*vec2(1.92,0.72));
        float rho = ra < 1.0 ? ra : min(rb,1.0), cx = ra < 1.0 ? xa : xb;
        float px = max(fwidth(vO.z), max(fwidth(vO.x), fwidth(vO.y)))*55.0, fine = (1.0-smoothstep(0.06,0.34,px))*step(vK,0.5);
        ${magpie ? 'wk = clamp((vC.g-0.03)/0.80,0.0,1.0); wk = smoothstep(0.47,0.53, wk + (rho-0.62)*0.34*fine); alb = mix(vec3(0.0085,0.0110,0.0260), vec3(0.93,0.87,0.75), wk);' : ''}
        ln = max(smoothstep(0.90-0.14*min(px,1.0),1.0,rho), smoothstep(0.045,0.012,abs(cx))*smoothstep(0.92,0.62,rho)*0.55)*fine;
        alb *= mix(1.0, 0.80+0.30*rho, fine);
        alb = mix(alb, mix(line*0.62, vec3(0.26,0.32,0.46), wk), ln*mix(0.27,0.24,wk));
        sil = smoothstep(0.40,0.12,nv)*(1.0-0.55*wk);
      }
      float dk = 1.0 - smoothstep(0.10, 0.45, alb.g);            // 검은 깃인지
      vec3 sheen = ${magpie ? 'vec3(0.020,0.100,0.130)' : 'vec3(0.030,0.045,0.130)'};
      alb += sheen*dk*(0.10 + 0.60*fr0);
      if (vK > 0.5 && vK < 1.5) {                                // 깃: 가장자리와 깃대를 세필로
        float e = smoothstep(0.80,0.95,abs(vF.x)) * smoothstep(0.02,0.25,vF.y);
        e = max(e, smoothstep(0.93,1.0,vF.y));
        float shaft = 1.0 - smoothstep(0.02,0.07+fwidth(vF.x),abs(vF.x));
        float barb = smoothstep(0.55,1.0,sin((vF.y*34.0 + abs(vF.x)*9.0)))*0.12;
        alb = mix(alb, mix(line, vec3(0.10,0.13,0.24), 1.0-dk), (e*0.62 + shaft*0.26 + barb*dk)*mix(0.40,1.0,dk));
        ln = max(e, shaft*0.55);
      } else if (vK > 2.5 && vK < 3.5) {                         // 덮깃
        ${magpie ? 'float wc = smoothstep(0.42,0.56,(vC.g-0.03)/0.80); alb = mix(vec3(0.012,0.026,0.056), vec3(0.93,0.87,0.75), wc); dk = 1.0-wc;' : ''}
        float u0 = abs(fract(vF.x)-0.5)*2.0, uw = fwidth(vF.x)*2.0;                               // 0 깃대, 1 깃과 깃 사이
        float sc = max(smoothstep(0.88-uw,1.0,u0)*smoothstep(0.25,0.7,vF.y), smoothstep(0.90,1.0,vF.y));
        sc = max(sc, smoothstep(0.10+uw,0.03,u0)*0.45*smoothstep(0.15,0.4,vF.y))*(1.0-smoothstep(0.5,1.4,uw));
        alb *= mix(1.25, 0.80, u0*smoothstep(0.2,0.8,vF.y));
        alb = mix(alb, ${magpie ? 'vec3(0.20,0.38,0.48)' : 'vec3(0.20,0.24,0.46)'}, sc*0.55*dk);
        ln = sc*0.7;
      } else if (vK > 1.5 && vK < 2.5) {                         // 눈
        float pu = smoothstep(0.66,0.74,vF.x);
        alb = mix(vC*0.55, vec3(0.004), pu); emi = vC*0.34*(1.0-pu) + vec3(0.9)*smoothstep(0.985,0.995,dot(N,normalize(V+vec3(0.1,0.5,0.2))))*pu;
      }
      emi += vec3(0.70,0.47,0.19)*sil*0.50;                                       // 검은 등을 가르는 금니 윤곽
      float wv = exp(-sq((abs(vP.x)-uWave)/1.25))*uWaveAmp*exp(-sq(sq(vP.z/1.7)));   // 다리가 다 이어지는 순간 번지는 금빛
      for (int i = 0; i < 4; i++) { float d = length(vP.xz-uStep[i].xy)-uStep[i].z; wv += uStep[i].w*(exp(-d*d*60.0)*0.75 + exp(-sq(d+uStep[i].z)*26.0)*0.55); }   // 발 디딘 자리의 잔물결
      emi += vec3(1.0,0.66,0.25)*wv*(ln*0.62 + sil*1.6 + fr0*0.42*step(vK,0.5) + (1.0-dk)*0.26 + 0.030);
    `,
  });
}

/* ─────────────  오작교  ───────────── */

export const BRIDGE = { L: 9.0, H: 2.35 };
/** 다리 등마루 높이. 사람은 이 위를 걷는다 */
export const bridgeY = (x) => BRIDGE.H * (1 - Math.pow(Math.min(1, Math.abs(x) / BRIDGE.L), 2.15));
const slope = (x) => (bridgeY(x + 0.02) - bridgeY(x - 0.02)) / 0.04;

const T_OPEN = 2.7, T_LAST = 9.60;

export function createBirds() {
  const r = rng(4242);
  const list = [];
  const addRow = (x, layer, cols, gap, off) => {
    for (let c = 0; c < cols; c++) {
      const z = (c - (cols - 1) / 2) * gap + off;
      const side = x < 0 ? -1 : 1;
      const edge = Math.abs(z) > ((cols - 1) / 2) * gap * 0.75;
      list.push({ x: x + r.range(-0.05, 0.05), z: z + r.range(-0.04, 0.04), layer, side, edge });
    }
  };
  // 윗면 (사람이 딛는 등), 아래로 갈수록 성글게. 물가 쪽은 두툼한 홍예
  let row = 0;
  for (let x = -BRIDGE.L + 0.1; x <= BRIDGE.L; x += 0.365, row++) addRow(x, 0, 4, 0.60, row % 2 ? 0.15 : -0.15);
  for (let x = -BRIDGE.L + 0.2; x <= BRIDGE.L; x += 0.47, row++) addRow(x, 1, 3, 0.66, row % 2 ? 0.2 : -0.2);
  for (let x = -BRIDGE.L + 0.1; x <= BRIDGE.L; x += 0.56, row++) if (Math.abs(x) > 3.4) addRow(x, 2, 3, 0.62, row % 2 ? 0.15 : -0.15);
  for (let x = -BRIDGE.L + 0.1; x <= BRIDGE.L; x += 0.60, row++) if (Math.abs(x) > 6.2) addRow(x, 3, 2, 0.7, row % 2 ? 0.2 : -0.2);

  const V = (x, y, z) => new Vector3(x, y, z);
  for (const b of list) {
    b.magpie = r() < 0.55;
    const s = b.side, sl = slope(b.x);
    b.size = r.range(1.24, 1.42) * (b.magpie ? 1 : 1.03);
    const drop = [0, 0.17, 0.36, 0.58][b.layer];
    b.slot = V(b.x, bridgeY(b.x) - 0.10 * b.size - drop + (b.layer ? r.range(-0.05, 0.05) : 0), b.z);
    b.yaw = (s < 0 ? Math.PI / 2 : -Math.PI / 2) + r.range(-0.20, 0.20) * (b.layer ? 2 : 1) + (b.edge ? -s * Math.sign(b.z) * -0.16 : 0);
    b.pitch = -s * sl * 0.85 + 0.10 + r.range(-0.05, 0.05);                 // 다리 기울기에 맞춰 고개를 든다
    b.pitch = Math.atan(-s * sl) + 0.09 + r.range(-0.05, 0.05);
    const u = 1 - Math.abs(b.x) / BRIDGE.L;
    b.land = lerp(T_OPEN, T_LAST, Math.pow(u, 0.82)) + r.range(-0.30, 0.18) - b.layer * 0.28;
    if (Math.abs(b.x) < 0.3 && b.layer === 0) b.land = T_LAST + r.range(-0.12, 0.15);
    b.dur = Math.max(1.1, Math.min(r.range(4.0, 5.4), b.land - 0.45));
    b.ph = r(); b.freq = r.range(2.3, 3.1);
    // 길: 먼 하늘 → 강 위 → 자리 뒤쪽 위 → 자리
    const back = r() < 0.42;                                                  // 카메라 뒤쪽에서 오는 무리
    const j = (k) => r.gauss() * k;
    const P = [];
    if (back) {
      P.push(V(s * r.range(6, 15) + j(1.5), r.range(5, 9), r.range(31, 38)));
      P.push(V(s * r.range(5, 11) + j(1.2), r.range(4.5, 8), r.range(12, 17)));
      P.push(V(lerp(b.x, s * 7, 0.5) + j(1.0), r.range(4.2, 6.8), r.range(4, 7)));
    } else {
      P.push(V(s * r.range(30, 40), r.range(10, 17), r.range(-44, -26)));
      P.push(V(s * r.range(17, 24) + j(1.5), r.range(7, 12), r.range(-22, -10)));
      P.push(V(lerp(b.x, s * 11, 0.62) + j(1.1), r.range(4.6, 7.8), r.range(-9, 1)));
    }
    P.push(b.slot.clone().add(V(s * r.range(1.5, 2.4), r.range(0.8, 1.5) - (b.layer ? 0.9 : 0), j(0.35))));
    P.push(b.slot.clone());
    b.path = P;
    // 두 사람을 가까이 잡는 컷에서는 모두 강 저편에서 날아든다
    b.far = back ? [V(P[0].x * 1.6, P[0].y + 4, -34), V(P[1].x * 1.2, P[1].y + 0.5, -15 - r() * 4), V(P[2].x, P[2].y - 0.8, -5.5 + j(0.8)), P[3], P[4]] : P;
  }
  // 다리 둘레를 맴도는 새
  const loose = [];
  for (let i = 0; i < 46; i++) {
    const s = r() < 0.5 ? -1 : 1;
    loose.push({
      free: true, magpie: r() < 0.55, size: r.range(1.15, 1.45), ph: r(), freq: r.range(2.2, 3.0), side: s,
      cx: r.range(-2.5, 2.5), cy: r.range(2.4, 5.4), cz: r.range(-4.5, -1), rx: r.range(8, 14), rz: r.range(5, 11), ry: r.range(0.4, 1.4),
      laps: r() < 0.6 ? 2 : 3, dir: s, join: r.range(4.6, 9.5), from: V(s * r.range(30, 42), r.range(9, 16), r.range(-40, -20)),
      k: i / 46 + r.range(-0.006, 0.006), g: [clamp(r.gauss(), -1.8, 1.8), clamp(r.gauss(), -1.8, 1.8), clamp(r.gauss(), -1.8, 1.8)], u: (i * 0.618034) % 1,
    });
  }
  const all = [...list, ...loose];
  const mags = all.filter((b) => b.magpie), crows = all.filter((b) => !b.magpie);
  const group = new Group();
  const make = (arr, magpie) => {
    const g = birdGeometry(magpie);
    const iF = new InstancedBufferAttribute(new Float32Array(arr.length * 3), 3).setUsage(DynamicDrawUsage);
    g.setAttribute('iF', iF);
    const mesh = new InstancedMesh(g, birdMaterial(magpie), arr.length);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.frustumCulled = false;
    group.add(mesh);
    return { arr, mesh, iF };
  };
  const sets = [make(mags, true), make(crows, false)];

  // 균일 캣멀롬
  const cr = (P, u, out) => {
    const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
    const t2 = t * t, t3 = t2 * t;
    for (const k of ['x', 'y', 'z'])
      out[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
    return out;
  };
  const progress = (b, t) => {
    const u = (t - (b.land - b.dur)) / b.dur;
    return u >= 1 ? 1 : u <= 0 ? u * 0.0 : 1 - Math.pow(1 - u, 1.45);      // 내려앉으며 느려진다
  };
  const p0 = new Vector3(), p1 = new Vector3(), dir = new Vector3(), p2 = new Vector3(), d2 = new Vector3();
  const Q = new Quaternion(), Qs = new Quaternion(), M = new Matrix4(), S = new Vector3(), E = new Vector3();
  const qy = new Quaternion(), qx = new Quaternion(), qz = new Quaternion();
  const AX = new Vector3(1, 0, 0), AY = new Vector3(0, 1, 0), AZ = new Vector3(0, 0, 1);
  const pose = (yaw, pitch, roll, out) => out.copy(qy.setFromAxisAngle(AY, yaw)).multiply(qx.setFromAxisAngle(AX, -pitch)).multiply(qz.setFromAxisAngle(AZ, roll));

  /* 컷이 바뀌면 자유로이 나는 새들의 길도 새로 짠다 */
  const STREAM = {
    1: { P: [V(-27, 6.4, -9.5), V(-16, 4.0, -5.2), V(-7.5, 3.0, -3.4), V(3, 3.3, -2.2)], w: [1.1, 0.50, 1.25], t0: 3.9, lead: 1.0, span: 2.9, dur: 2.5 },
    2: { P: [V(35, 8.6, -9.5), V(22, 5.3, -8.0), V(12, 3.7, -6.6), V(1, 3.2, -4.4)], w: [1.4, 0.55, 1.3], t0: 5.9, lead: 1.4, span: 3.1, dur: 2.7 },
  };
  const freeAt = (b, tt, shot, o) => {
    const st = STREAM[shot];
    if (st) {                                                                 // 머리 위로 흘러가는 무리
      const u = (tt - st.t0 + st.lead - b.u * st.span) / st.dur + 0.25;
      if (u > 1) o.copy(st.P[3]).addScaledVector(p2.copy(st.P[3]).sub(st.P[2]), (u - 1) * 3);
      else if (u < 0) o.copy(st.P[0]).addScaledVector(p2.copy(st.P[1]).sub(st.P[0]), u * 3);
      else cr(st.P, u, o);
      o.x += b.g[0] * st.w[0]; o.y += b.g[1] * st.w[1] + 0.12 * Math.sin(tt * 2.1 + b.ph * 20); o.z += b.g[2] * st.w[2];
      return o;
    }
    if (shot >= 5) {                                                          // 두 사람 위로 둥글게 도는 고리
      const th = TAU * (b.k + 3 * (tt / 20)), R = 4.5 + b.g[0] * 0.42, Y = shot === 6 ? 9.5 : 6.35 - 1.1 * smooth(18.9, 19.9, tt);
      o.set(Math.cos(th) * R, Y + Math.sin(th) * R * 0.26 + b.g[1] * 0.26 + 0.14 * Math.sin(th * 3 + b.ph * 9), -0.6 + Math.sin(th) * R);
      return o;
    }
    const th = TAU * (b.ph + b.dir * b.laps * (tt / 20)), k = smooth(b.join - 4.0, b.join, tt);
    o.set(b.cx + Math.cos(th) * b.rx, b.cy + Math.sin(th * 2 + b.ph * 9) * b.ry, b.cz + Math.sin(th) * b.rz);
    if (shot === 3) { const d = o.z + 2.5; o.z = -2.5 - Math.sqrt(d * d + 2.5); }                 // 다리가 이어지는 모습을 가리지 않게 뒤로만 난다
    return k < 1 ? o.lerp(p2.copy(b.from), Math.pow(1 - k, 1.3)) : o;
  };

  let keep = [];
  const shove = (o, k) => {
    for (const [x, y0, y1, z, r0] of keep) {
      const dx = o.x - x, dz = o.z - z, dy = o.y < y0 ? o.y - y0 : o.y > y1 ? o.y - y1 : 0, d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4;
      if (d < r0) { const m = ((r0 - d) / d) * k; o.x += dx * m; o.y += dy * m + (r0 - d) * 0.35 * k; o.z += dz * m; }
    }
    return o;
  };

  /** feet: [{x,z,w}] 발 디딘 자리. shot: 몇 번째 컷인지. away: 비켜 날 자리 [x, y0, y1, z, 반지름] */
  function update(t, feet = [], shot = 0, away = []) {
    keep = away;
    const calm = shot === 4 ? 0.42 : shot === 6 ? 0.6 : 1;                     // 가까이 보이는 컷에서는 등을 내준 새들이 숨 쉬듯 천천히 날개를 고른다
    WAVE.uStep.value.forEach((v, i) => { const f = feet[i]; f ? v.set(f.x, f.z, 0.10 + 0.85 * f.q, f.glow * Math.pow(1 - f.q, 1.5)) : v.set(0, 0, 0, 0); });
    for (const { arr, mesh, iF } of sets) {
      for (let i = 0; i < arr.length; i++) {
        const b = arr[i];
        let flap = 1, a1, a2, sweep = 0, dip = 0, show = 1;
        const cyc = TAU * (b.freq * (b.free ? 1 : calm) * t + b.ph * 7);
        if (b.free) {
          shove(freeAt(b, t, shot, p0), 1); shove(freeAt(b, t + 0.05, shot, p1), 1); shove(freeAt(b, t + 0.35, shot, dir), 1);
          dir.sub(p1); d2.copy(p1).sub(p0);
          const yaw = Math.atan2(d2.x, d2.z), yaw2 = Math.atan2(dir.x, dir.z);
          const turn = Math.atan2(Math.sin(yaw2 - yaw), Math.cos(yaw2 - yaw));
          pose(yaw, Math.atan2(d2.y, Math.hypot(d2.x, d2.z)), clamp(-turn * 1.6, -0.9, 0.9), Q);
          if (shot === 0) show = smooth(0, 0.6, t - Math.max(1.7, b.join - 4.0));
          flap = 0.35 + 0.65 * smooth(-0.35, 0.35, Math.sin(TAU * (t * 0.31 + b.ph * 5)));
          a1 = 0.16 + flap * 0.72 * Math.sin(cyc); a2 = -0.05 + flap * 0.42 * Math.sin(cyc - 1.0);
          p0.y -= 0.03 * flap * Math.sin(cyc);
        } else {
          const u = progress(b, t);
          show = smooth(0, 0.35, t - (b.land - b.dur));
          const settle = smooth(b.land - 0.55, b.land + 0.25, t);
          if (t < b.land + 0.3) {
            const kk = 1 - settle, way = shot === 1 || shot === 2 ? b.far : b.path;
            shove(cr(way, u, p0), kk); shove(cr(way, Math.min(1, progress(b, t + 0.05) + 1e-4), p1), kk);
            shove(cr(way, Math.min(1, progress(b, t + 0.40) + 2e-4), dir), kk);
            dir.sub(p1); d2.copy(p1).sub(p0);
            if (u >= 0.999) d2.set(-b.side, 0, 0);
            const yaw = Math.atan2(d2.x, d2.z), yaw2 = Math.atan2(dir.x, dir.z);
            const turn = Math.atan2(Math.sin(yaw2 - yaw), Math.cos(yaw2 - yaw));
            pose(yaw, Math.atan2(d2.y, Math.hypot(d2.x, d2.z)) + 0.55 * smooth(b.land - 1.0, b.land - 0.35, t) * (1 - settle), clamp(-turn * 1.4, -0.9, 0.9) * (1 - settle), Q);
            pose(b.yaw, b.pitch, 0, Qs);
            Q.slerp(Qs, settle);
          } else {
            p0.copy(b.slot);
            pose(b.yaw, b.pitch, 0.05 * Math.sin(TAU * (t * 0.23 + b.ph)), Q);
          }
          // 날갯짓: 나는 동안 크게, 자리에 앉으면 떠받치는 잔 날갯짓
          const glide = 0.40 + 0.60 * smooth(-0.3, 0.3, Math.sin(TAU * (t * 0.35 + b.ph * 5)));
          const fly = Math.max(glide, smooth(b.land - 1.3, b.land - 0.6, t));
          const hold = b.edge || b.layer ? 0.17 + 0.15 * smooth(0.2, 0.9, Math.sin(TAU * (t * 0.19 + b.ph * 3))) : 0.035 + 0.05 * smooth(0.55, 1, Math.sin(TAU * (t * 0.23 + b.ph * 3)));
          const amp = lerp(fly, hold * (0.4 + 0.6 * calm), settle);
          const rest = lerp(0.16, b.layer ? 0.02 : 0.045, settle);
          a1 = rest + amp * 0.80 * Math.sin(cyc); a2 = lerp(-0.05, b.layer ? -0.16 : -0.10, settle) + amp * 0.45 * Math.sin(cyc - 1.0);
          sweep = lerp(0, 0.10, settle);
          p0.y += -0.028 * amp * Math.sin(cyc) + settle * 0.012 * Math.sin(TAU * (t * 0.5 + b.ph));
          if (settle > 0.9) for (const f of feet) {                         // 발밑이 살짝 눌렸다 돌아온다
            const dx = b.slot.x - f.x, dz = b.slot.z - f.z, q = dx * dx + dz * dz;
            if (q < 1.6) dip = Math.max(dip, f.w * Math.exp(-q / 0.14));
          }
          p0.y -= dip * 0.075;
        }
        S.set(b.size * (1 + 0.06 * dip), b.size * (1 - 0.16 * dip), b.size).multiplyScalar(show);
        M.compose(p0, Q, S);
        mesh.setMatrixAt(i, M);
        iF.setXYZ(i, a1, a2, sweep);
      }
      mesh.instanceMatrix.needsUpdate = true;
      iF.needsUpdate = true;
    }
  }
  return { group, update, count: all.length };
}
