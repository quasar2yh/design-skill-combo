// 64x64 블루 노이즈(void-and-cluster) → src/assets/bluenoise.js
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const N = 64, M = N * N, S = 1.9;
let a = 12345; const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const K = new Float64Array(M);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = Math.min(x, N - x), dy = Math.min(y, N - y); K[y * N + x] = Math.exp(-(dx * dx + dy * dy) / (2 * S * S)); }
const on = new Uint8Array(M), E = new Float64Array(M);
const put = (i, s) => { on[i] = s > 0 ? 1 : 0; const ix = i % N, iy = (i / N) | 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) E[y * N + x] += s * K[((y - iy + N) % N) * N + ((x - ix + N) % N)]; };
const pick = (want, best) => { let r = -1, v = best > 0 ? -1e9 : 1e9; for (let i = 0; i < M; i++) if (on[i] === want && (best > 0 ? E[i] > v : E[i] < v)) { v = E[i]; r = i; } return r; };
const init = Math.floor(M * 0.1); let c = 0; while (c < init) { const i = Math.floor(rnd() * M); if (!on[i]) { put(i, 1); c++; } }
for (;;) { const t = pick(1, 1); put(t, -1); const v = pick(0, -1); put(v, 1); if (t === v) break; }
const rank = new Int32Array(M), snapOn = on.slice(), snapE = E.slice();
for (let r = init - 1; r >= 0; r--) { const t = pick(1, 1); put(t, -1); rank[t] = r; }
on.set(snapOn); E.set(snapE);
for (let r = init; r < M; r++) { const v = pick(0, -1); put(v, 1); rank[v] = r; }
const out = Buffer.alloc(M); for (let i = 0; i < M; i++) out[i] = Math.floor((rank[i] * 256) / M);
const here = path.dirname(fileURLToPath(import.meta.url));
fs.writeFileSync(path.join(here, '../src/assets/bluenoise.js'), `// tools/bake-bluenoise.mjs가 만든 64x64 블루 노이즈\nexport default '${out.toString('base64')}';\n`);
console.log('ok');
