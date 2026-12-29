// assets/*.js 가 FILM_DATA 에 적어 둔 구운 형태를 푼다 (만드는 쪽은 tools/pack.mjs)
import { MeshoptDecoder } from 'meshoptimizer/decoder';

function fromBase64(text) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
  const s = atob(text), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o;
}

export async function loadPack(name) {
  const text = self.FILM_DATA?.[name];
  if (!text) throw Object.assign(new Error(`assets/${name}.js 를 읽지 못했다`), { state: 'no-data' });
  delete self.FILM_DATA[name]; await MeshoptDecoder.ready;
  const all = fromBase64(text), size = new DataView(all.buffer).getUint32(0, true), base = 4 + size, bytes = ([at, length]) => all.subarray(base + at, base + at + length);
  return {
    info: JSON.parse(new TextDecoder().decode(all.subarray(4, base))),
    vertices(chunk, count, stride) { const o = new Uint8Array(count * stride); MeshoptDecoder.decodeVertexBuffer(o, count, stride, bytes(chunk)); return o; },
    indices(chunk, count) { const o = new Uint32Array(count); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(o.buffer), count, 4, bytes(chunk)); return o; },
  };
}
