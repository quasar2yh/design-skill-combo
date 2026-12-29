// Static server + headless Chrome for looking at frames. The three.js CDN is answered from tools/node_modules.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const nm = path.join(root, 'tools/node_modules');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.bin': 'application/octet-stream', '.png': 'image/png', '.css': 'text/css', '.woff2': 'font/woff2' };

export function serve(dir = root) {
  const srv = http.createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, u.endsWith('/') ? u + 'index.html' : u);
    if (!f.startsWith(dir)) { s.writeHead(403); return s.end(); }
    fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': mime[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); s.end(d); });
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, port: srv.address().port })));
}

export async function open({ w = 1920, h = 1080, query = '', gpu = 'nvidia', cdn = false, dir, exe, quiet = false, args = [] } = {}) {
  const { srv, port } = await serve(dir);
  const flags = [...args]; if (gpu === 'nvidia') flags.push('--force_high_performance_gpu');
  const browser = await chromium.launch(exe ? { executablePath: exe, headless: true, args: flags } : { channel: 'chrome', headless: true, args: flags });
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); if (!quiet) console.log(`[${m.type()}]`, m.text().slice(0, 3000)); });
  page.on('pageerror', (e) => { errors.push(e.message); console.log('[pageerror]', e.message, (e.stack ?? '').slice(0, 600)); });
  if (!cdn) await page.route('https://cdn.jsdelivr.net/npm/**', (r) => {
    const m = r.request().url().match(/npm\/((?:@[^/]+\/)?[^@/]+)@[^/]+\/(.*)$/); const f = m && path.join(nm, m[1], m[2].split('?')[0]);
    if (f && fs.existsSync(f)) return r.fulfill({ status: 200, contentType: mime[path.extname(f)] ?? 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) });
    return r.continue();
  });
  await page.goto(`http://127.0.0.1:${port}/index.html${query}`, { waitUntil: 'load' });
  return { page, browser, errors, port, close: async () => { await browser.close(); srv.close(); } };
}
