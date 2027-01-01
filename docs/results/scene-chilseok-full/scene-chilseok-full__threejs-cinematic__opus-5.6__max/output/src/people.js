// 견우와 직녀. 머리·손·신은 구운 메시, 옷은 걸음과 바람에 맞춰 매 프레임 계산하는 천.
// 인물 좌표: x 왼쪽, y 위, z 앞. 발은 디딘 자리에 못박혀 미끄러지지 않는다.
import * as THREE from 'three';
import { mat, mesh, v3, clamp, lerp, smooth, TAU, DEG } from './core.js';
import bin from './meshes.bin';

const { sin, cos, max, min, abs, hypot, PI } = Math;

export function loadMeshes() {
  const buf = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
  const len = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), base = 4 + len, out = {};
  for (const m of head) {
    const q = new Uint16Array(buf, base + m.p, m.n * 3), P = new Float32Array(m.n * 3);
    for (let i = 0; i < P.length; i++) P[i] = m.lo[i % 3] + (q[i] / 65535) * (m.hi[i % 3] - m.lo[i % 3]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('aN', new THREE.BufferAttribute(new Int8Array(buf, base + m.q, m.n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, base + m.i, m.t), 1));
    out[m.name] = g;
  }
  return out;
}

// ================= 재질 =================
// 붓으로 그은 선분/곡선
const STROKE = /* glsl */`
float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; float t = clamp(dot(p - a, d)/dot(d, d), 0., 1.); return length(p - a - d*t); }
float stroke(float x, float w){ float f = max(fwidth(x), 1e-5), W = max(w, .75*f); return (1. - smoothstep(W - .5*f, W + .6*f, abs(x)))*min(1., 1.15*w/W); }   // x: 선까지의 거리(부호 있음). 한 픽셀보다 가늘면 옅어진다
float line(float d, float w, float aa){ return 1. - smoothstep(w - aa, w + aa, d); }
`;
const FS_MAIN = /* glsl */`
uniform float uId, uLineW, uGone; uniform vec3 uCol; uniform vec2 uAxis;
void main(){
  vec3 V = normalize(uCam - vW), N = normalize(vN);
#ifdef CLOTH
  float nv = dot(N, V); if (nv < 0.) N = nv > -.4 ? N - 2.*nv*V : -N;     // 윤곽을 살짝 넘어간 면은 눕히기만 한다: 뒤집으면 먹선이 점점이 끊긴다
#endif
  vec3 alb = uCol; float id = uId, rim = 1., ink = 0., line = 1.; vec3 inkC = vec3(.045, .050, .075);
  surf(alb, id, N, rim, ink, line, inkC);
  float gn = texture(uNoise, vO.xy*.9 + vO.z*.7).r;                     // 먹이 물에 풀리듯 사라질 때
  if (uGone > 0. && gn < uGone*1.1 - .05) discard;
#if defined(AXIS)
  vec2 ax = vW.xz - uAxis; gRim = normalize(vec3(ax.x, .05*length(ax), ax.y)); vec3 c = paint(alb, normalize(N*.36 + gRim*.82), V, vW, vO*.7, rim);   // 큰 자락은 둥근 덩어리로 그늘진다
#elif defined(SOFT)
  vec3 c = paint(alb, normalize(vNs), V, vW, vO*.30, rim);
#else
  vec3 c = paint(alb, N, V, vW, vO, rim);
#endif
  c = mix(c, inkC, ink);
  float d = length(uCam - vW);
  c = air(c, d);
  oCol = vec4(c, 1.);
  oInk = inkTag(mat3(viewMatrix)*N, id, uLineW*line*mix(.16, 1., smoothstep(44., 9., d))*(1. - uGone));
}`;
export const rigid = (name, surf, u = {}, o = {}) => mat({
  name, paint: true, side: o.side ?? THREE.FrontSide, defines: o.defines,
  uniforms: { uId: { value: 1 }, uLineW: { value: 1 }, uCol: { value: v3(1, 1, 1) }, ...u },
  vs: (o.vsHead || '') + /* glsl */`in vec4 aN; out vec3 vN, vNs, vW, vO; flat out float vPt;
  void main(){ vec3 p = position, n = aN.xyz; vNs = n; ${o.warp || ''} vNs = mat3(modelMatrix)*vNs;
    vec4 w = modelMatrix*vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix)*n; vO = position*${(o.ns ?? 6).toFixed(2)}; vPt = aN.w*127.; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fs: /* glsl */`in vec3 vN, vNs, vW, vO; flat in float vPt;\n` + STROKE + (o.head || '') + `void surf(inout vec3 alb, inout float id, inout vec3 N, inout float rim, inout float ink, inout float line_, inout vec3 inkC){ vec3 q = vO/${((o.ns ?? 6) / 100).toFixed(4)}; float part = vPt; ${surf} }` + FS_MAIN,
});
export const clothMat = (name, surf, u = {}, o = {}) => mat({
  name, paint: true, side: THREE.DoubleSide, defines: { CLOTH: 1, ...o.defines },
  uniforms: { uId: { value: 1 }, uLineW: { value: 1 }, uCol: { value: v3(1, 1, 1) }, ...u },
  vs: /* glsl */`uniform float uId; in vec3 aN; in vec2 aU; out vec3 vN, vW, vO; out vec2 vU;
#ifdef REST
  in vec3 aR; out vec3 vR;
#endif
  void main(){
#ifdef REST
    vR = aR;
#endif
    vec4 w = modelMatrix*vec4(position, 1.); vW = w.xyz; vN = mat3(modelMatrix)*aN; vO = vec3(aU*vec2(2.1, 1.7), uId*.37); vU = aU; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fs: /* glsl */`in vec3 vN, vW, vO; in vec2 vU;\n` + STROKE + (o.head || '') + `void surf(inout vec3 alb, inout float id, inout vec3 N, inout float rim, inout float ink, inout float line_, inout vec3 inkC){ float u = vU.x, v = vU.y; ${surf} }` + FS_MAIN,
});

// 얼굴: 먹선 몇 개와 옅은 채색만으로
const FACE_HEAD = /* glsl */`uniform float uLid, uSex, uTear, uMood; uniform vec2 uLook;`;
const FACE = /* glsl */`
  float ang = atan(q.x, q.z + 1.2), U = ang*8.6, sd = U < 0. ? -1. : 1., a = abs(U), y = q.y;
  float front = smoothstep(1.5, 3.5, q.z), A = clamp(length(fwidth(q))*.62, .02, .6);     // 획 가장자리의 부드러움 (cm)
  alb = mix(vec3(.950, .868, .785), vec3(.905, .775, .645), uSex);
  float bl = length(vec2(a - 4.3, (y + 1.75)*1.15));
  alb = mix(alb, mix(vec3(.915, .630, .590), vec3(.850, .610, .490), uSex), smoothstep(2.5, .3, bl)*mix(.62, .34, uSex)*(1. + .25*uMood)*front);
  // 눈
  float t = (a - 3.45)/1.66, arc = max(0., 1. - t*t), in_ = step(abs(t), 1.);
  float up = mix(.30 + .36*arc + .22*t, -.34 - .24*arc + .10*t, 1. - uLid), lo = -.34 - .28*arc + .10*t + uMood*.10*arc;
  float open = in_*smoothstep(up + .04, up - .06, y)*smoothstep(lo - .04, lo + .06, y);
  alb = mix(alb, vec3(.955, .935, .90), open*front*.85);
  vec2 ir = vec2(a - 3.42 - uLook.x*sd*.55, y - .10 - uLook.y*.4);
  float iris = smoothstep(.76, .60, length(ir*vec2(1.05, .92)))*open;
  ink = max(ink, iris*.96*front);
  ink *= 1. - smoothstep(.22, .11, length(ir - vec2(.20*sd, .24)))*.95*step(.3, uLid);
  float wU = mix(.085, .255, smoothstep(-1., .55, t))*mix(1., .9, uSex);                  // 바깥으로 갈수록 눌러 그은 윗눈꺼풀
  float over = max(abs(t) - 1.02, 0.)*5.;
  ink = max(ink, line(abs(y - up - .03) + over, wU, A)*front);
  ink = max(ink, line(abs(y - up - .48) + max(abs(t) - .8, 0.)*5., .035, A)*.45*front);
  // 눈썹
  float bt = (a - 3.55)/2.15, by = mix(2.60 + .42*(1. - bt*bt), 2.42 + .36*(1. - bt*bt) - .06*bt, uSex) - .10*bt*uMood;
  float bw = mix(.15, .32, uSex)*smoothstep(1.05, .2, abs(bt + .15));
  float br = line(abs(y - by) + max(abs(bt) - .96, 0.)*6., bw, A)*(.72 + .4*texture(uNoise, vec2(a*.35, y*.5)).a);
  ink = max(ink, clamp(br, 0., 1.)*mix(.78, .9, uSex)*front);
  // 입술
  float lx = abs(q.x), m0 = -4.28 + .07*cos(lx*2.2) - .012*lx*lx + uMood*(.13*lx*lx - .07), fz = smoothstep(3., 4.5, q.z);
  float top = m0 + .54*(1. - lx*lx/2.9) - .16*exp(-lx*lx*9.), bot = m0 - .64*(1. - lx*lx/2.3);
  float lip = smoothstep(1.72, 1.66, lx)*smoothstep(top + .05, top - .05, y)*smoothstep(bot - .05, bot + .05, y)*fz;
  alb = mix(alb, mix(vec3(.780, .245, .215), vec3(.735, .465, .380), uSex), lip*mix(.95, .75, uSex));
  ink = max(ink, line(abs(y - m0) + max(lx - 1.74, 0.)*4., .055, A)*.75*fz);
  ink = max(ink, smoothstep(.30, .12, length(vec2(lx - .60, y + 2.42)))*.32*smoothstep(6., 7., q.z)); // 콧구멍
  // 귓바퀴
  vec2 er = vec2(q.z + 1.0, y + .35)/vec2(1.0, 1.75); float eo = smoothstep(6.6, 7.1, lx);
  ink = max(ink, line(abs(length(er) - .78)*1.2 + max(-er.x - .1, 0.)*2., .05, A)*.5*eo);
  line_ = .80; rim = .9; gSkin = .55; gUp = .19*(1. - smoothstep(-6.4, -8., y));
  if (uTear > 0.) {                                                                       // 비가 시작될 때 뺨을 타고 내리는 한 방울
    float ty = -.55 - 5.2*uTear, tx = 3.15 + .35*sin(uTear*3.); float dd = length(vec2(a - tx, (y - ty)*.8)), tr = line(abs(a - tx - .05*sin(y*3.)), .07, A)*step(ty, y)*smoothstep(ty + 3.4, ty, y)*step(y, -.45);
    float on = smoothstep(0., .05, uTear)*smoothstep(1., .9, uTear)*front; alb = mix(alb, vec3(.80, .88, .97), tr*.75*on); alb = mix(alb, vec3(1.15, 1.18, 1.2), smoothstep(.36, .22, dd)*on); ink *= 1. - smoothstep(.36, .22, dd)*on;
  }
`;
const HAIR = /* glsl */`
  float st = texture(uNoise, vec2(atan(q.x, q.z + 2.)*1.9, q.y*.018 + .3)).a, sh = texture(uNoise, vec2(atan(q.x, q.z + 2.)*.7, .5)).g, A = clamp(length(fwidth(q))*.62, .02, .6);
  alb = vec3(.078, .084, .118)*(1. + .5*(st - .5));
  float hl = smoothstep(1.9, .0, abs(q.y - 6.6 - 1.8*sh - q.z*.16));                     // 머릿결에 흐르는 달빛 한 줄
  alb += vec3(.20, .26, .37)*hl*smoothstep(.42, .66, st)*.8;
  rim = .8;
  if (uSex < .5) {
    alb = mix(alb, vec3(.80, .74, .66), line(abs(q.x), .07, A)*smoothstep(-1., 1., q.z)*step(8., q.y)*.8);      // 가르마
    vec3 m = vec3(abs(q.x), q.yz); float pin = distance(m, vec3(0., 13., .9) + clamp(dot(m - vec3(0., 13., .9), vec3(6.4, .6, -.7))/41.81, 0., 1.)*vec3(6.4, .6, -.7));
    float ball = distance(m, vec3(6.7, 13.65, .15)), jew = length((m - vec3(0., 13.4, 1.1))/vec3(1.25, 1.05, .7));
    if (ball < .95) { alb = vec3(.760, .225, .195); id += 2.; } else if (jew < 1.12 || pin < .44) { alb = vec3(.845, .655, .265); id += 1.; }
  } else {
    float e = abs(q.y + q.z*.16 - 5.9);
    if (e < 1.32) { alb = mix(vec3(.875, .862, .820), vec3(.190, .350, .560), line(e, .5, A)); id += 1.; }
    if (abs(q.y - 13.7) < .62) { alb = vec3(.700, .190, .165); id += 2.; }
  }
`;

// ================= 천 격자 =================
export class Sheet {
  constructor(nu, nv, closed, material, rest) {
    this.nu = nu; this.nv = nv; this.closed = closed;
    const n = (nu + 1) * (nv + 1), g = new THREE.BufferGeometry(), uv = new Float32Array(n * 2), ix = [];
    this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; if (i < nu && j < nv) ix.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
    this.ap = new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage); this.an = new THREE.BufferAttribute(this.N, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.ap); g.setAttribute('aN', this.an); g.setAttribute('aU', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    if (rest) { const R = new Float32Array(n * 3); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) R.set(rest(i / nu, j / nv), (j * (nu + 1) + i) * 3); g.setAttribute('aR', new THREE.BufferAttribute(R, 3)); }
    this.mesh = mesh(g, material);
  }
  put(i, j, x, y, z) { const k = (j * (this.nu + 1) + i) * 3; this.P[k] = x; this.P[k + 1] = y; this.P[k + 2] = z; }
  done() {
    const { nu, nv, P, N, closed } = this, W = nu + 1;
    for (let j = 0; j <= nv; j++) {
      const j0 = max(j - 1, 0) * W, j1 = min(j + 1, nv) * W;
      for (let i = 0; i <= nu; i++) {
        const a = closed ? (i === 0 ? nu - 1 : i - 1) : max(i - 1, 0), b = closed ? (i === nu ? 1 : i + 1) : min(i + 1, nu);
        const ka = (j * W + a) * 3, kb = (j * W + b) * 3, kc = (j0 + i) * 3, kd = (j1 + i) * 3, k = (j * W + i) * 3;
        const ux = P[kb] - P[ka], uy = P[kb + 1] - P[ka + 1], uz = P[kb + 2] - P[ka + 2], vx = P[kd] - P[kc], vy = P[kd + 1] - P[kc + 1], vz = P[kd + 2] - P[kc + 2];
        const x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux, l = hypot(x, y, z) || 1;
        N[k] = x / l; N[k + 1] = y / l; N[k + 2] = z / l;
      }
    }
    this.ap.needsUpdate = this.an.needsUpdate = true;
  }
}

// 소매: 목 옆 - 어깨 - 팔꿈치 - 손목을 지나는 곡선을 따라가는 관. 아래쪽(배래)이 늘어진다.
const KN = [0, .17, .58, 1], HM = { c: v3(), t: v3() };
function along(P, v) { // 네 점을 지나는 에르미트 곡선: 위치와 접선
  let i = 0; while (i < 2 && v > KN[i + 1]) i++;
  const h = KN[i + 1] - KN[i], u = (v - KN[i]) / h, u2 = u * u, u3 = u2 * u, a = P[i], b = P[i + 1], p = P[max(0, i - 1)], q = P[min(3, i + 2)];
  const ha = KN[i + 1] - KN[max(0, i - 1)], hb = KN[min(3, i + 2)] - KN[i];
  for (const k of ['x', 'y', 'z']) {
    const m0 = ((b[k] - p[k]) / ha) * h, m1 = ((q[k] - a[k]) / hb) * h;
    HM.c[k] = (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1;
    HM.t[k] = (6 * u2 - 6 * u) * a[k] + (3 * u2 - 4 * u + 1) * m0 + (6 * u - 6 * u2) * b[k] + (3 * u2 - 2 * u) * m1;
  }
  HM.t.normalize(); return HM;
}
function sleeve(S, P, o) {
  const { nu, nv } = S;
  for (let j = 0; j <= nv; j++) {
    const v = j / nv, { c, t } = along(P, v);
    const g = lerp(1, .12 + .88 * smooth(.55, .95, abs(t.y)), smooth(.34, .62, v)), k = -t.y - t.z * g; let nx = -t.x * k, ny = -1 - t.y * k, nz = -g - t.z * k; const nl = hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const bx = t.y * nz - t.z * ny, by = t.z * nx - t.x * nz, bz = t.x * ny - t.y * nx;
    const r = o.r(v), dr = o.droop(v), wv = o.wave * v * v;
    for (let i = 0; i <= nu; i++) {
      const th = (i / nu) * TAU, co = cos(th), si = sin(th), un = max(0, si), u2 = un * un;
      const ra = r * (1 + .045 * sin(th * 3 + v * 9 + o.ph) * v), d = ra * si + u2 * dr;
      const w = u2 * wv, fl = sin(o.t * 5.2 - v * 4 + th * 2 + o.ph);
      S.put(i, j, c.x + bx * ra * co + nx * d + o.side * w * .45 * sin(o.t * 4.1 + v * 5 + o.ph),
        c.y + by * ra * co + ny * d - u2 * dr * .22 + w * .35 * fl,
        c.z + bz * ra * co + nz * d - u2 * dr * o.back * (.75 + .25 * fl) + w * .5 * fl);
    }
  }
  S.done();
}

// 리본: 뿌리에서 바람과 무게를 따라 휘는 띠. 카메라에 모로 서더라도 먹선 두 줄이 붙지 않을 만큼은 폭을 보인다.
export const EYE = v3(0, 1, 9);          // 카메라 (세계 좌표)
const LE = v3();                         // 카메라 (인물 좌표)
// p: 띠의 한 점, d: 흐르는 방향, w: 폭 방향(고쳐 쓴다). 모로 선 만큼 카메라 쪽으로 눕힌다.
const SD = v3();
let sgn = 0;                             // 띠 하나는 한쪽 얼굴만 보인다. 깊이 꼬인 곳(g < -.5)에서만 뒤집힌다
function face(p, d, w) {
  SD.subVectors(LE, p); SD.crossVectors(d, SD).normalize(); const f = w.dot(SD); sgn ||= f < 0 ? -1 : 1;
  const g = f * sgn, F = g > 0 ? Math.sqrt(g * g + .12) : g > -.5 ? .346 * (1 + 2 * g) : 2 * g + 1;
  w.addScaledVector(SD, sgn * F - f).normalize();
}
const RP = v3(), RD = v3(), RW = v3();
export function ribbon(S, root, o) {
  const { nv } = S; let x = root.x, y = root.y, z = root.z; const ds = o.len / nv; sgn = 0;
  for (let j = 0; j <= nv; j++) {
    const s = j / nv, ph = o.ang * (0.35 + 0.65 * smooth(0, .5, s)) + o.amp * (0.2 + s) * sin(s * o.k - o.t * o.w + o.ph);
    const yaw = lerp(o.yaw, o.yaw2 ?? o.yaw, smooth(.1, .8, s)) + o.amp * .5 * sin(s * o.k * .7 - o.t * o.w * .8 + o.ph * 2 + 1);
    const tw = o.twist * (s * 2 + .6 * sin(o.t * o.w * .5 + s * 3 + o.ph)), hw = o.hw * (0.75 + 0.35 * s);
    const dy = -cos(ph), dz = -sin(ph) * cos(yaw), dx = sin(ph) * sin(yaw);
    // 폭 방향: 옆(x) 과 흐름에 수직인 방향 사이를 비튼다
    RW.set(cos(tw + o.face), -sin(tw + o.face) * sin(ph) * cos(yaw), sin(tw + o.face) * cos(ph)); face(RP.set(x, y, z), RD.set(dx, dy, dz), RW);
    for (let i = 0; i <= S.nu; i++) { const k = (i / S.nu * 2 - 1) * hw; S.put(i, j, x + RW.x * k, y + RW.y * k, z + RW.z * k); }
    x += dx * ds; y += dy * ds; z += dz * ds;
  }
  S.done();
}

// ================= 걸음 =================
// plants: [{on, off, s}] 발이 땅에 붙어 있는 시간과 진행 방향 위치
export function footAt(T, plants, out) {
  let i = 0; while (i < plants.length - 1 && T >= plants[i + 1].on) i++;
  const p = plants[i], n = plants[i + 1];
  if (T < p.off || !n) {
    const u = clamp((T - p.on) / max(.001, p.off - p.on)), last = !n;
    out.s = p.s; out.y = 0;
    out.pitch = (p.land ?? 1) * 17 * DEG * (1 - smooth(0, .16, u)) - (last ? 0 : 46 * DEG * smooth(.56, 1, u)); out.w = last ? 1 : smooth(0, .12, u) * (1 - smooth(.72, 1, u));
  } else {
    const u = (T - p.off) / (n.on - p.off), e = u * u * (3 - 2 * u);
    out.s = lerp(p.s, n.s, lerp(u, e, .62)); out.y = (n.lift ?? .070) * sin(PI * Math.pow(u, .85)); out.w = 0;
    out.pitch = lerp(-46, 0, smooth(0, .50, u)) * DEG + smooth(.55, 1, u) * 17 * DEG * (n.land ?? 1);
  }
  return out;
}

const K = v3(), TMP = v3();
function knee(h, a, l1, l2, out) { // 2관절 IK, 무릎은 앞으로
  const dx = a.x - h.x, dy = a.y - h.y, dz = a.z - h.z, d = min(hypot(dx, dy, dz), (l1 + l2) * .9985), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), s = Math.sqrt(1 - c * c);
  const ux = dx / d, uy = dy / d, uz = dz / d; let fx = -ux * uz, fy = -uy * uz, fz = 1 - uz * uz; const fl = hypot(fx, fy, fz) || 1;
  return out.set(h.x + (ux * c + (fx / fl) * s) * l1, h.y + (uy * c + (fy / fl) * s) * l1, h.z + (uz * c + (fz / fl) * s) * l1);
}
function elbow(s, w, l1, l2, pole, out) { // 팔꿈치는 pole 쪽으로
  const dx = w.x - s.x, dy = w.y - s.y, dz = w.z - s.z; let d = hypot(dx, dy, dz); const mx = (l1 + l2) * .995;
  const ux = dx / d, uy = dy / d, uz = dz / d; if (d > mx) { w.set(s.x + ux * mx, s.y + uy * mx, s.z + uz * mx); d = mx; }
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), q = Math.sqrt(1 - c * c), k = pole.x * ux + pole.y * uy + pole.z * uz;
  let px = pole.x - ux * k, py = pole.y - uy * k, pz = pole.z - uz * k; const pl = hypot(px, py, pz) || 1;
  return out.set(s.x + (ux * c + (px / pl) * q) * l1, s.y + (uy * c + (py / pl) * q) * l1, s.z + (uz * c + (pz / pl) * q) * l1);
}


// 여밈 깃: 왼섶이 오른섶을 덮는다. vR = 마름질 좌표(몸에 입히기 전의 x, y, z)
const COLLAR = /* glsl */`in vec3 vR; uniform vec3 uCollar, uTrim; uniform vec4 uNeck;   // 목 높이, 여밈 높이, 목 반너비, 깃 너비
void collar(inout vec3 alb, inout float ink, inout float id){
  if (vR.z < .0) { float bk = abs(vR.y - uNeck.x - .006); if (bk < uNeck.w*.9) alb = uCollar; ink = max(ink, stroke(bk - uNeck.w*.9, .0018)*.6); return; }
  vec2 p = vR.xy; float n = uNeck.z, w = uNeck.w;
  vec2 a0 = vec2(n, uNeck.x), a1 = vec2(-.080, uNeck.y), b0 = vec2(-n, uNeck.x), b1 = vec2(n*.16, mix(uNeck.x, uNeck.y, .30));
  float da = seg(p, a0, a1), db = seg(p, b0, b1), sa = (p.x - a0.x)*(a1.y - a0.y) - (p.y - a0.y)*(a1.x - a0.x);   // sa < 0: 겉섶(왼쪽) 안
  float under = step(0., sa);
  if (db < w && under > .5) { alb = uCollar; }
  ink = max(ink, stroke(db - w, .0017)*.75*under*smoothstep(b1.y, b1.y + .012, p.y));
  vec2 o2 = normalize(vec2(b1.y - b0.y, -(b1.x - b0.x)));
  float dtb = seg(p, b0 - o2*w*.55, b1 - o2*w*.55);
  if (dtb < w*.42 && under > .5) alb = uTrim;
  if (da < w) alb = uCollar;
  ink = max(ink, stroke(da - w, .0019)*.85);
  vec2 o1 = normalize(vec2(a1.y - a0.y, -(a1.x - a0.x)));
  float dta = seg(p, a0 - o1*w*.55, mix(a0, a1, .74) - o1*w*.55);                                   // 동정: 깃 위의 흰 선
  if (dta < w*.40) alb = uTrim;
  ink = max(ink, stroke(dta - w*.40, .0011)*.5*step(da, w*1.05));
}`;

// 몸통의 마름질: 높이별 [y, 반너비, 반두께, 앞뒤 치우침]
const TORSO = {
  f: { R: [[1.356, .050, .050, -.004], [1.338, .070, .062, -.008], [1.312, .106, .074, -.010], [1.280, .136, .088, -.008], [1.225, .145, .104, .004], [1.160, .137, .108, .008], [1.100, .140, .112, .004], [1.074, .152, .126, .002]], dip: .052, n: .046 },
  m: { R: [[1.474, .056, .056, -.004], [1.455, .078, .068, -.008], [1.425, .128, .084, -.012], [1.388, .168, .102, -.010], [1.325, .180, .120, 0], [1.235, .172, .126, .004], [1.120, .154, .120, .004], [1.025, .147, .113, .002]], dip: .066, n: .052 },
};
const ringAt = (R, v) => { const x = v * (R.length - 1), i = min(R.length - 2, Math.floor(x)), t = x - i, a = R[i], b = R[i + 1]; return [0, 1, 2, 3].map((k) => lerp(a[k], b[k], t)); };
const sq = (v, p) => Math.sign(v) * Math.pow(abs(v), p);
const fold = (k, n, w0, a0, a1, b0, b1, dark) => /* glsl */`{ float fo = u*${k}. + ${(k * .042).toFixed(3)}*sin(u*12.566 + ${n}.) + ${(k * .012).toFixed(3)}*sin(v*5. + u*25.133), fr = fract(fo), q1 = floor(fo);
  float ln = ${b0} + ${b1}*h11(q1 + 3.), s0 = ${a0} + ${a1}*h11(q1*1.7 + 9.), w = ${w0}*smoothstep(s0, s0 + .12, v)*smoothstep(ln + .02, ln - .24, v)*(.45 + 1.1*texture(uNoise, vec2(u*3., v*.9)).r);
  float W = max(w, .9*fwidth(fo)); ink = max(ink, smoothstep(W, W*.35, abs(fr - .5))*min(1., w/W)*step(.004, w)*${dark}); }`;

export class Figure {
  constructor(geo, sex) {
    this.sex = sex; const f = sex === 'f';
    this.root = new THREE.Group(); this.root.matrixAutoUpdate = false;
    this.gone = { value: 0 }; const g = this.gone;
    this.D = f
      ? { hipY: .835, hipX: .062, l1: .400, l2: .375, ank: .078, shY: 1.240, shX: .134, inX: .045, inY: 1.290, up: .255, fo: .225, head: 1.492, foot: .84, hs: 1.05, hand: .86 }
      : { hipY: .905, hipX: .080, l1: .432, l2: .408, ank: .080, shY: 1.352, shX: .166, inX: .055, inY: 1.405, up: .282, fo: .252, head: 1.612, foot: .92, hs: 1.05, hand: 1.0 };
    const add = (o) => { this.root.add(o); return o; };
    const sx = { value: f ? 0 : 1 };
    this.face = { uLid: { value: 1 }, uSex: sx, uTear: { value: 0 }, uMood: { value: 0 }, uLook: { value: new THREE.Vector2() } };
    const base = f ? 1 : 2;                                          // 부위 번호: 이웃한 부위끼리 달라야 먹선이 선다
    this.axis = { value: new THREE.Vector2() };
    const U0 = (id, lw = 1) => ({ uId: { value: id }, uLineW: { value: lw * (f ? .78 : 1) }, uGone: g, uAxis: this.axis });
    const cloth = (name, id, surf, u = {}, o = {}) => clothMat(name, surf, { ...U0(id, o.lw), ...u }, o);
    const sheet = (nu, nv, closed, m, rest) => { const S = new Sheet(nu, nv, closed, m, rest); add(S.mesh); return S; };

    this.head = add(mesh(f ? geo.faceF : geo.faceM, rigid('face', FACE, { ...U0(base), ...this.face }, { head: FACE_HEAD, defines: { SOFT: 1 }, warp: 'vNs = normalize(mix(n, normalize((p - vec3(0., -.005, -.012))*vec3(1., .74, 1.)), .58));' })));
    this.hair = add(mesh(f ? geo.hairF : geo.hairM, rigid('hair', HAIR, { ...U0(base + 1), uSex: sx }, { head: 'uniform float uSex;' })));
    const skin = rigid('hand', `alb = ${f ? 'vec3(.950, .868, .785)' : 'vec3(.895, .760, .630)'}; line_ = .5; gSkin = .5; gUp = .12;`, U0(base + 3), { ns: 9 });
    this.handL = add(mesh(geo.hand, skin)); this.handR = add(mesh(geo.hand, skin));
    this.geoHand = geo.hand; this.geoGrip = geo.grip;
    const sh = rigid('shoe', f
      ? `alb = part > .5 ? vec3(.780, .300, .270) : vec3(.940, .925, .890); if (part > .5 && q.y > 2.6) alb = mix(alb, vec3(.930, .780, .420), .8); id += step(.5, part);`
      : `alb = part > .5 ? vec3(.720, .590, .385) : vec3(.900, .880, .830); if (part > .5) ink = max(ink, smoothstep(.62, .80, abs(fract(q.z*.55 + q.y*.35) - .5)*2.)*.35); id += step(.5, part);`, U0(base + 4));
    this.shoeL = add(mesh(geo.shoe, sh)); this.shoeR = add(mesh(geo.shoe, sh));

    const T = TORSO[sex];
    const rest = (u, v) => {
      const th = u * TAU, [y, rx, rz, zc] = ringAt(T.R, v), x = sin(th) * rx, z = cos(th) * rz * (cos(th) < 0 ? lerp(.92, 1, smooth(.6, 1, v)) : 1) + zc;
      return [x, y - (cos(th) > 0 ? T.dip * Math.exp(-(x * x) / (T.n * T.n * .55)) * (1 - smooth(0, .24, v)) : 0), z];
    };
    const inside = 'if (!gl_FrontFacing) { alb = vec3(.90, .885, .85)*.86; ink = 0.; id += 1.; }';
    const torso = (id, surf, col, neck) => sheet(44, 22, true, cloth('torso', id, `${surf} collar(alb, ink, id); rim *= 1. - smoothstep(.07, .11, abs(vR.x)); ${inside}`, { uCollar: { value: v3(...col) }, uTrim: { value: v3(.985, .975, .945) }, uNeck: { value: new THREE.Vector4(...neck) } }, { head: COLLAR, defines: { REST: 1 } }), rest);

    const rb = (id, c, x = '') => cloth('ribbon', id, `alb *= .9 + .2*texture(uNoise, vec2(u, v*2.)).r; rim = 0.; ${x}`, { uCol: { value: v3(...c) } }, { lw: .8 });                    // 띠: 색만 다르고 셰이더는 하나
    if (f) {
      this.torso = torso(base + 5, `alb = vec3(.955, .940, .905); ink = max(ink, stroke(v - .965, .004)*.35);`, [.845, .500, .505], [1.350, 1.148, .046, .0125]);
      this.skirt = sheet(88, 34, true, cloth('skirt', base + 6, /* glsl */`
        vec3 top = vec3(.890, .630, .625), low = vec3(.965, .875, .840);
        float n = texture(uNoise, vec2(u*3., v*.9)).r;
        alb = mix(top, low, smoothstep(.0, .85, v + (n - .5)*.45));                         // 위는 연분홍, 아래로 물이 풀린다
        ${fold(19, 2, '.055', '.02', '.20', '.40', '.58', '.50')}
        float hem = smoothstep(.970, .976, v); alb = mix(alb, vec3(.780, .310, .285), hem*.8);
        ink = max(ink, stroke(v - .952, .0022)*.35);
        if (!gl_FrontFacing) { alb = vec3(.86, .70, .69); ink *= .3; }`, {}, { defines: { AXIS: 1 } }));
      this.goreum = [sheet(2, 18, false, rb(base + 8, [.845, .400, .395])), sheet(2, 18, false, rb(base + 9, [.880, .470, .455]))];
      this.bow = sheet(4, 14, false, rb(base + 10, [.865, .435, .425], 'id -= step(v, .15); ink = max(ink, line(abs(u - .5), .045, .03)*smoothstep(.20, .34, v)*smoothstep(.96, .76, v)*.55);'));   // 고름의 고
      this.daenggi = [sheet(2, 18, false, rb(base + 9, [.740, .195, .170], 'float gd = abs(v - .88); alb = mix(alb, vec3(.90, .72, .32), smoothstep(.05, .03, gd)*.8);'))];
      // 노리개: 청·황·적 술
      this.nori = [0, 1, 2].map((k) => sheet(2, 14, false, rb(base + 10 - k, [[.745, .190, .165], [.870, .690, .290], [.170, .330, .580]][k], 'if (v < .30) alb = vec3(.88, .74, .40); ink = max(ink, smoothstep(.62, .9, abs(fract(u*3.) - .5)*2.)*.35*step(.3, v));')));
      // 날개옷의 띠(천의): 두 팔에 걸려 뒤로 길게 흐른다
      this.scarf = sheet(6, 168, false, cloth('scarf', base + 7, /* glsl */`
        float e = min(u, 1. - u); alb = mix(vec3(.965, .955, .930), vec3(.905, .715, .710), smoothstep(.5, .0, min(v, 1. - v)*2.2)*.8);
        alb *= .93 + .12*texture(uNoise, vec2(u*.6, v*6.)).g;
        float in_ = min(v - .25, .75 - v), on = max(smoothstep(.02, .075, -in_), smoothstep(.09, .20, in_)); line_ = on*.85 + .15; id -= 3.*smoothstep(.21, .13, in_)*step(0., in_);   // 팔 안쪽에서 빠져나오는 곳은 소매와 이어 그린다
        ink = max(ink, smoothstep(.085, .030, e)*.55*line_); ink = max(ink, smoothstep(.03, .01, abs(u - .5 - .18*sin(v*21.)))*.16*smoothstep(.02, .1, e));`));
    } else {
      const wash = 'alb = vec3(.735, .535, .285); alb *= .88 + .24*texture(uNoise, vec2(u*2., v*1.2 + .1)).r;';
      this.torso = torso(base + 5, wash, [.200, .335, .530], [1.466, 1.075, .052, .0160]);
      this.skirt = sheet(72, 20, true, cloth('coat', base + 6, /* glsl */`${wash}
        ${fold(13, 1, '.06', '.02', '.16', '.45', '.50', '.55')}
        alb = mix(alb, vec3(.200, .335, .530), smoothstep(.935, .945, v)*.9); ink = max(ink, stroke(v - .935, .004)*.5);
        ink = max(ink, stroke(u - .952, .0020)*.85);
        if (!gl_FrontFacing) { alb = vec3(.56, .44, .29); ink *= .3; }`, {}, { defines: { AXIS: 1 } }));
      this.sash = sheet(40, 4, true, cloth('sash', base + 7, 'alb = vec3(.180, .315, .530); alb *= .85 + .3*texture(uNoise, vec2(u*3., v*.2)).g; ink = max(ink, smoothstep(.10, .03, abs(fract(v*2.) - .5))*.3);'));
      
      this.sashT = [sheet(2, 16, false, rb(base + 8, [.195, .345, .575])), sheet(2, 16, false, rb(base + 9, [.180, .310, .520]))];
      this.bandT = [sheet(2, 14, false, rb(base + 9, [.880, .868, .830])), sheet(2, 14, false, rb(base + 8, [.830, .822, .795]))];
      const pants = (id) => cloth('pants', id, /* glsl */`
        alb = vec3(.235, .375, .565); float n = texture(uNoise, vec2(u + .2, v*1.4)).r; alb *= .82 + .34*n;
        float tie = smoothstep(.845, .855, v)*smoothstep(.935, .925, v); alb = mix(alb, vec3(.915, .900, .860), smoothstep(.845, .855, v));
        ink = max(ink, max(stroke(v - .85, .004), stroke(v - .93, .004))*.7);
        float fo = u*5. + .8*sin(v*9. + u*6.2832), w = .10*n, W = max(w, .9*fwidth(fo)); ink = max(ink, smoothstep(W, W*.1, abs(fract(fo) - .5))*min(1., w/W)*smoothstep(.45, .8, v)*smoothstep(.85, .80, v)*.45);`);
      this.legL = sheet(20, 22, true, pants(base + 10)); this.legR = sheet(20, 22, true, pants(base + 11));
    }
    const SIDE = 'rim = smoothstep(.04, .17, v)*(1. - smoothstep(-.1, .5, -uSide*cos(u*TAU))*smoothstep(.12, .2, v)*(1. - smoothstep(.45, .7, v)));';   // 몸에 닿는 쪽에는 윤곽 빛을 넣지 않는다
    const sl = (id, side) => cloth('sleeve', id, (f
      ? /* glsl */`alb = vec3(.955, .940, .905); float cf = smoothstep(.868, .875, v); alb = mix(alb, vec3(.845, .500, .505), cf*.9); ink = max(ink, stroke(v - .871, .004)*.6); id -= smoothstep(.16, .40, v); ${SIDE}
        ${fold(4, 1, '.10', '.26', '.16', '.55', '.30', '.40')} if (!gl_FrontFacing && v > .74) { alb = vec3(.86, .74, .74); ink = 0.; id += 5.; }`
      : /* glsl */`alb = vec3(.735, .535, .285); alb *= .88 + .24*texture(uNoise, vec2(u, v*1.3)).r; float cf = smoothstep(.885, .892, v); alb = mix(alb, vec3(.200, .335, .530), cf*.95); ink = max(ink, stroke(v - .888, .004)*.6); id -= smoothstep(.16, .40, v); ${SIDE}
        ${fold(4, 1, '.10', '.30', '.14', '.60', '.28', '.45')} if (!gl_FrontFacing && v > .74) { alb = vec3(.48, .38, .26); ink = 0.; id += 5.; }`), { uSide: { value: side } }, { head: 'uniform float uSide;' });
    this.slL = sheet(24, 24, true, sl(base + 5, 1)); this.slR = sheet(24, 24, true, sl(base + 5, -1));
    this.fl = { s: 0, y: 0, pitch: 0, w: 0 }; this.fr = { s: 0, y: 0, pitch: 0, w: 0 };
    this.j = {}; for (const k of ['hL', 'hR', 'aL', 'aR', 'kL', 'kR', 'sL', 'sR', 'iL', 'iR', 'eL', 'eR', 'wL', 'wR', 'cL', 'cR']) this.j[k] = v3();
    this.hp = v3(); this.q = new THREE.Quaternion();
    this.pts = Array.from({ length: 17 }, () => ({ p: v3(), w: v3(), f: 0 }));
  }

  // o: { T 필름 시간(걸음), t 세계 시간(천), par 짝수 걸음에 닿는 발(+1 왼발, -1 오른발), walk, x0, dir(+1 동, -1 서), s 걸어온 거리, ground, L, R 발 디딤,
  //      wind{k 세기, back 뒤로 날림, arch 띠가 떠오름}, arm{a,e,ab,in}, hold, hands{L,R,hd,pd}, head{yaw,pitch,roll}, lid, look, lean }
  update(o) {
    const { D, j, sex } = this, f = sex === 'f', t = o.t, W = o.wind;
    const gx = (s) => o.x0 + o.dir * s, gy0 = o.ground(gx(o.s));
    footAt(o.T, o.L, this.fl); footAt(o.T, o.R, this.fr);
    const step = o.T / o.step, amt = o.walk, par = o.par ?? 1, ph = par * cos(step * PI) * amt;
    const bob = (-.020 - .019 * cos(step * TAU)) * amt - .004 * (1 - amt) * (1 + sin(t * 1.9));
    const sway = .016 * ph + (o.shift ?? 0), pyaw = .10 * ph, tw = -.13 * ph, hipY = D.hipY + bob, lean = o.lean ?? .035;
    const foot = (F, side, ank, hip, shoe) => {
      const z = F.s - o.s, x = side * D.hipX * .92, k = D.foot;
      const y0 = o.ground(gx(F.s)) - gy0 + F.y, sl = Math.atan((o.ground(gx(F.s + .06)) - o.ground(gx(F.s - .06))) / .12);
      const p = F.pitch + sl, piv = F.pitch < 0 ? .125 * k : -.045 * k, c = cos(p), s = sin(p);          // 앞꿈치/뒤꿈치를 축으로 구른다 (p>0: 발끝이 들린다)
      const oy = piv * (sin(sl) - s), oz = piv * (cos(sl) - c);                                         // 축은 비탈에 붙어 있다
      ank.set(x, y0 + oy + D.ank * c, z + oz - D.ank * s);
      hip.set(side * D.hipX + sway, hipY, side * pyaw * -.09 + .01);
      shoe.matrix.makeRotationX(-p).scale(TMP.set(k, k, k)).setPosition(x, y0 + oy, z + oz); shoe.matrixWorldNeedsUpdate = true;
    };
    foot(this.fl, 1, j.aL, j.hL, this.shoeL); foot(this.fr, -1, j.aR, j.hR, this.shoeR);
    knee(j.hL, j.aL, D.l1, D.l2, j.kL); knee(j.hR, j.aR, D.l1, D.l2, j.kR);

    const ct = cos(tw), st = sin(tw);
    const chest = (x, y, z, out) => out.set(x * ct + z * st + sway, y + bob, z * ct - x * st + (y - D.hipY) * lean);
    // --- 팔 ---
    const A = o.arm, N = o.hands;
    const arm = (side, I, S, E, Wr, C, m) => {
      chest(side * D.inX, D.inY, -.014, I); chest(side * D.shX, D.shY, -.004, S);
      const sw = -side * par * cos(step * PI - .25) * amt;                                                  // 왼발이 나갈 때 오른팔이 나간다
      const ua = A.a + sw * (A.sw ?? .38), fa = ua + A.e + max(0, sw) * (A.sw ?? .38) * .8;
      E.set(S.x + side * sin(A.ab) * D.up, S.y - cos(ua) * cos(A.ab) * D.up, S.z + sin(ua) * D.up);
      Wr.set(E.x + side * A.in * D.fo, E.y - cos(fa) * D.fo, E.z + sin(fa) * D.fo);
      DIR.subVectors(Wr, E).normalize(); PALM.set(-side, 0, -.25);
      if (o.hold > 0) {
        const h = side > 0 ? N.L : N.R; TMP.set(h[0], h[1], h[2]); Wr.lerp(TMP, o.hold);
        K.copy(E); elbow(S, Wr, D.up, D.fo, { x: side * (N.out ?? .55), y: -1, z: -.35 }, E); E.lerp(K, 1 - smooth(0, .35, o.hold));   // 걷던 팔에서 부드럽게 넘어온다
        DIR.subVectors(Wr, E).normalize().lerp(TMP.set(side * N.hd[0], N.hd[1], N.hd[2]).normalize(), smooth(.1, 1, o.hold)).normalize();
        PALM.lerp(TMP.set(side * N.pd[0], N.pd[1], N.pd[2]), smooth(0, .8, o.hold));
      }
      PALM.addScaledVector(DIR, -PALM.dot(DIR)).normalize();
      UP.copy(DIR).negate(); AX.crossVectors(UP, PALM).multiplyScalar(side);                                // 오른손은 거울
      m.matrix.makeBasis(AX, UP, PALM).scale(TMP.set(D.hand, D.hand, D.hand)).setPosition(Wr.x + DIR.x * .008, Wr.y + DIR.y * .008, Wr.z + DIR.z * .008); m.matrixWorldNeedsUpdate = true;
      m.geometry = o.grip ? this.geoGrip : this.geoHand;
      C.subVectors(Wr, E).normalize().multiplyScalar((side > 0 ? o.extL : o.extR) ?? (f ? .035 : .012)).add(Wr);
    };
    arm(1, j.iL, j.sL, j.eL, j.wL, j.cL, this.handL); arm(-1, j.iR, j.sR, j.eR, j.wR, j.cR, this.handR);

    // --- 머리 ---
    const H = o.head; this.q.setFromEuler(EU.set(-H.pitch, H.yaw, H.roll, 'YXZ'));
    chest(0, D.head, .012, this.hp); TMP.copy(NECK).applyQuaternion(this.q).sub(NECK); this.hp.sub(TMP);
    for (const m of [this.head, this.hair]) { m.matrix.compose(this.hp, this.q, TMP.set(D.hs, D.hs, D.hs)); m.matrixWorldNeedsUpdate = true; }
    this.face.uLid.value = o.lid; this.face.uTear.value = o.tear ?? 0; this.face.uMood.value = o.mood ?? 0; this.face.uLook.value.set(o.look?.[0] ?? 0, o.look?.[1] ?? 0);

    // --- 몸통 ---
    const S = this.torso, R = S.mesh.geometry.attributes.aR.array, br = .010 * sin(t * 1.9);
    for (let r = 0, k = 0; r <= S.nv; r++) {
      const v = r / S.nv, a = lerp(tw, pyaw, v), ca = cos(a), sa = sin(a), b = br * smooth(.25, .5, v) * (1 - smooth(.7, .95, v));
      for (let i = 0; i <= S.nu; i++, k += 3) { const x = R[k], y = R[k + 1], z = R[k + 2] * (1 + b); S.P[k] = x * ca + z * sa + sway; S.P[k + 1] = y + bob; S.P[k + 2] = z * ca - x * sa + (y - D.hipY) * lean; }
    }
    S.done();
    if (f) this.skirtF(o, bob, sway, lean); else this.lowerM(o, bob, sway, lean);

    const sl = f
      ? { droop: (v) => .185 * smooth(.28, .92, v), r: (v) => lerp(.046, .060, smooth(0, .5, v)), wave: .055 * W.k, back: .75 * W.back }
      : { droop: (v) => .070 * smooth(.25, .95, v), r: (v) => lerp(.052, .068, smooth(0, .3, v)), wave: .020 * W.k, back: .45 * W.back };
    sleeve(this.slL, [j.iL, j.sL, j.eL, j.cL], { ...sl, side: 1, t, ph: 0 }); sleeve(this.slR, [j.iR, j.sR, j.eR, j.cR], { ...sl, side: -1, t, ph: 2.1 });
    LE.set(-o.dir * (EYE.z - (o.z ?? 0)), EYE.y - gy0, o.dir * (EYE.x - gx(o.s))); this.ribbons(o, bob, sway, lean);

    this.root.matrix.makeRotationY(o.dir * PI / 2).setPosition(gx(o.s), gy0, o.z ?? 0); this.axis.value.set(gx(o.s), o.z ?? 0);
    this.root.matrixWorldNeedsUpdate = true; this.root.updateMatrixWorld(true);
  }

  // 천이 다리를 뚫지 않도록 바깥으로 민다. 기울어진 다리(a에서 u 방향으로 l만큼, 반지름 r0 -> r1)를 수평으로 벗어나는 거리
  push(P, r, i, c, s, legs) {
    const k = (r * (P.nu + 1) + i) * 3; let x = P.P[k], z = P.P[k + 2]; const y = P.P[k + 1];
    for (const L of legs) {
      const mx = x - L.a.x, my = y - L.a.y, mz = z - L.a.z, da = s * L.u.x + c * L.u.z, q0 = mx * L.u.x + my * L.u.y + mz * L.u.z; let q = clamp(q0, 0, L.l), h = 0;
      for (let n = 0; n < 4; n++) {
        const R = lerp(L.r0, L.r1, q / L.l), ox = mx - L.u.x * q, oy = my - L.u.y * q, oz = mz - L.u.z * q, b = ox * s + oz * c, d = b * b - ox * ox - oy * oy - oz * oz + R * R;
        if (d > 0) h = max(h, Math.sqrt(d) - b); q = clamp(q0 + h * da, 0, L.l);
      }
      x += s * h; z += c * h;
    }
    P.P[k] = x; P.P[k + 2] = z;
  }

  // 직녀 치마: 걸음이 앞자락을 차고, 바람이 뒷자락을 끌고 간다
  skirtF(o, bob, sway, lean) {
    const S = this.skirt, t = o.t, W = o.wind, { aL, aR, kL, kR, hL, hR } = this.j, y0 = 1.110, y1 = .035, sl = o.swing ?? 0;
    const fz = max(aL.z, aR.z), bz = min(aL.z, aR.z), kf = max(kL.z, kR.z), lift = max(aL.y, aR.y) - this.D.ank;
    const g0 = (o.ground(o.x0 + o.dir * (o.s + .3)) - o.ground(o.x0 + o.dir * (o.s - .3))) / .6;                          // 비탈을 따라 기우는 자락
    for (let r = 0; r <= S.nv; r++) {
      const v = r / S.nv, y = lerp(y0, y1, v) + bob * (1 - v), v2 = v * v, R0 = .120 + .140 * smooth(0, .42, v) + .135 * v, D0 = lerp(.80, .90, smooth(0, .2, v));
      const zf = lerp(R0 * D0, max(R0 * .88, (v < .55 ? kf * v / .55 : lerp(kf, fz, (v - .55) / .45)) + .135 + .03 * v), smooth(.25, .8, v));
      const zb = lerp(R0 * D0, max(R0 * .88, -bz + .09), smooth(.3, .95, v)) + W.back * (.05 * v + .22 * v2 * v);
      for (let i = 0; i <= S.nu; i++) {
        const u = i / S.nu, th = u * TAU, c = cos(th), s = sin(th), bk = max(0, -c);
        const pl = 1 + (.026 + .045 * v) * smooth(.02, .3, v) * sin(u * TAU * 10 + 1.6 * sin(u * TAU * 2 + 2)) * (.6 + .4 * sin(u * TAU * 5));
        const wave = W.k * v2 * (.030 * sin(th * 3 - t * 5.1 + v * 5) + .022 * sin(th * 5 + t * 6.7 - v * 7) + bk * .050 * sin(t * 4.3 - v * 6 + th));
        const z = (c > 0 ? zf : zb) * c * pl + wave * c;
        const hem = v2 * (max(0, c) * lift * .55 + bk * W.back * .13 * (1 + .6 * sin(t * 4.3 + s * 3)) + .012 * sin(th * 4 + t * 4 * W.k));
        S.put(i, r, s * (R0 * pl + wave) * (1 - .10 * smooth(.3, 1, v) * o.walk) + sway * (1 - v), y + hem + g0 * z * v, z + (y - this.D.hipY) * lean * (1 - v) + .006 + sl * v2);
      }
    }
    S.done();
  }

  // 견우의 포 자락, 허리띠, 바지
  lowerM(o, bob, sway, lean) {
    const S = this.skirt, t = o.t, W = o.wind, { hL, hR, kL, kR, aL, aR } = this.j, y0 = 1.045, y1 = .560, hy = this.D.hipY, sl = o.swing ?? 0;
    const at = (h, k, y) => h.z + (k.z - h.z) * clamp((h.y - y) / max(.05, h.y - k.y));
    const legs = [[hL, kL, .121, .123], [hR, kR, .121, .123], [kL, aL, .123, .118], [kR, aR, .123, .118]].map(([a, b, r0, r1], k) => { const u = (this.lu ??= [v3(), v3(), v3(), v3()])[k].subVectors(b, a), l = u.length(); u.divideScalar(l); return { a, u, l, r0, r1 }; });
    for (let r = 0; r <= S.nv; r++) {
      const v = r / S.nv, y = lerp(y0, y1, v) + bob, v2 = v * v, zl = at(hL, kL, y), zr = at(hR, kR, y), R0 = lerp(.146, .235, Math.pow(v, .8)), e = lerp(1, .78, smooth(.05, .5, v));
      const zf = lerp(.113, max(.155 + .045 * v, max(zl, zr) + .122), smooth(.08, .6, v)), zb = lerp(.113, max(.155 + .045 * v, -min(zl, zr) + .112), smooth(.08, .6, v)) + W.back * .14 * v2;
      for (let i = 0; i <= S.nu; i++) {
        const u = i / S.nu, th = u * TAU, c = cos(th), s = sin(th), bk = max(0, -c);
        const pl = 1 + .040 * smooth(.05, .5, v) * sin(u * TAU * 7 + 1.2 * sin(u * 12.566 + 1)), wave = W.k * v2 * (.020 * sin(th * 3 - t * 5.6 + v * 4) + bk * .045 * sin(t * 5.0 - v * 5 + th * 2));
        S.put(i, r, sq(s, lerp(1, .9, v)) * (R0 * pl + wave) + sway, y + v2 * bk * W.back * .08 * (1 + .6 * sin(t * 5 + s * 3)) - .008 * v * cos(th * 2), (c > 0 ? zf : zb) * sq(c, e) * pl + wave * c + (y - hy) * lean + sl * v2 * .6);
        this.push(S, r, i, c, s, legs);
      }
    }
    S.done();
    const B = this.sash;
    for (let r = 0; r <= B.nv; r++) { const v = r / B.nv, y = lerp(1.066, 1.000, v) + bob, e = .010 + .006 * sin(v * PI); for (let i = 0; i <= B.nu; i++) { const th = (i / B.nu) * TAU, c = cos(th), s = sin(th); B.put(i, r, s * (.1485 + e) + sway, y + .012 * c, c * (.1145 + e) * (c < 0 ? .95 : 1) + (y - hy) * lean + .002); } }
    B.done();
    const leg = (P, h, k, a, side) => {
      for (let r = 0; r <= P.nv; r++) {
        const v = r / P.nv, t2 = v < .5 ? v * 2 : v * 2 - 1, A = v < .5 ? h : k, C = v < .5 ? k : a, sm = Math.exp(-((v - .5) ** 2) / .010) * .4;
        const cx = lerp(A.x, C.x, t2), cz = lerp(lerp(A.z, C.z, t2), (lerp(h.z, k.z, .8) + lerp(k.z, a.z, .2)) / 2, sm), cy = lerp(lerp(A.y, C.y, t2), (lerp(h.y, k.y, .8) + lerp(k.y, a.y, .2)) / 2, sm);
        const q = smooth(.35, .65, v), dy = lerp(k.y - h.y, a.y - k.y, q), dz = lerp(k.z - h.z, a.z - k.z, q), l = hypot(dy, dz), ny = -dz / l, nz = dy / l;
        const rad = lerp(lerp(.098, .092, smooth(0, .5, v)), .088, smooth(.5, .72, v)) * (1 - .50 * smooth(.76, .87, v)) * (1 - .12 * smooth(.88, .92, v)) + .006 * smooth(.93, 1, v);
        for (let i = 0; i <= P.nu; i++) {
          const th = (i / P.nu) * TAU, c = cos(th), s = sin(th), lo = 1 - smooth(.78, .86, v), pf = 1 + .05 * sin(th * 4 + v * 11 + side) * smooth(.35, .7, v) * lo + .09 * smooth(.66, .78, v) * lo;
          const bag = (max(0, s) * .018 * smooth(.5, .74, v) + W.k * .006 * sin(t * 6 + th * 2 + v * 6) * smooth(.3, .6, v)) * lo;
          P.put(i, r, cx + c * rad * pf, cy + ny * s * (rad * pf + bag), cz + nz * s * (rad * pf + bag));
        }
      }
      P.done();
    };
    leg(this.legL, hL, kL, aL, 0); leg(this.legR, hR, kR, aR, 2);
  }

  ribbons(o, bob, sway, lean) {
    const t = o.t, W = o.wind, B = W.back, K1 = W.k, sl = (o.swing ?? 0) * 3, zOf = (y) => (y - this.D.hipY) * lean, R = TMP;
    if (this.sex === 'f') {
      R.set(-.048 + sway, 1.148 + bob, .118 + zOf(1.148));
      ribbon(this.goreum[0], R, { len: .78, ang: .10 + B * 1.20 - sl, amp: .34 * K1 + .015, k: 6.5, w: 5.2, ph: 0, yaw: lerp(.3, 1.45, B), yaw2: lerp(.2, .25, B), twist: .8 * K1, face: .5, hw: .020, t });
      ribbon(this.goreum[1], R, { len: .60, ang: .14 + B * 1.02 - sl, amp: .36 * K1 + .015, k: 6.5, w: 5.6, ph: 1.7, yaw: lerp(.5, 1.6, B), yaw2: lerp(.3, .42, B), twist: .9 * K1, face: .8, hw: .019, t });
      const Bw = this.bow, bx = R.x, by = R.y + .002, bz = R.z + .005;
      for (let r = 0; r <= Bw.nv; r++) { const v = r / Bw.nv, b = sin(PI * v), h = v < .15 ? .0115 : .004 + .0175 * Math.pow(max(0, b), .7) * (1.1 - .3 * v); for (let i = 0; i <= Bw.nu; i++) { const u = (i / Bw.nu) * 2 - 1; Bw.put(i, r, bx - .008 + .094 * v, by - .016 * v - .012 * v * v - u * h, bz + .010 * b + .006 * b * (1 - u * u) + sl * .02 * v); } }
      Bw.done();
      this.nori.forEach((S, k) => { R.set(-.050 + (k - 1) * .016 + sway, 1.135 + bob, .121 + zOf(1.135)); ribbon(S, R, { len: .25, ang: .05 + B * .30 - sl, amp: .07 * K1 + .012, k: 3, w: 4.4, ph: k * .8, yaw: lerp(.3, 1.2, B), twist: 0, face: .1, hw: .010, t }); });
      R.set(0, -.058, -.128).applyQuaternion(this.q).add(this.hp);
      ribbon(this.daenggi[0], R, { len: .74, ang: .10 + B * 1.12 + sl, amp: .38 * K1 + .012, k: 6.2, w: 4.6, ph: .6, yaw: 0, twist: .22 * K1, face: 1.25, hw: .027, t });
      this.scarfPath(o, bob, sway);
    } else {
      R.set(-.128 + sway, 1.03 + bob, .070 + zOf(1.03));
      ribbon(this.sashT[0], R, { len: .62, ang: .10 + B * 1.9 - sl, amp: .30 * K1 + .012, k: 6, w: 5.4, ph: 0, yaw: lerp(-.4, -1.35, B), yaw2: lerp(-.2, -.10, B), twist: .7 * K1, face: 1.1, hw: .023, t });
      ribbon(this.sashT[1], R, { len: .50, ang: .14 + B * 1.55 - sl, amp: .32 * K1 + .012, k: 6, w: 5.9, ph: 1.4, yaw: lerp(-.6, -1.5, B), yaw2: lerp(-.3, -.25, B), twist: .8 * K1, face: .9, hw: .021, t });
      this.drape(this.sashT[0], this.skirt, .024, sway, 1.045 + bob, .485, zOf); this.drape(this.sashT[1], this.skirt, .008, sway, 1.045 + bob, .485, zOf);
      R.set(.012, .048, -.118).applyQuaternion(this.q).add(this.hp);
      ribbon(this.bandT[0], R, { len: .38, ang: .16 + B * 1.35 + sl, amp: .20 * K1 + .015, k: 5, w: 6.2, ph: .4, yaw: .15, twist: .5 * K1, face: 1.2, hw: .014, t });
      ribbon(this.bandT[1], R, { len: .32, ang: .20 + B * 1.15 + sl, amp: .22 * K1 + .015, k: 5, w: 6.6, ph: 2.2, yaw: -.25, twist: .6 * K1, face: 1.0, hw: .013, t });
    }
  }

  // 늘어진 띠가 옷자락 속으로 파고들지 않게 밖으로 민다 (C: 옷자락, y0: 허리, h: 자락 길이)
  drape(S, C, m, cx, y0, h, zOf) {
    const P = S.P, Q = C.P, W = C.nu + 1; let hit = false;
    for (let k = 0; k < P.length; k += 3) {
      const y = P[k + 1], v = min(1, (y0 - y) / h); if (v < 0) continue;                                  // 밑단 아래로는 밑단에서 곧게 떨어진다
      const cz = zOf(y0 - v * h); let dx = P[k] - cx, dz = P[k + 2] - cz, t = 0; const l = hypot(dx, dz) || 1, r = min(C.nv, Math.round(v * C.nv)) * W * 3; dx /= l; dz /= l;
      for (let i = 0, a = r; i < C.nu; i++, a += 3) {
        const ax = Q[a] - cx, az = Q[a + 2] - cz, ex = Q[a + 3] - Q[a], ez = Q[a + 5] - Q[a + 2], den = dx * ez - dz * ex; if (abs(den) < 1e-9) continue;
        const s = (ax * dz - az * dx) / den; if (s >= 0 && s <= 1) t = max(t, (ax * ez - az * ex) / den);
      }
      if (t > 0 && l < t + m) { P[k] = cx + dx * (t + m); P[k + 2] = cz + dz * (t + m); hit = true; }
    }
    if (hit) S.done();
  }

  // 천의: 왼쪽 끝 -> 왼 팔뚝 -> 등 뒤로 크게 돌아 -> 오른 팔뚝 -> 오른쪽 끝
  scarfPath(o, bob, sway) {
    const { eL, wL, eR, wR } = this.j, W = o.wind, t = o.t, B = W.back, up = W.arch, S = this.scarf, n = S.nv, Q = this.pts, m = Q.length - 1;
    const set = (k, x, y, z, wx, wy, wz, f) => { const q = Q[k]; q.p.set(x, y, z); q.w.set(wx, wy, wz); q.f = f; };
    for (const sd of [1, -1]) {
      const E = sd > 0 ? eL : eR, H = sd > 0 ? wL : wR, k = .40, ax = lerp(E.x, H.x, k), ay = lerp(E.y, H.y, k) + .082, az = lerp(E.z, H.z, k), l = E.distanceTo(H), fx = (H.x - E.x) / l, fy = (H.y - E.y) / l, fz = (H.z - E.z) / l;
      const I = (i) => (sd > 0 ? i : m - i), cy = sin(B * PI / 2), cz = -cos(B * PI / 2);                // 폭은 늘어질 때 앞뒤로, 날릴 때 위아래로 선다
      set(I(0), lerp(sd * .46, ax + sd * .17, B), lerp(.30, ay - .10, B), lerp(-.10, -1.72, B), 0, cy, cz, 1);
      set(I(1), lerp(sd * .41, ax + sd * .18, B), lerp(.58, ay + .04, B), lerp(-.03, -1.06, B), 0, cy, cz, .74);
      set(I(2), lerp(sd * .31, ax + sd * .14, B), lerp(.84, ay - .06, B), lerp(az * .42, -.46, B), 0, cy, cz, .34);
      set(I(3), ax + sd * .098, ay - .055, az - .012, fx, fy, fz, .04);
      set(I(4), ax, ay, az, fx, fy, fz, 0);
      set(I(5), ax - sd * .078, ay - .035, az - .070, fx, fy + .3, fz, .03);
      set(I(6), sd * lerp(.300, .275, up), lerp(.900, 1.17, up), lerp(-.110, -.160, up), 0, -1, 0, .16);
      set(I(7), sd * lerp(.265, .290, up), lerp(.640, 1.50, up), lerp(-.290, -.400, up), 0, -1, -.35, .30 + .12 * up);
      set(8, 0, lerp(.500, 1.72, up), lerp(-.385, -.66, up), 0, -.55, -.8, .30 + .25 * up);
    }
    const F = this.fr2 ??= Array.from({ length: n + 1 }, () => ({ p: v3(), d: v3(), g: v3(), w: v3(), fr: 0 }));
    for (let r = 0; r <= n; r++) {                                                                      // 길, 그리고 바라는 폭 방향 g
      const x = (r / n) * m, i = min(m - 1, Math.floor(x)), u = x - i, a = Q[max(0, i - 1)], b = Q[i], c = Q[i + 1], e = Q[min(m, i + 2)], u2 = u * u, u3 = u2 * u, { p, d, g } = F[r];
      for (const k of ['x', 'y', 'z']) {
        const A = a.p[k], B1 = b.p[k], C = c.p[k], E = e.p[k];
        p[k] = .5 * (2 * B1 + (C - A) * u + (2 * A - 5 * B1 + 4 * C - E) * u2 + (3 * B1 - A - 3 * C + E) * u3);
        d[k] = .5 * ((C - A) + 2 * (2 * A - 5 * B1 + 4 * C - E) * u + 3 * (3 * B1 - A - 3 * C + E) * u2);
        g[k] = lerp(b.w[k], c.w[k], u * u * (3 - 2 * u));
      }
      const fr = F[r].fr = lerp(b.f, c.f, u), sg = (.5 - r / n) * 2, side = Math.tanh(sg * 6), s = abs(sg), k = (W.k * .9 + .05) * fr;
      const back = smooth(5.2, 6.2, x) * (1 - smooth(9.8, 10.8, x)) * (1 - up);                       // 등 뒤 구간: 폭 방향 = 길 x 바깥 법선
      if (back > 0) { d.normalize(); const l = hypot(p.x, p.z) || 1, nx = p.x / l, nz = p.z / l, cx2 = d.y * nz, cy2 = d.z * nx - d.x * nz, cz2 = -d.y * nx, q = hypot(cx2, cy2, cz2) || 1; g.set(lerp(g.x, cx2 / q, back), lerp(g.y, cy2 / q, back), lerp(g.z, cz2 / q, back)); }
      p.y += k * (.105 * sin(s * 17 - t * 5.4 + side * .8) + .05 * sin(s * 29 - t * 7.3)) + bob; p.x += k * .10 * sin(s * 13 - t * 4.6 + side * 1.9) + sway; p.z += k * .05 * sin(s * 15 - t * 5);
    }
    for (let r = 0; r <= n; r++) { const f = F[r]; f.d.subVectors(F[min(n, r + 1)].p, F[max(0, r - 1)].p).normalize(); f.g.addScaledVector(f.d, -f.d.dot(f.g)); }
    // 폭 방향은 오른 팔뚝에서 시작해 길을 따라 옮겨 가며 g 쪽으로 천천히 돌아간다: 한 칸에서 뒤집히지 않고, 프레임 사이에서도 튀지 않는다
    const rA = n / 4, rB = n - rA, carry = (from, to, pull) => {                                       // pull > 0: g와 -g 중 가까운 쪽, < 0: 늘 -g 쪽
      const e = Math.sign(to - from); F[from].w.copy(F[from].g).normalize();
      for (let r = from + e; r !== to + e; r += e) { const f = F[r], a = F[r - e].w, k = pull(r); f.w.copy(a).addScaledVector(f.d, -f.d.dot(a)).normalize(); const c = f.g.dot(f.w); f.w.addScaledVector(f.g, .16 * (k < 0 ? k : k * c / (abs(c) + .12))).normalize(); }
    };
    carry(rB, n, () => 1); carry(rB, rA, (r) => (r > rB - 20 ? 0 : r > n / 2 ? -1 : smooth(rA + 12, rA + 20, r)));
    // 왼 팔뚝에서 생기는 어긋남은 겨드랑이 안쪽 스무 칸에 나누어 비튼다
    WV.copy(F[rA].g).normalize(); const dl = Math.atan2(OX.crossVectors(F[rA].w, WV).dot(F[rA].d), F[rA].w.dot(WV));
    for (let r = rA; r <= rA + 20; r++) { const { w, d } = F[r], a = dl * smooth(rA + 20, rA, r); OX.crossVectors(d, w); w.multiplyScalar(cos(a)).addScaledVector(OX, sin(a)).normalize(); }
    carry(rA, 0, () => 1);
    for (let r = 0; r <= n; r++) {
      const { p, d, w, fr } = F[r], sg = (.5 - r / n) * 2, side = Math.tanh(sg * 6), s = abs(sg);
      OX.crossVectors(d, w);
      const tw = .55 * side * sin(s * 9 - t * 2.6 * (W.k + .15) + 1) * smooth(.05, .4, fr), ca = cos(tw), sa = sin(tw), h = (.036 + .052 * smooth(.03, .7, fr)) * (1 - .5 * smooth(.93, 1, s)), nr = 1 - smooth(.02, .2, fr);
      RW.copy(w).multiplyScalar(ca).addScaledVector(OX, sa);
      for (let q = 0; q <= S.nu; q++) {
        const y = q / S.nu * 2 - 1, cv = .018 * (1 - y * y) * sin(s * 21 - t * 4 + side) * (1 - nr) + .006 * nr * sin(y * 7);   // 팔에 걸친 곳은 잔주름이 모인다
        S.put(q, r, p.x + RW.x * y * h + OX.x * cv, p.y + RW.y * y * h + OX.y * cv, p.z + RW.z * y * h + OX.z * cv);
      }
    }
    S.done();
  }
}
const DIR = v3(), PALM = v3(), UP = v3(), AX = v3(), WV = v3(), OX = v3(), NECK = v3(0, -.085, -.018), EU = new THREE.Euler();
