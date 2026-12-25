import { expect, test, type Page } from '@playwright/test';

type Diag = { frame: number; mode: string; shotsFired: number; player: { position: { x: number; z: number } } };

const diag = (page: Page) => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__ as unknown as Diag);

async function touchDrag(page: Page, selector: string, dx: number, dy: number, holdMs: number) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`no box for ${selector}`);
  const cdp = await page.context().newCDPSession(page);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  for (let i = 1; i <= 5; i += 1) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 5, y: y + (dy * i) / 5, id: 1 }] });
  }
  await page.waitForTimeout(holdMs);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test('title → play with real input, nonblank canvas, no console errors', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await expect(page.locator('#game-canvas')).toBeVisible();
  await expect(page.locator('#screen-title h1')).toHaveText('반응로 사수');
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 10);

  const mobile = testInfo.project.name.includes('mobile');
  if (mobile) await page.locator('#start-button').tap();
  else await page.locator('#start-button').click();
  await expect.poll(async () => (await diag(page)).mode).toBe('play');

  const before = await diag(page);
  if (mobile) {
    await expect(page.locator('#stick-move')).toBeVisible();
    await touchDrag(page, '#stick-move', 0, -60, 500); // push stick up → move north (-Z)
    await touchDrag(page, '#stick-aim', 60, 0, 600); // aim right → auto-fire
  } else {
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(450);
    await page.keyboard.up('KeyW');
    await page.mouse.move(900, 300);
    await page.mouse.down();
    await page.waitForTimeout(500);
    await page.mouse.up();
  }
  const after = await diag(page);
  expect(after.player.position.z).toBeLessThan(before.player.position.z - 0.5);
  expect(after.shotsFired).toBeGreaterThan(before.shotsFired + 2);

  await testInfo.attach(`${testInfo.project.name}-play`, { body: await page.screenshot(), contentType: 'image/png' });
  expect(errors).toEqual([]);
});
