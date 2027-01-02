// Asset loading. Everything is relative to the bundle, so the folder works from any static host or sub-path.
import * as THREE from 'three';

const BASE = new URL('./assets/', import.meta.url);

async function pixels(name) {
  const res = await fetch(new URL(name, BASE));
  if (!res.ok) throw new Error(name + ' ' + res.status);
  const bmp = await createImageBitmap(await res.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  bmp.close();
  return { w: c.width, h: c.height, data: new Uint8Array(d.data.buffer) };
}

// Vertical strip of square layers -> texture array.
export async function layers(name, aniso) {
  const p = await pixels(name);
  const n = p.h / p.w, t = new THREE.DataArrayTexture(p.data, p.w, p.w, n);
  // flip every layer so v points up
  const row = p.w * 4, tmp = new Uint8Array(row);
  for (let l = 0; l < n; l++) for (let y = 0; y < p.w / 2; y++) {
    const a = (l * p.w + y) * row, b = (l * p.w + p.w - 1 - y) * row;
    tmp.set(p.data.subarray(a, a + row)); p.data.copyWithin(a, b, b + row); p.data.set(tmp, b);
  }
  t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

export async function image(name, { srgb = false, repeat = false, aniso = 1 } = {}) {
  const p = await pixels(name);
  const row = p.w * 4, out = new Uint8Array(p.data.length);
  for (let y = 0; y < p.h; y++) out.set(p.data.subarray(y * row, (y + 1) * row), (p.h - 1 - y) * row);
  const t = new THREE.DataTexture(out, p.w, p.h);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

export const json = async (name) => (await fetch(new URL(name, BASE))).json();
export async function bytes(name) {
  const res = await fetch(new URL(name, BASE));
  if (!res.ok) throw new Error(name + ' ' + res.status);
  return new Uint8Array(await res.arrayBuffer());
}
export { pixels };
