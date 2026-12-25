import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://127.0.0.1:4188/');
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 10);
await page.evaluate(() => { window.__THREE_GAME_TEST_HOOKS__.setState('boss'); window.__THREE_GAME_TEST_HOOKS__.setInvulnerable(true); });
for (let i = 0; i < 40; i++) {
  const s = await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.snapshot());
  if (s.boss) {
    const scr = await page.evaluate(([x, z]) => window.__THREE_GAME_TEST_HOOKS__.worldToScreen(x, z), [s.boss.x, s.boss.z]);
    await page.mouse.move(scr.x, scr.y);
    if (i === 0) await page.mouse.down();
    if (i % 8 === 0) console.log(JSON.stringify({ boss: s.boss, player: s.player, scr }));
  }
  await page.waitForTimeout(100);
}
const d = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
console.log(JSON.stringify({ bossHp: d.bossHp, bossState: d.bossState, shots: d.shotsFired, hit: d.shotsHit, phase: d.phase, errors }));
await page.screenshot({ path: 'artifacts/shots/boss-probe.png' });
await browser.close();
