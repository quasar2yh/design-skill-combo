// Layout of the baked light volume and its loader.
import * as THREE from 'three';
import { U } from './materials.js';
import { pixels } from './assets.js';
import { VOL } from './vol-layout.js';

export { VOL };

// light.webp stacks four atlases vertically: log fluence, then flux/fluence for x, y, z.
export async function loadVolume() {
  const { nx, ny, nz, cols, pad } = VOL, img = await pixels('light.webp');
  const tw = nx + pad * 2, th = ny + pad * 2, rows = Math.ceil(nz / cols), out = [];
  for (let k = 0; k < 4; k++) {
    const d = new Uint8Array(nx * ny * nz * 4);
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) {
      const sx = (z % cols) * tw + pad, sy = (k * rows + Math.floor(z / cols)) * th + pad + y;
      const s = (sy * img.w + sx) * 4;
      d.set(img.data.subarray(s, s + nx * 4), (z * ny + y) * nx * 4);
    }
    const t = new THREE.Data3DTexture(d, nx, ny, nz);
    t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
    out.push(t);
  }
  [U.uV0.value, U.uV1.value, U.uV2.value, U.uV3.value] = out;
  // colour-averaged flux direction: one fetch instead of three where hue does not matter (haze, rain)
  const n = nx * ny * nz, d = new Uint8Array(n * 4), [, X, Y, Z] = out.map((t) => t.image.data);
  for (let i = 0; i < n * 4; i += 4) { d[i] = (X[i] + X[i + 1] * 2 + X[i + 2]) >> 2; d[i + 1] = (Y[i] + Y[i + 1] * 2 + Y[i + 2]) >> 2; d[i + 2] = (Z[i] + Z[i + 1] * 2 + Z[i + 2]) >> 2; d[i + 3] = 255; }
  const f = new THREE.Data3DTexture(d, nx, ny, nz); f.minFilter = f.magFilter = THREE.LinearFilter; f.wrapS = f.wrapT = f.wrapR = THREE.ClampToEdgeWrapping; f.needsUpdate = true; U.uVF.value = f;
  U.uVMin.value.set(...VOL.min); U.uVInv.value.set(1 / VOL.size[0], 1 / VOL.size[1], 1 / VOL.size[2]);
  U.uVLog.value.set(VOL.lo, VOL.range);
  return out;
}

// CPU lookup of the baked fluence, for normalising the environment capture and lighting decisions.
export function fluenceAt(x, y, z) {
  const t = U.uV0.value.image, { nx, ny, nz, min, size, lo, range } = VOL;
  const c = (v, n) => Math.max(0, Math.min(n - 1, Math.floor(v * n)));
  const i = ((c((z - min[2]) / size[2], nz) * ny + c((y - min[1]) / size[1], ny)) * nx + c((x - min[0]) / size[0], nx)) * 4;
  return [0, 1, 2].map((k) => 2 ** ((t.data[i + k] / 255) * range + lo));
}
