// 조각 만들기: 거리 함수(*.glsl) → 표면 그물(surface nets) → 단순화 → 양자화·압축 → sculpt.bin
// 준비: npm i --no-save playwright-core@1.66.1 meshoptimizer@1.3.0
// 실행: node tools/sculpt/sculpt.mjs [출력 파일]      설치된 크롬을 쓴다. 다른 실행 파일은 CHROME=경로 로 지정한다
// 조각 모양을 바꾸면 정점 순서도 바뀌므로 tools/bake 로 빛을 다시 구워야 한다.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { chromium } from 'playwright-core';
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer';

const dir = import.meta.dirname, out = process.argv[2] ?? path.join(dir, '../../dist/assets/sculpt.bin');
// 이름, 격자 범위 [x0, x1, y0, y1, z0, z1, 간격], 단순화 [목표 삼각형, 허용 오차, 법선 가중치, 남길 조각의 최소 삼각형], 위치 비트
const LIST = [
  ['facade', [-9.9, 9.9, -0.45, 13.1, -3.45, 4.7, 0.036], [150000, 0.004, 0.35, 1500], 15],
  ['guardian', [-0.95, 0.95, -0.02, 2.85, -0.5, 0.9, 0.008], [30000, 0.006, 0.25, 400], 14],
  ['mask', [-2.8, 2.8, -2.0, 2.95, -0.62, 1.15, 0.0095], [190000, 0.004, 0.25, 60], 14],
  ['panel', [-1.10, 1.10, -0.84, 0.84, -0.14, 0.14, 0.0062], [26000, 0.006, 0.25, 400], 14],
  ['door', [-1.32, 1.32, -0.1, 3.02, -0.36, 0.52, 0.0095], [26000, 0.006, 0.25, 400], 14],
];
await E.ready; await S.ready;
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');

/** 브라우저 안에서 실행된다: 거리 함수를 얇은 층으로 나눠 계산하고 등위면을 삼각형으로 잇는다 */
async function polygonize({ name, common, src, grid: [x0, x1, y0, y1, z0, z1, h] }) {
  const g = document.createElement('canvas').getContext('webgl2'); g.getExtension('EXT_color_buffer_float');
  const V = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
  const H = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
  const program = (f) => {
    const shader = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
    const p = g.createProgram(); g.attachShader(p, shader(g.VERTEX_SHADER, V)); g.attachShader(p, shader(g.FRAGMENT_SHADER, f)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); return p;
  };
  const texture = (w, ht, data = null) => {
    const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, w, ht, 0, g.RGBA, g.FLOAT, data);
    for (const p of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, p, g.NEAREST);
    for (const p of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, p, g.CLAMP_TO_EDGE); return x;
  };
  const nx = Math.round((x1 - x0) / h) + 1, ny = Math.round((y1 - y0) / h) + 1, nz = Math.round((z1 - z0) / h) + 1;

  // ---- 한 층씩 거리 값을 읽는다 ----
  const P1 = program(`${H}out vec4 o;uniform vec3 O;uniform float S,Z;\n${common}${src}\nvoid main(){vec3 p=O+vec3(gl_FragCoord.xy-.5,Z)*S;vec2 m=map(p);o=vec4(m,0,0);}`), at = (p, n) => g.getUniformLocation(p, n);
  const layer = texture(nx, ny), fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, layer, 0);
  const slice = (k) => {
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.viewport(0, 0, nx, ny); g.useProgram(P1); g.uniform3f(at(P1, 'O'), x0, y0, z0); g.uniform1f(at(P1, 'S'), h); g.uniform1f(at(P1, 'Z'), k); g.drawArrays(g.TRIANGLES, 0, 3);
    const a = new Float32Array(nx * ny * 4); g.readPixels(0, 0, nx, ny, g.RGBA, g.FLOAT, a); const d = new Float32Array(nx * ny); for (let i = 0; i < d.length; i++) d[i] = a[i * 4]; return d;
  };

  // ---- 부호가 바뀌는 칸마다 정점 하나, 부호가 바뀌는 모서리마다 사각형 하나 ----
  let vcap = 1 << 20, vert = new Float32Array(vcap * 3), nv = 0, icap = 1 << 22, index = new Uint32Array(icap), ni = 0;
  const push = (x, y, z) => { if (nv >= vcap) { vcap *= 2; const n = new Float32Array(vcap * 3); n.set(vert); vert = n; } vert[nv * 3] = x; vert[nv * 3 + 1] = y; vert[nv * 3 + 2] = z; return nv++; };
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return; if (ni + 6 > icap) { icap *= 2; const n = new Uint32Array(icap); n.set(index); index = n; }
    for (const v of flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) index[ni++] = v;
  };
  const cw = nx - 1, ch = ny - 1; let A = slice(0), prev = null;
  for (let k = 0; k < nz - 1; k++) {
    const B = slice(k + 1), cur = new Int32Array(cw * ch).fill(-1);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const a = j * nx + i, c0 = A[a], c1 = A[a + 1], c2 = A[a + nx], c3 = A[a + nx + 1], c4 = B[a], c5 = B[a + 1], c6 = B[a + nx], c7 = B[a + nx + 1];
      const m = (c0 < 0) + (c1 < 0) + (c2 < 0) + (c3 < 0) + (c4 < 0) + (c5 < 0) + (c6 < 0) + (c7 < 0); if (m === 0 || m === 8) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      const edge = (p, q, x, y, z, ax) => { if ((p < 0) === (q < 0)) return; const t = p / (p - q); sx += x + (ax === 0 ? t : 0); sy += y + (ax === 1 ? t : 0); sz += z + (ax === 2 ? t : 0); n++; };
      edge(c0, c1, 0, 0, 0, 0); edge(c2, c3, 0, 1, 0, 0); edge(c4, c5, 0, 0, 1, 0); edge(c6, c7, 0, 1, 1, 0);
      edge(c0, c2, 0, 0, 0, 1); edge(c1, c3, 1, 0, 0, 1); edge(c4, c6, 0, 0, 1, 1); edge(c5, c7, 1, 0, 1, 1);
      edge(c0, c4, 0, 0, 0, 2); edge(c1, c5, 1, 0, 0, 2); edge(c2, c6, 0, 1, 0, 2); edge(c3, c7, 1, 1, 0, 2);
      cur[j * cw + i] = push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
    }
    for (let j = 1; j < ch; j++) for (let i = 1; i < cw; i++) { const a = j * nx + i, s0 = A[a] < 0; if (s0 !== B[a] < 0) quad(cur[(j - 1) * cw + i - 1], cur[(j - 1) * cw + i], cur[j * cw + i], cur[j * cw + i - 1], !s0); }
    if (prev) {
      for (let j = 1; j < ch; j++) for (let i = 0; i < cw; i++) { const a = j * nx + i, s0 = A[a] < 0; if (s0 !== A[a + 1] < 0) quad(prev[(j - 1) * cw + i], prev[j * cw + i], cur[j * cw + i], cur[(j - 1) * cw + i], !s0); }
      for (let j = 0; j < ch; j++) for (let i = 1; i < cw; i++) { const a = j * nx + i, s0 = A[a] < 0; if (s0 !== A[a + nx] < 0) quad(prev[j * cw + i - 1], cur[j * cw + i - 1], cur[j * cw + i], prev[j * cw + i], !s0); }
    }
    A = B; prev = cur;
  }

  // ---- 정점을 실제 표면으로 끌어당기고 법선과 재질 번호를 얻는다 ----
  const W = 2048, R = Math.ceil(nv / W), data = new Float32Array(W * R * 4); for (let i = 0; i < nv; i++) for (let c = 0; c < 3; c++) data[i * 4 + c] = vert[i * 3 + c];
  const src0 = texture(W, R, data), o1 = texture(W, R), o2 = texture(W, R); g.bindFramebuffer(g.FRAMEBUFFER, g.createFramebuffer());
  [o1, o2].forEach((t, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, t, 0)); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]);
  const P2 = program(`${H}layout(location=0) out vec4 o;layout(location=1) out vec4 o2;uniform sampler2D T;uniform float S;\n${common}${src}
    vec3 gr(vec3 p,float e){ vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 k=vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))*2.-1.; n+=k*map(p+k*e).x; } return n/(4.*e); }
    void main(){ vec3 p=texelFetch(T,ivec2(gl_FragCoord.xy),0).xyz, p0=p; for(int i=0;i<4;i++){ float d=map(p).x; vec3 g=gr(p,S*.35); p-=clamp(d/max(dot(g,g),.05),-S*.5,S*.5)*g; p=p0+clamp(p-p0,vec3(-S*.9),vec3(S*.9)); }
      vec3 n=normalize(gr(p,S*.55)+gr(p,S*.2)); o=vec4(p,1.); o2=vec4(n,map(p).y); }`);
  g.viewport(0, 0, W, R); g.useProgram(P2); g.uniform1f(at(P2, 'S'), h); g.bindTexture(g.TEXTURE_2D, src0); g.drawArrays(g.TRIANGLES, 0, 3);
  const grab = (k) => { const a = new Float32Array(W * R * 4); g.readBuffer(g.COLOR_ATTACHMENT0 + k); g.readPixels(0, 0, W, R, g.RGBA, g.FLOAT, a); return a; }, r1 = grab(0), r2 = grab(1);
  const pos = new Float32Array(nv * 3), att = new Float32Array(nv * 4); for (let i = 0; i < nv; i++) { for (let c = 0; c < 3; c++) pos[i * 3 + c] = r1[i * 4 + c]; for (let c = 0; c < 4; c++) att[i * 4 + c] = r2[i * 4 + c]; }
  for (const [k, a] of [['pos', pos], ['att', att], ['idx', index.slice(0, ni)]]) await fetch(`/${name}.${k}`, { method: 'POST', body: a.buffer });
}

/** 떨어져 나온 작은 조각을 버리고 삼각형을 줄인 뒤 정점 순서를 다시 매긴다 */
function simplify(pos, att, idx, [target, error, w, minTris]) {
  const nv = pos.length / 3, parent = new Uint32Array(nv).map((_, i) => i), find = (a) => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
  for (let i = 0; i < idx.length; i += 3) for (const k of [1, 2]) { const a = find(idx[i + k - 1]), b = find(idx[i + k]); if (a !== b) parent[b] = a; }
  const count = new Uint32Array(nv); for (let i = 0; i < idx.length; i += 3) count[find(idx[i])]++;
  const keep = idx.filter((_, i) => count[find(idx[i - (i % 3)])] >= minTris);
  const [small] = S.simplifyWithAttributes(keep, pos, 3, att, 4, [w, w, w, 1], null, target * 3, error, ['LockBorder']);
  const index = new Uint32Array(small), [remap, n] = E.reorderMesh(index, true, true), P = new Float32Array(n * 3), N = new Float32Array(n * 4);
  for (let i = 0; i < nv; i++) { const r = remap[i]; if (r === 0xffffffff) continue; P.set(pos.subarray(i * 3, i * 3 + 3), r * 3); N.set(att.subarray(i * 4, i * 4 + 4), r * 4); } return { P, N, index, n };
}

/** 정점 12바이트: 위치 uint16×3, 팔면체 법선 int8×2, 재질 uint8 */
function quantize({ P, N, n }, bits) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; P.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); });
  const sc = Math.max(...hi.map((v, c) => v - lo[c])) / ((1 << bits) - 1), v = new Uint8Array(n * 12), d = new DataView(v.buffer);
  const oct = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z); x /= s; y /= s; z /= s; return z < 0 ? [(1 - Math.abs(y)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (y >= 0 ? 1 : -1)] : [x, y]; };
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) d.setUint16(i * 12 + c * 2, Math.round((P[i * 3 + c] - lo[c]) / sc), true); oct(N[i * 4], N[i * 4 + 1], N[i * 4 + 2]).forEach((o, c) => d.setInt8(i * 12 + 6 + c, Math.round(o * 127))); d.setUint8(i * 12 + 8, Math.round(N[i * 4 + 3] * 40)); }
  return { v, mn: lo, sc };
}

const got = {}, server = http.createServer((q, r) => { const b = []; q.on('data', (c) => b.push(c)); q.on('end', () => { if (q.method === 'POST') got[q.url.slice(1)] = Buffer.concat(b); r.setHeader('Content-Type', 'text/html'); r.end(); }); });
await new Promise((f) => server.listen(0, '127.0.0.1', f));
const launch = () => chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }), ignoreDefaultArgs: ['--headless=old'], args: ['--headless=new', '--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] });
const head = {}, blobs = []; let off = 0;
const add = (u8) => { const o = off; for (const b of [u8, new Uint8Array((4 - (u8.length % 4)) % 4)]) { blobs.push(Buffer.from(b)); off += b.length; } return [o, u8.length]; };
try {
  for (const [name, grid, reduce, bits] of LIST) {
    const browser = await launch(), page = await browser.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/`); // 조각마다 새로 띄워야 그래픽 메모리가 비워진다
    await page.evaluate(polygonize, { name, grid, common: read('common.glsl'), src: read(`${name}.glsl`).replace(/#include "(.*?)"/g, (_, f) => read(f)) }).finally(() => browser.close());
    const f32 = (k) => { const b = got[`${name}.${k}`]; return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
    const idx = new Uint32Array(f32('idx')), m = simplify(new Float32Array(f32('pos')), new Float32Array(f32('att')), idx, reduce), { v, mn, sc } = quantize(m, bits);
    head[name] = { nv: m.n, ni: m.index.length, mn, sc, v: add(E.encodeVertexBuffer(v, m.n, 12)), i: add(E.encodeIndexBuffer(new Uint8Array(m.index.buffer), m.index.length, 4)) };
    console.log(`${name}: 삼각형 ${idx.length / 3} → ${m.index.length / 3}, 정점 ${m.n}`);
  }
} finally { server.close(); }
const json = Buffer.from(JSON.stringify(head)), pad = Buffer.alloc((4 - (json.length % 4)) % 4, 32), len = Buffer.alloc(4); len.writeUInt32LE(json.length + pad.length);
const z = zlib.gzipSync(Buffer.concat([len, json, pad, ...blobs]), { level: 9, memLevel: 9 }); fs.writeFileSync(out, z); console.log(out, `${Math.round(z.length / 1024)}KB`);
