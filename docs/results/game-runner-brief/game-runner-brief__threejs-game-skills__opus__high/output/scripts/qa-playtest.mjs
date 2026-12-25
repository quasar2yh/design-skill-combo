#!/usr/bin/env node
// Static-hosting QA: serves ./dist with a throwaway static server (closed at
// the end), captures named states at desktop + mobile viewports, then runs a
// real-input bot playtest (keyboard + mouse) through progression, game over
// and restart. Usage: node scripts/qa-playtest.mjs [--bot-seconds 60]
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const root = path.resolve('dist');
const outDir = path.resolve('artifacts/qa');
const botSeconds = Number(process.argv[process.argv.indexOf('--bot-seconds') + 1]) || 60;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root)) throw new Error('outside root');
    if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((r) => server.listen(4199, '127.0.0.1', r));
const base = 'http://127.0.0.1:4199/';
await mkdir(outDir, { recursive: true });

const report = { captures: [], bot: null, idle: null, errors: [] };
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });

async function newPage(viewport, mobile = false) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1, hasTouch: mobile, isMobile: mobile });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && report.errors.push(`[console] ${m.text()}`));
  page.on('pageerror', (e) => report.errors.push(`[pageerror] ${e.message}`));
  await page.goto(base);
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 20, null, { timeout: 20000 });
  return { ctx, page };
}

const diag = (page) => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);

// ── Named-state captures ──
for (const [label, viewport, mobile] of [
  ['desktop', { width: 1280, height: 720 }, false],
  ['mobile', { width: 390, height: 844 }, true],
]) {
  const { ctx, page } = await newPage(viewport, mobile);
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, `${label}-title.png`) });
  report.captures.push({ label, state: 'title', diag: (await diag(page)).renderer });
  for (const state of ['active-play', 'dash', 'game-over', 'victory']) {
    await page.evaluate(async (s) => {
      const h = window.__THREE_GAME_TEST_HOOKS__;
      await h.seed(7);
      await h.setState(s);
      await h.setPausedForScreenshot(true);
    }, state);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(outDir, `${label}-${state}.png`) });
    const d = await diag(page);
    report.captures.push({ label, state, screen: d.state, score: d.score, renderer: d.renderer, canvas: d.canvas });
    await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.setPausedForScreenshot(false));
  }
  await ctx.close();
}

// ── Real-input bot playtest (desktop) ──
{
  const { ctx, page } = await newPage({ width: 1280, height: 720 });
  await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.seed(12345));
  await page.click('#start-button');
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.state === 'playing');
  const samples = [];
  const actions = { left: 0, right: 0, jump: 0, slide: 0, dash: 0, mouseJump: 0, mouseSlide: 0 };
  const t0 = Date.now();
  let lastAct = 0;
  let mouseTurn = false;
  let shot = 0;
  while (Date.now() - t0 < botSeconds * 1000) {
    const d = await diag(page);
    if (d.state !== 'playing') break;
    if (Date.now() - t0 > shot * 15000) {
      await page.screenshot({ path: path.join(outDir, `bot-${String(shot).padStart(2, '0')}.png`) });
      samples.push({ t: d.elapsed.toFixed(1), speedKmh: Math.round(d.runSpeed * 3.6), score: d.score, lives: d.lives, fireflies: d.fireflies });
      shot++;
    }
    if (!process.argv.includes('--no-dash') && d.dash >= 1 && !d.dashing) {
      await page.keyboard.press('ShiftLeft');
      actions.dash++;
      continue;
    }
    const v = d.runSpeed;
    const rows = [];
    for (const o of d.upcoming) {
      if (o.ahead < -0.5) continue;
      const row = rows.find((r) => Math.abs(r.ahead - o.ahead) < 1.5);
      if (row) row.items.push(o);
      else rows.push({ ahead: o.ahead, items: [o] });
    }
    const next = rows[0];
    if (next && Date.now() - lastAct > 60) {
      const blocks = (lane) => next.items.filter((o) => o.lane === lane || o.lane === -1).map((o) => o.kind);
      const mine = blocks(d.lane);
      const timeTo = next.ahead / v;
      if (mine.includes('thorn') && timeTo < 0.9) {
        const free = [0, 1, 2].filter((l) => !blocks(l).includes('thorn')).sort((a, b) => Math.abs(a - d.lane) - Math.abs(b - d.lane));
        if (free.length) {
          const key = free[0] < d.lane ? 'ArrowLeft' : 'ArrowRight';
          await page.keyboard.press(key);
          actions[key === 'ArrowLeft' ? 'left' : 'right']++;
          lastAct = Date.now();
          continue;
        }
      }
      if ((mine.includes('log') || mine.includes('logFull')) && timeTo < 0.36 && d.player.grounded) {
        mouseTurn = !mouseTurn;
        if (mouseTurn) {
          await page.mouse.click(640, 400);
          actions.mouseJump++;
        } else {
          await page.keyboard.press('ArrowUp');
          actions.jump++;
        }
        lastAct = Date.now();
        continue;
      }
      if (mine.includes('high') && timeTo < 0.42 && !d.player.sliding) {
        mouseTurn = !mouseTurn;
        if (mouseTurn) {
          await page.mouse.click(640, 400, { button: 'right' });
          actions.mouseSlide++;
        } else {
          await page.keyboard.press('ArrowDown');
          actions.slide++;
        }
        lastAct = Date.now();
        continue;
      }
    }
    await page.waitForTimeout(16);
  }
  const end = await diag(page);
  report.bot = { seconds: botSeconds, samples, actions, end: { state: end.state, elapsed: end.elapsed, score: end.score, lives: end.lives, fireflies: end.fireflies, speedKmh: Math.round(end.runSpeed * 3.6), renderer: end.renderer } };

  // Mouse drag lane change check
  if (end.state === 'playing') {
    const before = (await diag(page)).lane;
    await page.mouse.move(640, 500);
    await page.mouse.down();
    await page.mouse.move(520, 500, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(50);
    const after = (await diag(page)).lane;
    report.bot.mouseDrag = { before, after };
    // Pause / resume
    await page.keyboard.press('KeyP');
    await page.waitForTimeout(100);
    const paused = (await diag(page)).state;
    await page.keyboard.press('KeyP');
    await page.waitForTimeout(100);
    report.bot.pause = { paused, resumed: (await diag(page)).state };
  }
  await ctx.close();
}

// ── Idle run: no input until game over, then restart via keyboard ──
{
  const { ctx, page } = await newPage({ width: 1280, height: 720 });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.state === 'playing');
  const t0 = Date.now();
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.state === 'gameover', null, { timeout: 90000 });
  const over = await diag(page);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(outDir, 'idle-gameover.png') });
  const overlayVisible = await page.locator('#gameover-screen').isVisible();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const restarted = await diag(page);
  report.idle = {
    wallSeconds: (Date.now() - t0) / 1000,
    gameOver: { elapsed: over.elapsed, score: over.score, reason: over.reason, lives: over.lives },
    overlayVisible,
    restart: { state: restarted.state, score: restarted.score, lives: restarted.lives, elapsed: restarted.elapsed },
  };
  await ctx.close();
}

await browser.close();
server.close();
await writeFile(path.join(outDir, 'qa-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
