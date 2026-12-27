// After a hit the fox must blink for the 1.5 s i-frames, with no new shader
// programs and no long frame. node scripts/blink-check.mjs <url>
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(process.argv[2]);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.cpu?.warmupMs ?? 0) > 0, null, { timeout: 20000 });
await page.keyboard.press('Space');
await page.waitForTimeout(800);
const programsBefore = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__.renderer.programs);
const r = await page.evaluate(() => new Promise((res) => {
  window.__THREE_GAME_TEST_HOOKS__.forceHit();
  const seq = []; let last = performance.now(); const t0 = last; let maxFrame = 0;
  const f = (t) => { maxFrame = Math.max(maxFrame, t - last); last = t; const d = window.__THREE_GAME_DIAGNOSTICS__; seq.push(d.fox.visible ? 1 : 0);
    if (t - t0 < 1900) requestAnimationFrame(f); else res({ toggles: seq.reduce((n, v, i) => n + (i && v !== seq[i - 1] ? 1 : 0), 0), endVisible: seq.at(-1), maxFrame: Math.round(maxFrame), lives: d.lives }); };
  requestAnimationFrame(f);
}));
r.newPrograms = (await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__.renderer.programs)) - programsBefore;
console.log(JSON.stringify({ ...r, errors }));
await browser.close();
