// Runs the light bake (tools/bake-page.js) in headless Chrome and packs it into dist/assets/light.webp.
// usage: node tools/bake.mjs [passes]   about a minute on a fast GPU
import fs from 'fs';
import os from 'os';
import path from 'path';
import sharp from 'sharp';
import { build } from 'esbuild';
import { open, ROOT } from './harness.mjs';
import { VOL } from '../src/vol-layout.js';

const passes = +(process.argv[2] || 48), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bake-')), js = path.join(tmp, 'bake.js'), html = path.join(tmp, 'bake.html');
await build({ entryPoints: [path.join(ROOT, 'tools/bake-page.js')], bundle: true, format: 'esm', outfile: js, logLevel: 'warning' });
fs.writeFileSync(html, '<!doctype html><meta charset="utf-8"><script type="module" src="/bake.js"></script>');
const { browser, page } = await open({ url: 'bake.html', extra: { '/bake.html': html, '/bake.js': js } });
page.setDefaultTimeout(0);
const r = await page.evaluate((o) => window.__bake(o), { passes });
await browser.close(); fs.rmSync(tmp, { recursive: true });

const F = new Float32Array(new Uint8Array(Buffer.from(r.F, 'base64')).buffer);
const { nx, ny, nz, cols, pad, lo, range } = VOL, n = nx * ny * nz, tw = nx + 2 * pad, th = ny + 2 * pad, rows = Math.ceil(nz / cols), W = tw * cols, H = th * rows * 4;
const lum = new Float32Array(n).map((_, i) => F[i * 12] * 0.21 + F[i * 12 + 1] * 0.72 + F[i * 12 + 2] * 0.07).sort();
console.log('emitters', r.E, 'triangles', r.tris, 'ms', r.ms.join('+'), 'fluence p1/p50/p99', [0.01, 0.5, 0.99].map((p) => lum[Math.floor(p * n)].toFixed(3)).join(' '));
// log fluence, then flux / fluence for x, y, z; slices tiled with a border so the codec cannot bleed between them
const img = Buffer.alloc(W * H * 3), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
for (let k = 0; k < 4; k++) for (let z = 0; z < nz; z++) for (let y = -pad; y < ny + pad; y++) for (let x = -pad; x < nx + pad; x++) {
  const i = ((z * ny + clamp(y, 0, ny - 1)) * nx + clamp(x, 0, nx - 1)) * 12, o = (((k * rows + Math.floor(z / cols)) * th + pad + y) * W + (z % cols) * tw + pad + x) * 3;
  for (let c = 0; c < 3; c++) { const a = Math.max(F[i + c], 1e-6), v = k ? clamp(F[i + k * 3 + c] / a, -1, 1) * 0.5 + 0.5 : (Math.log2(a) - lo) / range; img[o + c] = clamp(Math.round(v * 255), 0, 255); }
}
const f = path.join(ROOT, 'dist/assets/light.webp');
await sharp(img, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 93, smartSubsample: true, effort: 6 }).toFile(f);
console.log('light.webp', `${W}x${H}`, (fs.statSync(f).size / 1024).toFixed(0), 'KB');
