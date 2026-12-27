// 실제 키 입력(Playwright 신뢰 이벤트)으로 화면 흐름, 조작, 재시작 초기화, 봇 플레이를 검증한다.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('artifacts/playtest', { recursive: true });

function watchErrors(page) {
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}
const diag = (page) => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
async function waitState(page, state, timeout = 10_000) {
  await page.waitForFunction((s) => window.__THREE_GAME_DIAGNOSTICS__?.state === s, state, { timeout });
}

test('화면 흐름 + 조작 + 게임 오버 → 재시작 초기화 + 최고 점수 저장', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?seed=7');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__?.frame > 10);
  await expect(page.locator('#screen-title')).toBeVisible();
  await expect(page.locator('#btn-start')).toHaveText('스페이스 또는 클릭으로 시작');
  expect((await diag(page)).audio.state).toBe('locked'); // 첫 입력 전에는 소리 없음

  // 스페이스로 시작 (시작 입력이 점프로 새지 않아야 함)
  await page.keyboard.press('Space');
  await waitState(page, 'playing');
  let d = await diag(page);
  expect(d.player.airborne).toBe(false);
  expect(d.lives).toBe(3);
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.audio.state === 'running', null, { timeout: 3000 });
  await expect(page.locator('#hud')).toBeVisible();

  // 차선 이동
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(250);
  d = await diag(page);
  expect(d.player.lane).toBe(0);
  expect(Math.abs(d.player.x + 2.5)).toBeLessThan(0.05); // 0.15초 안에 도착
  await page.keyboard.press('KeyD');
  await page.waitForTimeout(250);
  expect((await diag(page)).player.lane).toBe(1);

  // 점프: 체공 중 최고 높이 ≈ 1.6m, 0.6초 뒤 착지
  await page.keyboard.press('KeyW');
  let maxY = 0;
  const t0 = Date.now();
  let landedAt = 0;
  while (Date.now() - t0 < 1200) {
    const p = (await diag(page)).player;
    maxY = Math.max(maxY, p.y);
    if (maxY > 0.5 && !p.airborne) {
      landedAt = Date.now() - t0;
      break;
    }
    await page.waitForTimeout(8);
  }
  expect(maxY).toBeGreaterThan(1.45);
  expect(maxY).toBeLessThan(1.65);
  expect(landedAt).toBeGreaterThan(450);
  expect(landedAt).toBeLessThan(900);

  // 슬라이드
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(80);
  expect((await diag(page)).player.sliding).toBe(true);
  await page.waitForTimeout(800);
  expect((await diag(page)).player.sliding).toBe(false);

  // 공중 슬라이드 → 급강하 후 슬라이드
  await page.keyboard.press('Space');
  await page.waitForTimeout(120);
  await page.keyboard.press('KeyS');
  await page.waitForTimeout(160);
  d = await diag(page);
  expect(d.player.airborne).toBe(false);
  expect(d.player.sliding).toBe(true);

  // 입력 버퍼: 착지 직전(≤120ms)에 누른 점프는 착지 순간 실행
  await page.waitForTimeout(800);
  await page.keyboard.press('Space');
  const buf0 = Date.now();
  // 하강 후반까지 대기 (체공 0.6초 중 0.5초 지점)
  while (Date.now() - buf0 < 2000) {
    const p = (await diag(page)).player;
    if (p.airborne && p.y < 0.5 && Date.now() - buf0 > 350) break;
    await page.waitForTimeout(4);
  }
  await page.keyboard.press('Space'); // 공중에서 누름
  await page.waitForTimeout(150);
  d = await diag(page);
  expect(d.player.airborne).toBe(true); // 착지하자마자 다시 뛰어오름

  // 일시정지 P / Esc
  await page.waitForTimeout(700);
  await page.keyboard.press('KeyP');
  await waitState(page, 'paused');
  await expect(page.locator('#screen-pause')).toBeVisible();
  const distPaused = (await diag(page)).dist;
  await page.waitForTimeout(400);
  expect((await diag(page)).dist).toBe(distPaused);
  await page.keyboard.press('Escape');
  await waitState(page, 'playing');

  // 음소거 M
  await page.keyboard.press('KeyM');
  await expect(page.locator('#btn-mute')).toHaveClass(/muted/);
  expect((await diag(page)).audio.muted).toBe(true);
  await page.keyboard.press('KeyM');
  await expect(page.locator('#btn-mute')).not.toHaveClass(/muted/);

  // 아무것도 안 하고 부딪혀 목숨을 모두 잃는다(무모한 플레이)
  await waitState(page, 'gameover', 120_000);
  d = await diag(page);
  expect(d.lives).toBe(0);
  expect(d.hits).toBe(3);
  const firstScore = d.score;
  await expect(page.locator('#screen-over')).toBeVisible();
  await expect(page.locator('#final-score')).toHaveText(firstScore.toLocaleString('ko-KR'));
  await expect(page.locator('#new-record')).toBeVisible(); // 첫 기록도 새 기록
  const stored = await page.evaluate(() => localStorage.getItem('moonfox.best'));
  expect(Number(stored)).toBe(firstScore);
  await page.screenshot({ path: 'artifacts/playtest/flow-gameover.png' });

  // R로 재시작 → 상태 초기화
  await page.waitForTimeout(700);
  await page.keyboard.press('KeyR');
  await waitState(page, 'playing');
  await page.waitForTimeout(300);
  d = await diag(page);
  expect(d.lives).toBe(3);
  expect(d.hits).toBe(0);
  expect(d.dist).toBeLessThan(10);
  expect(d.fireflies).toBe(0);
  expect(d.power).toBe(0);
  expect(d.player.lane).toBe(1);
  expect(d.score).toBeLessThan(15);
  expect(d.restarts).toBe(1);
  expect(d.pools.obstaclesActive).toBeLessThan(8);

  // 두 번째 판도 게임 오버까지 → 스페이스로 재시작
  await waitState(page, 'gameover', 120_000);
  await page.waitForTimeout(700);
  await page.keyboard.press('Space');
  await waitState(page, 'playing');

  // 새로고침 후에도 최고 점수 유지
  await page.reload();
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__?.frame > 10);
  const best = await page.locator('#best-title').textContent();
  expect(Number(best.replace(/,/g, ''))).toBeGreaterThanOrEqual(firstScore);

  // 클릭으로 시작
  await page.locator('#screen-title').click({ position: { x: 20, y: 20 } });
  await waitState(page, 'playing');

  d = await diag(page);
  expect(d.fairness.runtimeViolations).toBe(0);
  expect(errors).toEqual([]);
});

// ---------------------------------------------------------------
// 봇: 앞 장애물 줄을 읽고 실제 키를 눌러 피한다.
// ---------------------------------------------------------------
async function runBot(page, { seconds, reactionMs, label }) {
  const errors = watchErrors(page);
  await page.goto('/?seed=1234');
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__?.frame > 10);
  await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.seed(1234));
  await page.keyboard.press('Space');
  await waitState(page, 'playing');
  const start = Date.now();
  const samples = [];
  let lastSample = 0;
  let pending = null; // 반응 지연 시뮬레이션
  let firstHitAt = null;
  while (Date.now() - start < seconds * 1000) {
    const s = await page.evaluate(() => ({ d: window.__THREE_GAME_DIAGNOSTICS__, rows: window.__THREE_GAME_TEST_HOOKS__.upcoming(3) }));
    const g = s.d;
    if (g.state !== 'playing') break;
    if (g.hits > 0 && firstHitAt === null) firstHitAt = g.time;
    if (Date.now() - lastSample > 5000) {
      lastSample = Date.now();
      samples.push({ t: g.time, dist: g.dist, speed: g.speed, score: g.score, lives: g.lives, fps: g.fps, calls: g.renderer.calls });
    }
    const p = g.player;
    // 아직 지나치지 않은 첫 줄
    const row = s.rows.find((r) => r.d + 0.9 > g.dist);
    if (!row) {
      await page.waitForTimeout(10);
      continue;
    }
    const tta = (row.d - g.dist) / g.speed;
    // 반응 지연: 새 줄이 보이기 시작한 뒤 reactionMs 동안은 판단하지 않음
    if (!pending || pending.d !== row.d) pending = { d: row.d, seenAt: Date.now() };
    if (Date.now() - pending.seenAt < reactionMs) {
      await page.waitForTimeout(5);
      continue;
    }
    const lanes = row.wide ? ['log', 'log', 'log'] : row.lanes;
    const free = [0, 1, 2].filter((l) => lanes[l] === null);
    const pass = [0, 1, 2].filter((l) => lanes[l] !== 'rock');
    const pool = free.length ? free : pass;
    let target = pool.reduce((a, b) => (Math.abs(b - p.lane) < Math.abs(a - p.lane) ? b : a), pool[0]);
    if (p.lane !== target && tta > 0.12) {
      await page.keyboard.press(target < p.lane ? 'ArrowLeft' : 'ArrowRight');
      await page.waitForTimeout(25);
      continue;
    }
    const here = lanes[p.lane];
    if (here === 'log' && !p.airborne && tta < 0.3 && tta > 0) await page.keyboard.press('Space');
    else if (here === 'branch' && !p.sliding && tta < 0.32 && tta > -0.05) await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(6);
  }
  const end = await diag(page);
  const result = {
    label,
    seed: 1234,
    reactionMs,
    wallSeconds: +((Date.now() - start) / 1000).toFixed(1),
    gameSeconds: end.time,
    state: end.state,
    hits: end.hits,
    lives: end.lives,
    firstHitAtSec: firstHitAt,
    score: end.score,
    distance: end.dist,
    finalSpeed: end.speed,
    fireflies: end.fireflies,
    fairness: end.fairness,
    renderer: end.renderer,
    fps: end.fps,
    samples,
    consoleErrors: errors,
  };
  writeFileSync(`artifacts/playtest/bot-${label}.json`, JSON.stringify(result, null, 2));
  return result;
}

test('봇 플레이: 빠른 반응 봇은 2분 30초 동안 생존 가능해야(공정성), 콘솔 오류 없음', async ({ page }) => {
  const r = await runBot(page, { seconds: 150, reactionMs: 0, label: 'fast' });
  console.log(JSON.stringify({ ...r, samples: r.samples.length }));
  expect(r.consoleErrors).toEqual([]);
  expect(r.fairness.runtimeViolations).toBe(0);
  expect(r.fairness.minReaction).toBeGreaterThanOrEqual(0.8);
  expect(r.gameSeconds).toBeGreaterThan(100);
  expect(r.lives).toBeGreaterThan(0); // 공정한 배치라면 완벽한 반응으로 살아남는다
});

test('봇 플레이: 느린 반응(450ms) 봇과 비교 — 난이도 압박 확인', async ({ page }) => {
  const r = await runBot(page, { seconds: 150, reactionMs: 450, label: 'slow' });
  console.log(JSON.stringify({ ...r, samples: r.samples.length }));
  expect(r.consoleErrors).toEqual([]);
  expect(r.fairness.runtimeViolations).toBe(0);
});

test('모바일 세로 화면: 리사이즈 대응 + 스와이프 입력', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?seed=99');
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__?.frame > 10);
  await page.screenshot({ path: 'artifacts/playtest/mobile-title.png' });
  await page.locator('#btn-start').click();
  await waitState(page, 'playing');
  const box = await page.locator('#game').boundingBox();
  expect(Math.round(box.width)).toBe(390);
  expect(Math.round(box.height)).toBe(844);
  // 마우스 드래그로 스와이프(포인터 이벤트 경로 동일)
  const swipe = async (dx, dy) => {
    await page.mouse.move(195, 500);
    await page.mouse.down();
    await page.mouse.move(195 + dx, 500 + dy, { steps: 4 });
    await page.mouse.up();
  };
  await swipe(-80, 0);
  await page.waitForTimeout(200);
  expect((await diag(page)).player.lane).toBe(0);
  await swipe(0, -80);
  await page.waitForTimeout(100);
  expect((await diag(page)).player.airborne).toBe(true);
  await page.waitForTimeout(700);
  await swipe(0, 80);
  await page.waitForTimeout(80);
  expect((await diag(page)).player.sliding).toBe(true);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'artifacts/playtest/mobile-play.png' });
  // 창 크기 변경 → 캔버스 추적
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.waitForTimeout(200);
  const b2 = await page.locator('#game').boundingBox();
  expect(Math.round(b2.width)).toBe(1024);
  const size = await page.evaluate(() => {
    const c = document.getElementById('game');
    return { w: c.width, h: c.height, dpr: window.devicePixelRatio };
  });
  expect(size.w).toBe(Math.round(1024 * Math.min(size.dpr, 1.75)));
  expect(errors).toEqual([]);
});

test('봇 플레이: 매우 느린 반응(700ms) 봇 — 후반 압박이 실제로 존재하는지', async ({ page }) => {
  const r = await runBot(page, { seconds: 170, reactionMs: 700, label: 'very-slow' });
  console.log(JSON.stringify({ ...r, samples: r.samples.length }));
  expect(r.consoleErrors).toEqual([]);
  expect(r.fairness.runtimeViolations).toBe(0);
});
