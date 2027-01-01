// 미리 구운 간접광 부피. 광원 묶음마다 한 벌씩 구워 두고, 매 프레임 그때의 밝기로 섞어 GPU에 올린다.
import { ClampToEdgeWrapping, Data3DTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat } from 'three';
import { U } from './shading.js';

const tex3 = (nx, ny, nz) => {
  const t = new Data3DTexture(new Uint16Array(nx * ny * nz * 4), nx, ny, nz);
  t.format = RGBAFormat;
  t.type = HalfFloatType;
  t.minFilter = t.magFilter = LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = ClampToEdgeWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
};

export class Gi {
  /** h: {n:[x,y,z], min, size, groups:[이름], scale:[...]}, data: Uint8 (묶음×격자×4) */
  constructor(h, data, keys) {
    this.h = h;
    const [nx, ny, nz] = h.n,
      N = (this.N = nx * ny * nz),
      G = h.groups.length;
    this.a = tex3(nx, ny, nz);
    this.b = tex3(nx, ny, nz);
    this.src = new Float32Array(G * N * 4);
    for (let g = 0; g < G; g++)
      for (let i = 0; i < N; i++) {
        // 0차는 제곱근 부호화, 1차는 0차에 대한 비율
        const o = (g * N + i) * 4,
          q = data[o + 3] / 255,
          l0 = q * q * h.scale[g];
        this.src[o + 3] = l0;
        for (let c = 0; c < 3; c++) this.src[o + c] = ((data[o + c] - 128) / 127) * 2 * l0;
      }
    this.mix = new Float32Array(N * 4);
    this.rgb = new Float32Array(N * 3);
    this.last = '';
    U[keys[0]].value = this.a;
    U[keys[1]].value = this.b;
    // 텍셀 중심이 격자점에 오도록 맞춘다
    const st = h.size.map((s, i) => s / (h.n[i] - 1));
    U[keys[2]].value.set(...h.min.map((m, i) => m - st[i] / 2));
    U[keys[3]].value.set(...h.size.map((s, i) => s + st[i]));
  }
  /** cols: 묶음별 [r,g,b] */
  update(cols) {
    const sig = cols.map((c) => c.map((x) => x.toFixed(4)).join()).join('|');
    if (sig === this.last) return;
    this.last = sig;
    const { N, mix, rgb, src } = this;
    mix.fill(0);
    rgb.fill(0);
    cols.forEach((c, g) => {
      const l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
      if (l < 1e-5) return;
      for (let i = 0, o = g * N * 4, m = 0, k = 0; i < N; i++, o += 4, m += 4, k += 3) {
        const s = src[o + 3];
        mix[m] += src[o] * l;
        mix[m + 1] += src[o + 1] * l;
        mix[m + 2] += src[o + 2] * l;
        mix[m + 3] += s * l;
        rgb[k] += s * c[0];
        rgb[k + 1] += s * c[1];
        rgb[k + 2] += s * c[2];
      }
    });
    const A = this.a.image.data,
      B = this.b.image.data,
      f = DataUtils.toHalfFloat;
    for (let i = 0; i < N; i++) {
      const o = i * 4,
        k = i * 3;
      A[o] = f(mix[o]);
      A[o + 1] = f(mix[o + 1]);
      A[o + 2] = f(mix[o + 2]);
      A[o + 3] = f(mix[o + 3]);
      B[o] = f(rgb[k]);
      B[o + 1] = f(rgb[k + 1]);
      B[o + 2] = f(rgb[k + 2]);
    }
    this.a.needsUpdate = this.b.needsUpdate = true;
  }
}

export function unpackGi(buffer) {
  const dv = new DataView(buffer),
    jl = dv.getUint32(0, true),
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, jl)));
  let o = 4 + jl;
  const out = {};
  for (const h of head) {
    const len = h.n[0] * h.n[1] * h.n[2] * 4 * h.groups.length;
    out[h.name] = [h, new Uint8Array(buffer, o, len)];
    o += len;
  }
  return out;
}
