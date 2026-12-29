import { expect, test } from '@playwright/test';
import { collectProblems, open, read, waitForState } from './helpers';

test('그래픽 가속이 꺼진 브라우저에서도 느려지지 않고 제 속도로 달린다', async ({ page }) => {
  test.setTimeout(90_000);
  const problems = collectProblems(page);
  await open(page);
  expect((await read(page)).quality.kind).toBe('software');
  await page.keyboard.press('Space');
  await waitForState(page, 'playing');
  await page.evaluate(() => window.__MOONLIT_FOX__!.bot(0.15));
  // 화질이 자리를 잡을 때까지 기다린 뒤 잰다.
  await page.waitForTimeout(4_000);
  const pace = await page.evaluate(async () => {
    const { game } = window.__MOONLIT_FOX__!;
    const from = { game: game.sim.time, real: performance.now(), frame: game.frame };
    await new Promise((resolve) => setTimeout(resolve, 6_000));
    const real = (performance.now() - from.real) / 1000;
    return { state: game.state, speed: (game.sim.time - from.game) / real, fps: (game.frame - from.frame) / real };
  });
  console.log(`CPU로 그릴 때: ${pace.fps.toFixed(1)}fps, 게임 시간 / 실제 시간 = ${pace.speed.toFixed(2)}`);
  expect(pace.state).toBe('playing');
  expect(pace.speed).toBeGreaterThan(0.9);
  expect(problems).toEqual([]);
});
