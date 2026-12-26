// Headless check frames: node tools/shoot.mjs <outDir> <W> <H> t1 t2 ...
// Serves this folder on a fake origin and maps the pinned CDN URLs to a local node_modules (NODE_MODULES env),
// so frames render offline and deterministically. Needs playwright-core + a local Chrome.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = process.env.NODE_MODULES;
const [out, W, H, ...times] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };

const browser = await chromium.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: +W, height: +H } });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.type(), m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  let file = null;
  if (url.host === 'local.test') file = path.join(root, decodeURIComponent(url.pathname));
  else if (url.host === 'cdn.jsdelivr.net' && nm) file = path.join(nm, url.pathname.replace(/^\/npm\//, '').replace(/@[\d.]+/, ''));
  if (file && fs.existsSync(file)) return route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
  console.log('[miss]', url.href);
  return route.abort();
});
await page.goto('http://local.test/index.html?noplay', { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
for (const t of times) {
  const shot = await page.evaluate((tt) => window.__seek(parseFloat(tt)), t);
  const f = path.join(out, `t${String(t).padStart(5, '0')}.png`);
  await page.locator('#stage').screenshot({ path: f, timeout: 120000 });
  console.log(f, shot);
}
await browser.close();
