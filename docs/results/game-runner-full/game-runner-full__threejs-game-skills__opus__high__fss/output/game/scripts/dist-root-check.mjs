// game/dist served as the web root (no folder prefix): loads, renders, starts, no 404s.
// node scripts/dist-root-check.mjs http://127.0.0.1:5198/
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errs.push(m.text()));
page.on('pageerror', (e) => errs.push(e.message));
page.on('response', (r) => r.status() >= 400 && errs.push(`HTTP ${r.status()} ${r.url()}`));
await page.goto(process.argv[2]);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30, null, { timeout: 20000 });
await page.keyboard.press('Space');
await page.waitForTimeout(1500);
const d = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
console.log(JSON.stringify({ state: d.state, runTime: +d.runTime.toFixed(2), calls: d.renderer.calls, errs }));
await browser.close();
process.exit(d.state === 'playing' && errs.length === 0 ? 0 : 1);
