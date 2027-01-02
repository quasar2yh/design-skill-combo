import * as THREE from 'three';
import { mat, bakeTex, bakePass, later, rt, rng, R as RR } from '../engine/core.js';
import { LIGHT, NOISE } from '../engine/glsl.js';
import { Mesh3, M4, fbm3, noise3 } from '../engine/geo.js';
import { stoneMat, barkMat, reliefMat, reliefGeo, sunCasterMat } from '../engine/materials.js';
import { Art, sunFace, ring, friezeArt, bakeRelief, PANEL } from '../engine/relief.js';
import { LEAF, leaf, leafMat, plantGeos, stem } from './foliage.js';
import { camPos, clamp, sstep } from '../timeline.js';

const T2 = Math.PI * 2, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// 해는 오른쪽 위에서 벽면을 비스듬히 훑는다: 돌결과 틈이 드러나는 방향
export const SUN_DIR = V3(0.66, 0.62, 0.36).normalize();

const pathX = z => 0.1 * Math.sin(z * 0.9);
export const groundY = (x, z) => {
  const d = Math.abs(x - pathX(z)), steps = sstep(2.5, 1.5, z) * sstep(2.6, 2.0, Math.abs(x));
  return -0.50 + 0.16 * fbm3(x * 0.5, 2, z * 0.5, 3) + 0.05 * noise3(x * 2.1, 5, z * 2.1) + 0.42 * sstep(0.8, 3.6, d) * (1 - steps) + 0.5 * sstep(5, 10, d) - 0.12 * steps;
};

/* ------------------------------------------------------------------ 낙엽이 깔린 흙 */
function groundMaterial() {
  const LIT = NOISE + `
  vec4 layer(vec2 uv, float n, float s){ // 잎 하나하나를 칸마다 던져 놓는다: rgb 색, a 높이
    vec4 best=vec4(0.); vec2 x=uv*n; ivec2 c=ivec2(floor(x)); vec2 f=fract(x);
    for(int k_=0,K=dyn(9);k_<K;k_++){ int i=k_%3-1,j=k_/3-1; vec3 h=h3(wrapi(c+ivec2(i,j),ivec2(int(n))),s), g=h3(wrapi(c+ivec2(i,j),ivec2(int(n))),s+5.); vec2 p=f-vec2(i,j)-.5-(h.xy-.5)*.9; float a=h.z*6.2832; p=mat2(cos(a),-sin(a),sin(a),cos(a))*p; p/=.42+.38*g.x; p.y+=p.x*p.x*.5*(g.y-.5); float w=.30*(1.-.45*g.z); float q=1.-abs(p.x)*1.15; float e=w*sqrt(max(q,0.))*smoothstep(0.,.35,q)-abs(p.y); if(e>0.){ float hh=.35+.65*g.z+.16*smoothstep(0.,.07,abs(p.y))*smoothstep(0.,.05,e)+.12*p.x; if(hh>best.a){ vec3 k=mix(vec3(.20,.105,.040),vec3(.37,.235,.085),g.x); k=mix(k,vec3(.13,.070,.036),step(.62,g.y)); k=mix(k,vec3(.16,.19,.045),step(.90,g.z)); k*=.70+.4*smoothstep(0.,.05,abs(p.y))+.15*pn(p*14.,vec2(64.),s); best=vec4(k*(.55+.45*smoothstep(0.,.05,e)),hh); } } }
    return best; }
  vec4 L(vec2 u){ vec3 soil=mix(vec3(.055,.038,.022),vec3(.115,.080,.045),.5+.5*fbm(u,vec2(20.),4,2.)); vec4 r=vec4(soil,.12+.12*fbm(u,vec2(30.),4,6.)); for(int i=0,I=dyn(5);i<I;i++){ vec4 l=layer(u+vec2(.13,.37)*float(i),float(9+i*3),float(i)*11.+3.); l.a*=.8; if(l.a>r.a-.10) r=vec4(l.rgb,max(l.a,r.a)); } return r; }
  `;
  const raw = rt(1024, 1024, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }), lay = bakePass(LIT + 'void main(){ gl_FragColor=L(v); }'), tR = { value: raw.texture }; later(() => lay.run(raw));
  const col = bakeTex(1024, 1024, 'uniform sampler2D tR; void main(){ gl_FragColor=texture(tR,v); }', { tR });
  const nor = bakeTex(1024, 1024, 'uniform sampler2D tR; float a(vec2 q){ return texture(tR,q).a; } void main(){ vec2 e=vec2(1./1024.,0.); gl_FragColor=vec4(clamp(vec2(a(v-e)-a(v+e),a(v-e.yx)-a(v+e.yx))*1.6+.5,0.,1.),0.,1.); }', { tR });
  later(() => raw.dispose());
  return mat({
    vs: 'attribute vec4 aux; varying vec3 vP,vN; varying vec4 vA; void main(){ vA=aux; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normal; gl_Position=projectionMatrix*viewMatrix*w; }',
    fs: LIGHT + `varying vec3 vP,vN; varying vec4 vA; uniform sampler2D tC,tN; void main(){ vec2 u=vP.xz*.52; vec4 c=texture(tC,u); vec2 n=texture(tN,u).rg*2.-1.; vec4 m=texture(tMacro,vP.xz*.31); Surf s; s.P=vP; s.V=normalize(uCam-vP); vec3 N=normalize(vN); s.N=normalize(N+vec3(n.x,0.,n.y)*1.3); float mk=smoothstep(.56,.66,m.r+.10*(.5-c.a)); vec4 f=texture(tStone,vP.xz*2.4); s.alb=mix(c.rgb*(.75+.5*m.b),mix(vec3(.028,.050,.010),vec3(.10,.150,.026),f.z),mk*.85); s.rough=mix(.72,1.,mk); s.metal=0.; s.trans=vec3(0.); s.ao=vA.x*mix(.45,1.,c.a); s.cav=mix(.4,1.,c.a); gl_FragColor=vec4(fogged(lightAll(s),vP),1.); }`,
    uniforms: { tC: { value: col }, tN: { value: nor } },
  });
}

export function buildJungle(root, atlas, arts, rocks, a2c) {
  const g = new THREE.Group(); root.add(g);
  const casters = [], rS = rng(2024);
  const stone = stoneMat(0.085, 0.72, 0, -0.4), bark = barkMat(0.05, { color: [0.20, 0.165, 0.12] }), vineMat = barkMat(0.0, { color: [0.13, 0.115, 0.065] });
  const leaves = leafMat(atlas, { a2c }), dark = leafMat(atlas, { a2c, dark: [0.016, 0.050, 0.014], light: [0.060, 0.125, 0.022] });
  const add = (m, mt, o = {}) => { const k = new THREE.Mesh(m.isBufferGeometry ? m : m.build(), mt); g.add(k); if (o.cast !== false) casters.push([k, o.leaf]); return k; };

  /* ---------------------------------------------------------------- 신전 정면 */
  {
    const m = new Mesh3(), r = rng(510), wall = z => (u, v, d) => [u, v, z + d], o = { rnd: r, h: [0.34, 0.52], w: [0.6, 1.15], res: 0.17, b: 0.04, D: 0.22, push: 0.045, breakage: 0.45, bump: 0.02 };
    for (const s of [-1, 1]) {
      const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
      m.bricks(...X(1.72, 6.3), 0.1, 3.9, wall(0), o);
      m.bricks(...X(1.98, 6.4), -0.7, 0.16, wall(0.36), { ...o, moss: 0.10, h: [0.36, 0.46] });
      for (const x of [[2.72, 3.28], [5.25, 5.8]]) m.bricks(...X(...x), 0.12, 3.9, wall(0.20), { ...o, w: [0.56, 0.56], h: [0.42, 0.6] });
      let y = -0.1; for (const h of [0.66, 0.62, 0.70, 0.67]) { const [a, b] = X(1.06, 1.74); { const [e, f] = X(1.43, 2.1); m.block([(e + f) / 2, y + h / 2, -0.76], [0.66, h - 0.02, 0.50], { rnd: r, res: 0.16, r: 0.03, front: 3, aoK: 1.5, breakage: 0.4 }); } m.block([(a + b) / 2 + r.r(-0.01, 0.01), y + h / 2, -0.08], [0.68, h - 0.02, 0.86], { rnd: r, res: 0.13, r: 0.035, front: 3, aoK: 2.0, breakage: 0.7, breakSize: 1.4, bump: 0.016 }); y += h; }
      // 처마
      let x = 1.95; while (x < 6.4) { const w = r.r(0.7, 1.2), [a, b] = X(x, x + w); if (r() > 0.08) m.block([(a + b) / 2, 4.08, 0.0], [w - 0.02, 0.36, 0.82], { rnd: r, res: 0.16, r: 0.04, front: 3, aoK: 2.2, breakage: 0.8, breakSize: 1.6, moss: 0.08, rot: M4(0, 0, 0, r.r(-0.02, 0.02), r.r(-0.02, 0.02), r.r(-0.03, 0.03)) }); x += w; }
      m.bricks(...X(0.98, 1.98), 3.1, 4.4, wall(0.10), o);
    }
    m.block([0, 2.90, -0.76], [3.4, 0.5, 0.52], { rnd: r, res: 0.2, r: 0.03, front: 3, aoK: 2 }); m.block([0, 2.82, -0.04], [3.95, 0.54, 0.94], { rnd: r, res: 0.15, r: 0.04, front: 3, aoK: 1.6, breakage: 1, breakSize: 2, bump: 0.02 });
    m.block([0, 3.76, -0.04], [1.96, 1.32, 0.66], { rnd: r, res: 0.16, r: 0.05, front: 3, aoK: 2, breakage: 1, breakSize: 2 });
    m.bricks(-5.2, 5.2, 4.25, 6.3, wall(-0.55), o); for (let x = -5.3; x < 5.3;) { const w = r.r(0.7, 1.3); if (r() > 0.14) m.block([x + w / 2, 6.45, -0.6], [w - 0.02, 0.34, 0.9], { rnd: r, res: 0.2, r: 0.04, front: 3, aoK: 2, breakage: 1, breakSize: 2, moss: 0.1, rot: M4(0, 0, 0, 0, 0, r.r(-0.04, 0.04)) }); x += w; }
    m.bricks(-3.4, 3.4, 6.5, 8.2, wall(-1.25), o);
    // 계단
    [[1.66, -0.30], [1.18, -0.15], [0.70, 0.0]].forEach(([z, y], i) => { let x = -2.05 + i * 0.05; while (x < 2.0) { const w = Math.min(2.05 - i * 0.05 - x, r.r(0.8, 1.4)); m.block([x + w / 2, y - 0.14, z - 0.35], [w - 0.02, 0.29, 0.78], { rnd: r, res: 0.13, r: 0.035, front: 2, aoK: 5, breakage: 0.9, breakSize: 1.7, moss: 0.07, skip: 'y', rot: M4(0, 0, 0, r.r(-0.02, 0.02), r.r(-0.015, 0.015), r.r(-0.02, 0.02)) }); x += w; if (2 - x < 0.3) break; } });
    for (let z = 0.28; z > -1.0; z -= 0.64) for (const x of [-0.70, 0, 0.70]) m.block([x, -0.10, z - 0.32], [0.69, 0.2, 0.63], { rnd: r, res: 0.16, r: 0.03, front: 2, aoK: 10, skip: 'y', moss: 0.04 });
    add(m, stone).userData.keep = 1;
    const back = new Mesh3(); for (const s of [-1, 1]) back.grid(1, 1, (u, v) => [s * (1.7 + u * 5), -1 + v * 9.4, -0.24], { aux: () => [0.05, 0.5, 0, 0], flip: s < 0 }); back.grid(1, 1, (u, v) => [-6 + u * 12, 3.3 + v * 5, -0.9], { aux: () => [0.05, 0.5, 0, 0] }); add(back, stone);
    // 상인방 띠와 태양 문양
    const fz = bakeRelief(friezeArt(2000, 262, 5, true), [3.7, 0.485], 0.045, { seed: 23, ra: 0.016, rb: 0.009, ero: 0.9 }); const f = new THREE.Mesh(reliefGeo(3.7, 0.485, 170, 22), reliefMat(fz, [3.7, 0.485], 0.045, 0.02, 0.95, { floorY: -3 })); f.position.set(0, 2.82, 0.435); g.add(f);
    const a = new Art(1024, 1024); sunFace(a, 512, 512, 205, { rays: 20, r1: 420 }); ring(a.A, 512, 512, 462, 34); a.A.lineWidth = 46; a.A.strokeRect(24, 24, 976, 976); const em = new THREE.Mesh(reliefGeo(1.24, 1.24, 84, 84), reliefMat(bakeRelief(a, [1.24, 1.24], 0.09, { seed: 44, ra: 0.03, rb: 0.016, ero: 0.9 }), [1.24, 1.24], 0.09, 0.0, 0.95, { floorY: -3 })); em.position.set(0, 3.76, 0.295); g.add(em);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(reliefGeo(PANEL.w, PANEL.h, 48, 52), reliefMat(arts[s < 0 ? 0 : 1], [PANEL.w, PANEL.h], PANEL.depth, 0.04, 1, { floorY: -3, uv: s < 0 ? [0, 0, 1, 1] : [1, 0, -1, 1] })); p.position.set(s * 4.25, 1.75, 0.05); g.add(p); }
  }
  /* 입구 앞의 무너진 기둥 */
  const colM = new Mesh3(); {
    const r = rng(88); const drum = (x, y, z, R0, h, rot, sd, cut) => { const t = new Mesh3(), pr = [[R0 - 0.05, 0], [R0 - 0.012, 0.012], [R0, 0.045]]; const n = Math.max(3, Math.round(h / 0.12)); for (let i = 1; i < n; i++) pr.push([R0, 0.045 + (h - 0.09) * i / n]); pr.push([R0, h - 0.045], [R0 - 0.012, h - 0.012], [R0 - 0.05, h], [R0 * 0.5, h + 0.012], [0, h + 0.016]); pr.unshift([0, 0]); const tl = [r.r(-0.6, 0.6), r.r(-0.6, 0.6)], tn = r(); t.lathe(pr, { seg: 36, flute: [16, 0.05], rough: 0.035, seed: sd, post: cut ? (X, Y, Z) => [X, Math.min(Y, h - 0.28 + tl[0] * X + tl[1] * Z + fbm3(X * 5 + sd, 1, Z * 5, 3) * 0.35), Z] : null, aux: (u, v, p) => [Math.min(1, 0.25 + Math.min(Math.abs(p[1]), Math.abs(p[1] - h)) * 18), tn, 0.07, 0] }); colM.add(t.build(), M4(x, y, z, ...rot)); };
    const pillar = (x, z, hs, cut) => { let y = groundY(x, z) - 0.05; colM.block([x, y + 0.14, z], [0.98, 0.34, 0.98], { rnd: r, res: 0.14, r: 0.04, front: 2, aoK: 3, breakage: 1, breakSize: 1.6, moss: 0.08 }); y += 0.3; hs.forEach((h, i) => { drum(x + r.r(-0.02, 0.02), y, z + r.r(-0.02, 0.02), 0.33 - i * 0.008, h, [0, r() * 3, 0], i * 7 + x, cut && i === hs.length - 1); y += h; }); };
    pillar(-2.35, 2.15, [0.72, 0.66, 0.75, 0.7, 0.62], true); pillar(2.45, 2.2, [0.70, 0.64], true);
    drum(3.3, groundY(3.3, 3.2) + 0.30, 3.45, 0.31, 1.35, [1.5, 1.05, 0], 31, true); drum(1.75, groundY(1.75, 3.5) + 0.24, 3.35, 0.30, 0.62, [1.45, -0.5, 0.1], 37, false); drum(-1.65, groundY(-1.65, 3.6) + 0.2, 3.9, 0.30, 0.55, [1.62, 0.7, 0], 41, true);
    for (const [x, z, s, ry] of [[-1.5, 1.95, 0.5, 0.4], [-3.4, 3.1, 0.62, 1.1], [2.0, 4.6, 0.42, 0.2], [-1.35, 5.2, 0.36, 0.9], [3.9, 2.4, 0.6, 0.6]]) colM.block([x, groundY(x, z) + s * 0.2, z], [s * 1.5, s * 0.8, s], { rnd: r, res: 0.1, r: 0.05, chip: 0.12, breakage: 1, breakSize: 2, front: 2, aoK: 1.5, moss: 0.1, rot: M4(0, 0, 0, r.r(-0.25, 0.25), ry, r.r(-0.3, 0.3)) });
    add(colM, stone);
  }
  { const l = [], r = rng(99); for (let i = 0; i < 150; i++) { const x = r.r(-3.6, 3.6), z = r.r(0.6, 6.6), s = 0.03 + 0.15 * Math.pow(r(), 3); if (Math.abs(x) < 0.5 && s > 0.1) continue; l.push([x, groundY(x, z) + s * 0.25, z, s]); } rocks(g, l, stone, null, null, 5); }

  /* ---------------------------------------------------------------- 땅 */
  { const m = new Mesh3(); m.grid(110, 90, (u, v) => { const x = (u - 0.5) * 2, X = Math.sign(x) * Math.pow(Math.abs(x), 1.6) * 14, z = 9.5 - v * 12 - Math.max(0, v - 0.75) * 30; return [X, groundY(X, z), z]; }, { aux: (u, v, p) => [0.55 + 0.45 * sstep(0.5, 1.6, Math.abs(p[0])) * 0.3 + 0.3, 0.5, 0, 0] }); const k = add(m, groundMaterial(), { cast: false }); k.renderOrder = 2; }

  /* ---------------------------------------------------------------- 신전을 움켜쥔 뿌리 */
  const surf = (x, y) => { const X = Math.abs(x); let z = 0.03; if (y > 6.6) z = -1.2; else if (y > 6.25) z = -0.14; else if (y > 4.3) z = X < 5.2 ? -0.5 : -1; else if (y > 3.88) z = X > 1.95 ? 0.42 : X < 1 ? 0.3 : 0.14; else if (y > 3.1) z = X < 1 ? 0.3 : X < 1.98 ? 0.13 : 0.03; else if (y > 2.52) z = X < 1.98 ? 0.45 : 0.03; else if (X < 1.75) z = 0.36; else if ((X > 2.7 && X < 3.3) || (X > 5.2 && X < 5.85)) z = 0.23; if (y < 0.16 && X > 1.95) z = 0.38; return z; };
  const soft = (x, y) => { let s = 0, w = 0, mx = -9; for (let i = -3; i <= 3; i++) { const q = surf(x, y + i * 0.11), k = 4 - Math.abs(i); s += q * k; w += k; mx = Math.max(mx, Math.abs(i) < 2 ? q : -9); } return Math.max(s / w, mx); };
  const roots = new Mesh3(), strands = []; {
    const r = rng(321);
    const grow = (x, y, rad, sd, wander, side) => {
      const pts = [], rs = []; let dir = 0, ground = 0, hx = 0, z = 0;
      for (let i = 0; i < 150; i++) {
        if (!ground) {
          z = soft(x, y) + rad * 0.55; pts.push([x, y, z]); rs.push(1 - i / 260);
          dir = dir * 0.80 + 0.20 * (fbm3(sd, y * 0.9, 3, 3) * wander * 4 + side * (y > 3.2 ? 0.55 : 0.12));
          if (y < 3.6 && Math.abs(x) < 1.5) dir += Math.sign(x || side) * 0.35 * (1.6 - Math.abs(x)); // 입구를 비켜 간다
          if (y < 2.55 && Math.abs(x) < 1.22) x = Math.sign(x || side) * 1.22;
          const l = Math.hypot(dir, 1), st = 0.085 + rad * 0.2; x += dir / l * st; y -= st / l; if (y < groundY(x, z + 0.1) + rad * 0.5) { ground = 1; hx = dir * 0.4 + (fbm3(sd, 7, 1, 2)) * 1.5; }
        } else { ground++; z += 0.10; hx = hx * 0.9 + 0.1 * fbm3(sd, z * 1.3, 5, 2) * 4; x += hx * 0.10; if (Math.abs(x) < 0.75) x = Math.sign(x) * 0.75; const k = ground / (12 + rad * 110); pts.push([x, groundY(x, z) + rad * 0.45 * (1 - k * 2.2) + 0.02, z]); rs.push(0.9 * (1 - k * 0.75)); if (k > 1) break; }
      }
      strands.push(pts); roots.tube(pts, (f, i) => rad * (rs[i] || 0.3) * (1 + 0.25 * fbm3(sd, f * 9, 2, 2)), { seg: rad > 0.05 ? 9 : 5, rough: rad > 0.05 ? 0.22 : 0.1, seed: sd, tone: r(), moss: rad > 0.06 ? 0.03 : -0.02, ao: (f, c, nz) => 0.45 + 0.55 * clamp(nz * 0.5 + 0.6) });
    };
    for (let i = 0; i < 13; i++) { const k = i / 12; grow(-3.3 + k * 4.4 + r.r(-0.2, 0.2), 7.4, r.r(0.075, 0.165) * (1 - Math.abs(k - 0.45) * 0.5), i * 3.7 + 1, 0.55, k < 0.5 ? -0.5 : 0.7); }
    for (let i = 0; i < 30; i++) { const x = r.r(-4.8, 4.2); grow(x, r.r(4.6, 7.2), r.r(0.014, 0.042), i * 5.3 + 90, 1.0, r.sign() * 0.25); }
    // 신전 위에 올라앉은 나무
    roots.grid(20, 24, (u, v) => { const a = -u * T2, y = 6.2 + v * 9, q = 0.42 + 0.75 * Math.exp(-v * 9) * (0.6 + 0.4 * Math.cos(a * 5 + 1)) + 0.05 * fbm3(Math.cos(a) * 2, y, Math.sin(a) * 2, 2); return [-1.5 + Math.cos(a) * q + 0.35 * Math.sin(v * 3), y, -0.95 + Math.sin(a) * q]; }, { wrapU: true, uv: (u, v) => [u * 3, v * 9], aux: () => [0.9, 0.4, 0.02, 0] });
    add(roots, bark);
  }
  /* 나무와 늘어진 덩굴 */
  const trunks = [[-4.7, 2.6, 0.40], [5.3, 1.6, 0.48], [-3.5, 5.9, 0.20], [3.3, 5.5, 0.22], [-7.2, 0.4, 0.5], [7.6, -0.6, 0.55], [-6.2, 5.0, 0.3], [6.4, 4.4, 0.32], [-9.5, 3.0, 0.45], [9.6, 2.6, 0.5], [5.6, -5.0, 0.4], [-8.6, -4.4, 0.6], [10.5, -4.2, 0.6]]; // 신전 안(|x| < 5, z < 0)에는 심지 않는다
  {
    const m = new Mesh3(); trunks.forEach(([x, z, R0], i) => { const y0 = groundY(x, z) - 0.15, n = 4 + i % 3; m.grid(18, 22, (u, v) => { const a = -u * T2, y = v * v * 12, fl = Math.exp(-y * 1.15), q = R0 * (1 - v * 0.35) + R0 * 1.5 * fl * Math.pow(Math.abs(Math.cos(a * n / 2 + i)), 2.2) + 0.06 * fbm3(Math.cos(a) * 2 + i, y * 0.7, Math.sin(a) * 2, 3); return [x + Math.cos(a) * q + 0.5 * fbm3(i * 3, y * 0.15, 1, 2) * v * 3, y0 + y, z + Math.sin(a) * q + 0.5 * fbm3(i * 3, y * 0.15, 8, 2) * v * 3]; }, { wrapU: true, uv: (u, v) => [u * R0 * 7, v * v * 12], aux: (u, v, p) => [0.45 + 0.55 * clamp((p[1] - y0) * 1.5), (i * 0.37) % 1, 0.06 * Math.exp(-(p[1] - y0) * 0.5), 0] }); }); add(m, bark);
  }
  const vines = new Mesh3(), ivySpots = []; {
    const r = rng(654);
    const hang = (x, z, top, len, rad, sw = 0.25) => { const pts = [], n = Math.max(8, Math.round(len / 0.16)), sd = r() * 90; for (let i = 0; i <= n; i++) { const f = i / n; pts.push([x + fbm3(sd, f * len * 0.5, 1, 2) * sw * 2 * f, top - f * len, z + fbm3(sd, f * len * 0.5, 7, 2) * sw * 2 * f]); } vines.tube(pts, f => rad * (1 - 0.55 * f), { seg: 5, tone: r(), flex: f => 0.9 * f * f }); pts.forEach((p, i) => { if (i > 1 && r() < 0.5) ivySpots.push([p, 0.9 * (i / n) ** 2, r()]); }); };
    // 입구에 드리운 덩굴
    for (let i = 0; i < 15; i++) { const x = -1.45 + i * 0.207 + r.r(-0.06, 0.06); hang(x, 0.50 + r.r(-0.03, 0.10), 3.05, Math.abs(x) < 0.45 ? r.r(0.5, 1.05) : r.r(0.8, 2.1), r.r(0.005, 0.011), 0.14); }
    for (let i = 0; i < 26; i++) hang(r.sign() * r.r(1.9, 5), r.r(0.35, 0.62), r.r(3.9, 4.3), r.r(0.8, 2.6), r.r(0.005, 0.012), 0.12);
    for (const [x, z, l] of [[-0.95, 4.35, 3.3], [0.82, 3.65, 3.1], [-0.62, 2.95, 2.7], [1.25, 4.95, 3.5], [-1.5, 5.5, 3.6], [0.55, 2.35, 2.4], [1.7, 3.0, 3.1], [-1.9, 3.6, 3.4], [0.9, 5.7, 3.1]]) hang(x, z, 5.2, l, r.r(0.008, 0.016), 0.5);
    // 나무 사이에 처진 굵은 덩굴
    for (const [a, b, sag, rad] of [[[-4.7, 5.6, 2.6], [5.3, 6.2, 1.6], 2.0, 0.045], [[-3.5, 4.4, 5.9], [3.3, 4.9, 5.5], 1.3, 0.030], [[-4.7, 4.2, 2.7], [-1.9, 6.4, 0.3], 1.1, 0.035], [[5.3, 4.7, 1.6], [3.3, 3.8, 5.5], 0.9, 0.032], [[-6.2, 5, 5], [-3.5, 3.6, 5.9], 0.8, 0.028]]) { const pts = []; for (let i = 0; i <= 34; i++) { const f = i / 34; pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - sag * 4 * f * (1 - f) + 0.1 * fbm3(f * 9, a[0], 1, 2), a[2] + (b[2] - a[2]) * f + 0.25 * fbm3(f * 5, a[0], 4, 2)]); } vines.tube(pts, f => rad * (0.85 + 0.3 * fbm3(f * 12, 3, 1, 2)), { seg: 7, rough: 0.15, tone: r(), moss: 0.02 }); for (let i = 3; i < 32; i++) if (r() < 0.55) ivySpots.push([pts[i], 0.15, r()]); }
    add(vines, vineMat);
  }

  /* ---------------------------------------------------------------- 식물 */
  const P = plantGeos(), put = {}; const place = (k, x, z, s, ry, o = {}) => { const v = P[k], i = Math.floor(rS() * v.length), id = k + i; (put[id] = put[id] || { geo: v[i], list: [], dark: o.dark }).list.push(M4(x, (o.y ?? groundY(x, z)) - 0.02, z, o.rx || 0, ry, o.rz || 0, s, s * (o.sy || 1), s)); };
  {
    const r = rS; const free = (x, z, m) => Math.abs(x - pathX(z)) > m && !(z < 2.0 && Math.abs(x) < 2.0) && !(z < 0.9);
    const scatter = (k, n, xr, zr, sr, m, o) => { let c = 0, guard = 0; while (c < n && guard++ < n * 12) { const x = (r() * 2 - 1) * xr, z = r.r(...zr); if (!free(x, z, m)) continue; place(k, x, z, r.r(...sr), r() * T2, o); c++; } };
    scatter('fern', 76, 4.6, [0.9, 8.8], [0.55, 1.05], 0.62); scatter('herb', 130, 3.6, [0.9, 8.4], [0.7, 1.5], 0.34); scatter('taro', 36, 4.6, [1.2, 8.6], [0.75, 1.3], 0.95); scatter('monstera', 32, 4.8, [1.2, 8.6], [0.8, 1.4], 1.05);
    scatter('banana', 15, 6.6, [0.9, 7.0], [0.9, 1.45], 1.9); scatter('palm', 13, 6.6, [0.9, 7.2], [0.9, 1.5], 1.8); scatter('bush', 44, 8.5, [0.9, 7.6], [0.9, 2.0], 2.2);
    for (const [k, x, y, z, s] of [['fern', -2.5, 4.3, 0.15, 0.7], ['fern', 1.7, 4.45, 0.1, 0.6], ['fern', -4.4, 4.28, 0.2, 0.8], ['fern', 3.9, 4.28, 0.2, 0.75], ['herb', 0.7, 4.43, 0.1, 1.2], ['herb', -1.2, 3.12, 0.3, 1.0], ['herb', 1.55, 3.12, 0.28, 1.1], ['fern', -2.35, 3.25, 2.15, 0.62], ['herb', 2.45, 1.5, 2.2, 1.3], ['bush', 2.9, 6.5, -0.7, 1.1], ['bush', -3.9, 6.4, -0.7, 1.3], ['fern', 0.6, 6.6, -0.5, 0.9], ['bush', 4.6, 4.3, -0.2, 0.9], ['herb', -3.2, 0.2, 0.42, 1.2], ['herb', 2.5, 0.18, 0.42, 1.0], ['fern', 4.3, 0.18, 0.5, 0.6]]) place(k, x, z, s, r() * T2, { y });
    // 숲 지붕과 먼 숲
    for (let i = 0; i < 88; i++) { const a = r() * T2, q = r.r(1.5, 9.5), x = Math.cos(a) * q, z = 3.0 + Math.sin(a) * q * 0.8, y = r.r(4.8, 8.2) + (z < 0.5 ? 3.0 : 0); if (x > 0.5 && x < 7 && y > 4 && r() < 0.35) continue; place('crown', x, z, r.r(0.8, 1.7), r() * T2, { y, rx: Math.PI * r.r(0.85, 1.15), dark: true }); }
    for (let i = 0; i < 130; i++) { const a = r.r(-0.25, Math.PI + 0.25), q = r.r(8.5, 17), x = Math.cos(a) * q, z = 1.0 - Math.sin(a) * q * 0.8 + 2.5; if (Math.abs(x) < 5.8 && z > -30) { if (z > -11) continue; } place('crown', x, z, r.r(1.2, 2.6), r() * T2, { y: r.r(0.2, 9.5), rx: r.r(-0.5, 0.5), dark: true }); }
  }
  for (const k in put) { const p = put[k], m = new THREE.InstancedMesh(p.geo, p.dark ? dark : leaves, p.list.length); p.list.forEach((x, i) => m.setMatrixAt(i, x)); m.computeBoundingSphere(); m.frustumCulled = false; g.add(m); if (!p.dark) casters.push([m, true]); }

  /* 담쟁이와 뿌리의 작은 잎 */
  {
    const r = rng(777), m = new Mesh3(); const one = (p, n, L, tn, fl, dir) => { const y = dir || V3(r.r(-0.6, 0.6), r.r(-1, 0.1), r.r(0, 0.4)).normalize(), z = n.clone().addScaledVector(y, -n.dot(y)).normalize(), x = V3().crossVectors(y, z); const M = new THREE.Matrix4().makeBasis(x, y, z).setPosition(p[0], p[1], p[2]); leaf(m, LEAF.ivy, M, L, L * 0.5, { nx: 2, ny: 3, bend: r.r(-0.2, 0.5), fold: 0.1, droop: 0.15, tone: tn, flex: fl * 0.5, flex0: fl, ao0: 0.7 }); };
    for (const [p, f, t] of ivySpots) one(p, V3(r.r(-0.5, 0.5), 0.3, 1).normalize(), r.r(0.14, 0.34), t, f);
    for (const s of strands) for (let i = 4; i < s.length - 3; i += 1) if (r() < 0.16) one([s[i][0] + r.r(-0.06, 0.06), s[i][1], s[i][2] + 0.05], V3(r.r(-0.3, 0.3), 0.25, 1).normalize(), r.r(0.16, 0.36), r(), 0.05);
    for (let i = 0; i < 420; i++) { // 벽을 타고 오른 담쟁이: 모서리와 아래쪽에 몰린다
      const s = r.sign(), y = Math.pow(r(), 1.4) * 4.2, x = s * (1.85 + Math.pow(r(), 0.8) * 4.2); if (noise3(x * 0.8, y * 0.7, 3) < 0.02) continue; one([x, y, surf(x, y) + 0.05], V3(r.r(-0.3, 0.3), 0.2, 1).normalize(), r.r(0.16, 0.34), r(), 0.06, V3(r.r(-0.7, 0.7), r.r(-0.9, 0.9), 0.1).normalize()); }
    add(m, leaves, { leaf: true });
  }

  /* ---------------------------------------------------------------- 카메라 바로 앞을 스치는 큰 잎 */
  {
    const m = new Mesh3(), r = rng(1357); const at = z => { let a = 0, b = 4.2; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; (camPos(c, [])[2] > z ? (a = c) : (b = c)); } return camPos(a, []); };
    // [종류, z, 좌우, 높이, 방향(x,y,z), 길이, 폭비]  위치는 그 z를 지날 때의 카메라 기준
    const H = [
      [LEAF.monstera, 6.72, -0.84, 0.10, [0.85, 0.05, 0.15], 0.64, 0.90], [LEAF.banana, 6.62, 0.70, 0.66, [-0.80, -0.35, 0.20], 1.00, 0.30], [LEAF.taro, 6.45, 0.70, -0.62, [-0.45, 0.75, 0.15], 0.60, 0.82], [LEAF.fern, 6.35, -0.62, -0.74, [0.35, 0.85, 0.15], 0.74, 0.38], [LEAF.palm, 6.15, -0.45, 0.95, [0.30, -0.80, 0.10], 0.92, 0.50], [LEAF.monstera, 6.02, 0.98, 0.06, [-0.80, 0.05, 0.15], 0.66, 0.90],
      [LEAF.taro, 5.62, -0.86, 0.30, [0.85, -0.25, 0.10], 0.62, 0.82], [LEAF.monstera, 5.45, 0.92, -0.16, [-0.80, 0.20, 0.10], 0.62, 0.90], [LEAF.banana, 5.30, 0.55, 0.72, [-0.75, -0.42, 0.20], 1.05, 0.30], [LEAF.fern, 5.35, -0.52, -0.72, [0.35, 0.85, 0.15], 0.72, 0.38],
      [LEAF.monstera, 4.95, -0.88, -0.06, [0.85, 0.15, 0.20], 0.66, 0.90], [LEAF.taro, 4.80, 0.92, 0.34, [-0.85, -0.30, 0.15], 0.66, 0.82], [LEAF.palm, 4.60, -0.50, 0.95, [0.35, -0.80, 0.10], 0.95, 0.50], [LEAF.taro, 4.55, 0.45, -0.85, [-0.25, 0.85, 0.10], 0.60, 0.80],
      [LEAF.banana, 4.25, -1.05, 0.55, [0.85, -0.30, 0.25], 1.10, 0.28], [LEAF.monstera, 4.05, 0.95, 0.00, [-0.80, 0.10, 0.25], 0.68, 0.90], [LEAF.fern, 3.95, 0.66, -0.80, [-0.35, 0.85, 0.20], 0.74, 0.38], [LEAF.fern, 3.80, -0.70, -0.72, [0.30, 0.80, 0.25], 0.74, 0.38],
      [LEAF.taro, 3.55, -0.98, 0.22, [0.80, -0.10, 0.25], 0.62, 0.82], [LEAF.palm, 3.35, 0.72, 0.95, [-0.45, -0.75, 0.15], 0.95, 0.50], [LEAF.monstera, 3.05, 1.02, -0.20, [-0.80, 0.30, 0.20], 0.62, 0.90], [LEAF.taro, 2.85, -0.95, -0.35, [0.75, 0.45, 0.20], 0.58, 0.82], [LEAF.banana, 2.60, 1.15, 0.60, [-0.85, -0.30, 0.20], 0.95, 0.30], [LEAF.fern, 2.45, -0.78, -0.70, [0.40, 0.75, 0.15], 0.62, 0.38],
    ];
    for (const [type, z, sx, sy, d, L, asp] of H) {
      const c = at(z), b = V3(c[0] + sx, c[1] + sy, z), y = V3(...d).normalize(), up = V3(r.r(-0.3, 0.3), 1, 0.9).normalize(), zz = up.addScaledVector(y, -up.dot(y)).normalize(), x = V3().crossVectors(y, zz), M = new THREE.Matrix4().makeBasis(x, y, zz).setPosition(b), tn = r.r(0.25, 0.85);
      leaf(m, type, M, L, L * asp, { nx: 8, ny: 14, bend: r.r(0.5, 1.1), fold: 0.25, droop: 0.35, tone: tn, flex: 0.9, flex0: 0.25, ripple: 0.02, ao0: 0.55 });
      const g0 = V3(c[0] + sx * 1.35, sy > 0.6 ? c[1] + 1.6 : groundY(c[0] + sx * 1.35, z), z - 0.1), pts = []; for (let i = 0; i <= 8; i++) { const f = i / 8, k = f * f * (3 - 2 * f); pts.push([g0.x + (b.x - g0.x) * (f * 0.4 + k * 0.6), g0.y + (b.y - g0.y) * Math.pow(f, 0.8), g0.z + (b.z - g0.z) * f]); } stem(m, pts, 0.014, 0.008, 0.25, tn);
    }
    add(m, dark, { leaf: true, cast: false });
  }

  /* ---------------------------------------------------------------- 하늘과 먼 안개 */
  {
    const k = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), mat({ side: THREE.BackSide, vs: 'varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fs: LIGHT + 'varying vec3 vP; void main(){ vec3 rd=normalize(vP-uCam); float s=pow(sat(dot(rd,uSunDir)*.5+.5),3.); vec3 c=mix(uFogC0,uFogC1,s)*(.55+.45*smoothstep(-.25,.45,rd.y)); c*=1.+1.6*smoothstep(.15,.9,rd.y); gl_FragColor=vec4(c,1.); }' })); k.frustumCulled = false; k.renderOrder = 9; g.add(k);
  }

  /* 해의 정적 그림자(한 번만 그린다) */
  const SZ = 3072, sh = new THREE.DepthTexture(SZ, SZ, THREE.UnsignedIntType); sh.compareFunction = THREE.LessEqualCompare; sh.minFilter = sh.magFilter = THREE.LinearFilter;
  const srt = new THREE.WebGLRenderTarget(SZ, SZ, { depthTexture: sh }), lc = new THREE.OrthographicCamera(-6.5, 6.5, 6.0, -5.0, 1, 34), C = V3(0, 2.4, 2.6); lc.position.copy(C).addScaledVector(SUN_DIR, 17); lc.lookAt(C); lc.updateMatrixWorld(true); lc.updateProjectionMatrix();
  const smat = new THREE.Matrix4().makeScale(0.5, 0.5, 0.5).setPosition(0.5, 0.5, 0.5).multiply(lc.projectionMatrix).multiply(lc.matrixWorldInverse);
  // 바깥에서 들여다볼 때 돌 틈으로 하늘이 비치지 않게 막는 어둠
  { const b = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.4, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(0.,0.,0.,1.); }' })); b.position.set(0, 2.4, -7.9); b.userData.keep = 1; g.add(b); }
  const X = V3(0, 0, 1).addScaledVector(SUN_DIR, -SUN_DIR.z).normalize(), Y = V3().crossVectors(SUN_DIR, X), k = 1 / 7.5;
  return {
    set(t) { g.visible = t < 5.8; const out = t < 4.8; for (const c of g.children) c.visible = out || !!c.userData.keep; }, // 카메라가 지나온 곳은 그리지 않는다
    group: g, sun: { tex: sh, mat: smat }, gobo: { x: [X.x * k, X.y * k, X.z * k, 0.13], y: [Y.x * k, Y.y * k, Y.z * k, 0.41] },
    bakeSun() {
      const sc = new THREE.Scene(), cm = sunCasterMat(), lm = sunCasterMat({ leaf: atlas }); g.updateMatrixWorld(true);
      for (const [c, isLeaf] of casters) { const q = c.isInstancedMesh ? new THREE.InstancedMesh(c.geometry, isLeaf ? lm : cm, c.count) : new THREE.Mesh(c.geometry, isLeaf ? lm : cm); if (c.isInstancedMesh) q.instanceMatrix = c.instanceMatrix; q.matrixAutoUpdate = false; q.matrix.copy(c.matrixWorld); q.matrixWorld.copy(c.matrixWorld); q.frustumCulled = false; sc.add(q); }
      sc.matrixWorldAutoUpdate = false; RR.gl.setRenderTarget(srt); RR.gl.clear(true, true, false); RR.gl.render(sc, lc);
    },
  };
}
