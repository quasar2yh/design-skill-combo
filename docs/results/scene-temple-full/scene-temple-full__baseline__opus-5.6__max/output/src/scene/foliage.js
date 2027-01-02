import * as THREE from 'three';
import { mat, bakeTex, later, rng, U } from '../engine/core.js';
import { LIGHT, WIND, NOISE } from '../engine/glsl.js';
import { Mesh3, M4 } from '../engine/geo.js';

/* ------------------------------------------------------------------ 잎 아틀라스(4x2칸): 모양, 잎맥을 그려서 한 장으로 굽는다 */
export const LEAF = { monstera: 0, taro: 1, banana: 2, oval: 3, fern: 4, palm: 5, spray: 6, ivy: 7 };
const CW = 512, CH = 1024, T2 = Math.PI * 2;

function drawAtlas() {
  const mk = () => { const c = document.createElement('canvas'); c.width = CW * 4; c.height = CH * 2; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; return x; };
  const S = mk(), V = mk(), r = rng(606);
  const cell = (i, f) => {
    const ox = (i % 4) * CW + CW / 2, oy = (Math.floor(i / 4) + 1) * CH - 14;
    const P = (x, y) => [ox + x * CW * 0.47, oy - y * (CH - 28)];
    for (const c of [S, V]) { c.save(); c.beginPath(); c.rect((i % 4) * CW, Math.floor(i / 4) * CH, CW, CH); c.clip(); }
    f(P); for (const c of [S, V]) c.restore();
  };
  const fill = (P, pts) => { S.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? S.lineTo(...q) : S.moveTo(...q); }); S.closePath(); S.fill(); };
  const vein = (P, pts, w, a = 1) => { V.globalAlpha = a; for (let i = 0; i < pts.length - 1; i++) { V.lineWidth = w * (1 - 0.75 * i / (pts.length - 1)); V.beginPath(); V.moveTo(...P(...pts[i])); V.lineTo(...P(...pts[i + 1])); V.stroke(); } V.globalAlpha = 1; };
  const bez = (a, b, c, d, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  const mir = p => [...p, ...p.slice().reverse().map(([x, y]) => [-x, y])];
  const arc = (y0, k, x1, rise, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [k * x1 * t, y0 + rise * Math.pow(t, 1.5)]; });
  const erase = f => { S.globalCompositeOperation = 'destination-out'; f(); S.globalCompositeOperation = 'source-over'; };

  const heart = [...bez([0, 0.17], [-0.10, 0.05], [-0.42, -0.02], [-0.66, 0.05]), ...bez([-0.66, 0.05], [-0.98, 0.16], [-1.0, 0.40], [-0.80, 0.60]), ...bez([-0.80, 0.60], [-0.62, 0.78], [-0.25, 0.90], [0, 1.0])];
  cell(LEAF.monstera, P => {
    fill(P, mir(heart)); vein(P, [[0, 0], [0, 0.3], [0, 0.6], [0, 0.99]], 15);
    for (const k of [-1, 1]) for (let i = 0; i < 7; i++) {
      const y = 0.17 + i * 0.105, rise = 0.10 + i * 0.022; vein(P, arc(y, k, 0.95, rise), 8);
      for (let j = 1; j < 4; j++) vein(P, arc(y + j * 0.026, k, 0.55, rise * 0.9), 2.5, 0.35);
      if (i < 6) erase(() => { // 깊게 갈라진 틈과 구멍
        const y2 = y + 0.055, x0 = 0.34 + r() * 0.14, p = arc(y2, k, 1.15, rise * 1.15, 14).filter(q => Math.abs(q[0]) > x0); S.lineWidth = 15 + r() * 10; S.beginPath(); p.forEach((q, n) => (n ? S.lineTo(...P(...q)) : S.moveTo(...P(...q)))); S.stroke();
        const h = P(k * (0.17 + r() * 0.06), y2 + 0.022); S.beginPath(); S.ellipse(h[0], h[1], 20 + r() * 8, 9 + r() * 5, -k * 0.55, 0, T2); S.fill(); });
    }
  });
  cell(LEAF.taro, P => {
    const h = heart.map(([x, y], i) => [x * (0.94 + 0.025 * Math.sin(i * 1.3)), y]); fill(P, mir(h)); vein(P, [[0, 0.02], [0, 0.4], [0, 0.99]], 17);
    for (const k of [-1, 1]) { vein(P, [[0, 0.18], [k * 0.3, 0.11], [k * 0.62, 0.09]], 12); for (let i = 0; i < 7; i++) { const y = 0.19 + i * 0.105; vein(P, arc(y, k, 0.90 - i * 0.07, 0.15 + i * 0.012), 9); for (let j = 1; j < 5; j++) vein(P, arc(y + j * 0.021, k, 0.80 - i * 0.07, 0.15), 2, 0.3); } }
  });
  cell(LEAF.banana, P => {
    const p = []; for (let i = 0; i <= 50; i++) { const t = i / 50; p.push([-0.94 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.82)), 0.62), t]); } fill(P, mir(p)); vein(P, [[0, 0], [0, 0.5], [0, 1]], 26);
    for (const k of [-1, 1]) { for (let i = 0; i < 64; i++) vein(P, arc(i / 64 * 0.97, k, 1, 0.055, 5), 3.5, 0.28 + 0.4 * r()); erase(() => { for (let i = 0; i < 9; i++) { const y = 0.10 + r() * 0.78, d = 0.18 + r() * 0.72, w = 0.004 + r() * 0.012; const a = P(k * (1 - d), y + 0.055 * (1 - d) ** 1.5), b = P(k * 1.1, y + 0.058 - w), c = P(k * 1.1, y + 0.058 + w); S.beginPath(); S.moveTo(...a); S.lineTo(...b); S.lineTo(...c); S.fill(); } }); }
  });
  cell(LEAF.oval, P => {
    const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([-0.86 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.9)), 0.8) * (1 - 0.35 * Math.pow(t, 5)), t]); } fill(P, mir(p)); vein(P, [[0, 0], [0, 0.5], [0, 1]], 16);
    for (const k of [-1, 1]) for (let i = 0; i < 10; i++) { vein(P, arc(0.06 + i * 0.085, k, 0.84, 0.13), 7, 0.9); vein(P, arc(0.10 + i * 0.085, k, 0.8, 0.13), 2.5, 0.35); }
  });
  const blade = (P, x0, y0, x1, y1, w, sag = 0) => { const a = P(x0, y0), b = P(x1, y1), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, c = [(a[0] + b[0]) / 2 + nx * sag * l, (a[1] + b[1]) / 2 + ny * sag * l]; S.beginPath(); S.moveTo(...a); S.quadraticCurveTo(c[0] + nx * w, c[1] + ny * w, ...b); S.quadraticCurveTo(c[0] - nx * w, c[1] - ny * w, ...a); S.fill(); V.lineWidth = Math.max(2, w * 0.28); V.beginPath(); V.moveTo(...a); V.quadraticCurveTo(...c, ...b); V.stroke(); };
  cell(LEAF.fern, P => {
    S.lineWidth = 9; S.beginPath(); S.moveTo(...P(0, 0)); S.lineTo(...P(0, 0.97)); S.stroke(); vein(P, [[0, 0], [0, 0.5], [0, 0.97]], 10);
    for (let i = 0; i < 34; i++) { const t = 0.10 + i / 34 * 0.88, L = 0.93 * Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * Math.pow(1 - t, 0.75) * 0.98)), 0.9) * (t < 0.3 ? 0.55 + 1.5 * t : 1); for (const k of [-1, 1]) { const x1 = k * L, y1 = t + 0.05 * L + 0.012; blade(P, 0, t, x1, y1, 9.5); for (let j = 1; j < 9; j++) { const f = j / 9, a = P(k * L * f, t + (y1 - t) * f), z = 7.5 * (1 - f * 0.75); for (const s of [-1, 1]) { S.beginPath(); S.ellipse(a[0] + k * 2, a[1] + s * z, z * 0.62, z * 0.95, k * s * 0.35, 0, T2); S.fill(); } } } }
  });
  cell(LEAF.palm, P => {
    S.lineWidth = 11; S.beginPath(); S.moveTo(...P(0, 0)); S.lineTo(...P(0, 0.95)); S.stroke(); vein(P, [[0, 0], [0, 0.5], [0, 0.95]], 12);
    for (let i = 0; i < 30; i++) { const t = 0.10 + i / 30 * 0.84, L = 0.96 * (t < 0.25 ? 0.45 + 2.2 * t : 1) * (1 - Math.pow(t, 4) * 0.75); for (const k of [-1, 1]) blade(P, 0, t, k * L * (0.95 + r() * 0.05), Math.min(0.995, t + 0.135 * L + r() * 0.01), 9 + r() * 2, k * 0.06); }
  });
  const oval = (P, x, y, a, L, w) => { const c = P(x, y); for (const q of [S, V]) { q.save(); q.translate(...c); q.rotate(a); } S.beginPath(); S.moveTo(0, 0); S.bezierCurveTo(-w, -L * 0.25, -w * 0.85, -L * 0.72, 0, -L); S.bezierCurveTo(w * 0.85, -L * 0.72, w, -L * 0.25, 0, 0); S.fill(); V.lineWidth = 5; V.beginPath(); V.moveTo(0, 0); V.lineTo(0, -L * 0.95); V.stroke(); V.lineWidth = 2; V.globalAlpha = 0.5; for (let i = 1; i < 6; i++) for (const k of [-1, 1]) { V.beginPath(); V.moveTo(0, -L * i * 0.15); V.lineTo(k * w * 0.62, -L * (i * 0.15 + 0.13)); V.stroke(); } V.globalAlpha = 1; for (const q of [S, V]) q.restore(); };
  cell(LEAF.spray, P => {
    const stem = (a, b, w) => { S.lineWidth = w; S.beginPath(); S.moveTo(...P(...a)); S.lineTo(...P(...b)); S.stroke(); V.lineWidth = w * 0.7; V.beginPath(); V.moveTo(...P(...a)); V.lineTo(...P(...b)); V.stroke(); };
    stem([0, 0], [0.04, 0.78], 8); stem([0, 0.22], [-0.45, 0.52], 5); stem([0.02, 0.34], [0.5, 0.62], 5);
    const L = [[0.04, 0.76, 0.05, 235, 62], [0.03, 0.62, -0.75, 220, 58], [0.03, 0.66, 0.85, 205, 56], [-0.45, 0.50, -0.45, 215, 58], [-0.36, 0.44, -1.35, 180, 50], [-0.28, 0.40, 0.15, 190, 50], [0.50, 0.60, 0.50, 215, 58], [0.38, 0.54, 1.30, 180, 50], [0.28, 0.48, -0.1, 185, 50], [0.0, 0.16, -1.15, 190, 52], [0.0, 0.13, 1.15, 195, 52], [0.02, 0.48, -1.2, 170, 48]];
    for (const [x, y, a, l, w] of L) oval(P, x, y, a, l, w);
  });
  cell(LEAF.ivy, P => {
    const st = []; for (let i = 0; i <= 30; i++) st.push([0.16 * Math.sin(i * 0.42), i / 30]); S.lineWidth = 7; S.beginPath(); st.forEach((q, i) => (i ? S.lineTo(...P(...q)) : S.moveTo(...P(...q)))); S.stroke();
    for (let i = 0; i < 26; i++) { const q = st[Math.min(30, Math.floor(i * 1.18))], k = i % 2 ? 1 : -1, c = P(...q), s = 46 + r() * 34; for (const x of [S, V]) { x.save(); x.translate(...c); x.rotate(k * (0.75 + r() * 0.7)); } S.beginPath(); S.moveTo(0, -s * 0.40); S.bezierCurveTo(-s * 0.25, -s * 0.12, -s * 0.92, -s * 0.18, -s * 0.80, -s * 0.82); S.bezierCurveTo(-s * 0.70, -s * 1.28, -s * 0.22, -s * 1.45, 0, -s * 1.85); S.bezierCurveTo(s * 0.22, -s * 1.45, s * 0.70, -s * 1.28, s * 0.80, -s * 0.82); S.bezierCurveTo(s * 0.92, -s * 0.18, s * 0.25, -s * 0.12, 0, -s * 0.40); S.fill(); S.lineWidth = 4; S.beginPath(); S.moveTo(0, 0); S.lineTo(0, -s * 0.5); S.stroke(); V.lineWidth = 4; for (const [a, b] of [[0, -1.7], [-0.6, -0.95], [0.6, -0.95]]) { V.beginPath(); V.moveTo(0, -s * 0.35); V.lineTo(a * s, b * s); V.stroke(); } for (const x of [S, V]) x.restore(); }
  });
  return [S.canvas, V.canvas];
}

export function bakeLeaves() {
  const tex = drawAtlas().map(c => { const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; });
  const out = bakeTex(CW * 4, CH * 2, NOISE + `uniform sampler2D tS,tV; uniform vec2 px;
    float H(vec2 q){ return -.55*textureLod(tV,q,1.).r-.35*textureLod(tV,q,3.).r+.10*fbm(q,vec2(70.,70.),3,4.); }
    void main(){ float s=texture(tS,v).r; float l=H(v-vec2(px.x,0.)),r=H(v+vec2(px.x,0.)),d=H(v-vec2(0.,px.y)),u=H(v+vec2(0.,px.y)); vec2 n=vec2(l-r,d-u)*3.2;
      gl_FragColor=vec4(clamp(n*.5+.5,0.,1.),clamp(.85*textureLod(tV,v,.5).r+.15*(.5+fbm(v,vec2(40.),4,9.)),0.,1.),s); }`,
  { tS: { value: tex[0] }, tV: { value: tex[1] }, px: { value: new THREE.Vector2(1 / (CW * 4), 1 / (CH * 2)) } }, { wrap: THREE.ClampToEdgeWrapping, aniso: 8 });
  later(() => tex.forEach(t => t.dispose())); return out;
}

/* ------------------------------------------------------------------ 잎 재질: 앞은 반질거리고 뒤로는 빛이 비친다 */
export const leafMat = (atlas, o = {}) => mat({
  side: THREE.DoubleSide, defines: o.a2c ? { A2C: 1 } : {}, opts: { alphaToCoverage: !!o.a2c },
  uniforms: { tLeaf: { value: atlas }, uPush: U.uPush, uLeafA: { value: new THREE.Color(...(o.dark || [0.022, 0.062, 0.014])) }, uLeafB: { value: new THREE.Color(...(o.light || [0.085, 0.155, 0.024])) } },
  vs: WIND + /* glsl */`uniform float uT; attribute vec4 aux; varying vec3 vP,vN; varying vec2 vU; varying vec4 vA;
  void main(){ vec4 l=vec4(position,1.); vec3 n=normal; float ph=aux.y*6.3; vA=aux;
    #ifdef USE_INSTANCING
    l=instanceMatrix*l; n=mat3(instanceMatrix)*n; ph+=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7; vA.y=fract(aux.y+instanceMatrix[3].x*1.37+instanceMatrix[3].z*2.11);
    #endif
    vec3 w=(modelMatrix*l).xyz; w=wind(w,aux.w,ph,uT); vP=w; vN=mat3(modelMatrix)*n; vU=uv; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
  fs: LIGHT + /* glsl */`varying vec3 vP,vN; varying vec2 vU; varying vec4 vA; uniform sampler2D tLeaf; uniform vec3 uLeafA,uLeafB;
  void main(){
    vec4 f=texture(tLeaf,vU); float a=f.a;
    #ifdef A2C
    a=clamp((a-.45)/max(fwidth(a),.02)+.5,0.,1.); if(a<.02) discard;
    #else
    if(a<.45) discard;
    #endif
    Surf s; s.P=vP; s.V=normalize(uCam-vP); vec3 N=normalize(vN); float back=gl_FrontFacing?1.:-1.; N*=back;
    vec3 q0=dFdx(vP),q1=dFdy(vP); vec2 s0=dFdx(vU),s1=dFdy(vU); vec3 ca=cross(q1,N),cb=cross(N,q0); vec3 T=ca*s0.x+cb*s1.x,B=ca*s0.y+cb*s1.y; float im=max(dot(T,T),dot(B,B)); vec2 n=(f.rg*2.-1.)*.75*back; s.N=im<1e-14?N:normalize(N+(T*n.x+B*n.y)*inversesqrt(im));
    float sp=texture(tNoise,vU*3.+vA.y).r, sp2=texture(tNoise,vU*9.+vA.y*3.).g; vec3 c=mix(uLeafA,uLeafB,clamp(vA.y*.75+.45*(sp-.5)+.1,0.,1.)); c=mix(c,c*1.7+vec3(.018,.025,.006),f.b*.75);
    float old=smoothstep(.80,.97,vA.y+.25*(sp2-.5)); c=mix(c,vec3(.19,.135,.030),old*.55); c*=.72+.56*sp; if(back<0.) c=c*1.25+.006;
    s.alb=c; s.metal=0.; s.rough=mix(.40,.62,sp2)+(back<0.?.15:0.); s.ao=vA.x; s.cav=mix(.5,1.,vA.x); s.trans=vec3(.34,.50,.055)*(.55+.75*vA.y)*(1.-.55*f.b)*(.6+.6*sp); s.trans=mix(s.trans,vec3(.40,.25,.04),old*.5);
    vec3 col=lightAll(s); // 젖은 잎이 하늘을 비춘다
    vec3 r=reflect(-s.V,s.N); float fr=.035+.26*pow(1.-max(dot(s.N,s.V),0.),5.); col+=uAmbUp*smoothstep(-.15,.95,r.y)*fr*1.5*vA.x*smoothstep(-1.6,.6,vP.z);
    gl_FragColor=vec4(fogged(col,vP),a);
  }`,
});

/* ------------------------------------------------------------------ 잎과 식물 */
// 잎 한 장: M은 잎자루 끝(원점)에서 +y로 뻗는 잎의 배치. bend 길이 방향 처짐, fold 가운데 접힘
export function leaf(m, type, M, L, W, o = {}) {
  const nx = o.nx || 4, ny = o.ny || 7, e = M.elements, cu = (type % 4) / 4, cv = 1 - (Math.floor(type / 4) + 1) / 2, bend = o.bend ?? 0.9, fold = o.fold ?? 0.35, droop = o.droop ?? 0.25, tone = o.tone ?? 0.5, flex = o.flex ?? 1, f0 = o.flex0 || 0;
  const ys = [0], zs = [0]; for (let j = 1; j <= ny; j++) { const a = bend * (j - 0.5) / ny; ys.push(ys[j - 1] + Math.cos(a) * L / ny); zs.push(zs[j - 1] - Math.sin(a) * L / ny); }
  m.grid(nx, ny, (u, v) => {
    const j = Math.round(v * ny), x = (u - 0.5) * W, t = Math.abs(u - 0.5) * 2, rip = (o.ripple || 0) * Math.sin(v * 17 + tone * 20) * t * t * W;
    const z0 = Math.abs(x) * fold - t * t * droop * W * 0.5 + rip, a = bend * v, y = ys[j] + Math.sin(a) * z0, z = zs[j] + Math.cos(a) * z0;
    return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
  }, { uv: (u, v) => [cu + (0.02 + u * 0.96) / 4, cv + (0.01 + v * 0.98) / 2], aux: (u, v) => [(o.ao0 ?? 0.45) + (1 - (o.ao0 ?? 0.45)) * Math.min(1, v * 1.4 + 0.1), tone, 0, f0 + flex * v * v] });
}
const STEM_UV = [(LEAF.banana + 0.5) / 4, 0.75];
export function stem(m, pts, r0, r1, flex = 0.3, tone = 0.5) { const v0 = m.n; m.tube(pts, f => r0 + (r1 - r0) * f, { seg: 5, tone, flex: f => flex * f * f, ao: f => 0.35 + 0.65 * f }); for (let i = v0; i < m.n; i++) { m.uv[i * 2] = STEM_UV[0]; m.uv[i * 2 + 1] = STEM_UV[1]; } }

// 밑동에서 잎자루가 퍼져 나오는 식물
function clump(seed, o) {
  const m = new Mesh3(), r = rng(seed);
  for (let i = 0; i < o.n; i++) {
    const a = i / o.n * T2 * (o.turn || 1) + r.r(-0.35, 0.35), lean = r.r(...o.lean), h = r.r(...o.stem), pts = []; const dx = Math.cos(a), dz = Math.sin(a);
    for (let k = 0; k <= 5; k++) { const f = k / 5, b = lean * f * f; pts.push([dx * (h * Math.sin(b) * f + 0.03), h * f * Math.cos(b * 0.6), dz * (h * Math.sin(b) * f + 0.03)]); }
    const e = pts[5], fl = o.flex ?? 1, tn = r(); if (h > 0.05) stem(m, pts, o.sr || 0.012, (o.sr || 0.012) * 0.6, 0.35 * fl, tn);
    const L = r.r(...o.L), pitch = r.r(...o.pitch); // 잎이 바깥쪽 아래로 숙인다
    const M = new THREE.Matrix4().makeTranslation(e[0], e[1], e[2]).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2 - a)).multiply(new THREE.Matrix4().makeRotationX(pitch)).multiply(new THREE.Matrix4().makeRotationY(r.r(-0.35, 0.35)));
    leaf(m, o.type, M, L, L * o.asp * r.r(0.9, 1.1), { bend: r.r(...(o.bend || [0.5, 1.0])), fold: o.fold, droop: o.droop, tone: tn, nx: o.nx, ny: o.ny, flex: fl, flex0: 0.35 * fl, ripple: o.ripple, ao0: o.ao0 });
  }
  return m.build();
}
// 잔가지 덤불: 반구를 따라 잎가지를 꽂는다
function bush(seed, n, R, flat = 1, size = [0.34, 0.52]) {
  const m = new Mesh3(), r = rng(seed);
  for (let i = 0; i < n; i++) { const a = r() * T2, e = Math.acos(1 - r() * 1.05), q = R * r.r(0.55, 1), x = Math.sin(e) * Math.cos(a) * q, y = Math.cos(e) * q * flat, z = Math.sin(e) * Math.sin(a) * q; const M = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2 - a + r.r(-0.6, 0.6))).multiply(new THREE.Matrix4().makeRotationX(e * 0.9 + r.r(-0.3, 0.4))).multiply(new THREE.Matrix4().makeRotationY(r.r(-0.8, 0.8))); const L = r.r(...size); leaf(m, LEAF.spray, M, L, L * 0.85, { bend: r.r(0.1, 0.7), fold: 0.2, droop: 0.2, tone: r(), nx: 2, ny: 3, flex: 0.9, flex0: 0.3, ao0: 0.35 + 0.5 * q / R }); }
  return m.build();
}

export function plantGeos() {
  return {
    taro: [1, 2].map(s => clump(s * 11, { type: LEAF.taro, n: 8, lean: [0.3, 1.0], stem: [0.45, 1.0], L: [0.42, 0.72], asp: 0.80, pitch: [1.25, 2.1], bend: [0.3, 0.8], fold: 0.28, droop: 0.35, nx: 6, ny: 8, ripple: 0.02 })),
    monstera: [1, 2].map(s => clump(s * 23, { type: LEAF.monstera, n: 9, lean: [0.4, 1.15], stem: [0.35, 0.95], L: [0.40, 0.66], asp: 0.88, pitch: [1.1, 2.0], bend: [0.3, 0.9], fold: 0.22, droop: 0.4, nx: 6, ny: 8 })),
    fern: [1, 2, 3].map(s => clump(s * 37, { type: LEAF.fern, n: 13, turn: 1, lean: [0.1, 0.5], stem: [0.02, 0.10], L: [0.55, 0.95], asp: 0.36, pitch: [0.15, 0.75], bend: [1.0, 1.9], fold: 0.15, droop: 0.2, nx: 2, ny: 8, ao0: 0.2 })),
    banana: [1, 2].map(s => clump(s * 41, { type: LEAF.banana, n: 7, lean: [0.1, 0.45], stem: [0.5, 1.2], L: [1.1, 1.9], asp: 0.30, pitch: [0.15, 0.7], bend: [0.7, 1.5], fold: 0.35, droop: 0.15, nx: 4, ny: 12, sr: 0.026, ripple: 0.03 })),
    palm: [1, 2].map(s => clump(s * 53, { type: LEAF.palm, n: 9, lean: [0.1, 0.5], stem: [0.3, 0.8], L: [0.95, 1.6], asp: 0.55, pitch: [0.3, 0.95], bend: [0.7, 1.5], fold: 0.25, droop: 0.35, nx: 4, ny: 8 })),
    herb: [1, 2].map(s => clump(s * 61, { type: LEAF.oval, n: 12, lean: [0.2, 1.1], stem: [0.04, 0.16], L: [0.14, 0.27], asp: 0.55, pitch: [0.6, 1.5], bend: [0.3, 0.9], nx: 2, ny: 4, sr: 0.005, ao0: 0.3 })),
    bush: [1, 2].map(s => bush(s * 71, 34, 0.55, 0.9)),
    crown: [1, 2].map(s => bush(s * 83, 26, 1.0, 0.45, [0.8, 1.2])),
  };
}
void M4;
