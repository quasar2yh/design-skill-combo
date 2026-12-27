// Graphics review crops at the real gameplay camera (DPR 2): hero + road ahead.
// node scripts/closeup.mjs [url] [outDir] [prefix]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5188/';
const out = process.argv[3] ?? 'artifacts/pass-3';
const prefix = process.argv[4] ?? 'closeup';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
const errors = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 20);
const hooks = (fn, ...args) => page.evaluate(([f, a]) => window.__THREE_GAME_TEST_HOOKS__[f](...a), [fn, args]);
await hooks('seed', 42);
await hooks('hideDebugUi');
for (const state of ['active-play', 'late-play']) {
  await hooks('setState', state);
  await hooks('setPausedForScreenshot', true);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}/${prefix}-${state}-full.jpg`, type: 'jpeg', quality: 82, scale: 'css' });
  await page.screenshot({ path: `${out}/${prefix}-${state}-hero.jpg`, type: 'jpeg', quality: 85, clip: { x: 470, y: 330, width: 340, height: 300 } });
  await page.screenshot({ path: `${out}/${prefix}-${state}-road.jpg`, type: 'jpeg', quality: 85, clip: { x: 340, y: 200, width: 600, height: 240 } });
  await hooks('setPausedForScreenshot', false);
}
// Tutorial rows approaching: the log (row 1) and the hanging branch (row 2).
await hooks('setState', 'title');
await page.keyboard.press('Space');
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.state === 'playing');
for (const [name, t] of [['log', 2.55], ['branch', 5.0]]) {
  const now = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__.runTime);
  await hooks('fastForward', t - now, true);
  await hooks('setPausedForScreenshot', true);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}/${prefix}-${name}-near.jpg`, type: 'jpeg', quality: 85, clip: { x: 340, y: 180, width: 600, height: 360 } });
  await hooks('setPausedForScreenshot', false);
}
console.log('errors', errors);
await browser.close();
