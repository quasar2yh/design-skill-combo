import * as THREE from 'three';
import { Loft } from './cloth.js';
import { ellipsoid, cone, blend, netMesh } from './sculpt.js';
import { curve1, TAU, lerp, smooth } from '../util.js';

// 견우가 두고 가는 누렁소. 몸 좌표: x 앞, y 위, z 옆
const PIVOT = [0.62, 1.10];
export class Ox extends THREE.Group {
  constructor(W) {
    super();
    const parts = [ // [모양, 섞임 폭]
      [ellipsoid([0.05, 0.93, 0], [0.56, 0.34, 0.25]), 0.14], [ellipsoid([-0.16, 0.86, 0], [0.56, 0.32, 0.265]), 0.14], [ellipsoid([-0.60, 0.99, 0], [0.32, 0.31, 0.225]), 0.14],
      [ellipsoid([0.43, 0.95, 0], [0.30, 0.37, 0.225]), 0.14], [cone([-0.80, 1.20, 0], [0.34, 1.235, 0], 0.075, 0.10), 0.12], [ellipsoid([0.36, 1.27, 0], [0.24, 0.10, 0.10]), 0.10],
      [cone([0.56, 1.05, 0], [1.00, 1.27, 0], 0.235, 0.135), 0.14], [ellipsoid([0.76, 0.86, 0], [0.19, 0.20, 0.045]), 0.10],
      [cone([1.09, 1.33, 0], [1.34, 1.05, 0], 0.130, 0.082), 0.07], [cone([1.10, 1.17, 0], [1.32, 0.985, 0], 0.092, 0.062), 0.08], [ellipsoid([1.375, 1.010, 0], [0.078, 0.076, 0.094]), 0.05],
      [ellipsoid([1.155, 1.365, 0.080], [0.066, 0.045, 0.040]), 0.05], [ellipsoid([1.06, 1.42, 0], [0.060, 0.045, 0.075]), 0.06],
      [cone([0.42, 0.80, 0.135], [0.45, 0.43, 0.135], 0.115, 0.064), 0.09], [cone([0.45, 0.43, 0.135], [0.43, 0.13, 0.135], 0.056, 0.042), 0.04], [cone([0.43, 0.10, 0.135], [0.465, 0.035, 0.135], 0.050, 0.060), 0.03],
      [cone([-0.62, 0.90, 0.120], [-0.50, 0.60, 0.145], 0.185, 0.095), 0.10], [cone([-0.50, 0.60, 0.145], [-0.73, 0.43, 0.140], 0.085, 0.052), 0.05], [cone([-0.73, 0.43, 0.140], [-0.68, 0.13, 0.140], 0.046, 0.042), 0.04], [cone([-0.68, 0.10, 0.140], [-0.645, 0.035, 0.140], 0.050, 0.060), 0.03],
    ];
    const f = (x, y, z) => { const q = Math.abs(z); let d = 1e3; for (const [g, k] of parts) d = blend(d, g(x, y, q), k); return d; };
    const m = netMesh(f, [-1.02, -0.05, -0.36], [1.52, 1.50, 0.33], 0.027);
    const n = m.position.length / 3, uv = new Float32Array(n * 2), tint = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const x = m.position[i * 3], y = m.position[i * 3 + 1], z = Math.abs(m.position[i * 3 + 2]);
      uv[i * 2] = x * 0.6; uv[i * 2 + 1] = y * 0.7;
      const muzzle = x > 1.1 ? smooth(1.285, 1.345, x + (1.10 - y) * 0.30) : 0, hoof = smooth(0.105, 0.085, y), belly = smooth(0.74, 0.56, y) * (y > 0.45 ? 1 : 0), sock = smooth(0.50, 0.30, y);
      const c = [0.735, 0.485, 0.245];
      const mixTo = (to, k) => { for (let q = 0; q < 3; q++) c[q] = lerp(c[q], to[q], k); };
      mixTo([0.865, 0.670, 0.430], belly * 0.8); mixTo([0.60, 0.375, 0.185], smooth(1.12, 1.32, y) * (x < 0.9 ? 0.65 : 0.1)); mixTo([0.86, 0.70, 0.50], sock * 0.5);
      mixTo([0.885, 0.735, 0.610], muzzle); mixTo([0.20, 0.17, 0.17], hoof);
      if (x > 1.1 && z < 0.10) mixTo([0.865, 0.670, 0.430], smooth(0.05, 0.10, z) * 0.35);
      tint.set([...c, 1], i * 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(m.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.normal, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('tint', new THREE.BufferAttribute(tint, 4)); g.setIndex(m.index);
    this.hide = W.ink({ color: [0.72, 0.47, 0.23], crease: 0.55, tinted: true, bend: PIVOT });
    const body = new THREE.Mesh(g, this.hide); body.frustumCulled = false;
    this.add(body);

    // 뿔·귀·눈·코뚜레는 머리와 함께 움직인다
    const H = this.face = new THREE.Group(); H.position.set(PIVOT[0], PIVOT[1], 0); this.add(H);
    const on = (rows, cols, ink, fn) => { const l = new Loft(rows, cols, W.ink(ink)); l.shape(fn); l.position.set(-PIVOT[0], -PIVOT[1], 0); H.add(l); return l; };
    const horn = { color: [0.52, 0.42, 0.34], to: [0.90, 0.84, 0.72], grad: [0.1, 0.8, 0.2, 0], crease: 0.2 }, fur = { color: [0.735, 0.485, 0.245], to: [0.90, 0.72, 0.56], grad: [0.2, 0.9, 0.1, 0], crease: 0.2 }, dark = { color: [0.07, 0.06, 0.075], crease: 0, rim: 0 };
    for (const s of [-1, 1]) {
      const P = (v) => [1.060 + 0.105 * Math.sin(v * 1.5), 1.420 + 0.17 * Math.pow(v, 1.7), s * (0.075 + 0.150 * Math.sin(v * 1.9))], R = curve1([[0, 0.034], [0.5, 0.027], [0.85, 0.014], [1, 0.002]]);
      on(12, 10, horn, (v, u, o) => { const p = P(v), a = u * TAU, r = R(v); o[0] = p[0] + Math.cos(a) * r; o[1] = p[1] + Math.sin(a) * r * 0.9; o[2] = p[2] + Math.sin(a) * r * 0.5 * s; });
      const er = curve1([[0, 0.020], [0.30, 0.052], [0.62, 0.050], [0.88, 0.024], [1, 0.002]]);
      on(14, 12, fur, (v, u, o) => { const a = u * TAU, r = er(v); o[0] = 1.030 - 0.150 * v + Math.cos(a) * r * 0.45; o[1] = 1.365 - 0.045 * v - 0.05 * v * v + Math.sin(a) * r * 0.95; o[2] = s * (0.095 + 0.165 * v) + Math.cos(a) * r * 0.5 * s; });
      const ball = (ink, c, r) => on(8, 10, ink, (v, u, o) => { const a = v * Math.PI, b = u * TAU; o[0] = c[0] + Math.sin(a) * Math.cos(b) * r[0]; o[1] = c[1] - Math.cos(a) * r[1]; o[2] = s * (c[2] + Math.sin(a) * Math.sin(b) * r[2]); });
      ball({ color: [0.955, 0.865, 0.720], crease: 0, rim: 0, thin: true }, [1.176, 1.268, 0.096], [0.046, 0.034, 0.016]);
      ball({ ...dark, thin: true }, [1.180, 1.267, 0.104], [0.032, 0.027, 0.0155]); ball({ color: [0.98, 0.97, 0.92], crease: 0, rim: 0, thin: true }, [1.190, 1.279, 0.1170], [0.0085, 0.0085, 0.005]);
      ball({ ...dark, thin: true }, [1.425, 1.035, 0.052], [0.017, 0.016, 0.016]);
    }
    on(6, 26, { color: [0.64, 0.46, 0.27], crease: 0 , thin: true }, (v, u, o) => { const a = u * TAU, r = v * TAU, R = 0.007; const q = 0.062 + Math.cos(r) * R; o[0] = 1.440 + Math.cos(a) * q * 0.55 + 0.01; o[1] = 0.985 + Math.cos(a) * 0.02 + Math.sin(r) * R; o[2] = Math.sin(a) * q; });
    // 놋쇠 워낭과 붉은 목줄
    const C = [0.80, 1.165], U = [-0.42, 0.907], skinAt = (a, x0) => { // 목 둘레의 살갗까지 거리
      let r = 0.05; for (let i = 0; i < 60; i++) { const d = f(C[0] + x0 * 0.907 + U[0] * Math.cos(a) * r, C[1] + x0 * 0.42 + U[1] * Math.cos(a) * r, Math.sin(a) * r); if (d > -0.0005) break; r += Math.max(0.002, -d * 0.7); } return r; };
    this.strap = on(5, 40, { color: [0.70, 0.22, 0.19], crease: 0.2 }, (v, u, o) => { const a = u * TAU, x0 = (v - 0.5) * 0.050, r = skinAt(a, x0) + 0.010 + 0.006 * Math.sin(v * Math.PI); o[0] = C[0] + x0 * 0.907 + U[0] * Math.cos(a) * r; o[1] = C[1] + x0 * 0.42 + U[1] * Math.cos(a) * r; o[2] = Math.sin(a) * r; });
    this.bell = new THREE.Group(); this.bell.position.set(0.968 - PIVOT[0], 0.935 - PIVOT[1], 0); H.add(this.bell);
    const br = curve1([[0, 0.006], [0.12, 0.030], [0.6, 0.040], [0.92, 0.052], [1, 0.050]]);
    const bell = new Loft(10, 14, W.ink({ color: [0.86, 0.64, 0.24], to: [0.70, 0.46, 0.16], crease: 0.2, sheen: 0.25 })); bell.shape((v, u, o) => { const a = u * TAU, r = br(v); o[0] = Math.cos(a) * r; o[1] = -0.105 * v; o[2] = Math.sin(a) * r * 0.8; });
    this.bell.add(bell);
    this.tail = new Loft(18, 8, W.ink({ color: [0.68, 0.43, 0.21], to: [0.14, 0.11, 0.12], grad: [0.60, 0.80, 0.1, 0], crease: 0.2, fold: [4, 0.6, 0.6, 1] })); this.add(this.tail);
  }
  update(t) {
    const nod = -0.06 + 0.035 * Math.sin(t * 1.6) , turn = 0.10 + 0.03 * Math.sin(t * 0.9 + 1);
    this.hide.uniforms.uBend.value.set(PIVOT[0], PIVOT[1], nod, turn); this.hide.uniforms.uBreath.value = Math.sin(t * 2.0);
    this.face.rotation.set(0, turn, nod, 'YZX');
    this.bell.rotation.z = 0.10 * Math.sin(t * 3.3); this.bell.rotation.x = 0.08 * Math.sin(t * 2.6 + 1);
    const R = curve1([[0, 0.036], [0.3, 0.020], [0.62, 0.016], [0.78, 0.040], [0.92, 0.034], [1, 0.004]]), sw = Math.sin(t * 2.4);
    this.tail.shape((v, u, o) => { const a = u * TAU, r = R(v), k = v * v; o[0] = -0.875 - 0.095 * Math.sin(v * 2.4) + Math.cos(a) * r; o[1] = 1.165 + 0.02 * Math.sin(v * 9) * (1 - v) - 0.72 * v; o[2] = 0.17 * sw * k + 0.05 * Math.sin(t * 2.4 - v * 3) * v + Math.sin(a) * r; });
  }
}

// 청사초롱: 붉은 비단과 푸른 비단을 두른 등
export class Lantern extends THREE.Group {
  constructor(W) {
    super();
    const wood = { color: [0.30, 0.20, 0.15], crease: 0.2 };
    const part = (rows, cols, ink, fn, into = this) => { const l = new Loft(rows, cols, W.ink(ink)); l.shape(fn); into.add(l); return l; };
    const pole = curve1([[0, 0], [0.62, 0.0], [0.80, 0.05], [0.92, 0.17], [1, 0.33]]), ph = curve1([[0, -0.3], [0.62, 1.85], [0.80, 2.22], [0.92, 2.34], [1, 2.30]]);
    part(26, 8, wood, (v, u, o) => { const a = u * TAU, r = 0.022 - 0.010 * v; o[0] = pole(v) + Math.cos(a) * r; o[1] = ph(v) + Math.cos(a) * r * smooth(0.7, 1, v); o[2] = Math.sin(a) * r; });
    const S = this.swing = new THREE.Group(); S.position.set(0.325, 2.295, 0); this.add(S);
    part(3, 6, { ...wood, thin: true }, (v, u, o) => { const a = u * TAU; o[0] = Math.cos(a) * 0.004; o[1] = -0.11 * v; o[2] = Math.sin(a) * 0.004; }, S);
    const R = curve1([[0, 0.098], [0.12, 0.122], [0.5, 0.130], [0.88, 0.122], [1, 0.098]]);
    this.silk = part(18, 24, { color: [0.86, 0.27, 0.20], to: [0.22, 0.40, 0.66], grad: [0.49, 0.51, 0, 0], crease: 0, lantern: true, fold: [12, 0.5, 0, 1], rim: 0 }, (v, u, o) => { const a = u * TAU, r = R(v); o[0] = Math.cos(a) * r; o[1] = -0.135 - 0.34 * v; o[2] = Math.sin(a) * r; }, S);
    for (const [y, r] of [[-0.118, 0.106], [-0.305, 0.134], [-0.486, 0.106]]) part(5, 24, y === -0.305 ? { color: [0.93, 0.76, 0.36], crease: 0 } : wood, (v, u, o) => { const a = u * TAU, b = v * TAU, k = y === -0.305 ? 0.006 : 0.014; o[0] = Math.cos(a) * (r + Math.cos(b) * k * 0.6); o[1] = y + Math.sin(b) * k; o[2] = Math.sin(a) * (r + Math.cos(b) * k * 0.6); }, S);
    this.tassel = part(10, 10, { color: [0.74, 0.20, 0.17], to: [0.56, 0.13, 0.13], fold: [5, 0.8, 0.2, 1], crease: 0.2 }, (v, u, o) => { const a = u * TAU, r = v < 0.2 ? 0.014 : lerp(0.012, 0.024, v); o[0] = Math.cos(a) * r; o[1] = -0.50 - 0.20 * v; o[2] = Math.sin(a) * r; }, S);
  }
  update(t) { this.swing.rotation.set(0.05 * Math.sin(t * 1.9), 0, 0.075 * Math.sin(t * 2.3 + 0.6)); this.silk.material.uniforms.uGlow.value = 0.62 + 0.05 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 14.7); }
  lampAt(out) { this.updateMatrixWorld(); return out.set(0, -0.3, 0).applyMatrix4(this.swing.matrixWorld); }
}
