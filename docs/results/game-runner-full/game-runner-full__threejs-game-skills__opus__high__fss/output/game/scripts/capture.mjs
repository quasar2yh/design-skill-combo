// Ad-hoc capture helper: node scripts/capture.mjs [url] [outDir]
// Captures title, active play, power, late play, paused and game-over states
// through the test hooks, plus a real-keyboard start, and logs console errors.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5188/';
const out = process.argv[3] ?? 'artifacts/captures';
const viewports = (process.argv[4] ?? 'desktop').split(',');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu', '--use-angle=d3d11'] });
const errors = [];
for (const vp of viewports) {
  const mobile = vp === 'mobile';
  const context = await browser.newContext(
    mobile
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
      : { viewport: { width: 1280, height: 720 } },
  );
  const page = await context.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${vp}] ${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`[${vp}] pageerror: ${e.message}`));
  await page.goto(url);
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${vp}-title.png` });

  // Real input: start with Space (desktop) or tap (mobile), play 2.5 s.
  if (mobile) await page.tap('#start-button');
  else await page.keyboard.press('Space');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${vp}-real-start.png` });
  const live = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
  console.log(vp, 'real-start', JSON.stringify({ state: live.state, runTime: live.runTime.toFixed(2), fps: live.fps.toFixed(1), calls: live.renderer.calls, tris: live.renderer.triangles, audio: live.audio }));

  for (const state of ['active-play', 'power', 'late-play', 'paused', 'gameover']) {
    await page.evaluate(async (s) => {
      const hooks = window.__THREE_GAME_TEST_HOOKS__;
      await hooks.seed(4242);
      await hooks.setState(s);
    }, state);
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${out}/${vp}-${state}.png` });
    const d = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
    console.log(vp, state, JSON.stringify({ state: d.state, t: d.runTime.toFixed(1), speed: d.speed.toFixed(2), score: d.score, lives: d.lives, hits: d.hits, fps: d.fps.toFixed(1), calls: d.renderer.calls, tris: d.renderer.triangles, fov: d.fov.toFixed(1), pools: d.pools, fairness: d.fairness }));
  }
  await context.close();
}
await browser.close();
console.log('console errors/warnings:', errors.length ? errors.join('\n') : 'none');
