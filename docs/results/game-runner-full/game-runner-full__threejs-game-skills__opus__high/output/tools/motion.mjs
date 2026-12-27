// 정지하지 않은 실제 플레이 중 연속 프레임 캡처: 점프(도약 스쿼시→체공→착지 먼지), 슬라이드, 피격(히트스톱/흔들림/붉은 번쩍임).
// 사용: node tools/motion.mjs [url] [outDir]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const url = process.argv[2] || 'http://127.0.0.1:5188/';
const out = process.argv[3] || 'artifacts/motion';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url + '?seed=5');
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__?.frame > 10);
await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.seed(5));
await page.keyboard.press('Space');
await page.waitForTimeout(1500);
const clip = { x: 280, y: 200, width: 400, height: 340 }; // 여우 주변
const log = [];
async function burst(name, n, gap) {
  for (let i = 0; i < n; i++) {
    const d = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
    await page.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.png`, clip });
    log.push({ name, i, y: d.player.y, airborne: d.player.airborne, sliding: d.player.sliding, lives: d.lives, invuln: d.invuln });
    await page.waitForTimeout(gap);
  }
}
await page.keyboard.press('Space');
await burst('jump', 10, 60);
await page.waitForTimeout(500);
await page.keyboard.press('ArrowDown');
await burst('slide', 6, 90);
// 피격: 입력 없이 기다리다가 피격 순간부터 연속 캡처
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.hits > 0, null, { timeout: 60000 });
await burst('hit', 8, 40);
console.log(JSON.stringify(log));
console.log('ERRORS', JSON.stringify(errors));
await browser.close();
