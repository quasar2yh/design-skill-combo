import { chromium, devices } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const url = process.argv[2] ?? 'http://127.0.0.1:4188/';
const out = 'artifacts/shots';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium' });
const report = { desktop: {}, mobile: {}, stress: null, errors: [] };

async function open(ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') report.errors.push(m.text()); });
  page.on('pageerror', (e) => report.errors.push(`pageerror: ${e.message}`));
  await page.goto(url);
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 10);
  return { ctx, page };
}
async function capture(page, state, file, settle = 700) {
  await page.evaluate((s) => { const h = window.__THREE_GAME_TEST_HOOKS__; h.seed(11); h.setPausedForScreenshot(false); h.setState(s); h.setPausedForScreenshot(true); }, state);
  await page.waitForTimeout(settle);
  await page.screenshot({ path: `${out}/${file}.png` });
  return page.evaluate(() => { const d = window.__THREE_GAME_DIAGNOSTICS__; return { mode: d.mode, phase: d.phase, enemies: d.enemies, eb: d.enemyBullets, calls: d.renderer.calls, tris: d.renderer.triangles }; });
}

{
  const { ctx, page } = await open({ viewport: { width: 1280, height: 720 } });
  for (const s of ['title', 'wave-4', 'sniper-telegraph', 'upgrade', 'boss', 'boss-exposed', 'victory', 'defeat']) {
    report.desktop[s] = await capture(page, s, `desk-${s}`);
  }
  // stress: 60 enemies + 300 enemy bullets + player firing, unpaused, measure real frame rate
  await page.evaluate(() => { const h = window.__THREE_GAME_TEST_HOOKS__; h.setPausedForScreenshot(false); h.setState('stress'); });
  await page.mouse.move(900, 200);
  await page.mouse.down();
  await page.waitForTimeout(500);
  const perf = await page.evaluate(() => new Promise((resolve) => {
    const times = [];
    let last = performance.now();
    let maxCounts = { enemies: 0, eb: 0, pb: 0 };
    const tick = (t) => {
      times.push(t - last);
      last = t;
      const d = window.__THREE_GAME_DIAGNOSTICS__;
      maxCounts.enemies = Math.max(maxCounts.enemies, d.enemies);
      maxCounts.eb = Math.max(maxCounts.eb, d.enemyBullets);
      maxCounts.pb = Math.max(maxCounts.pb, d.playerBullets);
      if (times.length < 240) requestAnimationFrame(tick);
      else {
        times.shift();
        const sorted = [...times].sort((a, b) => a - b);
        const avg = times.reduce((a, b) => a + b, 0) / times.length;
        resolve({ frames: times.length, avgMs: +avg.toFixed(2), fps: +(1000 / avg).toFixed(1), p95Ms: +sorted[Math.floor(sorted.length * 0.95)].toFixed(2), maxMs: +sorted[sorted.length - 1].toFixed(2), counts: maxCounts, calls: d0().renderer.calls, tris: d0().renderer.triangles });
      }
    };
    const d0 = () => window.__THREE_GAME_DIAGNOSTICS__;
    requestAnimationFrame(tick);
  }));
  await page.screenshot({ path: `${out}/desk-stress.png` });
  await page.mouse.up();
  report.stress = perf;
  await ctx.close();
}
{
  const { ctx, page } = await open({ ...devices['iPhone 13'], defaultBrowserType: undefined });
  for (const s of ['title', 'wave-4', 'upgrade', 'boss', 'victory']) {
    report.mobile[s] = await capture(page, s, `mobile-${s}`);
  }
  await ctx.close();
}
await writeFile('artifacts/states-report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
await browser.close();
