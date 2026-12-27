import { expect, test } from '@playwright/test';

// Pass-2 regression net for "rules & feel":
//  1. Human-model bots (reaction delay, timing noise, misreads that climb under
//     time pressure) play many full runs; the difficulty bands and the shape of
//     the curve (first 10 s / middle / end) must stay where they were tuned.
//  2. The anti-frustration rules: resume hold after pause, short grace when the
//     moon blessing ends, no "pressed it but still got hit" causes.

type Hit = { t: number; kind: string; cause: string; forgiven: boolean };

test('human-model bots: round length bands and a rising curve', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'desktop only');
  // 48 simulated 5-minute runs are pure CPU; on a busy machine they took ~7 min.
  test.setTimeout(600_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 10);

  const summary: Record<string, unknown> = {};
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const perMinute = (hits: Hit[], deaths: number[], a: number, b: number) => {
    const alive = deaths.reduce((sum, d) => sum + Math.max(0, Math.min(b, d) - a), 0);
    return (hits.filter((h) => h.t >= a && h.t < b).length / alive) * 60;
  };
  for (const profile of ['novice', 'average', 'skilled']) {
    const runs = await page.evaluate((p) => {
      const out = [];
      for (let i = 0; i < 16; i += 1) out.push(window.__THREE_GAME_TEST_HOOKS__!.playtest(p, 2000 + i * 31, 300));
      return out;
    }, profile);
    const deaths = runs.map((r) => (r.died ? r.runTime : 300));
    const hits: Hit[] = runs.flatMap((r) => r.hits.filter((h) => !h.forgiven));
    const early = perMinute(hits, deaths, 0, 10);
    const mid = perMinute(hits, deaths, 10, 60);
    const late = perMinute(hits, deaths, 120, 180);
    summary[profile] = { deathMedian: median(deaths), early, mid, late, causes: [...new Set(hits.map((h) => h.cause))] };
    // Nobody gets hit for pressing on time: these causes were removed by the jump / late-press grace.
    expect(hits.filter((h) => h.cause.startsWith('late-jump') || h.cause.startsWith('buffer-dropped'))).toEqual([]);
    if (profile === 'novice') {
      expect(median(deaths)).toBeGreaterThan(60);
      expect(median(deaths)).toBeLessThan(180);
    }
    if (profile === 'average') {
      expect(median(deaths)).toBeGreaterThan(100);
      expect(median(deaths)).toBeLessThan(240);
      // The pressure clearly rises: late hits/min at least 2× the early-middle rate.
      expect(late).toBeGreaterThan(mid * 2);
    }
    if (profile === 'skilled') {
      // Skilled players get past the 2-minute mark…
      expect(median(deaths)).toBeGreaterThan(150);
    }
    // …and the first 10 s stay gentle for everyone (≤ ~1 hit per 4 runs).
    expect(early).toBeLessThan(1.6);
  }
  console.log('difficulty', JSON.stringify(summary));
  expect(errors).toEqual([]);
});

test('anti-frustration rules: resume hold and blessing-end grace', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'desktop only');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 10);

  // Resume hold (real keyboard): unpausing does not move the world for ~0.6 s.
  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__!.runTime)).toBeGreaterThan(1);
  await page.keyboard.press('KeyP');
  await expect.poll(() => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__!.state)).toBe('paused');
  const pausedAt = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__!.runTime);
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  const held = await page.evaluate(() => ({ ...window.__THREE_GAME_DIAGNOSTICS__! }));
  expect(held.state).toBe('playing');
  expect(held.runTime).toBeCloseTo(pausedAt, 5);
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__!.runTime)).toBeGreaterThan(pausedAt + 0.1);

  // Blessing end: a short blink-invulnerability so it never ends inside an obstacle.
  const grace = await page.evaluate(() => {
    const hooks = window.__THREE_GAME_TEST_HOOKS__!;
    hooks.setState('power');
    const before = window.__THREE_GAME_DIAGNOSTICS__!.power;
    const d = hooks.fastForward(before + 0.05, true);
    return { before, power: d.power, invulnerable: d.invulnerable };
  });
  expect(grace.before).toBeGreaterThan(1);
  expect(grace.power).toBe(0);
  expect(grace.invulnerable).toBeGreaterThan(0.4);
  expect(errors).toEqual([]);
});
