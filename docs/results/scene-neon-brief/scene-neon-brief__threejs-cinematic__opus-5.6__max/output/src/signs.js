// Sign factory: acrylic lightboxes, bent-glass neon, LED strips, pharmacy cross, barber pole.
// Every lit thing also registers an emitter rectangle for the offline light bake.

import * as THREE from 'three';
import { M, fillet, cable } from './geo.js';
import { word } from './hangul.js';
import { paintBox, paintPanel, paintLed, regionGain } from './atlas.js';
import { INK, SIGNS, FASCIA, STAND } from './signs-data.js';
import { hex, rng } from './util.js';

const hx = (c) => parseInt(c.slice(1), 16);
export const WALL = 3;

// ---------------------------------------------------------------------------------------------
// Lit faces: a small separate buffer sampled from the atlas.
// loc  = local uv (0..1) and size in metres
// aux  = type (0 lit, 1 led, 2 window, 3 poster, 4 barber pole), gain, flicker group, parameter
// rect = atlas rectangle for scrolling types
// ---------------------------------------------------------------------------------------------
export class Faces {
  constructor() { this.p = []; this.n = []; this.uv = []; this.loc = []; this.aux = []; this.rect = []; this.i = []; this.v = 0; this.m = new THREE.Matrix4(); }
  quad(c, ux, uy, w, h, r, o = {}) {
    // c centre, ux/uy unit axes (right, up) as seen from the front
    const X = new THREE.Vector3(...ux), Y = new THREE.Vector3(...uy), N = new THREE.Vector3().crossVectors(X, Y);
    const C = new THREE.Vector3(...c);
    const R = r ? r.uv : [0, 0, 0, 0];
    const u = o.uv || R;
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const P = C.clone().addScaledVector(X, (a - 0.5) * w).addScaledVector(Y, (b - 0.5) * h);
      this.p.push(P.x, P.y, P.z); this.n.push(N.x, N.y, N.z);
      this.uv.push(a ? u[2] : u[0], b ? u[3] : u[1]);
      this.loc.push(a, b, w, h);
      this.aux.push(o.type || 0, o.gain ?? 1, o.flick || 0, o.param || 0);
      this.rect.push(R[0], R[1], R[2] - R[0], R[3] - R[1]);
    }
    const v = this.v; this.i.push(v, v + 1, v + 2, v, v + 2, v + 3); this.v += 4;
    return N;
  }
  disc(c, ux, uy, rad, r, o = {}) {
    const X = new THREE.Vector3(...ux), Y = new THREE.Vector3(...uy), N = new THREE.Vector3().crossVectors(X, Y);
    const C = new THREE.Vector3(...c), R = r.uv, n = 36, v0 = this.v;
    const put = (a, b) => {
      const P = C.clone().addScaledVector(X, a * rad).addScaledVector(Y, b * rad);
      this.p.push(P.x, P.y, P.z); this.n.push(N.x, N.y, N.z);
      this.uv.push(R[0] + (R[2] - R[0]) * (a * 0.5 + 0.5), R[1] + (R[3] - R[1]) * (b * 0.5 + 0.5));
      this.loc.push(a * 0.5 + 0.5, b * 0.5 + 0.5, rad * 2, rad * 2); this.aux.push(o.type || 0, o.gain ?? 1, o.flick || 0, 0); this.rect.push(R[0], R[1], R[2] - R[0], R[3] - R[1]); this.v++;
    };
    put(0, 0);
    for (let i = 0; i <= n; i++) put(Math.cos((i / n) * 6.28318), Math.sin((i / n) * 6.28318));
    for (let i = 0; i < n; i++) this.i.push(v0, v0 + 1 + i, v0 + 2 + i);
  }
  cylinder(c, rad, h, o = {}) {
    const n = 20, v0 = this.v;
    for (let i = 0; i <= n; i++) for (const b of [0, 1]) {
      const a = (i / n) * Math.PI * 2;
      this.p.push(c[0] + Math.cos(a) * rad, c[1] + b * h, c[2] + Math.sin(a) * rad); this.n.push(Math.cos(a), 0, Math.sin(a));
      this.uv.push(0, 0); this.loc.push(i / n, b, rad * 6.28, h); this.aux.push(o.type || 4, o.gain ?? 1, 0, 0); this.rect.push(0, 0, 0, 0); this.v++;
    }
    for (let i = 0; i < n; i++) { const k = v0 + i * 2; this.i.push(k, k + 1, k + 3, k, k + 3, k + 2); }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    const f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.uv, 2); f('loc', this.loc, 4); f('aux', this.aux, 4); f('rect', this.rect, 4);
    g.setIndex(this.i);
    g.computeBoundingSphere();
    return g;
  }
}

// ---------------------------------------------------------------------------------------------
const STEEL = M(0x3b3d40, 6, 0.55, 0.5, { g: 0.6 });
const DARK = M(0x17181b, 0, 0.5, 0.3, { g: 0.5 });
const FRAME = M(0x6b6f72, 6, 0.42, 0.65, { g: 0.5 });
const RUBBER = M(0x0c0d0f, 0, 0.45, 0, { g: 0.1 });
const TUBE_E = 0.62; // emission code of a tube, x16 in the shader

const tubeMat = (c, flick = 0, k = 1) => M(hx(INK[c] || c), 0, 0.2, 0, { e: TUBE_E * k, g: flick / 255 * 1.0001 });

// Bent glass on stand-offs. paths: 2D metres, drawn at local z.
export function glass(geo, paths, z, c, o = {}) {
  const r = o.r || 0.0095, m = tubeMat(c, o.flick, o.k || 1);
  let len = 0;
  for (const s of paths) {
    const P = s.p.map(([x, y]) => [x, y, z]);
    for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (!s.closed) {
      // the last centimetres bend back into the panel and are blacked out, like real glass
      const a = P[0], b = P[P.length - 1];
      for (const e of [a, b]) geo.cyl([e[0], e[1], z - 0.055], [e[0], e[1], z + 0.004], r * 1.25, r * 1.25, 6, RUBBER, { cap0: false });
    }
    geo.tube(P, r, o.seg || 6, m, { closed: s.closed, caps: false });
  }
  return len;
}

const rect = (w, h, r, inset = 0) => ({ p: fillet([[-w / 2 + inset, h / 2 - inset], [-w / 2 + inset, -h / 2 + inset], [w / 2 - inset, -h / 2 + inset], [w / 2 - inset, h / 2 - inset]], r, 6, true), closed: true });
const shift = (ps, dx, dy) => ps.map((s) => ({ ...s, p: s.p.map(([x, y]) => [x + dx, y + dy]) }));
const ring = (cx, cy, r, n = 22) => ({ p: Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 6.2832) * r, cy + Math.sin((i / n) * 6.2832) * r]), closed: true });

const MOTIF = {
  star: (s) => [{ p: Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.21 : s * 0.5; return [Math.cos(a) * r, Math.sin(a) * r]; }), closed: true }],
  balls: (s) => [ring(-s * 0.3, -s * 0.12, s * 0.2), ring(s * 0.3, -s * 0.12, s * 0.2), ring(0, s * 0.24, s * 0.2)],
  cup: (s) => [
    { p: fillet([[-0.34 * s, 0.16 * s], [-0.26 * s, -0.3 * s], [0.18 * s, -0.3 * s], [0.26 * s, 0.16 * s]], 0.12 * s, 5), closed: false },
    { p: [[-0.4 * s, 0.17 * s], [0.32 * s, 0.17 * s]], closed: false },
    { p: fillet([[0.25 * s, 0.08 * s], [0.46 * s, 0.06 * s], [0.42 * s, -0.16 * s], [0.21 * s, -0.16 * s]], 0.1 * s, 5), closed: false },
  ],
  steam: (s, k) => [-0.16, 0.0, 0.16].map((x) => ({ p: Array.from({ length: 12 }, (_, i) => [s * (x - 0.04 + 0.05 * Math.sin(i * 0.62 + k)), s * (0.27 + i * 0.024)]), closed: false })),
};

// Brackets, stay rod and the sagging feed cable that hold a projecting sign on the wall.
function mount(geo, s, t, R) {
  const wx = s.side * WALL, ex = s.side * (WALL - 0.14);
  const ys = s.h > 1.4 ? [s.y + s.h * 0.14, s.y + s.h * 0.86] : [s.y + s.h * 0.5];
  for (const y of ys) {
    geo.box((wx + ex) / 2, y, s.z, 0.2, 0.045, 0.045, STEEL);
    geo.box(wx - s.side * 0.012, y, s.z, 0.024, 0.18, 0.16, STEEL);
  }
  if (s.h > 2) {
    const inner = s.side * (WALL - 0.14 - s.w * 0.75);
    geo.cyl([wx, s.y + s.h + 0.55, s.z], [inner, s.y + s.h, s.z], 0.008, 0.008, 4, STEEL, { caps: false });
  }
  const k = R() * 0.3;
  geo.tube(cable([wx, s.y + s.h * 0.5 + 0.9 + k, s.z - 0.12], [s.side * (WALL - 0.2), s.y + s.h * 0.8, s.z - t / 2 - 0.01], 0.16, 7), 0.009, 4, RUBBER, { caps: false });
}

export function buildSigns(geo, faces, A) {
  const emit = []; // { c:[x,y,z], ux, uy, w, h, rgb, two } radiance per side
  const tops = []; // drip edges [x0,y,z0,x1,z1]
  const R = rng(1234);
  const X = [1, 0, 0], Y = [0, 1, 0];
  const back = [-1, 0, 0];

  const projecting = (s) => {
    const cx = s.side * (WALL - 0.14 - s.w / 2), cy = s.y + s.h / 2;
    const key = 's' + SIGNS.indexOf(s);
    const near = s.z > -12 ? 1 : 0.72;

    if (s.k === 'box' || s.k === 'disc') {
      const t = 0.24, ppm = (s.z > -9 ? 190 : 140);
      const spec = s.k === 'disc' ? { ...s, style: 'full', h: s.w } : s;
      const r = paintBox(A, key, spec, ppm);
      const rgb = regionGain(A, r, s.gain);
      if (s.k === 'disc') {
        geo.cyl([cx, cy, s.z - t / 2], [cx, cy, s.z + t / 2], s.w / 2 + 0.02, s.w / 2 + 0.02, 30, FRAME, { caps: false });
        faces.disc([cx, cy, s.z + t / 2], X, Y, s.w / 2, r, { gain: s.gain });
        faces.disc([cx, cy, s.z - t / 2], back, Y, s.w / 2, r, { gain: s.gain });
      } else {
        geo.box(cx, cy, s.z, s.w + 0.05, s.h + 0.05, t, FRAME, { ch: 0.014 });
        faces.quad([cx, cy, s.z + t / 2 + 0.002], X, Y, s.w - 0.02, s.h - 0.02, r, { gain: s.gain, flick: s.flick });
        faces.quad([cx, cy, s.z - t / 2 - 0.002], back, Y, s.w - 0.02, s.h - 0.02, r, { gain: s.gain, flick: s.flick });
        // rain hood
        geo.box(cx, s.y + s.h + 0.045, s.z, s.w + 0.14, 0.02, t + 0.12, STEEL);
      }
      emit.push({ c: [cx, cy, s.z + t / 2 + 0.01], ux: X, uy: Y, w: s.w, h: s.h, rgb, flick: s.flick });
      emit.push({ c: [cx, cy, s.z - t / 2 - 0.01], ux: back, uy: Y, w: s.w, h: s.h, rgb, flick: s.flick });
      mount(geo, s, t, R);
      tops.push([cx - s.w / 2, s.y - 0.02, s.z + t / 2, cx + s.w / 2, s.z + t / 2]);
      return;
    }

    if (s.k === 'neon' || s.k === 'open') {
      const t = 0.09, two = Array.isArray(s.t);
      const grp = [];
      let y = 0;
      const lines = two ? s.t : [s.t];
      const body = [];
      if (two) {
        const lh = s.size * 1.24;
        lines.forEach((l, i) => body.push(...shift(word(l, s.size, 'h', 0.12), 0, ((lines.length - 1) / 2 - i) * lh)));
      } else {
        const wv = word(s.t, s.size, 'v', 0.13);
        const extra = (s.motif ? s.w * 0.72 : 0) - (s.tail ? s.w * 0.62 : 0);
        y = -extra / 2;
        body.push(...shift(wv, 0, y));
      }
      grp.push({ color: INK[s.c], paths: body, c: s.c });
      if (s.motif) {
        const ms = s.w * 0.62, my = s.h / 2 - s.w * 0.44;
        grp.push({ color: INK[s.motif === 'cup' ? 'cream' : s.border || s.c], paths: shift(MOTIF[s.motif](ms), 0, my), c: s.motif === 'cup' ? 'cream' : s.motif === 'star' ? 'gold' : s.border || s.c });
        if (s.motif === 'cup') grp.push({ color: INK.cream, paths: shift(MOTIF.steam(ms, 0), 0, my), c: 'cream', r: 0.006 });
      }
      if (s.tail) grp.push({ color: INK[s.border], paths: shift(word(s.tail, s.w * 0.3, 'h', 0.2), 0, -s.h / 2 + s.w * 0.33), c: 'pink', r: 0.007 });
      if (s.border) grp.push({ color: INK[s.border], paths: [rect(s.w, s.h, 0.09, 0.055)], c: s.border, r: 0.0075 });
      const glow = grp.map((q) => ({ color: INK[q.c] || q.color, paths: q.paths }));

      if (s.k === 'neon') {
        const r = paintPanel(A, key, s.w, s.h, s.hero ? 190 : 130, glow);
        geo.box(cx, cy, s.z, s.w + 0.03, s.h + 0.03, t, DARK, { ch: 0.012 });
        faces.quad([cx, cy, s.z + t / 2 + 0.002], X, Y, s.w, s.h, r, { gain: 0.9, flick: s.flick });
        geo.box(cx - s.side * s.w * 0.2, s.y + s.h + 0.1, s.z - 0.02, 0.3, 0.16, 0.14, STEEL, { ch: 0.01 }); // transformer
      } else {
        const b = 0.022;
        for (const sx of [-1, 1]) geo.box(cx + (sx * s.w) / 2, cy, s.z, b, s.h, b, STEEL);
        for (const sy of [-1, 1]) geo.box(cx, cy + (sy * s.h) / 2, s.z, s.w, b, b, STEEL);
        for (const q of [-0.22, 0.22]) geo.box(cx + q * s.w, cy, s.z - 0.01, 0.012, s.h, 0.012, STEEL);
        const n = Math.round(s.h / 0.55);
        for (let i = 1; i < n; i++) geo.box(cx, s.y + (i / n) * s.h, s.z - 0.01, s.w, 0.01, 0.01, STEEL);
      }
      let flux = [0, 0, 0];
      for (const dir of [1, -1]) {
        if (dir < 0 && s.k === 'open') continue;
        geo.push(cx, cy, s.z, dir > 0 ? 0 : Math.PI);
        for (const q of grp) {
          const rr = (q.r || 0.0095) * near * (s.size > 0.8 ? 1.25 : 1.05);
          const L = glass(geo, q.paths, t / 2 + 0.055, q.c, { r: rr, seg: s.hero ? 8 : 6, flick: s.flick, k: q.r ? 0.75 : 1 });
          if (dir > 0) hex(INK[q.c]).forEach((v, i) => { flux[i] += v * L * rr * 6.28 * 9; });
        }
        geo.pop();
      }
      const rgb = flux.map((v) => (v / (s.w * s.h)) * 0.8);
      emit.push({ c: [cx, cy, s.z + 0.16], ux: X, uy: Y, w: s.w, h: s.h, rgb, flick: s.flick });
      emit.push({ c: [cx, cy, s.z - 0.16], ux: back, uy: Y, w: s.w, h: s.h, rgb, flick: s.flick });
      mount(geo, s, t, R);
      tops.push([cx - s.w / 2, s.y - 0.02, s.z + t / 2, cx + s.w / 2, s.z + t / 2]);
      return;
    }

    if (s.k === 'led') {
      const t = 0.16, r = paintLed(A, key, s);
      geo.box(cx, cy, s.z, s.w + 0.07, s.h + 0.07, t, DARK, { ch: 0.012 });
      const o = { type: 1, gain: 7, param: (s.dir === 'v' ? 1 : 2) + 0.1 * Object.keys(INK).indexOf(s.c) };
      faces.quad([cx, cy, s.z + t / 2 + 0.002], X, Y, s.w, s.h, r, o);
      faces.quad([cx, cy, s.z - t / 2 - 0.002], back, Y, s.w, s.h, r, o);
      const rgb = hex(INK[s.c]).map((v) => v * 0.85);
      emit.push({ c: [cx, cy, s.z + t / 2 + 0.01], ux: X, uy: Y, w: s.w, h: s.h, rgb }, { c: [cx, cy, s.z - t / 2 - 0.01], ux: back, uy: Y, w: s.w, h: s.h, rgb });
      mount(geo, s, t, R);
      return;
    }

    if (s.k === 'cross') {
      const a = s.w / 2, b = s.w * 0.17, t = 0.14;
      const path = (k) => ({ p: fillet([[-b * k, a * k], [b * k, a * k], [b * k, b * k], [a * k, b * k], [a * k, -b * k], [b * k, -b * k], [b * k, -a * k], [-b * k, -a * k], [-b * k, -b * k], [-a * k, -b * k], [-a * k, b * k], [-b * k, b * k]].reverse(), 0.025, 3, true), closed: true });
      geo.box(cx, cy, s.z, b * 2.1, s.w * 1.04, t, DARK, { ch: 0.01 }); geo.box(cx, cy, s.z, s.w * 1.04, b * 2.1, t, DARK, { ch: 0.01 });
      for (const d of [1, -1]) {
        geo.push(cx, cy, s.z, d > 0 ? 0 : Math.PI);
        glass(geo, [path(0.94)], t / 2 + 0.03, s.c, { r: 0.011, flick: 4 });
        glass(geo, [path(0.7)], t / 2 + 0.03, s.c, { r: 0.011, flick: 5 });
        glass(geo, [path(0.45)], t / 2 + 0.03, s.c, { r: 0.011, flick: 6 });
        geo.pop();
      }
      const rgb = hex(INK[s.c]).map((v) => v * 1.9);
      emit.push({ c: [cx, cy, s.z + 0.16], ux: X, uy: Y, w: s.w * 0.7, h: s.w * 0.7, rgb }, { c: [cx, cy, s.z - 0.16], ux: back, uy: Y, w: s.w * 0.7, h: s.w * 0.7, rgb });
      mount(geo, s, t, R);
      return;
    }

    if (s.k === 'bowl') {
      // animated noodle bowl: two sets of steam tubes alternate, as old neon signs do
      const w = s.w;
      geo.push(cx, cy, s.z);
      glass(geo, [{ p: fillet([[-0.46 * w, 0.02 * w], [-0.3 * w, -0.32 * w], [0.3 * w, -0.32 * w], [0.46 * w, 0.02 * w]], 0.2 * w, 8), closed: false }, { p: [[-0.5 * w, 0.03 * w], [0.5 * w, 0.03 * w]], closed: false }], 0.06, 'gold', { r: 0.011 });
      glass(geo, [{ p: [[0.06 * w, 0.06 * w], [0.44 * w, 0.42 * w]], closed: false }, { p: [[0.0 * w, 0.06 * w], [0.36 * w, 0.46 * w]], closed: false }], 0.07, 'red', { r: 0.008 });
      glass(geo, shift(MOTIF.steam(w * 0.9, 0), -0.14 * w, -0.16 * w), 0.06, 'cream', { r: 0.007, flick: 2 });
      glass(geo, shift(MOTIF.steam(w * 0.9, 2.6), -0.14 * w, -0.16 * w), 0.05, 'cream', { r: 0.007, flick: 3 });
      for (const q of [-0.3, 0, 0.3]) geo.box(q * w, 0, 0, 0.014, s.h, 0.014, STEEL);
      geo.box(0, -0.18 * w, 0, w, 0.014, 0.014, STEEL); geo.box(0, 0.26 * w, 0, w, 0.014, 0.014, STEEL);
      geo.pop();
      const rgb = hex(INK.gold).map((v) => v * 0.9);
      emit.push({ c: [cx, cy, s.z + 0.1], ux: X, uy: Y, w: s.w, h: s.h, rgb }, { c: [cx, cy, s.z - 0.1], ux: back, uy: Y, w: s.w, h: s.h, rgb });
      return;
    }

    if (s.k === 'pole') {
      const px = s.side * (WALL - 0.3);
      faces.cylinder([px, s.y, s.z], 0.115, s.h, { type: 4, gain: 2.6 });
      geo.lathe(px, s.y + s.h, s.z, [[0.14, 0], [0.145, 0.05], [0.1, 0.12], [0.0, 0.17]], 14, FRAME);
      geo.lathe(px, s.y - 0.17, s.z, [[0.0, 0], [0.1, 0.05], [0.145, 0.12], [0.14, 0.17]], 14, FRAME);
      geo.box(s.side * (WALL - 0.12), s.y + s.h + 0.05, s.z, 0.28, 0.04, 0.05, STEEL); geo.box(s.side * (WALL - 0.12), s.y - 0.05, s.z, 0.28, 0.04, 0.05, STEEL);
      const rgb = [1.5, 0.75, 0.8];
      for (const [ux, n] of [[[1, 0, 0], 1], [[-1, 0, 0], 1], [[0, 0, s.side], 1]]) {
        const N = new THREE.Vector3().crossVectors(new THREE.Vector3(...ux), new THREE.Vector3(0, 1, 0));
        emit.push({ c: [px + N.x * 0.13, s.y + s.h / 2, s.z + N.z * 0.13], ux, uy: Y, w: 0.2, h: s.h, rgb });
      }
    }
  };
  SIGNS.forEach(projecting);

  // flat shop signs
  FASCIA.forEach((s, i) => {
    const r = paintBox(A, 'f' + i, s, s.z > -12 ? 150 : 110);
    const d = 0.2, x = s.side * (WALL - d / 2);
    geo.box(x, s.y + s.h / 2, s.z, d, s.h + 0.06, s.w + 0.06, FRAME, { ch: 0.014 });
    const ux = [0, 0, s.side], c = [s.side * (WALL - d - 0.003), s.y + s.h / 2, s.z];
    faces.quad(c, ux, Y, s.w, s.h, r, { gain: s.gain });
    emit.push({ c: [c[0] - s.side * 0.01, c[1], c[2]], ux, uy: Y, w: s.w, h: s.h, rgb: regionGain(A, r, s.gain) });
    geo.box(s.side * (WALL - d / 2 - 0.03), s.y + s.h + 0.05, s.z, d + 0.1, 0.02, s.w + 0.16, STEEL);
    tops.push([s.side * (WALL - d - 0.06), s.y - 0.03, s.z - s.w / 2, s.side * (WALL - d - 0.06), s.z + s.w / 2]);
  });

  STAND.forEach((s, i) => {
    const r = paintBox(A, 'g' + i, s, 230), c = Math.cos(s.ry), n = Math.sin(s.ry), t = 0.2, y = 0.16 + s.h / 2, rgb = regionGain(A, r, s.gain);
    geo.push(s.x, 0, s.z, s.ry); geo.box(0, y, 0, s.w + 0.05, s.h + 0.05, t, DARK, { ch: 0.02 });
    for (const q of [-1, 1]) { geo.box(q * s.w * 0.42, 0.07, 0, 0.035, 0.14, 0.34, STEEL, { ch: 0.008 }); geo.box(q * s.w * 0.42, 0.015, 0, 0.05, 0.03, 0.44, STEEL, { ch: 0.008 }); }
    geo.pop(); geo.tube([[s.x, 0.25, s.z - 0.1], [s.x + Math.sign(s.x) * 0.3, 0.02, s.z - 0.3], [s.x + Math.sign(s.x) * 0.85, 0.03, s.z - 0.55]], 0.008, 4, RUBBER, { caps: false });
    for (const d of [1, -1]) {
      const p = [s.x + n * d * (t / 2 + 0.003), y, s.z + c * d * (t / 2 + 0.003)], ux = [c * d, 0, -n * d];
      faces.quad(p, ux, Y, s.w, s.h, r, { gain: s.gain }); emit.push({ c: [p[0] + n * d * 0.01, y, p[2] + c * d * 0.01], ux, uy: Y, w: s.w, h: s.h, rgb });
    }
  });

  return { emit, tops };
}
export { STEEL, DARK, RUBBER };
