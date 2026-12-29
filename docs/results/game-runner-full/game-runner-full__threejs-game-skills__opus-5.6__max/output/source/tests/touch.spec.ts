import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { collectProblems, open, read, waitForState } from './helpers';

/** 손가락 하나로 (dx, dy)만큼 민다 */
async function swipe(client: CDPSession, x: number, y: number, dx: number, dy: number): Promise<void> {
  const steps = 5;
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= steps; i += 1) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / steps, y: y + (dy * i) / steps }] });
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

const clearRoad = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const { game } = window.__MOONLIT_FOX__!;
    game.watch(() => {
      game.sim.rows.length = 0;
      game.sim.obstacles.length = 0;
    });
  });

test('눌러서 시작하고, 스와이프로 차선 이동·점프·슬라이드를 한다', async ({ page, context }) => {
  const problems = collectProblems(page);
  await open(page);
  await expect(page.getByText('화면을 눌러 시작')).toBeVisible();
  await expect(page.getByText('좌우로 밀어 차선 이동')).toBeVisible();
  await page.touchscreen.tap(195, 300);
  await waitForState(page, 'playing');
  await page.waitForTimeout(200);
  expect((await read(page)).audio.context, '첫 터치로 소리가 켜진다').toBe('running');
  await clearRoad(page);
  await page.waitForTimeout(300);
  const client = await context.newCDPSession(page);

  await swipe(client, 200, 400, -90, 6);
  await page.waitForTimeout(250);
  expect((await read(page)).player.lane).toBe(0);
  await swipe(client, 150, 400, 90, -8);
  await page.waitForTimeout(250);
  await swipe(client, 150, 400, 90, 8);
  await page.waitForTimeout(250);
  expect((await read(page)).player.lane).toBe(2);

  await swipe(client, 200, 450, 5, -100);
  await page.waitForTimeout(160);
  expect((await read(page)).player.position.y).toBeGreaterThan(0.6);
  await page.waitForTimeout(700);
  await swipe(client, 200, 350, -4, 100);
  await page.waitForTimeout(160);
  expect((await read(page)).player.sliding).toBe(true);
  expect(problems).toEqual([]);
});

test('일시정지 버튼은 손가락으로 누를 만큼 크고, 화면 글자가 넘치지 않는다', async ({ page }) => {
  const problems = collectProblems(page);
  await open(page);
  /** 보이는 글자와 버튼이 모두 화면 안에 있는지 */
  const overflow = (): Promise<string[]> =>
    page.evaluate(() => {
      const bad: string[] = [];
      for (const element of document.querySelectorAll<HTMLElement>('#stage h1, #stage h2, #stage p, #stage li, #stage button, #stage .score, #stage .best, #stage .life, #stage .moon.on')) {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        if (box.width === 0 || style.visibility === 'hidden') continue;
        if (box.left < -1 || box.top < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1) bad.push(`${element.tagName}#${element.id} ${element.textContent?.trim().slice(0, 20)}`);
      }
      return bad;
    });
  expect(await overflow()).toEqual([]);
  await page.touchscreen.tap(195, 300);
  await waitForState(page, 'playing');
  await page.waitForTimeout(700);
  expect(await overflow()).toEqual([]);
  for (const id of ['#pause-button', '#mute']) {
    const box = (await page.locator(id).boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  await page.locator('#pause-button').tap();
  await waitForState(page, 'paused');
  expect(await overflow()).toEqual([]);
  await page.locator('#resume').tap();
  await waitForState(page, 'playing');

  // 가장 긴 점수로 게임 오버 화면을 띄워 본다
  await page.evaluate(async () => {
    await window.__THREE_GAME_TEST_HOOKS__!.setState('game-over');
  });
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    document.getElementById('over-score')!.textContent = '88,888';
    document.getElementById('over-best')!.textContent = '88,888';
  });
  expect(await overflow()).toEqual([]);
  expect(problems).toEqual([]);
});
