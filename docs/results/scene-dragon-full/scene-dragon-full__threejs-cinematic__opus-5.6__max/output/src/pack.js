// Reader for the baked binary assets (see tools/bake/pack.mjs).
export async function loadPack(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return decodePack(await res.arrayBuffer());
}

export async function decodePack(buf) {
  const hl = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  const zipped = new Uint8Array(buf, 4 + hl);
  const raw = new Uint8Array(await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const out = { ...head }; let o = 0;
  const planes16 = (n, count) => {
    const Q = new Uint16Array(count * n), hi = o + count * n;
    for (let c = 0; c < n; c++) { let p = 0; for (let i = 0; i < count; i++) { let d = raw[o + c * count + i] | raw[hi + c * count + i] << 8; d = (d >>> 1) ^ (d & 1 ? 0xffff : 0); p = (p + d) & 0xffff; Q[i * n + c] = p; } }
    return Q;
  };
  for (const a of head.attrs) {
    if (a.index) {
      const I = new Uint32Array(a.count); let p = o, hw = 0;
      for (let i = 0; i < a.count; i++) { let c = 0, s = 0, b; do { b = raw[p++]; c |= (b & 127) << s; s += 7; } while (b & 128); const v = hw - c; if (c === 0) hw++; I[i] = v; }
      out[a.name] = I;
    } else if (a.oct) {
      const Q = planes16(2, a.count), N = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) { let x = Q[i * 2] / 2047 * 2 - 1, y = Q[i * 2 + 1] / 2047 * 2 - 1; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const u = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), v = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = u; y = v; } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
      out[a.name] = N;
    } else if (a.q === 16) {
      const Q = planes16(a.n, a.count), F = new Float32Array(Q.length);
      for (let i = 0; i < Q.length; i++) { const c = i % a.n; F[i] = a.mn[c] + Q[i] / a.lev * (a.mx[c] - a.mn[c]); }
      out[a.name] = F;
    } else {
      const U = new Uint8Array(a.count * a.n);
      for (let c = 0; c < a.n; c++) { let p = 0; for (let i = 0; i < a.count; i++) { p = (p + raw[o + c * a.count + i]) & 255; U[i * a.n + c] = p; } }
      out[a.name] = U;
    }
    o += a.bytes;
  }
  return out;
}
