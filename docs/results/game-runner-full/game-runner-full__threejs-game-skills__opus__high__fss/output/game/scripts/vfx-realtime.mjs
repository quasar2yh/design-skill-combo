// Real-time (unpaused) VFX evidence: the anticipation beats in actual play.
// A ring buffer of recent frames is saved when the event fires, so each sheet
// shows the lead-up (lock-on / orb suction / aura charge) and the payoff.
// node scripts/vfx-realtime.mjs [url] [outDir]
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5188/';
const out = process.argv[3] ?? 'artifacts/pass-4';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30);
const hooks = (fn, ...args) => page.evaluate(([f, a]) => window.__THREE_GAME_TEST_HOOKS__[f](...a), [fn, args]);
const diag = () => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
const crop = { x: 360, y: 170, w: 560, h: 500 };
const grab = async () => PNG.sync.read(await page.screenshot({ clip: { x: crop.x, y: crop.y, width: crop.w, height: crop.h } }));
function writeSheet(name, frames) {
  const sheet = new PNG({ width: crop.w * frames.length, height: crop.h });
  frames.forEach((f, i) => PNG.bitblt(f, sheet, 0, 0, crop.w, crop.h, i * crop.w, 0));
  writeFileSync(`${out}/${name}.png`, PNG.sync.write(sheet));
}
const report = { errors, perf: [] };

/** Record frames until `done(d)` is true, keep `before` frames + `after` more. */
async function capture(name, done, before = 4, after = 3, timeoutMs = 60000) {
  const ring = [];
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    ring.push(await grab());
    if (ring.length > before) ring.shift();
    const d = await diag();
    report.perf.push({ fps: d.fps, calls: d.renderer.calls, tris: d.renderer.triangles, vfx: d.vfx });
    if (done(d)) {
      for (let i = 0; i < after; i += 1) {
        await page.waitForTimeout(70);
        ring.push(await grab());
      }
      writeSheet(name, ring);
      return true;
    }
  }
  return false;
}

await hooks('seed', 44);
await page.keyboard.press('Space');
await hooks('setAutopilot', true);
await page.waitForTimeout(3500);
await hooks('setTimeScale', 0.35);

// Score: lock-on lean → collect glint → motes into the tail.
let base = (await diag()).fireflies;
report.collect = await capture('rt-collect', (d) => d.fireflies > base + 1, 4, 3);

// Attack: orb suction → beam drop.
await hooks('setTimeScale', 1);
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.pools.powers > 0, null, { timeout: 45000 });
await hooks('setTimeScale', 0.35);
report.blessing = await capture('rt-blessing', (d) => d.power > 0, 5, 3);

// Destruction: autopilot off during the blessing so the fox runs into the next obstacle.
await hooks('setAutopilot', false);
base = (await diag()).shieldPasses;
report.smash = await capture('rt-smash', (d) => d.shieldPasses > base, 4, 3, 20000);
await hooks('setAutopilot', true);
await hooks('setTimeScale', 1);
await page.waitForTimeout(2000);
const fps = report.perf.map((p) => p.fps).filter((f) => f > 0);
const calls = report.perf.map((p) => p.calls);
report.summary = { minFps: Math.min(...fps), maxCalls: Math.max(...calls), minCalls: Math.min(...calls), maxBillboards: Math.max(...report.perf.map((p) => p.vfx?.billboards ?? 0)), maxShards: Math.max(...report.perf.map((p) => p.vfx?.shards ?? 0)) };
writeFileSync(`${out}/vfx-realtime.json`, JSON.stringify({ errors, collect: report.collect, blessing: report.blessing, smash: report.smash, summary: report.summary }, null, 2));
console.log(JSON.stringify({ errors, collect: report.collect, blessing: report.blessing, smash: report.smash, summary: report.summary }));
await browser.close();
