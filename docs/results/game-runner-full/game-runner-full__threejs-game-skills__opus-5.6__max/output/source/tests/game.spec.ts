import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { collectProblems, open, read, screen, waitForState } from './helpers';

/** 아무것도 누르지 않고 달리면 곧 세 번 부딪힌다. 목숨이 다할 때까지 기다린다. */
async function runUntilOver(page: Page): Promise<void> {
  // 가만히 두면 빈 차선만 지날 수 있으니, 다음 장애물이 있는 차선으로 일부러 들어간다. 입력은 실제 키보드다.
  const deadline = Date.now() + 75_000;
  while (Date.now() < deadline) {
    const aim = await page.evaluate(() => {
      const game = window.__MOONLIT_FOX__!.game;
      if (game.state !== 'playing') return 'done';
      const { sim } = game;
      const next = sim.rows.find((row) => row.z > sim.distance + 1);
      if (!next || next.cells[sim.player.lane] !== 'free') return 'stay';
      const blocked = next.cells.findIndex((cell) => cell !== 'free');
      return blocked < sim.player.lane ? 'ArrowLeft' : 'ArrowRight';
    });
    if (aim === 'done') return;
    if (aim !== 'stay') await page.keyboard.press(aim);
    await page.waitForTimeout(120);
  }
  throw new Error('75초 안에 게임 오버가 되지 않았습니다.');
}

const text = (page: Page, id: string): Promise<string> => page.evaluate((key) => document.getElementById(key)?.textContent?.trim() ?? '', id);

test.describe('화면 흐름', () => {
  test('시작 → 플레이 → 일시정지 → 게임 오버 → 다시 시작이 이어지고 상태가 깨끗이 초기화된다', async ({ page }) => {
    test.setTimeout(150_000);
    const problems = collectProblems(page);
    await open(page);
    await expect(page.locator('#title')).toBeVisible();
    await expect(page.locator('#title')).toContainText('스페이스 또는 클릭으로 시작');
    expect((await read(page)).audio.context, '첫 입력 전에는 소리를 만들지 않는다').toBe('none');

    await page.keyboard.press('Space');
    await waitForState(page, 'playing');
    await page.waitForTimeout(1200);
    const running = await read(page);
    expect(running.score).toBeGreaterThan(5);
    expect(running.player.position.y, '시작을 누른 스페이스가 점프로 이어지지 않는다').toBe(0);
    expect(running.audio.context).toBe('running');
    await expect(page.locator('#title')).toBeHidden();

    // 일시정지: 거리와 점수가 완전히 멈춘다
    await page.keyboard.press('Escape');
    const paused = await waitForState(page, 'paused');
    await expect(page.locator('#pause')).toBeVisible();
    await page.waitForTimeout(500);
    expect((await read(page)).player.position.z).toBe(paused.player.position.z);
    await page.keyboard.press('KeyP');
    await waitForState(page, 'playing');
    await expect(page.locator('#pause')).toBeHidden();

    await runUntilOver(page);
    const over = await waitForState(page, 'over');
    expect(over.lives).toBe(0);
    await expect(page.locator('#over')).toBeVisible();
    await expect(page.locator('#over-record')).toBeVisible();
    expect(await text(page, 'over-score')).toBe(over.score.toLocaleString('ko-KR'));
    expect(await text(page, 'over-best')).toBe(over.score.toLocaleString('ko-KR'));
    expect(await page.evaluate(() => localStorage.getItem('moonlit-fox.best'))).toBe(String(over.score));

    // R: 곧바로 새 판
    await page.keyboard.press('KeyR');
    const again = await waitForState(page, 'playing');
    expect(again.lives).toBe(3);
    expect(again.multiplier).toBe(1);
    expect(again.moonLeft).toBe(0);
    expect(again.score).toBeLessThan(5);
    expect(again.player.lane).toBe(1);
    expect(again.player.speed).toBe(12);
    expect(again.elapsed).toBeLessThan(0.6);
    expect(again.seed, '판마다 다른 숲길').not.toBe(over.seed);
    await expect(page.locator('#over')).toBeHidden();
    await expect(page.locator('#lives .life.lost')).toHaveCount(0);
    expect(await text(page, 'best')).toBe(over.score.toLocaleString('ko-KR'));

    expect(problems).toEqual([]);
  });

  test('게임 오버에서 스페이스와 버튼으로도 다시 시작한다', async ({ page }) => {
    test.setTimeout(150_000);
    const problems = collectProblems(page);
    await open(page);
    const finish = async (): Promise<void> => {
      // 남은 목숨을 하나로 만들어 빨리 끝낸다
      await page.evaluate(() => {
        window.__MOONLIT_FOX__!.game.sim.lives = 1;
      });
      await runUntilOver(page);
    };
    await page.mouse.click(640, 300);
    await waitForState(page, 'playing');
    await finish();
    // 점프를 연타하던 스페이스가 결과 화면을 바로 넘기지 않는다
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    expect((await read(page)).state).toBe('over');
    await page.waitForTimeout(1500);
    await page.keyboard.press('Space');
    await waitForState(page, 'playing', 3000);
    await page.waitForTimeout(400);
    expect((await read(page)).player.position.y, '다시 시작한 스페이스가 점프로 이어지지 않는다').toBe(0);

    await finish();
    await page.locator('#restart').click();
    const again = await waitForState(page, 'playing', 3000);
    expect(again.lives).toBe(3);
    // 버튼에 초점이 남아 스페이스가 버튼을 다시 누르지 않는지
    await page.keyboard.press('Space');
    await page.waitForTimeout(120);
    expect((await read(page)).player.position.y).toBeGreaterThan(0.2);
    expect(problems).toEqual([]);
  });

  test('일시정지 화면의 버튼과 창 이탈', async ({ page }) => {
    const problems = collectProblems(page);
    await open(page);
    await page.keyboard.press('Space');
    await waitForState(page, 'playing');
    await page.locator('#pause-button').click();
    await waitForState(page, 'paused');
    await page.locator('#resume').click();
    await waitForState(page, 'playing');
    // 같은 버튼을 다시 눌러도 이어진다
    await page.locator('#pause-button').click();
    await waitForState(page, 'paused');
    await page.locator('#pause-button').click();
    await waitForState(page, 'playing');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await waitForState(page, 'paused');
    const before = await read(page);
    await page.locator('#pause-restart').click();
    const again = await waitForState(page, 'playing');
    expect(again.seed).not.toBe(before.seed);
    expect(again.score).toBeLessThan(5);
    expect(problems).toEqual([]);
  });

  test('그래픽 연결이 끊겼다 돌아오면 멈춘 자리에서 이어서 달린다', async ({ page }) => {
    const problems = collectProblems(page);
    await open(page);
    await page.keyboard.press('Space');
    await waitForState(page, 'playing');
    await page.waitForTimeout(500);
    await page.evaluate(() => window.__MOONLIT_FOX__!.game.world.pipeline.renderer.forceContextLoss());
    const stopped = await waitForState(page, 'paused');
    await page.evaluate(() => window.__MOONLIT_FOX__!.game.world.pipeline.renderer.forceContextRestore());
    await page.waitForFunction(() => !window.__MOONLIT_FOX__!.game.world.disconnected);
    await page.waitForTimeout(1_500);
    await expect(page.locator('#notice')).toBeHidden();
    // 화면이 정말 다시 그려지는지 여러 곳의 밝기를 읽어 본다.
    const shades = await page.evaluate(() => {
      const { pipeline } = window.__MOONLIT_FOX__!.game.world;
      const gl = pipeline.renderer.getContext();
      pipeline.render();
      const pixel = new Uint8Array(4);
      return [0.2, 0.35, 0.5, 0.65, 0.8].map((x) => {
        gl.readPixels(Math.floor(gl.drawingBufferWidth * x), Math.floor(gl.drawingBufferHeight * 0.25), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        return pixel[0] + pixel[1] + pixel[2];
      });
    });
    expect(new Set(shades).size).toBeGreaterThan(2);
    await page.keyboard.press('KeyP');
    await waitForState(page, 'playing');
    // 화질 단계를 바꿔도 끊기기 전의 찌꺼기를 건드리지 않아야 한다.
    await page.setViewportSize({ width: 1100, height: 700 });
    await page.waitForTimeout(800);
    expect((await read(page)).elapsed).toBeGreaterThan(stopped.elapsed);
    expect(problems.filter((problem) => !problem.includes('CONTEXT_LOST_WEBGL'))).toEqual([]);
  });

  test('최고 점수는 새로 열어도 남고, 더 낮은 점수로는 바뀌지 않는다', async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript(() => {
      if (!localStorage.getItem('moonlit-fox.best')) localStorage.setItem('moonlit-fox.best', '98765');
    });
    await open(page);
    await expect(page.locator('#title-best')).toHaveText('최고 점수 98,765');
    await page.keyboard.press('Space');
    await waitForState(page, 'playing');
    expect(await text(page, 'best')).toBe('98,765');
    await page.evaluate(() => {
      window.__MOONLIT_FOX__!.game.sim.lives = 1;
    });
    await runUntilOver(page);
    await page.waitForTimeout(1100);
    await expect(page.locator('#over')).toBeVisible();
    await expect(page.locator('#over-record')).toBeHidden();
    expect(await text(page, 'over-best')).toBe('98,765');
    await page.reload();
    await page.waitForFunction(() => document.getElementById('stage')?.dataset.screen === 'title');
    await expect(page.locator('#title-best')).toHaveText('최고 점수 98,765');
  });
});

test.describe('조작', () => {
  test('A D W S와 방향키, 점프·슬라이드·차선 이동이 화면에서 사양대로 움직인다', async ({ page }) => {
    const problems = collectProblems(page);
    await open(page);
    await page.keyboard.press('Space');
    await waitForState(page, 'playing');
    // 부딪힘이 섞이지 않도록 장애물을 비운다
    await page.evaluate(() => {
      const { game } = window.__MOONLIT_FOX__!;
      game.watch(() => {
        game.sim.rows.length = 0;
        game.sim.obstacles.length = 0;
      });
    });
    await page.waitForTimeout(500);

    /** 키를 누른 뒤 매 프레임의 위치를 기록한다 */
    const record = (key: string, milliseconds: number): Promise<Array<{ t: number; x: number; y: number; sliding: boolean }>> =>
      page.evaluate(
        ({ code, duration }) =>
          new Promise((resolve) => {
            const { game } = window.__MOONLIT_FOX__!;
            const start = game.sim.time;
            const frames: Array<{ t: number; x: number; y: number; sliding: boolean }> = [];
            window.dispatchEvent(new KeyboardEvent('keydown', { code, cancelable: true }));
            const look = (): void => {
              const { sim } = game;
              frames.push({ t: sim.time - start, x: sim.player.x, y: sim.player.y, sliding: sim.player.sliding });
              if ((sim.time - start) * 1000 < duration) requestAnimationFrame(look);
              else resolve(frames);
            };
            requestAnimationFrame(look);
          }),
        { code: key, duration: milliseconds },
      );

    for (const [key, x] of [['ArrowLeft', -2.5], ['KeyD', 0], ['ArrowRight', 2.5], ['KeyA', 0]] as const) {
      const frames = await record(key, 320);
      const arrived = frames.find((frame) => Math.abs(frame.x - x) < 0.001);
      expect(arrived, `${key} → ${x}m`).toBeTruthy();
      expect(arrived!.t).toBeLessThan(0.15 + 0.035);
    }
    for (const key of ['Space', 'ArrowUp', 'KeyW']) {
      const frames = await record(key, 800);
      expect(Math.max(...frames.map((frame) => frame.y)), key).toBeGreaterThan(1.55);
      expect(Math.max(...frames.map((frame) => frame.y))).toBeLessThanOrEqual(1.601);
      const landed = frames.filter((frame) => frame.t > 0.3).find((frame) => frame.y <= 0);
      expect(landed!.t).toBeGreaterThan(0.59);
      expect(landed!.t).toBeLessThan(0.65);
    }
    for (const key of ['ArrowDown', 'KeyS']) {
      const frames = await record(key, 950);
      const slide = frames.filter((frame) => frame.sliding);
      expect(slide.at(-1)!.t).toBeGreaterThan(0.64);
      expect(slide.at(-1)!.t).toBeLessThan(0.74);
    }
    expect(problems).toEqual([]);
  });

  test('마우스를 누른 채 밀어도 움직인다', async ({ page }) => {
    await open(page);
    await page.mouse.click(640, 200);
    await waitForState(page, 'playing');
    await page.waitForTimeout(300);
    await page.mouse.move(640, 400);
    await page.mouse.down();
    await page.mouse.move(560, 404, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    expect((await read(page)).player.lane).toBe(0);
  });

  test('M과 버튼으로 소리를 끄고 켠다. 설정은 남는다', async ({ page }) => {
    const problems = collectProblems(page);
    await open(page);
    await page.keyboard.press('Space');
    await waitForState(page, 'playing');
    const loudest = async (seconds: number): Promise<number> => {
      let peak = 0;
      for (let t = 0; t < seconds; t += 0.05) {
        peak = Math.max(peak, (await read(page)).audio.level);
        await page.waitForTimeout(50);
      }
      return peak;
    };
    expect(await loudest(2.5), '배경음이 실제로 나온다').toBeGreaterThan(0.01);
    await page.keyboard.press('KeyM');
    await page.waitForTimeout(500);
    expect((await read(page)).audio.muted).toBe(true);
    expect(await loudest(1), '음소거하면 조용하다').toBeLessThan(0.001);
    await expect(page.locator('#mute')).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await page.waitForFunction(() => document.getElementById('stage')?.dataset.screen === 'title');
    expect((await read(page)).audio.muted).toBe(true);
    await page.locator('#mute').click();
    const after = await read(page);
    expect(after.audio.muted).toBe(false);
    expect(after.state, '소리 버튼은 게임을 시작시키지 않는다').toBe('title');
    expect(problems).toEqual([]);
  });
});

test.describe('화면 맞춤과 달리기', () => {
  test('창 크기가 바뀌면 화면을 맞춘다', async ({ page }) => {
    const problems = collectProblems(page);
    await open(page);
    await page.keyboard.press('Space');
    await waitForState(page, 'playing');
    for (const [width, height] of [[1920, 1080], [900, 1100], [1024, 600], [2200, 900], [1280, 720]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(200);
      const { canvas } = await read(page);
      expect(canvas.clientWidth).toBe(width);
      expect(canvas.clientHeight).toBe(height);
      expect(Math.abs(canvas.width / canvas.height - width / height)).toBeLessThan(0.01);
    }
    expect(problems).toEqual([]);
  });

  test('봇이 실제 키 입력으로 75초를 달린다: 부딪히지 않고, 콘솔이 깨끗하고, 60fps에 가깝다', async ({ page }) => {
    test.setTimeout(150_000);
    const problems = collectProblems(page);
    await open(page);
    await page.evaluate(async () => {
      const hooks = window.__THREE_GAME_TEST_HOOKS__!;
      hooks.seed(20260);
      await hooks.setState('title');
    });
    await page.keyboard.press('Space');
    await waitForState(page, 'playing');
    await page.evaluate(() => {
      const w = window as unknown as { __frames: number[]; __peak: { calls: number; triangles: number } };
      w.__frames = [];
      w.__peak = { calls: 0, triangles: 0 };
      let last = performance.now();
      const { game } = window.__MOONLIT_FOX__!;
      game.watch(() => {
        const now = performance.now();
        w.__frames.push(now - last);
        last = now;
        const info = window.__THREE_GAME_DIAGNOSTICS__!.renderer;
        w.__peak.calls = Math.max(w.__peak.calls, info.calls);
        w.__peak.triangles = Math.max(w.__peak.triangles, info.triangles);
      });
      window.__MOONLIT_FOX__!.bot(0.22);
    });
    const start = await read(page);
    await page.waitForTimeout(75_000);
    const end = await read(page);
    const metrics = await page.evaluate(() => {
      const w = window as unknown as { __frames: number[]; __peak: { calls: number; triangles: number } };
      const sorted = w.__frames.slice(30).sort((a, b) => a - b);
      const pick = (q: number): number => +sorted[Math.floor((sorted.length - 1) * q)].toFixed(1);
      const gl = document.createElement('canvas').getContext('webgl2');
      const info = gl?.getExtension('WEBGL_debug_renderer_info');
      const { game } = window.__MOONLIT_FOX__!;
      return {
        gpu: info ? gl!.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown',
        frames: sorted.length,
        meanFps: +(1000 / (sorted.reduce((a, b) => a + b, 0) / sorted.length)).toFixed(1),
        p50: pick(0.5),
        p95: pick(0.95),
        p99: pick(0.99),
        over33ms: sorted.filter((value) => value > 33.4).length,
        qualityStep: game.adaptive.level,
        ...w.__peak,
      };
    });
    expect(end.seed).toBe(20260);
    const report = {
      seconds: 75,
      seed: end.seed,
      state: end.state,
      livesLost: 3 - end.lives,
      score: end.score,
      metres: Math.round(-end.player.position.z),
      speed: +end.player.speed.toFixed(2),
      memoryGrowth: { geometries: end.renderer.geometries - start.renderer.geometries, textures: end.renderer.textures - start.renderer.textures },
      ...metrics,
    };
    mkdirSync('artifacts', { recursive: true });
    writeFileSync('artifacts/bot-playtest.json', `${JSON.stringify(report, null, 2)}\n`);
    console.log(JSON.stringify(report));
    expect(end.state).toBe('playing');
    expect(report.livesLost, '공정한 길이면 봇은 부딪히지 않는다').toBe(0);
    expect(report.memoryGrowth.textures).toBeLessThanOrEqual(1);
    expect(metrics.meanFps).toBeGreaterThan(55);
    expect(await screen(page)).toBe('play');
    expect(problems).toEqual([]);
  });

  test('웹 서버 없이 index.html을 바로 열어도 돌아간다', async ({ page }) => {
    const problems = collectProblems(page);
    await page.goto(new URL('../../index.html', import.meta.url).href);
    await page.waitForFunction(() => document.getElementById('stage')?.dataset.screen === 'title');
    await page.keyboard.press('Space');
    await page.waitForTimeout(1200);
    expect(await screen(page)).toBe('play');
    expect(problems).toEqual([]);
  });

  test('검사 도구는 보통의 주소에서 켜지지 않고, 외부 서버도 부르지 않는다', async ({ page }) => {
    const problems = collectProblems(page);
    const scripts: string[] = [];
    page.on('request', (request) => scripts.push(request.url()));
    await open(page, '');
    await page.keyboard.press('Space');
    await page.waitForTimeout(1500);
    expect(await screen(page)).toBe('play');
    expect(await page.evaluate(() => '__MOONLIT_FOX__' in window || '__THREE_GAME_TEST_HOOKS__' in window)).toBe(false);
    expect(scripts.filter((url) => !url.startsWith('http://127.0.0.1') && !url.startsWith('data:') && !url.startsWith('blob:')), '외부 서버를 부르지 않는다').toEqual([]);
    expect(problems).toEqual([]);
  });
});
