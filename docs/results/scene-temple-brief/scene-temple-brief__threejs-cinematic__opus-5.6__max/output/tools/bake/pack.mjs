// 간접광 굽기 4/4: 7비트 양자화 + 이웃 정점 예측 잔차 + gzip. 실행: node tools/bake/pack.mjs <bake.raw> dist/assets/bake.bin
import fs from 'node:fs'; import zlib from 'node:zlib';
import { decodeSculpts, lowerNeighbours } from '../../src/assets.js'; import { staticList, indexOf } from '../../src/world/stone.js';
const [, , inp, out] = process.argv; const raw = fs.readFileSync(inp); const gz = zlib.gunzipSync; const sb = fs.readFileSync('dist/assets/sculpt.bin');
const sc = await decodeSculpts(new Uint8Array(sb[0] === 0x1f && sb[1] === 0x8b ? gz(sb) : sb)); const N = raw.length / 4, pl = new Uint8Array(N * 4); let off = 0;
for (const it of staticList(sc)) {
  const [idx, nv] = indexOf(it, sc); const q = new Uint8Array(nv * 4); for (let i = 0; i < nv * 4; i++) q[i] = Math.round((raw[off * 4 + i] / 255) * 127);
  const { start, list } = lowerNeighbours(idx, nv); for (let v = 0; v < nv; v++) for (let c = 0; c < 4; c++) { let s = 0; const a = start[v], b = start[v + 1]; for (let k = a; k < b; k++) s += q[list[k] * 4 + c]; const p = b > a ? Math.round(s / (b - a)) : v ? q[(v - 1) * 4 + c] : 0; pl[c * N + off + v] = (q[v * 4 + c] - p) & 255; }
  off += nv; }
if (off !== N) throw new Error(`정점 수가 다르다 ${off} ${N}`); const z = zlib.gzipSync(pl, { level: 9, memLevel: 9 }); fs.writeFileSync(out, z); console.log(out, N, (z.length / 1024).toFixed(0) + 'KB');
