// DPR / MSAA options measured on the same late-play scene with vsync (dev server).
// node scripts/render-ablation.mjs http://127.0.0.1:5191/ <dpr>
import { chromium } from '@playwright/test';
const dpr = Number(process.argv[3] ?? 2);
const browser = await chromium.launch({ channel: 'chromium', args: [] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr });
const page = await ctx.newPage();
await page.goto(process.argv[2]);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.cpu?.warmupMs ?? 0) > 0, null, { timeout: 20000 });
await page.evaluate(() => { const h = window.__THREE_GAME_TEST_HOOKS__; h.seed(31); h.setState('late-play'); h.setAutopilot(true); });
const measure = () => page.evaluate(() => new Promise((res) => { const t = []; let last = performance.now(); const s = last; const f = (n) => { t.push(n - last); last = n; if (n - s < 3500) requestAnimationFrame(f); else { t.splice(0, 5); t.sort((a, b) => a - b); res({ fps: +(t.length / 3.5).toFixed(1), p50: +t[t.length >> 1].toFixed(2), p95: +t[Math.floor(t.length * 0.95)].toFixed(2), over20: t.filter((x) => x > 20).length, n: t.length }); } }; requestAnimationFrame(f); }));
const cfg = (code) => page.evaluate(code);
const reset = `(() => { const g = window.__GAME__, p = g.pipeline; p.bloom.enabled = true; p.renderer.shadowMap.autoUpdate = true; for (const rt of [p.composer.renderTarget1, p.composer.renderTarget2]) { if (rt.samples !== 4) { rt.samples = 4; rt.dispose(); } } p.maxDpr = 2; p.dpr = 0; p.resize(); g.onResize(); })()`;
const setRT = (dprCap, samples) => `(() => { const g = window.__GAME__, p = g.pipeline; p.maxDpr = ${dprCap}; p.dpr = 0; p.resize(); g.onResize(); for (const rt of [p.composer.renderTarget1, p.composer.renderTarget2]) { rt.samples = ${samples}; rt.dispose(); } })()`;
const variants = {
  dpr2_msaa4: setRT(2, 4),
  dpr2_msaa0: setRT(2, 0),
  dpr1_5_msaa4: setRT(1.5, 4),
  dpr1_5_msaa2: setRT(1.5, 2),
  dpr1_5_msaa0: setRT(1.5, 0),
  dpr1_25_msaa2: setRT(1.25, 2),
};
const out = {};
for (const [k, code] of Object.entries(variants)) {
  await cfg(reset); await cfg(`(() => { const e = window.__GAME__.env.group; if (e) e.visible = true; })()`);
  await cfg(code);
  await page.waitForTimeout(600);
  out[k] = await measure();
  const d = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
  out[k].buf = `${d.canvas.width}x${d.canvas.height}`; out[k].calls = d.renderer.calls;
  console.log(k.padEnd(16), JSON.stringify(out[k]));
}
await browser.close();
