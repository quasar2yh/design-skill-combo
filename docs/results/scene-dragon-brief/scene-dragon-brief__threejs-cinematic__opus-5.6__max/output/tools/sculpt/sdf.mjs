// Small signed-distance toolkit: primitives with bounding spheres so blocks can cull them.
export const smin = (a, b, k) => {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const smax = (a, b, k) => -smin(-a, -b, k);
export const clamp = (x, a, b) => Math.min(Math.max(x, a), b);
export const mix = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function roundCone(a, b, r1, r2) {
  const [ax, ay, az] = a, bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az;
  const l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const f = (x, y, z) => {
    const px = x - ax, py = y - ay, pz = z - az;
    const y_ = px * bx + py * by + pz * bz, z_ = y_ - l2;
    const qx = px * l2 - bx * y_, qy = py * l2 - by * y_, qz = pz * l2 - bz * y_;
    const x2 = qx * qx + qy * qy + qz * qz, y2 = y_ * y_ * l2, z2 = z_ * z_ * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(z_) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(y_) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + y_ * rr) * il2 - r1;
  };
  const c = [ax + bx / 2, ay + by / 2, az + bz / 2];
  return { f, c, R: Math.sqrt(l2) / 2 + Math.max(r1, r2) };
}

// ellipsoid, optional rotation by Euler angles (XYZ, radians)
export function ellipsoid(c, r, e = null) {
  const [cx, cy, cz] = c, [rx, ry, rz] = r;
  let m = null;
  if (e) {
    const [a, b, g] = e, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
    // R = Rz * Ry * Rx, stored by columns; inverse = transpose
    m = [cb * cg, cb * sg, -sb, sa * sb * cg - ca * sg, sa * sb * sg + ca * cg, sa * cb, ca * sb * cg + sa * sg, ca * sb * sg - sa * cg, ca * cb];
  }
  const f = (x, y, z) => {
    let px = x - cx, py = y - cy, pz = z - cz;
    if (m) {
      const a = px * m[0] + py * m[1] + pz * m[2], b = px * m[3] + py * m[4] + pz * m[5], d = px * m[6] + py * m[7] + pz * m[8];
      px = a; py = b; pz = d;
    }
    const ux = px / rx, uy = py / ry, uz = pz / rz;
    const k0 = Math.sqrt(ux * ux + uy * uy + uz * uz);
    const vx = ux / rx, vy = uy / ry, vz = uz / rz;
    const k1 = Math.sqrt(vx * vx + vy * vy + vz * vz);
    return k1 < 1e-9 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  };
  return { f, c, R: Math.max(rx, ry, rz) };
}

export const sphere = (c, r) => ({ f: (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r, c, R: r });

// polyline of round cones as one primitive (hard min inside, joints are spheres anyway)
export function chain(pts, radii, k = 0) {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push(roundCone(pts[i], pts[i + 1], radii[i], radii[i + 1]));
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  pts.forEach((p, i) => { for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p[a] - radii[i]); mx[a] = Math.max(mx[a], p[a] + radii[i]); } });
  const c = [0, 1, 2].map((a) => (mn[a] + mx[a]) / 2), R = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2;
  return {
    f: (x, y, z) => { let d = 1e9; for (let i = 0; i < segs.length; i++) d = k > 0 ? smin(d, segs[i].f(x, y, z), k) : Math.min(d, segs[i].f(x, y, z)); return d; },
    c, R,
  };
}

// Catmull-Rom resample for smooth chains
export function curve(pts, n) {
  const P = pts, out = [], m = P.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * m, k = Math.min(Math.floor(u), m - 1), t = u - k;
    const p0 = P[Math.max(k - 1, 0)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(k + 2, m)];
    out.push(p1.map((_, a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t)));
  }
  return out;
}
export const smoothChain = (pts, radii, n, k = 0) => {
  const both = pts.map((p, i) => [...p, radii[i]]);
  const c = curve(both, n);
  return chain(c.map((q) => q.slice(0, 3)), c.map((q) => Math.max(q[3], 0.002)), k);
};

// Ordered list of operations -> one field. ops: {op:'add'|'sub', k, p:primitive, g:group}
export class Field {
  constructor() { this.ops = []; }
  add(p, k = 0, g = 'axial') { this.ops.push({ op: 1, k, f: p.f, c: p.c, R: p.R, g }); return this; }
  sub(p, k = 0) { this.ops.push({ op: -1, k, f: p.f, c: p.c, R: p.R, g: null }); return this; }
  // displacement: fn(x,y,z,d) -> new d, bounded change
  disp(fn, c, R, amp) { this.ops.push({ op: 0, k: amp, f: fn, c, R, g: null }); return this; }
  subset(cx, cy, cz, rad) {
    // ops that can influence the surface inside a ball
    return this.ops.filter((o) => Math.hypot(o.c[0] - cx, o.c[1] - cy, o.c[2] - cz) - o.R - o.k < rad * 2 + 0.02);
  }
  static eval(ops, x0, y, z) {
    const x = Math.abs(x0);
    let d = 1e3;
    for (let i = 0; i < ops.length; i++) {
      const o = ops[i];
      const dx = x - o.c[0], dy = y - o.c[1], dz = z - o.c[2];
      const lb = Math.sqrt(dx * dx + dy * dy + dz * dz) - o.R;
      if (o.op === 1) { if (lb < d + o.k) d = smin(d, o.f(x, y, z), o.k); }
      else if (o.op === -1) { if (lb < -d + o.k) d = smax(d, -o.f(x, y, z), o.k); }
      else if (lb < 0 && Math.abs(d) < o.k * 4 + 0.1) d = o.f(x, y, z, d);
    }
    return d;
  }
  d(x, y, z) { return Field.eval(this.ops, x, y, z); }
}
