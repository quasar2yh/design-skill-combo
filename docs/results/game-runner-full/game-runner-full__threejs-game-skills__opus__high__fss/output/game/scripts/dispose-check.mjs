// Checks that Game.dispose() detaches window/document listeners and that input after it throws nothing (dev server).
// node scripts/dispose-check.mjs http://127.0.0.1:5191/
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (m) => (m.type() === 'error') && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
const cdp = await page.context().newCDPSession(page);
await page.goto(process.argv[2]);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.cpu?.warmupMs ?? 0) > 0, null, { timeout: 20000 });
const listeners = async () => {
  const out = {};
  for (const expr of ['window', 'document']) {
    const { result } = await cdp.send('Runtime.evaluate', { expression: expr });
    const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId });
    out[expr] = listeners.map((l) => l.type).sort().join(',');
  }
  return out;
};
await cdp.send('Performance.enable');
const before = await listeners();
await page.evaluate(() => window.__GAME__.dispose());
const after = await listeners();
for (const k of ['Space', 'r', 'p', 'ArrowLeft']) await page.keyboard.press(k);
await page.mouse.click(700, 450);
await page.evaluate(() => window.dispatchEvent(new Event('resize')));
await page.waitForTimeout(400);
console.log(JSON.stringify({ before, after, diagnosticsCleared: await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__ === undefined), errors }));
await browser.close();
