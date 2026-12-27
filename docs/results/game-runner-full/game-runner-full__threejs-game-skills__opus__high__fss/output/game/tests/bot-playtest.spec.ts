import { expect, test } from '@playwright/test';

// Bot playtests in the real game build.
//  1. Autopilot: reads each row and issues the same intents a player would.
//     If every generated row is fair, a perfect reader never gets hit.
//  2. Idle: no input at all. Measures how long a non-player survives and that
//     the full fail → game over → restart loop works under real time.

test('autopilot survives 4+ minutes of generated track with zero hits (fairness in play)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'desktop only');
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 10);

  const results = [];
  for (const seed of [1, 77, 4242]) {
    const r = await page.evaluate((seed) => {
      const hooks = window.__THREE_GAME_TEST_HOOKS__!;
      hooks.seed(seed);
      hooks.setState('title');
      window.__THREE_GAME_DIAGNOSTICS__!.state = 'title';
      const samples: Array<{ t: number; speed: number; fov: number }> = [];
      // setState('active-play') starts a run; continue it for 240 s total.
      hooks.setState('active-play');
      for (let i = 0; i < 24; i += 1) {
        const d = hooks.fastForward(10, true);
        samples.push({ t: d.runTime, speed: d.speed, fov: d.fov });
      }
      const d = window.__THREE_GAME_DIAGNOSTICS__!;
      return { seed, state: d.state, runTime: d.runTime, hits: d.hits, lives: d.lives, rows: d.fairness.rows, violations: d.fairness.violations, minReaction: d.fairness.minReaction, firstMulti: d.fairness.firstMultiLaneTime, fireflies: d.fireflies, maxCombo: d.maxCombo, score: d.score, samples };
    }, seed);
    results.push(r);
    expect(r.state).toBe('playing');
    expect(r.hits, `seed ${seed}`).toBe(0);
    expect(r.violations).toBe(0);
    expect(r.minReaction).toBeGreaterThanOrEqual(0.8);
    expect(r.firstMulti).toBeGreaterThanOrEqual(20);
    // Speed curve: 12 → ×1.1 every 30 s, capped at 24; FOV widens with it.
    const at = (t: number) => r.samples.find((s) => s.t >= t)!;
    expect(r.samples[0].speed).toBeCloseTo(12, 1);
    expect(at(125).speed).toBeCloseTo(17.57, 1);
    expect(at(215).speed).toBeCloseTo(23.38, 1);
    expect(at(245).speed).toBeCloseTo(24, 1);
    expect(at(245).fov).toBeGreaterThan(71);
  }
  console.log('autopilot', JSON.stringify(results.map(({ samples, ...rest }) => rest)));
  expect(errors).toEqual([]);
});

test('idle runner (no input) loses all lives, game over, then restarts cleanly', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'desktop only');
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 10);
  await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__!.seed(9));
  await page.click('#title-screen'); // click anywhere on the title starts
  await expect.poll(async () => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__!.state)).toBe('playing');
  await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__!.setTimeScale(4));
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__!.state === 'gameover', undefined, { timeout: 60_000, polling: 100 });
  const over = await page.evaluate(() => ({ ...window.__THREE_GAME_DIAGNOSTICS__! }));
  console.log('idle death', JSON.stringify({ runTime: over.runTime, hits: over.hits, score: over.score }));
  expect(over.hits).toBe(3);
  await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__!.setTimeScale(1));
  await page.waitForTimeout(600);
  await page.keyboard.press('Space');
  await expect.poll(async () => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__!.state)).toBe('playing');
  const fresh = await page.evaluate(() => ({ ...window.__THREE_GAME_DIAGNOSTICS__! }));
  expect(fresh.lives).toBe(3);
  expect(fresh.runTime).toBeLessThan(0.6);
  expect(fresh.pools.obstacles).toBeLessThan(8);
  expect(errors).toEqual([]);
});
