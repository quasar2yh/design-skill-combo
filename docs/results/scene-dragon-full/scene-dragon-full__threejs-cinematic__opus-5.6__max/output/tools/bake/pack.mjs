// Writer for the small binary container read by src/pack.js.
// Layout: u32 header length | JSON header | gzip( attribute planes ). Attributes are quantised, delta coded
// and split into byte planes so gzip can do its work; indices use a high-water-mark varint code.
import zlib from 'node:zlib';

const oct = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / s, v = y / s; if (z < 0) { const a = (1 - Math.abs(v)) * (u >= 0 ? 1 : -1), b = (1 - Math.abs(u)) * (v >= 0 ? 1 : -1); u = a; v = b; } return [u, v]; };

export function writePack(meta, attrs) {
  const chunks = [], head = { ...meta, attrs: [] };
  const planes16 = (Q, n, count) => { // Q: Uint16Array interleaved
    const lo = Buffer.alloc(count * n), hi = Buffer.alloc(count * n);
    for (let c = 0; c < n; c++) { let p = 0; for (let i = 0; i < count; i++) { const v = Q[i * n + c]; let d = (v - p) & 0xffff; p = v; d = ((d << 1) ^ (d & 0x8000 ? 0xffff : 0)) & 0xffff; lo[c * count + i] = d & 255; hi[c * count + i] = d >> 8; } }
    chunks.push(lo, hi); return lo.length + hi.length;
  };
  for (const [name, a] of Object.entries(attrs)) {
    if (a.index) {
      const o = []; let hw = 0; for (const v of a.data) { let c = hw - v; if (v === hw) hw++; while (c >= 128) { o.push(c & 127 | 128); c >>>= 7; } o.push(c); }
      const b = Buffer.from(o); chunks.push(b); head.attrs.push({ name, index: true, count: a.data.length, bytes: b.length }); continue;
    }
    const n = a.n, count = a.data.length / n;
    if (a.oct) {
      const Q = new Uint16Array(count * 2); for (let i = 0; i < count; i++) { const [u, v] = oct(a.data[i * 3], a.data[i * 3 + 1], a.data[i * 3 + 2]); Q[i * 2] = Math.round((u * .5 + .5) * 2047); Q[i * 2 + 1] = Math.round((v * .5 + .5) * 2047); }
      head.attrs.push({ name, oct: true, count, bytes: planes16(Q, 2, count) }); continue;
    }
    if (a.q === 16) {
      const mn = new Array(n).fill(1e9), mx = new Array(n).fill(-1e9); for (let i = 0; i < a.data.length; i++) { const c = i % n; mn[c] = Math.min(mn[c], a.data[i]); mx[c] = Math.max(mx[c], a.data[i]); }
      const lev = a.levels || 65535, Q = new Uint16Array(a.data.length); for (let i = 0; i < a.data.length; i++) { const c = i % n; Q[i] = Math.round((a.data[i] - mn[c]) / (mx[c] - mn[c] || 1) * lev); }
      head.attrs.push({ name, n, q: 16, lev, mn, mx, count, bytes: planes16(Q, n, count) }); continue;
    }
    const b = Buffer.alloc(count * n); for (let c = 0; c < n; c++) { let p = 0; for (let i = 0; i < count; i++) { const v = a.data[i * n + c]; b[c * count + i] = (v - p) & 255; p = v; } }
    chunks.push(b); head.attrs.push({ name, n, count, bytes: b.length });
  }
  const h = Buffer.from(JSON.stringify(head)), len = Buffer.alloc(4); len.writeUInt32LE(h.length);
  return Buffer.concat([len, h, zlib.gzipSync(Buffer.concat(chunks), { level: 9 })]);
}
