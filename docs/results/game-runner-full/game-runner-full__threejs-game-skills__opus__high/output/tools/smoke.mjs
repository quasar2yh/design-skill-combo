// 빠른 스모크: 페이지 로드 → 콘솔 오류 수집 → 상태별 스크린샷. 사용: node tools/smoke.mjs [url] [outDir]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const url = process.argv[2] || 'http://127.0.0.1:5188/';
const out = process.argv[3] || 'artifacts/smoke';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
await page.goto(url + '?seed=42');
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__?.frame > 20, null, { timeout: 30000 });
await page.screenshot({ path: `${out}/title.png` });
for (const s of process.argv.slice(4).length ? process.argv.slice(4) : ['active-play', 'power', 'late-game', 'gameover']) {
  await page.evaluate((s) => window.__THREE_GAME_TEST_HOOKS__.setState(s), s);
  await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.setPausedForScreenshot(true));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${s}.png` });
  const d = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
  console.log(s, JSON.stringify({ state: d.state, fps: d.fps, renderer: d.renderer, dist: d.dist, speed: d.speed, fairness: d.fairness, pools: d.pools }));
  await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.setPausedForScreenshot(false));
}
const gpu = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
});
console.log('GPU', gpu);
console.log('ERRORS', JSON.stringify(errors, null, 1));
await browser.close();
