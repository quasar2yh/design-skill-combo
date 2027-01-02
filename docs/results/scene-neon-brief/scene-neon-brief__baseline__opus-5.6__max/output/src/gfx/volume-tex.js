// 빌드 때 구운 조명 볼륨을 풀어 3D 텍스처로 올린다.
import * as THREE from 'three';
import { VOL, decL } from '../core/volume.js';

async function gunzip(bytes) {
  const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

export async function loadVolume(packed) {
  const { nx, ny, nz } = VOL;
  const n = nx * ny * nz;
  const d = await gunzip(packed);
  // x 방향 차분을 되돌린다
  for (let i = 1; i < d.length; i++) d[i] = (d[i] + (i % nx ? d[i - 1] : i >= nx ? d[i - nx] : 0)) & 255;
  const lut = new Uint16Array(256), unit = new Uint16Array(256);
  for (let i = 0; i < 256; i++) {
    lut[i] = THREE.DataUtils.toHalfFloat(decL(i));
    unit[i] = THREE.DataUtils.toHalfFloat(i / 255);
  }
  const L0 = new Uint16Array(n * 4);
  const ax = [new Uint8Array(n * 4), new Uint8Array(n * 4), new Uint8Array(n * 4)];
  for (let c = 0; c < n; c++) {
    for (let k = 0; k < 3; k++) {
      L0[c * 4 + k] = lut[d[k * n + c]];
      for (let a = 0; a < 3; a++) ax[a][c * 4 + k] = d[(3 + a * 3 + k) * n + c];
    }
    L0[c * 4 + 3] = unit[d[12 * n + c]];
    ax[0][c * 4 + 3] = ax[1][c * 4 + 3] = ax[2][c * 4 + 3] = 255;
  }
  const mk = (data, type) => {
    const t = new THREE.Data3DTexture(data, nx, ny, nz);
    t.format = THREE.RGBAFormat;
    t.type = type;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping;
    t.unpackAlignment = 4;
    t.needsUpdate = true;
    return t;
  };
  return [mk(L0, THREE.HalfFloatType), ...ax.map((a) => mk(a, THREE.UnsignedByteType))];
}
