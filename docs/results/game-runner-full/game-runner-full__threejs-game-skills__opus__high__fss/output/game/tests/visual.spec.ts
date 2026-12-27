import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';

type Diag = ThreeGameDiagnostics;

async function diag(page: Page): Promise<Diag> {
  return page.evaluate(() => JSON.parse(JSON.stringify(window.__THREE_GAME_DIAGNOSTICS__)) as ThreeGameDiagnostics);
}

async function canvasIsRendered(page: Page): Promise<{ ok: boolean; variance: number; buckets: number }> {
  const png = PNG.sync.read(await page.locator('#game-canvas').screenshot());
  let min = 255;
  let max = 0;
  const buckets = new Set<string>();
  const stride = Math.max(1, Math.floor((png.width * png.height) / 4096));
  for (let p = 0; p < png.width * png.height; p += stride) {
    const o = p * 4;
    const r = png.data[o];
    const g = png.data[o + 1];
    const b = png.data[o + 2];
    min = Math.min(min, r, g, b);
    max = Math.max(max, r, g, b);
    buckets.add(`${r >> 4},${g >> 4},${b >> 4}`);
  }
  return { ok: max - min > 40 && buckets.size > 24, variance: max - min, buckets: buckets.size };
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test('desktop: start → play (lane/jump/slide/buffer/pause/mute) → game over → restart, real keyboard', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'keyboard flow');
  test.setTimeout(60_000);
  const errors = collectErrors(page);
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 20);
  await expect(page.locator('#title-screen')).toBeVisible();
  await expect(page.locator('#start-button')).toHaveText('스페이스 또는 클릭으로 시작');
  expect((await diag(page)).state).toBe('title');
  const title = await canvasIsRendered(page);
  expect(title.ok, JSON.stringify(title)).toBe(true);

  // Start with Space
  await page.keyboard.press('Space');
  await expect.poll(async () => (await diag(page)).state).toBe('playing');
  await expect(page.locator('#hud')).toBeVisible();
  await page.waitForTimeout(400);
  const d0 = await diag(page);
  expect(d0.runTime).toBeGreaterThan(0.2);
  expect(d0.lives).toBe(3);
  expect(d0.audio.running).toBe(true); // unlocked by the first key press

  // Lane change: 0.15 s ease-out to x = -2.5
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(260);
  let d = await diag(page);
  expect(d.fox.lane).toBe(-1);
  expect(d.fox.x).toBeCloseTo(-2.5, 1);
  await page.keyboard.press('KeyD');
  await page.keyboard.press('KeyD');
  await page.waitForTimeout(260);
  d = await diag(page);
  expect(d.fox.lane).toBe(1);
  expect(d.fox.x).toBeCloseTo(2.5, 1);
  await page.keyboard.press('KeyA');

  // Jump: airborne, back on the ground after ~0.6 s
  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  d = await diag(page);
  expect(d.fox.grounded).toBe(false);
  expect(d.fox.y).toBeGreaterThan(0.5);
  await page.waitForTimeout(700);
  expect((await diag(page)).fox.grounded).toBe(true);

  // A press ~350 ms before landing is outside the 120 ms buffer → no re-jump
  await page.keyboard.press('KeyW');
  await page.waitForTimeout(250);
  await page.keyboard.press('KeyW');
  await page.waitForTimeout(650);
  expect((await diag(page)).fox.grounded).toBe(true);

  // Slide (0.7 s)
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(100);
  expect((await diag(page)).fox.sliding).toBe(true);
  await page.waitForTimeout(800);
  expect((await diag(page)).fox.sliding).toBe(false);

  // Slide in the air: fast fall, then slide
  await page.keyboard.press('Space');
  await page.waitForTimeout(160);
  await page.keyboard.press('KeyS');
  await page.waitForTimeout(160);
  d = await diag(page);
  expect(d.fox.grounded).toBe(true);
  expect(d.fox.sliding).toBe(true);

  // Pause freezes the run; Esc resumes
  await page.keyboard.press('KeyP');
  await expect(page.locator('#pause-screen')).toBeVisible();
  const pausedAt = (await diag(page)).runTime;
  await page.waitForTimeout(400);
  expect((await diag(page)).runTime).toBeCloseTo(pausedAt, 5);
  await page.keyboard.press('Escape');
  await expect.poll(async () => (await diag(page)).state).toBe('playing');

  // Mute toggle
  await page.keyboard.press('KeyM');
  await expect.poll(async () => (await diag(page)).audio.muted).toBe(true);
  await expect(page.locator('#mute-button')).toHaveClass(/muted/);
  await page.keyboard.press('KeyM');
  await expect.poll(async () => (await diag(page)).audio.muted).toBe(false);

  await page.screenshot({ path: testInfo.outputPath('desktop-play.png') });

  // Three hits through the real hit path → dying → game over
  for (let i = 0; i < 3; i += 1) await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__?.forceHit());
  await expect.poll(async () => (await diag(page)).lives).toBe(0);
  await expect(page.locator('#gameover-screen')).toBeVisible({ timeout: 4000 });
  d = await diag(page);
  expect(d.state).toBe('gameover');
  expect(d.newRecord).toBe(true);
  await expect(page.locator('#new-record')).toBeVisible();
  await expect(page.locator('#final-score')).toHaveText(new Intl.NumberFormat('ko-KR').format(d.score));
  const savedBest = await page.evaluate(() => localStorage.getItem('moonfox-runner.best'));
  expect(Number(savedBest)).toBe(d.score);
  await page.screenshot({ path: testInfo.outputPath('desktop-gameover.png') });

  // Restart with R: everything back to a clean run
  await page.waitForTimeout(650);
  await page.keyboard.press('KeyR');
  await expect.poll(async () => (await diag(page)).state).toBe('playing');
  d = await diag(page);
  expect(d.lives).toBe(3);
  expect(d.hits).toBe(0);
  expect(d.runTime).toBeLessThan(0.6);
  expect(d.score).toBeLessThan(20);
  expect(d.combo).toBe(1);
  expect(d.power).toBe(0);
  expect(d.fox.lane).toBe(0);
  expect(d.fairness.violations).toBe(0);
  await expect(page.locator('#gameover-screen')).toBeHidden();
  await expect(page.locator('.life.lost')).toHaveCount(0);

  // Second game over → restart with the button
  for (let i = 0; i < 3; i += 1) await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__?.forceHit());
  await expect(page.locator('#gameover-screen')).toBeVisible({ timeout: 4000 });
  await expect(page.locator('#new-record')).toBeHidden();
  await page.waitForTimeout(600);
  await page.click('#restart-button');
  await expect.poll(async () => (await diag(page)).state).toBe('playing');
  expect((await diag(page)).lives).toBe(3);

  // Best score persists across reloads
  await page.reload();
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 5);
  await expect(page.locator('#title-best')).toHaveText(new Intl.NumberFormat('ko-KR').format(Number(savedBest)));

  // Resize follows the window
  await page.setViewportSize({ width: 900, height: 600 });
  await page.waitForTimeout(200);
  d = await diag(page);
  expect(d.canvas.clientWidth).toBe(900);
  expect(d.canvas.width).toBe(Math.floor(900 * d.canvas.dpr));

  expect(errors).toEqual([]);
});

test('mobile: tap to start and swipe to steer/jump/slide', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-chrome', 'touch flow');
  const errors = collectErrors(page);
  await page.goto('/');
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 20);
  await page.tap('#start-button');
  await expect.poll(async () => (await diag(page)).state).toBe('playing');
  const vp = page.viewportSize() ?? { width: 390, height: 844 };
  const cx = vp.width / 2;
  const cy = vp.height * 0.6;
  const swipe = async (dx: number, dy: number) => {
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + dx, cy + dy, { steps: 4 });
    await page.mouse.up();
  };
  await swipe(-90, 0);
  await page.waitForTimeout(220);
  expect((await diag(page)).fox.lane).toBe(-1);
  await swipe(90, 0);
  await swipe(90, 0);
  await page.waitForTimeout(220);
  expect((await diag(page)).fox.lane).toBe(1);
  await swipe(0, -90);
  await page.waitForTimeout(120);
  expect((await diag(page)).fox.grounded).toBe(false);
  await page.waitForTimeout(700);
  await swipe(0, 90);
  await page.waitForTimeout(80);
  expect((await diag(page)).fox.sliding).toBe(true);
  const rendered = await canvasIsRendered(page);
  expect(rendered.ok, JSON.stringify(rendered)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('mobile-play.png') });
  // HUD fits: score, lives and buttons stay inside the viewport and do not overlap.
  const boxes = await page.evaluate(() =>
    ['#score-value', '#lives', '#mute-button', '#pause-button'].map((s) => {
      const r = document.querySelector(s)!.getBoundingClientRect();
      return { s, l: r.left, r: r.right, t: r.top, b: r.bottom };
    }),
  );
  for (const b of boxes) {
    expect(b.l, b.s).toBeGreaterThanOrEqual(0);
    expect(b.r, b.s).toBeLessThanOrEqual(vp.width);
  }
  expect(boxes[0].r).toBeLessThan(boxes[1].l);
  expect(errors).toEqual([]);
});
