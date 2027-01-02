// 간접광 굽기 1/4: 런타임과 같은 코드로 정적 지오메트리를 만들어 Blender가 읽을 원시 배열로 내보낸다.
// 네 단계 모두 프로젝트 폴더에서 실행한다. <작업 폴더>는 미리 만들어 둔 빈 폴더다.
//   node tools/bake/export.mjs <작업 폴더>
//   blender -b -P tools/bake/bake.py -- <작업 폴더> 1536
//   python tools/bake/merge.py <작업 폴더> <작업 폴더>/bake.raw
//   node tools/bake/pack.mjs <작업 폴더>/bake.raw dist/assets/bake.bin
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import * as THREE from 'three';
import { decodeSculpts } from '../../src/assets.js'; import { staticList } from '../../src/world/stone.js'; import { L } from '../../src/layout.js';
const out = process.argv[2], sb = fs.readFileSync('dist/assets/sculpt.bin'); const sc = await decodeSculpts(new Uint8Array(sb[0] === 0x1f && sb[1] === 0x8b ? zlib.gunzipSync(sb) : sb)); const list = staticList(sc); const meta = [];
const put = (name, mat, pos, idx, baked, zone) => { fs.writeFileSync(path.join(out, name + '.pos'), Buffer.from(pos.buffer, pos.byteOffset, pos.byteLength)); fs.writeFileSync(path.join(out, name + '.idx'), Buffer.from(idx.buffer, idx.byteOffset, idx.byteLength)); meta.push({ name, mat, zone, nv: pos.length / 3, ni: idx.length, baked }); };
const xf = (pos, m) => { const v = new THREE.Vector3(), o = new Float32Array(pos.length); for (let i = 0; i < pos.length; i += 3) { v.set(pos[i], pos[i + 1], pos[i + 2]).applyMatrix4(m); o[i] = v.x; o[i + 1] = v.y; o[i + 2] = v.z; } return o; };
let topY;
for (const it of list) {
  if (it.topY) topY = it.topY;
  const bz = it.gold ? 3 : it.ground ? 4 : it.zone;
  if (it.geom) put(it.name, bz, it.geom.attributes.position.array, new Uint32Array(it.geom.index.array), true, it.zone);
  else if (it.builder) put(it.name, bz, it.builder.pos.slice(0, it.builder.nv * 3), it.builder.idx.slice(0, it.builder.ni), true, it.zone);
  else { const s = sc[it.sculpt]; const p = xf(s.pos, it.m); let idx = s.idx; if (it.m.determinant() < 0) { idx = idx.slice(); for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } } put(it.name, bz, p, idx, true, it.zone); }
}
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify({ items: meta, topY, L })); console.log(meta.map((m) => m.name + ':' + m.nv).join(' '), 'total', meta.filter((m) => m.baked).reduce((a, m) => a + m.nv, 0));
