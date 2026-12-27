// Motion evidence + performance sample (unpaused, real time).
// node scripts/motion.mjs [url] [outDir]
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5188/';
const out = process.argv[3] ?? 'artifacts/pass-1';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30);
await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.seed(31));
await page.keyboard.press('Space');
await page.waitForTimeout(1500);

const crop = { x: 400, y: 260, w: 480, h: 440 };
async function burst(name, trigger, times) {
  const frames = [];
  const t0 = Date.now();
  await trigger();
  for (const t of times) {
    const wait = t - (Date.now() - t0);
    if (wait > 0) await page.waitForTimeout(wait);
    const shot = PNG.sync.read(await page.screenshot({ clip: { x: crop.x, y: crop.y, width: crop.w, height: crop.h } }));
    const d = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
    frames.push({ png: shot, t: Date.now() - t0, y: d.fox.y, grounded: d.fox.grounded, sliding: d.fox.sliding, lives: d.lives, visible: d.fox.visible, runTime: d.runTime });
  }
  const sheet = new PNG({ width: crop.w * frames.length, height: crop.h });
  frames.forEach((f, i) => PNG.bitblt(f.png, sheet, 0, 0, crop.w, crop.h, i * crop.w, 0));
  writeFileSync(`${out}/${name}.png`, PNG.sync.write(sheet));
  return frames.map(({ png, ...rest }) => rest);
}

const jump = await burst('motion-jump-land', () => page.keyboard.press('Space'), [0, 60, 180, 320, 520, 640, 760]);
await page.waitForTimeout(400);
const slide = await burst('motion-air-slide', async () => {
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  await page.keyboard.press('ArrowDown');
}, [200, 260, 420, 700, 1000]);
await page.waitForTimeout(300);
const hit = await burst('motion-hit', () => page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.forceHit()), [0, 40, 110, 220, 400, 900]);

// Real-time performance at late-game density, autopilot playing.
await page.evaluate(() => {
  const h = window.__THREE_GAME_TEST_HOOKS__;
  h.setState('late-play');
  h.setAutopilot(true);
});
await page.waitForTimeout(1000);
const perf = await page.evaluate(
  () =>
    new Promise((resolve) => {
      const times = [];
      let last = performance.now();
      const start = last;
      const tick = (now) => {
        times.push(now - last);
        last = now;
        if (now - start < 8000) requestAnimationFrame(tick);
        else {
          const sorted = [...times].sort((a, b) => a - b);
          const avg = times.reduce((a, b) => a + b, 0) / times.length;
          const d = window.__THREE_GAME_DIAGNOSTICS__;
          resolve({ frames: times.length, avgMs: avg, fps: 1000 / avg, p95Ms: sorted[Math.floor(sorted.length * 0.95)], maxMs: sorted[sorted.length - 1], hits: d.hits, speed: d.speed, runTime: d.runTime, renderer: d.renderer, canvas: d.canvas });
        }
      };
      requestAnimationFrame(tick);
    }),
);
await page.screenshot({ path: `${out}/realtime-late-play.png` });
await browser.close();

const report = { jump, slide, hit, perf, errors };
writeFileSync(`${out}/motion-perf.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ jump: jump.map((f) => `${f.t}ms y=${f.y.toFixed(2)} g=${f.grounded}`), slide: slide.map((f) => `${f.t}ms y=${f.y.toFixed(2)} slide=${f.sliding}`), hit: hit.map((f) => `${f.t}ms lives=${f.lives} vis=${f.visible} rt=${f.runTime.toFixed(3)}`), perf, errors }, null, 1));
