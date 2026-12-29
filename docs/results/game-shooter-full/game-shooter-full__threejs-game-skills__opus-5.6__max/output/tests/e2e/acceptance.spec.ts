import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { Game } from '../../src/core/game.ts';
import type { Sim } from '../../src/sim/sim.ts';
import type { Intent, SimEvent } from '../../src/sim/types.ts';

interface Hooks {
  game: Game;
  setState(name: string): { state: string };
  fillStress(): void;
  bot(skill: string, seed: number): (sim: Sim, dt: number) => Intent;
  pickUpgrade(random: () => number): number;
}
declare global {
  interface Window {
    __THREE_GAME_TEST_HOOKS__: Hooks;
  }
}

const problems: string[] = [];

test.beforeEach(({ page }) => {
  problems.length = 0;
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`[${m.type()}] ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`));
});

test.afterEach(() => {
  expect(problems, '콘솔에 오류나 경고가 없어야 한다').toEqual([]);
});

/** 시작 화면에서 Enter로 출격한 뒤, 프레임을 검사 쪽에서 직접 넘기는 상태로 바꾼다 */
async function begin(page: Page, query = ''): Promise<void> {
  await page.goto(`/?test=1&seed=7${query}`);
  await page.waitForFunction(() => window.__THREE_GAME_TEST_HOOKS__ !== undefined);
  await expect(page.getByRole('button', { name: '출격' })).toBeVisible();
  await page.keyboard.press('Enter');
  await page.evaluate(() => {
    window.__THREE_GAME_TEST_HOOKS__.game.manual = true;
  });
}

const snapshot = (page: Page) =>
  page.evaluate(() => {
    const g = window.__THREE_GAME_TEST_HOOKS__.game;
    const s = g.sim;
    return {
      state: g.state, phase: s.phase, wave: s.wave + 1, hp: s.player.hp, score: s.run.score, kills: s.run.kills,
      upgrades: Object.values(s.owned).reduce((a, b) => a + b, 0), fireRate: s.stats.fireRate, streams: s.stats.streams,
      enemies: s.aliveCount(), bullets: s.playerBullets.count + s.enemyBullets.count, boss: s.boss.active,
    };
  });

const FRESH = { state: 'play', phase: 'intro', wave: 1, hp: 5, score: 0, kills: 0, upgrades: 0, fireRate: 8, streams: 1, enemies: 0, bullets: 0, boss: false };

test('웨이브 1부터 보스까지 이어지고, 승리하면 결과 화면이 나온다', async ({ page }) => {
  await begin(page);
  const run = await page.evaluate(() => {
    const h = window.__THREE_GAME_TEST_HOOKS__;
    const g = h.game;
    const s = g.sim;
    const bot = h.bot('good', 7);
    s.god = true; // 진행을 확인하는 검사이므로 지지 않게 한다. 난이도는 npm run balance로 잰다
    g.input.sample = () => bot(s, 1 / 60);
    const waves: number[] = [];
    const offers: number[] = [];
    for (let i = 0; i < 60 * 400 && g.state !== 'result'; i += 1) {
      if (s.phase === 'choose') {
        offers.push(new Set(s.offered).size);
        g.ui.screens.cardLock = 0;
        g.choose(h.pickUpgrade(Math.random));
      }
      if (waves.at(-1) !== s.wave + 1) waves.push(s.wave + 1);
      g.frame(1 / 60);
    }
    s.god = false;
    return { waves, offers, time: s.run.time };
  });
  expect(run.waves).toEqual([1, 2, 3, 4, 5, 6]);
  expect(run.offers).toEqual([3, 3, 3, 3, 3]);
  expect((await snapshot(page)).phase).toBe('won');
  const result = page.locator('[data-screen="result"]');
  await expect(result).toBeVisible();
  for (const label of ['생존 시간', '처치 수', '명중률', '점수', '다시 시작']) await expect(result).toContainText(label);

  await page.getByRole('button', { name: '다시 시작' }).click();
  expect(await snapshot(page)).toEqual(FRESH);
});

test('체력이 0이 되면 결과 화면이 나오고, 다시 시작하면 모두 처음으로 돌아간다', async ({ page }) => {
  await begin(page);
  await page.evaluate(() => {
    const g = window.__THREE_GAME_TEST_HOOKS__.game;
    g.sim.applyUpgrade('split');
    g.sim.applyUpgrade('fireRate');
    for (let i = 0; i < 60 * 90 && g.state !== 'result'; i += 1) g.frame(1 / 60);
  });
  expect(await snapshot(page)).toMatchObject({ state: 'result', phase: 'dead', hp: 0, upgrades: 2 });
  await expect(page.locator('[data-screen="result"]')).toContainText('작동 정지');
  await page.getByRole('button', { name: '다시 시작' }).click();
  expect(await snapshot(page)).toEqual(FRESH);
});

test('저격 드론은 늘 1.2초를 예고하고, 그 예고를 보고 대시하면 맞지 않는다', async ({ page }) => {
  await begin(page, '&wave=2');
  const r = await page.evaluate(() => {
    const g = window.__THREE_GAME_TEST_HOOKS__.game;
    const s = g.sim;
    const since = new Map<number, number>();
    const warn: number[] = [];
    let hits = 0;
    const near = (e: { x: number; z: number }) =>
      s.enemies.filter((q) => q.active && q.kind === 1).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0];
    const pass = s.emit;
    s.emit = (e: SimEvent) => {
      if (e.type === 'sniperAim') since.set(near(e).id, s.run.time);
      if (e.type === 'sniperShot') warn.push(s.run.time - (since.get(near(e).id) ?? Infinity));
      if (e.type === 'playerHit' && e.cause === 'sniper') hits += 1;
      pass(e);
    };
    let dodged = 0;
    let side = 1;
    g.input.sample = () => {
      const p = s.player;
      const intent: Intent = { moveX: 0, moveZ: 0, aimX: p.x, aimZ: p.z - 6, fire: false, dash: false };
      // 화면에 보이는 정보(굵어진 조준선)만 쓴다: 고정된 조준선과 직각으로 대시
      const e = s.enemies.filter((q) => q.active && q.locked).sort((a, b) => a.timer - b.timer)[0];
      if (!e) return intent;
      if (dodged !== e.id) {
        dodged = e.id;
        side = p.x * -e.aimDz + p.z * e.aimDx > 0 ? -1 : 1;
        intent.dash = true;
      }
      intent.moveX = -e.aimDz * side;
      intent.moveZ = e.aimDx * side;
      return intent;
    };
    for (let i = 0; i < 60 * 45; i += 1) {
      for (const e of s.enemies) if (e.active) { if (e.kind === 1) e.hp = 99; else e.active = false; }
      if (!s.enemies.some((e) => e.locked)) dodged = 0;
      g.frame(1 / 60);
    }
    return { warn, hits };
  });
  expect(r.warn.length).toBeGreaterThan(8);
  expect(Math.min(...r.warn)).toBeGreaterThanOrEqual(1.2 - 1e-6);
  expect(r.hits).toBe(0);
});

test('P와 Esc로 멈추고, M으로 소리를 끈다', async ({ page }) => {
  await page.goto('/?test=1&seed=7');
  await page.waitForFunction(() => window.__THREE_GAME_TEST_HOOKS__ !== undefined);
  await page.getByRole('button', { name: '출격' }).click();
  const read = () => page.evaluate(() => { const g = window.__THREE_GAME_TEST_HOOKS__.game; return { state: g.state, muted: g.audio.muted }; });
  for (const key of ['KeyP', 'Escape']) {
    await page.keyboard.press(key);
    expect((await read()).state).toBe('pause');
    await page.keyboard.press(key);
    expect((await read()).state).toBe('play');
  }
  await page.keyboard.press('KeyM');
  expect((await read()).muted).toBe(true);
  await page.keyboard.press('KeyM');
  expect((await read()).muted).toBe(false);
});

test('적 60기와 탄 300발을 풀과 인스턴싱으로 돌리고, 오래 돌려도 자원이 늘지 않는다', async ({ page }) => {
  await page.goto('/?test=1&seed=7');
  await page.waitForFunction(() => window.__THREE_GAME_TEST_HOOKS__ !== undefined);
  const r = await page.evaluate(() => {
    const h = window.__THREE_GAME_TEST_HOOKS__;
    const g = h.game;
    g.manual = true;
    h.setState('stress');
    const info = g.world.renderer.info;
    const memory = { ...info.memory };
    let calls = 0;
    for (let i = 0; i < 600; i += 1) {
      h.fillStress();
      g.frame(1 / 60);
      calls = Math.max(calls, info.render.calls);
    }
    h.fillStress();
    return { enemies: g.sim.aliveCount(), bullets: g.sim.playerBullets.count + g.sim.enemyBullets.count, calls, memory, after: { ...info.memory } };
  });
  expect(r.enemies).toBeGreaterThanOrEqual(60);
  expect(r.bullets).toBe(300);
  expect(r.calls).toBeLessThan(100);
  expect(r.after).toEqual(r.memory);
});

test('느린 기기에서는 내부 해상도를 낮추고, 그래도 모자라면 가장 가벼운 단계로 내려간다', async ({ page }) => {
  await begin(page, '&quality=high');
  const r = await page.evaluate(() => {
    const g = window.__THREE_GAME_TEST_HOOKS__.game;
    const adapt = (dt: number): void => (g as unknown as { adapt(dt: number): void }).adapt(dt);
    const canvas = g.world.renderer.domElement;
    const read = () => ({ canvas: `${canvas.width}x${canvas.height}`, scale: g.resolution.scale, quality: g.options.quality.name });
    /** 프레임 시간이 고정 비용 + 화소 수에 비례하는 비용으로 정해지는 가상의 기기 */
    const run = (fixed: number, pixels: number, seconds: number): void => {
      for (let t = 0; t < seconds;) {
        const dt = (fixed + pixels * g.resolution.scale ** 2) / 1000;
        adapt(dt);
        t += dt;
      }
    };
    const start = read();
    run(5, 20, 8);
    const slow = read();
    run(80, 120, 12);
    const crawl = read();
    // 단계가 바뀐 뒤에도 그림이 제대로 나오는지
    for (let i = 0; i < 90; i += 1) g.frame(1 / 60);
    const gl = g.world.renderer.getContext();
    const px = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let sum = 0;
    for (let i = 0; i < px.length; i += 4) sum += px[i] + px[i + 1] + px[i + 2];
    return { start, slow, crawl, brightness: sum / (px.length / 4) / 3, pixels: canvas.width * canvas.height };
  });
  expect(r.start).toEqual({ canvas: '1280x720', scale: 1, quality: 'high' });
  // 40fps 기기: 캔버스는 그대로 두고 내부 해상도만 낮춘다
  expect(r.slow.canvas).toBe('1280x720');
  expect(r.slow.quality).toBe('high');
  expect(r.slow.scale).toBeLessThan(0.9);
  // 5fps 기기: 가장 가벼운 단계로 내려간다
  expect(r.crawl.quality).toBe('soft');
  expect(r.pixels).toBeLessThanOrEqual(380_000);
  expect(r.brightness).toBeGreaterThan(15);
});
