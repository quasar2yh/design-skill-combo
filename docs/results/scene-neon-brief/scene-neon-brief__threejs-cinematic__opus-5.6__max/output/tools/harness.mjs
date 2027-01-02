// Opens the project in headless Chrome without starting a web server: requests to http://film.test/ are
// answered from this folder. Set CHROME_PATH to a Chrome or Chromium binary if none is installed.
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

export const ROOT = path.resolve(import.meta.dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.bin': 'application/octet-stream' };

export async function open({ width = 1280, height = 720, url = 'index.html', extra = {} } = {}) {
  const exe = process.env.CHROME_PATH;
  const browser = await chromium.launch({ headless: true, ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--force_high_performance_gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.route('http://film.test/**', (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname), f = extra[p] || path.join(ROOT, p === '/' ? 'index.html' : p);
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.goto('http://film.test/' + url);
  await page.waitForFunction(() => window.__ready || window.__error, null, { timeout: 180000 });
  const err = await page.evaluate(() => window.__error); if (err) throw new Error(err);
  return { browser, page };
}
