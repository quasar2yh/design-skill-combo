// Renders film time 0 to dist/assets/poster.webp, the picture shown while the scene loads.
import path from 'path';
import sharp from 'sharp';
import { open, ROOT } from './harness.mjs';

const { browser, page } = await open({ url: 'index.html?still=1&w=1920' });
const png = await page.evaluate(() => { const f = window.__film; f.post.film.u.uGrain.value = 0.02; f.frame(0); return document.getElementById('c').toDataURL('image/png'); });
await browser.close();
const r = await sharp(Buffer.from(png.split(',')[1], 'base64')).resize(1280, 720).webp({ quality: 82, effort: 6 }).toFile(path.join(ROOT, 'dist/assets/poster.webp'));
console.log('poster.webp', (r.size / 1024).toFixed(0), 'KB');
