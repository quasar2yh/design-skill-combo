// Jiknyeo (yellow jeogori, crimson chima, celestial scarf) and Gyeonu (white cotton, indigo kwaeja).
// Cloth is an analytic surface rebuilt each frame, so any film time can be evaluated on its own.
import * as THREE from 'three';
import { patch, U } from './core.js';
import { deckY, clamp, mix, smooth } from './world.js';
import { Grid, Hand, v3, ik, rows, pw, headGrid, hairGrid, headPoint, shoeGrid, kkotsin } from './body.js';
import { paintFace, goldBand, damask, hairTex } from './tex.js';

const TAU = Math.PI * 2, sq = (x) => x * x, gs = (x, s) => Math.exp(-x * x / (s * s));
const lc = (hex) => new THREE.Color(hex); // sRGB hex -> linear
const se = (s, e) => Math.sign(s) * Math.pow(Math.abs(s), e);

// ------------------------------------------------------------------ materials
let DAM, BAND, HAIR;
export function initPeopleTextures() { DAM = damask(); BAND = goldBand(); HAIR = hairTex(); }

const CLOTH_PARS = /* glsl */`varying vec2 vUvC; uniform sampler2D uDam,uBand; uniform vec4 uCl; uniform vec3 uTrim; uniform vec4 uCut; uniform vec3 uMoonCol2; float gGold=0.; float gMot=0.;`;
export function cloth(hex, o = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: lc(hex), roughness: o.r ?? 0.74, metalness: 0, side: THREE.DoubleSide, vertexColors: true,
    transparent: !!o.alpha, opacity: o.alpha ?? 1, depthWrite: o.dw ?? true,
  });
  const ru = o.ru ?? 6, rv = o.rv ?? 6, motif = o.motif ?? 0, trans = o.trans ?? 0.35;
  return patch(m, {
    key: 'cloth' + (o.band ? 'B' : '') + (o.trim ? 'T' : '') + (o.alpha ? 'A' : ''),
    uniforms: {
      uDam: { value: DAM }, uBand: { value: BAND }, uCl: { value: new THREE.Vector4(ru, rv, motif, trans) },
      uTrim: { value: lc(o.trim || 0xffffff) }, uCut: { value: new THREE.Vector4(...(o.cut || [2, 2, 2, 2])) }, uMoonCol2: U.uMoonCol,
    },
    vPars: 'varying vec2 vUvC;', vMain: 'vUvC=uv;', fPars: CLOTH_PARS,
    fColor: /* glsl */`{
      vec2 du=vUvC*uCl.xy; vec3 dm=texture2D(uDam,du).rgb; gMot=dm.r*uCl.z; float wv=texture2D(uDam,du*3.7).g;
      diffuseColor.rgb*=1.+gMot*.20+(wv-.5)*.10;
      ${o.trim ? `float tr=max(smoothstep(uCut.x-.004,uCut.x+.004,vUvC.y),step(vUvC.y,uCut.y)*step(uCut.z,sin(vUvC.x*6.2832)));
      diffuseColor.rgb=mix(diffuseColor.rgb,uTrim*(1.+(wv-.5)*.12),tr); gMot*=1.-tr;` : ''}
      ${o.band ? `float bv=(vUvC.y-uCut.x)/uCut.y; if(bv>0.&&bv<1.) gGold=texture2D(uBand,vec2(vUvC.x*uCut.z,1.-bv)).r;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.62,.22),gGold);` : ''} }`,
    fRough: 'roughnessFactor=clamp(roughnessFactor-gMot*.26-gGold*.40,.16,1.);',
    fLight: /* glsl */`{
      vec3 Vw=normalize(cameraPosition-vWP), Nw=inverseTransformDirection(normal,viewMatrix); float bl=max(dot(-Nw,uMoonDir),0.);
      reflectedLight.directDiffuse+=diffuseColor.rgb*uMoonCol2*bl*uCl.w*.60;                       // moon through the cloth
      float fz=pow(1.-clamp(dot(Nw,Vw),0.,1.),3.5), up=max(dot(Nw,uMoonDir)*.5+.5,0.);
      reflectedLight.directSpecular+=(diffuseColor.rgb*.6+.12)*vec3(.34,.44,.60)*fz*(.25+.75*up*up)*.62;  // nap along the edges
      ${o.alpha ? 'diffuseColor.a*=smoothstep(.078,.135,abs(vUvC.y-.5))*(.50+1.1*pow(max(1.-abs(dot(Nw,Vw)),0.),2.))*smoothstep(0.,.10,vUvC.y)*(1.-smoothstep(.90,1.,vUvC.y))*(.94+.10*abs(sin(vUvC.x*18.)));' : ''}
      ${o.band ? 'reflectedLight.directSpecular+=gGold*vec3(1.,.70,.30)*(.05+.16*pow(max(Nw.y*.5+.5,0.),3.));' : ''} }`,
  });
}

function skin(maps) {
  const m = new THREE.MeshStandardMaterial({ map: maps[0], roughness: 0.62, metalness: 0, side: THREE.DoubleSide, vertexColors: true });
  const uShut = { value: 0 };
  patch(m, {
    key: 'skin', uniforms: { uMap2: { value: maps[1] }, uShut, uMoonCol2: U.uMoonCol },
    fPars: 'uniform sampler2D uMap2; uniform float uShut; uniform vec3 uMoonCol2;',
    fColor: 'diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(uMap2,vMapUv).rgb,uShut);',
    fLight: /* glsl */`{
      vec3 Vw=normalize(cameraPosition-vWP), Nw=inverseTransformDirection(normal,viewMatrix); float fz=pow(1.-clamp(dot(Nw,Vw),0.,1.),3.);
      reflectedLight.directSpecular+=vec3(.30,.38,.50)*fz*max(dot(Nw,uMoonDir)*.5+.5,0.)*.42;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.030,.018,.012); }`,
  });
  m.uShut = uShut; return m;
}

function hairMat(line) {
  const m = new THREE.MeshStandardMaterial({ color: 0x15100f, roughness: 0.40, metalness: 0, side: THREE.DoubleSide, vertexColors: true, bumpMap: HAIR, bumpScale: 1.6, alphaToCoverage: !!line });
  return patch(m, {
    key: line ? (line === J_HAIR ? 'hairJ' : 'hairG') : 'hair', uniforms: { uMoonCol2: U.uMoonCol },
    ...(line ? { vPars: 'attribute float aD; varying float vD;', vMain: 'vD=aD;', fPars: 'varying float vD;',
      fColor: `{ float ph=atan(vOP.x,vOP.z); float wisp=texture2D(uN,vec2(ph*5.3,vOP.y*2.1)).r*.6+texture2D(uN,vec2(ph*17.,vOP.y*5.)).g*.4; float e=vD+(wisp-.5)*.0042; float al=clamp(e/max(fwidth(e),1e-5)+.5,0.,1.); if(al<.02) discard; diffuseColor.a=al; diffuseColor.rgb*=mix(1.55,1.,smoothstep(0.,.012,e)); ${line === J_HAIR ? 'float pt=(1.-smoothstep(.0005,.0013,abs(vOP.x)))*smoothstep(-.005,.02,vOP.z); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.43,.33),pt*.85);' : ''} }` } : {}),
    fLight: /* glsl */`{
      vec3 Vw=normalize(cameraPosition-vWP), Nw=inverseTransformDirection(normal,viewMatrix); float fz=pow(1.-clamp(dot(Nw,Vw),0.,1.),3.);
      reflectedLight.directSpecular+=vec3(.20,.28,.40)*fz*pow(max(dot(Nw,uMoonDir)*.5+.5,0.),2.)*.55; }`,
  });
}
export const plain = (hex, r = 0.6, o = {}) => patch(new THREE.MeshStandardMaterial({
  color: lc(hex), roughness: r, metalness: o.m ?? 0, side: THREE.DoubleSide, vertexColors: !!o.vc, emissive: lc(o.e ?? 0x000000),
}), { key: 'plain' });

// ------------------------------------------------------------------ cloth pieces
const T = v3(), D = v3(), B = v3(), Cc = v3(), tmp = v3(), tmp2 = v3(), BACK = v3(0, 0, -1);

// path of the arm with rounded shoulder and elbow: neck side -> shoulder -> elbow -> wrist, by arc length
const aL = [0, 0, 0], aD = [v3(), v3(), v3()], aR = [0, 0];
function armPath(N, S, E, W, rs, re) {
  const Q = [N, S, E, W]; for (let i = 0; i < 3; i++) { aD[i].copy(Q[i + 1]).sub(Q[i]); aL[i] = aD[i].length() || 1e-4; aD[i].multiplyScalar(1 / aL[i]); }
  aR[0] = Math.min(rs, aL[0] * .95, aL[1] * .45); aR[1] = Math.min(re, aL[1] * .5, aL[2] * .5);
  const total = aL[0] + aL[1] + aL[2], bend = (c, r, d0, d1, k, p, t) => { // quadratic corner
    const a = (1 - k) * (1 - k), b = k * k; p.copy(c).addScaledVector(d0, -r * a).addScaledVector(d1, r * b); t.copy(d0).multiplyScalar(1 - k).addScaledVector(d1, k).normalize(); };
  const f = (v, p, t) => {
    let s = v * total; const b1 = aL[0], b2 = aL[0] + aL[1];
    if (Math.abs(s - b1) < aR[0]) return bend(S, aR[0], aD[0], aD[1], (s - b1 + aR[0]) / (2 * aR[0]), p, t);
    if (Math.abs(s - b2) < aR[1]) return bend(E, aR[1], aD[1], aD[2], (s - b2 + aR[1]) / (2 * aR[1]), p, t);
    if (s < b1) { p.copy(N).addScaledVector(aD[0], s); t.copy(aD[0]); } else if (s < b2) { p.copy(S).addScaledVector(aD[1], s - b1); t.copy(aD[1]); } else { p.copy(E).addScaledVector(aD[2], s - b2); t.copy(aD[2]); }
  };
  f.vS = aL[0] / total; return f;
}
// bae-rae sleeve: follows the shoulder slope, the lower edge hangs in a curve and gathers again at the cuff
function sleeve(G, N, S, E, W, grav, o) {
  const path = armPath(N, S, E, W, .060, .105), C = v3(); let lastJ = -1, vert = 0;
  G.fill((u, w, out, i, j) => {
    if (j !== lastJ) { lastJ = j; path(w, C, T); const gt = grav.dot(T); D.copy(grav).addScaledVector(T, -gt); vert = smooth(0.80, 0.99, Math.abs(gt)); D.addScaledVector(BACK, vert * 0.9 + 0.05); D.addScaledVector(T, -D.dot(T)).normalize(); B.crossVectors(T, D); }
    const v = clamp((w - path.vS) / (1 - path.vS)), th = u * TAU, sn = Math.sin(th), cs = Math.cos(th), lo = Math.max(0, sn), rt = mix(o.r0, o.r1, v) * mix(.62, 1, smooth(0, path.vS, w));
    const bel = o.belly * smooth(0.05, 0.62, v) * (1 - o.gather * smooth(0.70, 1, v)) * (1 - 0.45 * vert), rb = rt + bel, free = smooth(0, .18, v);
    const wr = free * (1 - .55 * lo) * (0.0050 * Math.sin(v * 46 + th * 2 + o.sd) * gs(v - 0.5, 0.15) + 0.0034 * Math.sin(v * 25 + th * 3 + o.sd * 2) + 0.0042 * Math.sin(th * 5 + v * 9 + o.sd) * smooth(0.3, 0.9, v));
    const x = cs * (rt * (1 - (0.06 + 0.25 * smooth(0.4, 1, v)) * lo) + wr), y = sn * ((sn > 0 ? rb : rt) + wr);
    out[0] = C.x + B.x * x + D.x * y; out[1] = C.y + B.y * x + D.y * y; out[2] = C.z + B.z * x + D.z * y;
    out[3] = mix(1, 0.70, lo * (1 - smooth(0.05, 0.45, v))) * (1 - .22 * gs(v - .5, .07) * smooth(-.2, -.9, sn));
  });
}

// ribbon along path(s,out), its width turned by normal(s,out,tangent)
const p0 = v3(), p1 = v3(), st = v3(), sn_ = v3(), sw = v3();
function strip(G, path, width, normal, o = {}) {
  let lastJ = -1, h = 0;
  G.fill((u, v, out, i, j) => {
    if (j !== lastJ) {
      lastJ = j; path(v, p0);
      if (v > 0.985) { path(v - 0.01, p1); st.copy(p0).sub(p1).normalize(); } else { path(v + 0.01, p1); st.copy(p1).sub(p0).normalize(); }
      normal(v, sn_, st); sw.crossVectors(st, sn_).normalize(); h = width(v);
    }
    const k = (u - 0.5) * h, cup = (o.cup || 0) * (1 - sq(u * 2 - 1));
    out[0] = p0.x + sw.x * k + sn_.x * cup; out[1] = p0.y + sw.y * k + sn_.y * cup; out[2] = p0.z + sw.z * k + sn_.z * cup; out[3] = o.ao ? o.ao(u, v) : 1;
  });
}

const X3 = v3(), Y3 = v3(), M3 = new THREE.Matrix4(), aim = (a, b) => v3().copy(b).sub(a).normalize();
const whiteAttr = (geo, k = 1) => geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(k), 3));

class Figure {
  constructor() { this.root = new THREE.Group(); this.torso = new THREE.Group(); this.head = new THREE.Group(); this.root.add(this.torso); this.torso.add(this.head); }
  toRoot(x, y, z, out) { return out.set(x, y, z).applyMatrix4(this.torso.matrix); }
  add(...a) { for (const g of a) this.root.add(g.mesh || g); }
  shadows() { this.root.traverse(m => { if (m.isMesh) { m.castShadow = !(m.material.transparent); m.receiveShadow = true; m.frustumCulled = false; } }); }
  yT(y) { const R = this.R; let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; rows(R, m)[0] < y ? a = m : b = m; } return (a + b) / 2; }
  ears(hg, x) {
    for (const q of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), this.skin); whiteAttr(e.geometry, 0.94); e.geometry.attributes.uv.array.fill(0.06);
      e.scale.set(0.0058, 0.0205, 0.0128); e.position.set(q * x, -0.006, -0.008); e.rotation.set(-0.18, q * 0.30, q * -0.08); hg.add(e);
    }
  }
  setHand(i, E, W, P) {
    const g = this.hand[i], q = i ? -1 : 1, f = tmp.copy(W).sub(E).normalize(), H = P.handDir && P.handDir[i]; if (H) f.lerp(H.f, H.k).normalize();
    const up = tmp2.set(q * 0.5, 0.85, 0); if (H) up.lerp(H.up, H.k);
    X3.crossVectors(up, f).normalize(); Y3.crossVectors(f, X3); M3.makeBasis(X3, Y3, f);
    g.group.quaternion.setFromRotationMatrix(M3); g.group.position.copy(W).addScaledVector(f, 0.010); g.set(P.curl[i], 0.3, P.thumb ? P.thumb[i] : 0.5);
  }
  // collar (git) with its white dongjeong; the left panel laps over the right
  collar(pts, w1, w2, inset, yA, yB) {
    const h = this.H.hip, cr = new THREE.CatmullRomCurve3(pts.map(p => v3(p[0], p[1] - h, p[2])), false, 'centripetal');
    const nrm = (v, n) => { cr.getPoint(v, n); const y = n.y + h; n.set(n.x * 1.1, smooth(yA, yB, y) * 0.10 + 0.01, n.z + 0.02).normalize(); };
    strip(this.git, (v, p) => cr.getPoint(clamp(v), p), () => w1, nrm, { cup: 0.0045 });
    const off = v3(), nn = v3(), tt = v3(), t2 = v3();
    strip(this.dong, (v, p) => { const k = v * 0.79 + 0.035; cr.getPoint(k, p); cr.getPoint(Math.min(1, k + 0.01), t2); tt.copy(t2).sub(p).normalize(); nrm(k, nn); off.crossVectors(tt, nn).normalize(); p.addScaledVector(off, -inset).addScaledVector(nn, 0.0054); }, () => w2, (v, n) => nrm(v * 0.79 + 0.035, n), { cup: 0.001 });
  }
  neckTube(y0, y1, r0, r1) {
    const h = this.H.hip;
    this.neck.fill((u, v, o) => {
      const a = u * TAU, r = mix(r0, r1, smooth(0, 0.6, v)); o[0] = Math.sin(a) * r; o[1] = mix(y0, y1, v) - h; o[2] = Math.cos(a) * r * 1.02 - 0.004 + 0.010 * v;
      o[3] = mix(0.72, 1, smooth(0.1, 0.8, v)) * mix(1, 0.74, smooth(0.55, 1, v) * smooth(-0.2, 0.8, Math.cos(a)));
    });
  }
}

// ================================================================== JIKNYEO
const J_HAIR = [[0, .071], [.10, .0705], [.40, .066], [.75, .050], [1.02, .028], [1.24, .002], [1.36, -.012], [1.46, -.004], [1.60, .010], [1.74, -.012], [1.92, -.060], [2.25, -.086], [3.1416, -.090]];
export class Jiknyeo extends Figure {
  constructor() {
    super();
    this.H = { hip: 0.86 };
    const skirt = cloth(0x9e1519, { r: .50, ru: 20, rv: 9, motif: 0, trans: .30, band: true, cut: [.795, .125, 9, 0] }), under = cloth(0xd8d2c6, { r: .8, trans: .3, ru: 20, rv: 10 });
    const jeo = cloth(0xcfae74, { r: .55, ru: 7, rv: 4, motif: 0, trans: .16 }), jslv = cloth(0xcfae74, { r: .55, ru: 4, rv: 5, motif: 0, trans: .26, trim: 0x55122c, cut: [.885, -1, 2, 0] });
    const maroon = cloth(0x641430, { r: .5, trans: .3, ru: 1, rv: 6 }), white = cloth(0xe9e4d8, { r: .7, trans: .2 });
    const gauze = cloth(0xa9c9cc, { r: .5, trans: .9, alpha: .40, dw: false, ru: 1, rv: 9, motif: .12 });
    this.chima = new Grid(156, 44, skirt, { closed: true, flip: true }); this.petti = new Grid(84, 14, under, { closed: true, flip: true });
    this.bodice = new Grid(56, 26, jeo, { closed: true }); this.band = new Grid(56, 4, white, { closed: true });
    this.slv = [0, 1].map(() => new Grid(28, 44, jslv, { closed: true })); this.git = new Grid(5, 48, maroon); this.dong = new Grid(3, 40, white);
    this.gor = [new Grid(4, 30, maroon), new Grid(4, 30, maroon), new Grid(4, 18, maroon)];
    this.scarf = new Grid(8, 120, gauze); this.scarf.mesh.renderOrder = 6;
    this.legs = [0, 1].map(() => new Grid(12, 14, white, { closed: true }));

    // head
    const face = paintFace({ skin: '#eccdb4', blush: '226,112,104', blushA: .42, shade: '176,110,84', brow: '40,24,20', browA: .74, browY: .0245, browArc: .0056, browW: .0025, lip: '#b43440', lipW: .0126, eyeW: .0142, eyeH: .0072, lash: .0016, smile: .0022 });
    this.skin = skin(face); const shape = { w: 1.0, jaw: -.05, nose: .92 }, hm = hairMat();
    const hg = this.hg = new THREE.Group(); hg.scale.setScalar(1.10); hg.position.y = .098; this.head.add(hg); hg.add(headGrid(shape, this.skin).mesh);
    const hair = hairGrid(shape, hairMat(J_HAIR), J_HAIR,
      (a, y, o) => .0085 + .0050 * smooth(.03, .10, y) + .0045 * gs(a - 1.15, .55) * smooth(-.02, .05, y) - .0052 * gs(o[0], .0030) * smooth(.02, .06, y) * (o[2] > -.06 ? 1 : 0),
      (x, y, z) => [Math.atan2(y + .055, z + .098) * 2.2, Math.abs(x) * 6 + .5 * Math.sign(x)]);
    hg.add(hair.mesh); this.ears(hg, .0725);
    const bun = new Grid(30, 26, hm, { closed: true, static: true });
    bun.fill((u, v, o) => { const a = u * TAU, l = (v - .5) * Math.PI, r = Math.cos(l), tw = .0030 * Math.sin(a * 2 + v * 11); o[0] = Math.cos(a) * r * (.0420 + tw); o[1] = Math.sin(a) * r * (.0335 + tw) - .050; o[2] = Math.sin(l) * .033 - .090; }); hg.add(bun.mesh);
    const gold = plain(0xd9a441, .30, { m: .45, e: 0x1c1004 }), jade = plain(0x5fb59a, .25, { e: 0x04110c }), coral = plain(0xc8372a, .35, { e: 0x120202 });
    const mk = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
    const pin = mk(new THREE.CylinderGeometry(.0030, .0024, .164, 8), gold, .006, -.046, -.098); pin.rotation.z = Math.PI / 2 - .10;
    hg.add(pin, mk(new THREE.SphereGeometry(.0080, 12, 10), jade, .089, -.038, -.098), mk(new THREE.SphereGeometry(.0050, 10, 8), gold, .0795, -.039, -.098));
    const cj = mk(new THREE.SphereGeometry(.0085, 12, 10), gold, 0, .101, .046); cj.scale.set(.75, .62, 1.7); cj.rotation.x = .62;
    hg.add(cj, mk(new THREE.SphereGeometry(.0040, 10, 8), coral, 0, .0995, .056));
    this.neck = new Grid(20, 6, this.skin, { closed: true }); this.neck.uv.fill(.06); this.daeng = [new Grid(4, 20, maroon), new Grid(4, 20, maroon)];
    this.hand = [new Hand(this.skin, .97, 1), new Hand(this.skin, .97, -1)]; for (const h of this.hand) for (const f of [h.palm, ...h.fing]) f.uv.fill(.06);
    const shoe = cloth(0xc23a52, { r: .45, motif: .6, ru: 1, rv: 1 });
    this.shoe = [0, 1].map(() => kkotsin(shoe, white));
    // norigae: jade ring, knot and tassel
    this.nori = new THREE.Group(); const ts = mk(new THREE.CylinderGeometry(.0050, .0125, .105, 12, 1), cloth(0xd88f2e, { r: .6 }), 0, -.133, 0); whiteAttr(ts.geometry);
    this.nori.add(mk(new THREE.TorusGeometry(.0135, .0055, 8, 18), jade, 0, -.050, 0), mk(new THREE.SphereGeometry(.0075, 10, 8), gold, 0, -.026, 0), mk(new THREE.SphereGeometry(.0085, 10, 8), coral, 0, -.075, 0), ts, mk(new THREE.CylinderGeometry(.0012, .0012, .05, 5), coral, 0, -.01, 0));

    this.torso.add(this.bodice.mesh, this.band.mesh, this.git.mesh, this.dong.mesh, this.neck.mesh);
    this.add(this.chima, this.petti, ...this.slv, ...this.gor, this.scarf, ...this.legs, ...this.daeng, this.hand[0].group, this.hand[1].group, ...this.shoe, this.nori);
    this.shadows(); this.build();
  }

  build() { // pieces that never change shape, in torso space (y measured from the hip)
    const h = this.H.hip;
    const R = this.R = [[1.062, .178, .150, .002], [1.098, .164, .136, .003], [1.150, .152, .122, .005], [1.195, .157, .121, .006], [1.235, .164, .112, .004], [1.268, .164, .096, .000], [1.293, .146, .079, -.003], [1.315, .110, .064, -.006], [1.334, .074, .054, -.006], [1.350, .053, .049, -.004]];
    this.bodice.fill((u, v, o) => {
      const [y, rx, rz, cz] = rows(R, v), a = u * TAU, c = Math.cos(a), s = Math.sin(a), wr = .0022 * Math.sin(a * 7 + y * 30) * smooth(1.25, 1.10, y);
      const bk = 1 - .09 * smooth(.30, 0, v) * smooth(.1, -.8, c); o[0] = se(s, .92) * (rx + wr); o[1] = y - h - .010 * smooth(.35, 0, v) * s * s; o[2] = se(c, .92) * (rz + wr) * bk + cz; o[3] = mix(.72, 1, smooth(0, .20, v));
    });
    this.collar([[-.016, 1.238, .1195], [-.034, 1.292, .088], [-.052, 1.338, .036], [-.050, 1.357, -.008], [-.036, 1.366, -.038], [0, 1.370, -.052], [.036, 1.366, -.038], [.050, 1.357, -.008], [.052, 1.338, .036], [.034, 1.292, .090], [-.004, 1.232, .1255], [-.042, 1.176, .1300], [-.062, 1.140, .1300]], .0375, .0150, .0135, 1.27, 1.34);
    this.neckTube(1.325, 1.425, .0445, .0385); this.head.position.set(0, 1.394 - h, .006);
    this.band.fill((u, v, o) => { const a = u * TAU; o[0] = Math.sin(a) * .1395; o[1] = mix(1.165, 1.222, v) - h; o[2] = Math.cos(a) * .1125 + .004; o[3] = .7; });
  }

  // P: pose from the choreography
  update(P) {
    const { t: time, v: spd } = P, h = this.H, run = clamp(spd / 2.8), k = P.psi * TAU, w = P.wind ?? .3, sl = P.slope, dirX = P.dir;
    this.root.position.set(P.x, P.y, P.z); this.root.rotation.set(0, P.yaw, 0); this.root.updateMatrix();
    const bob = -.022 - .030 * run * Math.cos(k * 2 + .6), lean = P.lean, br = .004 * Math.sin(time * 1.9);
    this.torso.position.set(.012 * run * Math.sin(k), h.hip + bob + br, -.01 + P.push); this.torso.rotation.set(lean, P.twist + .10 * run * Math.sin(k), .025 * run * Math.sin(k), 'YXZ'); this.torso.updateMatrix();
    this.head.rotation.set(P.hp - lean * .75, P.hy, P.hr || 0, 'YXZ'); this.head.updateMatrix(); this.skin.uShut.value = P.shut;

    // legs
    const hipY = h.hip + bob, kn = [v3(), v3()], an = [v3(), v3()];
    for (const i of [0, 1]) {
      const q = i ? -1 : 1, f = P.foot[i], fz = (f.x - P.x) * dirX, fy = f.y + (deckY(f.x) - deckY(P.x)) * P.onDeck, tip = Math.sin(Math.max(0, f.pitch));
      const S = tmp.set(q * .072, hipY, 0), A = an[i].set(q * .062, fy + .075 + .06 * tip, fz - .02 * f.pitch); ik(S, A, .405, .400, tmp2.set(q * .10, 0, 1), kn[i]);
      this.shoe[i].position.set(q * .062, fy + .05 * tip, fz); this.shoe[i].rotation.set(f.pitch - Math.atan(sl * dirX * P.onDeck) * (f.y < .02 ? 1 : .4), q * .10, 0);
      const K = kn[i]; this.legs[i].fill((u, v, o) => { const a = u * TAU, r = mix(.060, .034, smooth(0, .9, v)); o[0] = mix(K.x, A.x, v) + Math.cos(a) * r; o[1] = mix(K.y, A.y - .03, v); o[2] = mix(K.z, A.z, v) + Math.sin(a) * r; });
    }

    // skirt: chest band -> hem. What depends on the angle only or on the height only is worked out once per column / row.
    const top = this.toRoot(0, 1.215 - h.hip, .004, v3()), tp = this.torso.position, lag = P.lag, dr = P.drag, hold = P.hold, fm = P.frontMax ?? 9, hemY = .030 + .035 * run, slz = sl * dirX * P.onDeck;
    const column = (th) => {
      const sn = Math.sin(th), cs = Math.cos(th);
      return { sn, cs, hem: .012 * Math.sin(3 * th - time * 2.3) * (.4 + run) + hold * .215 * gs(Math.atan2(Math.sin(th - .75), Math.cos(th - .75)), .82) + .045 * run * Math.max(0, cs),
        w1: 13 * th + .9 * Math.sin(2 * th + 1.1), w1r: 1.4 * run * Math.sin(k * 2 + th), w2: 22 * th + 1.7 + .7 * Math.sin(3 * th), c3: Math.cos(30 * th + .6), back: mix(.80, 1.30, .5 - .5 * cs), p1: 2 * th + time * 1.6, p2: k * 2 + th * 2, p3: time * 1.3 + th * 3 };
    };
    const line = (vv) => {
      const vq = Math.max(0, (vv - .085) / .915), prof = .118 + .315 * Math.pow(vq, .70) + .110 * vv * vv * (1 - .20 * run) + .022 * Math.sin(Math.PI * Math.min(1, vq * 1.6)), rz = prof * mix(.80, .97, smooth(.05, .35, vv));
      return { vv, rx: prof * mix(1, .86, run * vv), rf: rz * mix(1, .74, run * vv), rb: rz * mix(1, 1.18, run * vv), pull: dr * Math.pow(vv, 1.7), sag: lag * Math.sin(vv * 2.6) * .10, am: (.0030 + .043 * Math.pow(vv, 1.25)) * mix(.12, 1, smooth(.10, .26, vv)), sw: .55 * Math.sin(time * 1.1 + vv * 2.2) * vv, fine: .0040 * (1 - smooth(.1, .6, vv)) * smooth(.12, .22, vv),
        tuck: 1 - .105 * smooth(.21, .10, vv), lay: smooth(.35, 1, vv) * .55, a1: smooth(0, .25, vv) * .9 + .10, a2: mix(.62, 1, smooth(0, .10, vv)), rr: .125 + .035 * vv };
    };
    const SK = (c, l, o, inner, dy) => {
      const { sn, cs } = c, vv = l.vv, y = mix(top.y, hemY + dy + c.hem, vv), ax = clamp((y - hipY) / (top.y - hipY)), rz = cs > 0 ? l.rf : l.rb, sx = sn / l.rx, sz = cs / rz;
      const cx = mix(tp.x * (1 - vv), top.x, ax), cz = mix(tp.z * (1 - vv), top.z, ax) - l.pull * (.35 + .65 * (cs < 0 ? 1 : .45)) - l.sag;
      let r = 1 / Math.sqrt(sx * sx + sz * sz), press = 0; const below = y < hipY + .02 ? smooth(hipY + .02, hipY - .16, y) : 0;
      if (below > 0) for (let i = 0; i < 2; i++) { // knees and shins push the cloth
        const K = kn[i], A = an[i]; let lx, lz;
        if (y > K.y) { const q = clamp((hipY - y) / (hipY - K.y)); lx = mix((i ? -1 : 1) * .072, K.x, q); lz = K.z * q; } else { const q = clamp((K.y - y) / (K.y - A.y)); lx = mix(K.x, A.x, q); lz = mix(K.z, A.z + .04, q); }
        lx -= cx; lz -= cz; const pr = lx * sn + lz * cs, pe = Math.abs(lx * cs - lz * sn), rr = l.rr;
        if (pe < rr && pr > 0) { const e = (pr + Math.sqrt(rr * rr - pe * pe) * .92 - r) * below - .06 * (1 - below); if (e > -.06) { const kk = smooth(-.06, .10, e); r += Math.max(0, e) + .012 * kk; press = Math.max(press, kk); } }
      }
      // pleats: fine at the band, gathering into broad folds at the hem
      const q1 = .5 + .5 * Math.cos(c.w1 + l.sw + c.w1r * vv), am = l.am * (1 - .62 * press) * c.back, fold = (q1 * (1.62 - .62 * q1) * 2 - 1) * am + Math.cos(c.w2 - time * .5 * vv) * am * .36 + c.c3 * l.fine;
      r += fold + (.016 * Math.sin(c.p1 - vv * 4) + .022 * run * Math.sin(c.p2 - vv * 5)) * vv * vv + w * .012 * Math.sin(c.p3 - vv * 5) * vv; r *= l.tuck;
      if (inner) r = r * .895 - .018; // the underskirt always stays inside
      let z = cz + cs * r; if (z > fm) z = fm + (z - fm) * .10;
      o[0] = cx + sn * r; o[1] = Math.max(y, slz * z + .012 + dy * .2) + slz * z * l.lay; o[2] = z;
      o[3] = mix(1, mix(.40, 1.06, clamp(.5 + fold / (am * 2.4 + .004))), l.a1) * l.a2;
    };
    const fillSkirt = (G, v0, inner, dy, tone) => { const cols = []; for (let i = 0; i <= G.nu; i++) cols.push(column(i / G.nu * TAU)); let lj = -1, l; G.fill((u, v, o, i, j) => { if (j !== lj) { lj = j; l = line(mix(v0, 1, v)); } SK(cols[i], l, o, inner, dy); o[3] *= tone; }); };
    fillSkirt(this.chima, 0, false, 0, 1); fillSkirt(this.petti, .78, true, -.018, .9);

    // arms
    const S = this.S = [], E = this.E = [], W = this.W = [];
    for (const i of [0, 1]) {
      const q = i ? -1 : 1; S[i] = this.toRoot(q * .141, 1.252 - h.hip, -.002, v3()); W[i] = P.wrist[i].clone(); E[i] = v3(); ik(S[i], W[i], .262, .238, P.elbow[i], E[i]);
      sleeve(this.slv[i], this.toRoot(q * .066, 1.279 - h.hip, -.004, v3()), S[i], E[i], W[i].clone().addScaledVector(aim(E[i], W[i]), .004), v3(0, -1, -.66 * dr - .18 * lag).normalize(), { r0: .054, r1: .036, belly: .108, gather: .60, sd: i * 3 + 1 });
      this.setHand(i, E[i], W[i], P);
    }

    // goreum: two long ribbons and one bow loop on the right breast
    const kt = this.toRoot(-.056, 1.158 - h.hip, .132, v3()), oo = [0, 0, 0, 0];
    const rad = (y, x, z) => { const vv = clamp((top.y - y) / (top.y - hemY)); SK(column(Math.atan2(x, z)), line(vv), oo, false, 0); return Math.hypot(oo[0], oo[2]) + .016 + .012 * vv; };
    [.62, .74].forEach((L, id) => {
      const pts = []; let p = kt.clone(); const N = 14, wd = v3(-.10 + .22 * id, -.05, -.90);
      for (let i = 0; i <= N; i++) {
        const s = i / N; pts.push(p.clone()); const fl = clamp(run * 1.05 + w * .22) * (.45 + .75 * s), d = v3(0, -1, 0).addScaledVector(wd, fl * 1.25);
        d.x += .20 * Math.sin(time * (3.0 + run * 5) - s * 6 + id * 1.7) * (.2 + s) * (.35 + run) + (id ? -.10 : .05); d.y += .22 * Math.sin(time * (3.3 + run * 5) - s * 7 + id) * s * run; d.z += .14 * Math.cos(time * 2.6 - s * 5 + id * 2) * (.3 + run); d.normalize();
        p = p.clone().addScaledVector(d, L / N);
        if (p.y < top.y) { const r = Math.hypot(p.x, p.z), m = rad(p.y, p.x, p.z) + id * .008; if (r < m) { p.x *= m / r; p.z *= m / r; } } else { const r = Math.hypot(p.x / .165, p.z / .135); if (r < 1.06) { p.x *= 1.06 / r; p.z *= 1.06 / r; } }
      }
      const c = new THREE.CatmullRomCurve3(pts);
      strip(this.gor[id], (v, o) => c.getPoint(clamp(v), o), (v) => .043 * mix(.82, 1, smooth(0, .2, v)), (v, n) => { c.getPoint(v, n); n.y = .05 + .3 * Math.sin(time * 3 - v * 6 + id); n.normalize(); }, { ao: (u, v) => mix(.7, 1, smooth(0, .15, v)) });
    });
    { const c = new THREE.CatmullRomCurve3([[-.056, 1.160, .134], [-.010, 1.172, .146], [.045, 1.166, .150], [.066, 1.152, .148], [.040, 1.142, .152], [-.012, 1.146, .150], [-.058, 1.156, .138]].map(q => this.toRoot(q[0], q[1] - h.hip, q[2], v3())));
      strip(this.gor[2], (v, o) => c.getPoint(clamp(v), o), () => .034, (v, n) => n.set(-.1, .15, 1).normalize(), { cup: .002 }); }
    this.nori.position.copy(this.toRoot(-.034, 1.150 - h.hip, .146, tmp)); this.nori.rotation.set(-.10 + 1.05 * dr + .10 * Math.sin(time * 2.7), 0, .10 * Math.sin(time * 2.2 + 1) + .22 * run * Math.sin(k));

    // celestial scarf: behind the back, over both forearms, tails streaming like the apsaras on the Emille bell
    const L = P.scarfL ?? 1.9, up = P.scarfUp ?? .42, ea = [v3(.030, .035, -.085).add(E[0]), v3(-.030, .035, -.085).add(E[1])]; // caught in the crook of each elbow, outside the sleeve
    const tail = (i, s, o) => {
      const q = i ? -1 : 1, e = ea[i], K = P.scarfK ? P.scarfK[i] : 1, a = s * L * K, amp = (.03 + .20 * s) * (1 + .3 * run) * K, ph = time * (1.55 + run * 1.5) + i * 2.1;
      return o.set(e.x + q * (.035 + .143 * a + .20 * a * Math.sin(s * 3.1 + i)) + amp * .6 * Math.sin(s * 6.2 - ph + 1),
        e.y - .055 - .135 * Math.sin(Math.min(1, s * 2.6) * Math.PI) * (1 - run * .7) + up * a * smooth(.05, .9, s) + amp * Math.sin(s * 7.4 - ph),
        e.z - .03 - a * mix(.62, .86, run) + amp * .35 * Math.cos(s * 5 - ph));
    };
    const ta = tail(0, 0, v3()), tb = tail(1, 0, v3());
    const back = (s, o) => { o.lerpVectors(ta, tb, s); const sg = 4 * s * (1 - s); o.y += -.05 * sg + .07 * smooth(.1, .4, s) * smooth(.9, .6, s); o.z -= .20 * Math.pow(Math.max(0, sg), .7); return o; };
    strip(this.scarf, (v, o) => v < .42 ? tail(0, 1 - v / .42, o) : v > .58 ? tail(1, (v - .58) / .42, o) : back((v - .42) / .16, o),
      (v) => .165 * mix(.55, 1, smooth(0, .12, v) * smooth(1, .88, v)) * (1 - .52 * gs(v - .5, .10)), (v, n) => { const a = v * 9 - time * 1.1; n.set(.35 * Math.sin(a), .75, .55 * Math.cos(a * .7)).normalize(); }, { cup: .012 });

    // ribbon at the chignon
    const h0 = v3(0, -.060, -.114).multiplyScalar(1.10); h0.y += .098; h0.applyMatrix4(this.head.matrix).applyMatrix4(this.torso.matrix); const f = clamp(run + w * .25);
    this.daeng.forEach((G, i) => strip(G, (v, o) => { const q = i ? -1 : 1, a = v * .30; o.set(h0.x + q * (.008 + .05 * v) + .020 * v * Math.sin(time * 5 - v * 5 + i), h0.y - a * mix(1, .45, f) + .02 * v * Math.sin(time * 6 - v * 6 + i), h0.z - .012 * Math.sin(v * 3.1) - a * f * .85 - .012); },
      (v) => .020 + .004 * v, (v, n) => n.set(.2 * Math.sin(v * 4 + time * 3), .35, -1).normalize()));
  }
}

// ================================================================== GYEONU
const G_HAIR = [[0, .064], [.35, .064], [.80, .055], [1.08, .026], [1.24, -.006], [1.36, -.020], [1.45, -.010], [1.58, .008], [1.74, -.008], [1.95, -.052], [2.3, -.078], [3.1416, -.082]];
export class Gyeonu extends Figure {
  constructor() {
    super(); this.H = { hip: 0.94 };
    const cot = cloth(0xcfc8b8, { r: .86, ru: 4, rv: 4, trans: .16 }), slv = cloth(0xcfc8b8, { r: .86, ru: 3, rv: 3, trans: .24, trim: 0xbdb5a2, cut: [.95, -1, 2, 0] });
    const indigo = cloth(0x1d4259, { r: .60, ru: 6, rv: 5, trans: .30, motif: 0 }), sash = cloth(0x8c3a26, { r: .7, ru: 6, rv: 1, trans: .1 }), white = cloth(0xe6e1d5, { r: .75, trans: .2 }), straw = cloth(0x9a7a46, { r: .95, trans: 0 });
    this.bod = new Grid(56, 30, cot, { closed: true }); this.vest = new Grid(60, 30, indigo); this.slv = [0, 1].map(() => new Grid(28, 44, slv, { closed: true }));
    this.pants = [0, 1].map(() => new Grid(30, 34, cot, { closed: true, flip: true })); this.flap = [0, 1, 2, 3].map(() => new Grid(16, 22, indigo)); this.belt = new Grid(56, 5, sash, { closed: true });
    this.bt = [0, 1].map(() => new Grid(4, 18, sash)); this.git = new Grid(5, 44, cloth(0xa79f8d, { r: .85, trans: .1, ru: 1, rv: 6 })); this.dong = new Grid(3, 40, white); this.dae = [0, 1].map(() => new Grid(20, 4, indigo, { closed: true, flip: true }));
    const face = paintFace({ skin: '#d9ac86', blush: '205,96,74', blushA: .24, shade: '140,82,56', brow: '22,14,12', browA: .92, browY: .0250, browArc: .0040, browW: .0044, lip: '#a4574c', lipW: .0152, eyeW: .0140, eyeH: .0062, lash: .0014, smile: .0022 });
    this.skin = skin(face); const shape = { w: 1.035, jaw: .16, nose: 1.12 }, hm = hairMat();
    const hg = this.hg = new THREE.Group(); hg.scale.setScalar(1.135); hg.position.y = .102; this.head.add(hg);
    hg.add(headGrid(shape, this.skin).mesh, hairGrid(shape, hairMat(G_HAIR), G_HAIR, (a, y) => .0065 + .0030 * smooth(.02, .09, y), (x, y, z) => [Math.atan2(x, z + .01) * 2.4, (y + .1) * 5]).mesh); this.ears(hg, .0750);
    // topknot with its tie, white headband
    const knot = new Grid(24, 16, hm, { closed: true, static: true });
    knot.fill((u, v, o) => { const a = u * TAU, r = pw([[0, .026], [.14, .0165], [.26, .0150], [.42, .0200], [.70, .0235], [.90, .0185], [1, .0008]], v) + .0016 * Math.sin(a * 3 + v * 9); o[0] = Math.cos(a) * r; o[2] = Math.sin(a) * r - .012 - .010 * v; o[1] = .104 + v * .066; }); hg.add(knot.mesh);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(.0162, .0036, 8, 20), plain(0xd9a441, .4, { m: .3, e: 0x140b02 })); tie.rotation.x = Math.PI / 2; tie.position.set(0, .1185, -.014); hg.add(tie);
    const bandW = new Grid(64, 4, white, { closed: true, static: true });
    bandW.fill((u, v, o) => { const phi = (u - .5) * TAU, y = mix(.034, .058, v) - .016 * (.5 - .5 * Math.cos(phi)); let a = 0, b = 1; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; headPoint(shape, phi, m, o); o[1] < y ? a = m : b = m; } headPoint(shape, phi, a, o, .0118); o[3] = 1; }); hg.add(bandW.mesh);
    this.tails = [0, 1].map(() => new Grid(4, 22, white));
    this.neck = new Grid(20, 6, this.skin, { closed: true }); this.neck.uv.fill(.06); this.hand = [new Hand(this.skin, 1.12, 1), new Hand(this.skin, 1.12, -1)]; for (const q of this.hand) for (const f of [q.palm, ...q.fing]) f.uv.fill(.06);
    this.shoe = [0, 1].map(() => { const g = new THREE.Group(); g.add(shoeGrid(white, .250, .086, .074, .010).mesh, shoeGrid(straw, .262, .094, .036, .012).mesh); return g; });
    this.torso.add(this.bod.mesh, this.vest.mesh, this.git.mesh, this.dong.mesh, this.neck.mesh, this.belt.mesh);
    this.add(...this.slv, ...this.pants, ...this.flap, ...this.bt, ...this.tails, ...this.dae, this.hand[0].group, this.hand[1].group, ...this.shoe); this.shadows(); this.build();
  }

  build() {
    const h = this.H.hip, R = this.R = [[.900, .168, .128, .000], [.960, .160, .124, .000], [1.040, .152, .118, .002], [1.130, .162, .122, .004], [1.220, .176, .126, .006], [1.300, .188, .122, .004], [1.365, .188, .108, .000], [1.405, .172, .092, -.004], [1.435, .132, .074, -.008], [1.458, .088, .062, -.008], [1.476, .060, .055, -.006]];
    this.bod.fill((u, v, o) => { const [y, rx, rz, cz] = rows(R, v), a = u * TAU, wr = .003 * Math.sin(a * 6 + y * 26) * smooth(1.3, 1.0, y); o[0] = se(Math.sin(a), .92) * (rx + wr); o[1] = y - h; o[2] = se(Math.cos(a), .92) * (rz + wr) + cz; });
    // sleeveless kwaeja, open at the front in a long V
    this.vest.fill((u, v, o) => {
      const y = mix(.955, 1.452, v), [, rx, rz, cz] = rows(R, this.yT(y)), op = mix(.10, .60, Math.pow(v, 1.4)), a = mix(op, TAU - op, u), ex = .0095 + .003 * Math.sin(a * 5 + y * 20) * smooth(1.3, 1.0, y);
      o[0] = se(Math.sin(a), .92) * (rx + ex); o[1] = y - h; o[2] = se(Math.cos(a), .92) * (rz + ex) + cz; o[3] = mix(.8, 1, smooth(0, .15, v));
    });
    this.collar([[-.012, 1.300, .1360], [-.036, 1.372, .1010], [-.060, 1.440, .042], [-.059, 1.470, -.010], [-.043, 1.485, -.044], [0, 1.491, -.060], [.043, 1.485, -.044], [.059, 1.470, -.010], [.060, 1.440, .042], [.036, 1.372, .1030], [-.006, 1.290, .1405], [-.050, 1.200, .1390], [-.074, 1.150, .1330]], .046, .0165, .0165, 1.37, 1.46);
    this.neckTube(1.445, 1.555, .0535, .0480); this.head.position.set(0, 1.520 - h, .008);
    const [, bx, bz, bc] = rows(R, this.yT(1.0)); this.belt.fill((u, v, o) => { const a = u * TAU, r = .014 + .010 * Math.sin(v * Math.PI); o[0] = se(Math.sin(a), .92) * (bx + r); o[1] = mix(.972, 1.036, v) - h + .006 * Math.sin(a + 1); o[2] = se(Math.cos(a), .92) * (bz + r) + bc; });
  }

  update(P) {
    const { t: time, v: spd } = P, h = this.H, run = clamp(spd / 2.8), k = P.psi * TAU, w = P.wind ?? .3, sl = P.slope, dirX = P.dir;
    this.root.position.set(P.x, P.y, P.z); this.root.rotation.set(0, P.yaw, 0); this.root.updateMatrix();
    const bob = -.028 - .036 * run * Math.cos(k * 2 + .6), lean = P.lean, br = .004 * Math.sin(time * 1.7 + 1);
    this.torso.position.set(.014 * run * Math.sin(k), h.hip + bob + br, -.01 + P.push); this.torso.rotation.set(lean, P.twist + .13 * run * Math.sin(k), .025 * run * Math.sin(k), 'YXZ'); this.torso.updateMatrix();
    this.head.rotation.set(P.hp - lean * .75, P.hy, P.hr || 0, 'YXZ'); this.head.updateMatrix(); this.skin.uShut.value = P.shut;
    const hipY = h.hip + bob, dr = P.drag, lag = P.lag, K2 = [], A2 = [];
    for (const i of [0, 1]) {
      const q = i ? -1 : 1, f = P.foot[i], fz = (f.x - P.x) * dirX, fy = f.y + (deckY(f.x) - deckY(P.x)) * P.onDeck, tip = Math.sin(Math.max(0, f.pitch));
      const S = v3(q * .088, hipY, -.005), A = A2[i] = v3(q * .082, fy + .085 + .07 * tip, fz - .03 * f.pitch), K = K2[i] = v3(); ik(S, A, .448, .440, tmp.set(q * .16, 0, 1), K);
      this.shoe[i].position.set(q * .082, fy + .055 * tip, fz); this.shoe[i].rotation.set(f.pitch - Math.atan(sl * dirX * P.onDeck) * (f.y < .02 ? 1 : .4), q * .14, 0);
      this.pants[i].fill((u, v, o) => {
        const a = u * TAU, up = v < .52, s = up ? v / .52 : (v - .52) / .48, x = up ? mix(S.x, K.x, s) : mix(K.x, A.x, s), y = up ? mix(S.y + .05, K.y, s) : mix(K.y, A.y - .005, s), z = up ? mix(S.z, K.z, s) : mix(K.z, A.z, s), sn = Math.sin(a), cs = Math.cos(a);
        let r = pw([[0, .080], [.10, .102], [.25, .114], [.55, .104], [.80, .098], [.92, .070], [.97, .046], [1, .046]], v);
        r += (.0085 * Math.sin(a * 5 + v * 8 + i) + .0060 * Math.sin(v * 30 + a * 2 + time * .6)) * smooth(.15, .5, v) * smooth(.97, .85, v) + .012 * Math.sin(v * 52 + a) * smooth(.70, .84, v) * smooth(.96, .90, v);
        const bag = smooth(.35, .72, v) * smooth(.96, .80, v); o[0] = x + sn * r; o[1] = y - .020 * bag; o[2] = z + cs * r * (1 + .12 * bag) - bag * (.018 + .10 * dr + .03 * run * Math.max(0, -cs)); o[3] = mix(.60, 1, smooth(0, .3, v)) * (.88 + .12 * Math.sin(a * 5 + v * 8 + i));
      });
      this.dae[i].fill((u, v, o) => { const a = u * TAU, r = .052; o[0] = A.x + Math.sin(a) * r; o[1] = A.y + mix(.020, -.004, v); o[2] = A.z + Math.cos(a) * r; });
    }
    // kwaeja panels below the sash
    const wst = this.toRoot(0, .985 - h.hip, .002, v3());
    [[.09, 1.56], [1.46, 3.07], [3.21, 4.82], [4.72, 6.19]].forEach(([a0, a1], id) => {
      const front = id === 0 || id === 3, kn = K2[id < 2 ? 0 : 1], fr = front ? .55 : 1;
      this.flap[id].fill((u, v, o) => {
        const a = mix(a0, a1, u), y = wst.y + .012 - v * .56 * (1 - .12 * run * v), cs = Math.cos(a), sn = Math.sin(a), rx = .176 + .036 * smooth(0, .15, v) + .036 * v + (front ? 0 : .005), rz = .138 + .028 * smooth(0, .15, v) + .055 * v + (front ? 0 : .005), fd = .010 * Math.sin(u * 11 + id) * v;
        let x = sn * (rx + fd), z = cs * (rz + fd) + wst.z * (1 - v); const wv = Math.sin(time * (2.0 + run * 7) - v * 5 + id * 1.7 + u * 2.0);
        z += -(dr * 1.45 * fr + lag * .22) * Math.pow(v, 1.35) * (front ? .8 : 1.25) + wv * (.012 + .045 * run + .012 * w) * v * fr; x += (Math.sin(time * 1.7 + id + v * 3) * .012 + sn * .05 * run) * v;
        for (const i of [0, 1]) { // never through the legs: push out of the trouser section at this height
          const K = K2[i], A = A2[i], q = i ? -1 : 1, up = y > K.y, k = up ? clamp((hipY + .05 - y) / (hipY + .05 - K.y)) : clamp((K.y - y) / (K.y - A.y)), lx = up ? mix(q * .088, K.x, k) : mix(K.x, A.x, k), lz = up ? mix(-.005, K.z, k) : mix(K.z, A.z, k);
          const R = pw([[0, .088], [.2, .118], [.5, .128], [1, .124]], up ? k : 1) + (front ? .004 : .010), dx = x - lx, dz = (z - lz) / 1.10, d = Math.hypot(dx, dz); if (d < R) { const f = R / (d || .01); x = lx + dx * f; z = lz + dz * f * 1.10; }
        }
        o[0] = x; o[1] = y + .06 * run * v * v * (front ? .3 : 1); o[2] = z; o[3] = mix(.75, 1, smooth(0, .2, v)) * (.86 + .14 * Math.sin(u * 11 + id));
      });
    });
    const S = this.S = [], E = this.E = [], W = this.W = [];
    for (const i of [0, 1]) {
      const q = i ? -1 : 1; S[i] = this.toRoot(q * .164, 1.370 - h.hip, -.004, v3()); W[i] = P.wrist[i].clone(); E[i] = v3(); ik(S[i], W[i], .292, .268, P.elbow[i], E[i]);
      sleeve(this.slv[i], this.toRoot(q * .082, 1.400 - h.hip, -.006, v3()), S[i], E[i], W[i].clone(), v3(0, -1, -.6 * dr - .18 * lag).normalize(), { r0: .063, r1: .043, belly: .094, gather: .52, sd: i * 2 + 5 }); this.setHand(i, E[i], W[i], P);
    }
    const kt = this.toRoot(.052, 1.0 - h.hip, .150, v3());
    this.bt.forEach((G, id) => strip(G, (v, o) => { const L = (.34 + .07 * id) * v; o.set(kt.x + (id ? .030 : -.005) * v + .02 * v * Math.sin(time * 3 + id - v * 4), kt.y - L * (1 - .35 * run), kt.z + .018 + .055 * v - L * dr * 1.6 + .025 * v * Math.sin(time * (3 + 4 * run) - v * 5 + id)); }, () => .040, (v, n) => n.set(.1, .1, 1).normalize(), { cup: .003 }));
    const hp = v3(0, .040, -.104).multiplyScalar(1.135); hp.y += .102; hp.applyMatrix4(this.head.matrix).applyMatrix4(this.torso.matrix); const f = clamp(run + w * .35);
    this.tails.forEach((G, i) => strip(G, (v, o) => { const q = i ? -1 : 1, a = v * (.30 + .05 * i); o.set(hp.x + q * (.006 + .05 * v) + .022 * v * Math.sin(time * 5.5 - v * 6 + i * 2), hp.y - a * mix(.95, .30, f) + .03 * v * Math.sin(time * (4 + 4 * run) - v * 7 + i), hp.z - .010 - a * mix(.15, .92, f)); }, () => .026, (v, n) => n.set(.35 * Math.sin(v * 5 + time * 2.5 + i), .4, -1).normalize()));
  }
}
