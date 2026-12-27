// Final play check (pass 7): the shipped folder on a plain static server, driven
// only by real keyboard / mouse / touch input. Diagnostics are read, never written.
//   node scripts/e2e-static.mjs <root-url> <outDir>
// <root-url> is the result folder root (its index.html redirects to game/dist/).
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5199/';
const out = process.argv[3] ?? 'artifacts/pass-7';
mkdirSync(out, { recursive: true });
const log = [];
const problems = [];
const note = (step, data = {}) => {
  log.push({ step, ...data });
  console.log(step.padEnd(28), JSON.stringify(data));
};
const check = (ok, what) => {
  if (!ok) problems.push(what);
  return ok;
};

function watch(page, tag) {
  const errs = [];
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errs.push(`${tag} console.${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => errs.push(`${tag} pageerror: ${e.message}`));
  page.on('requestfailed', (r) => errs.push(`${tag} requestfailed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => r.status() >= 400 && errs.push(`${tag} HTTP ${r.status()}: ${r.url()}`));
  return errs;
}
const diag = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__THREE_GAME_DIAGNOSTICS__)));
const shot = (page, name) => page.screenshot({ path: `${out}/${name}.png` });
const waitState = (page, s, timeout = 90000) => page.waitForFunction((x) => window.__THREE_GAME_DIAGNOSTICS__?.state === x, s, { timeout });

const browser = await chromium.launch({ channel: 'chromium' });

// ------------------------------------------------------------------ desktop
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errs = watch(page, 'desktop');
  await page.goto(url);
  await page.waitForURL(/game\/dist\/index\.html/, { timeout: 10000 });
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30, null, { timeout: 20000 });
  await page.waitForTimeout(500);
  let d = await diag(page);
  const startText = (await page.textContent('#start-button'))?.trim();
  const hooksExposed = await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__ !== undefined);
  note('title', { url: page.url(), state: d.state, startText, canvas: d.canvas, gpu: d.renderer.calls > 0, hooksExposed });
  check(!hooksExposed, 'QA hooks are not exposed in the player build');
  check(d.state === 'title' && startText === '스페이스 또는 클릭으로 시작', 'title screen / start text');
  await shot(page, 'd01-title');

  await page.keyboard.press('Space');
  await page.waitForTimeout(900);
  d = await diag(page);
  note('start (Space)', { state: d.state, lives: d.lives, speed: d.speed, audio: d.audio });
  check(d.state === 'playing' && d.lives === 3 && d.audio.running, 'Space starts run with audio unlocked');

  // Lane change both ways (arrows + WASD), jump, slide, buffered jump.
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(260);
  const leftLane = (await diag(page)).fox.lane;
  await page.keyboard.press('d');
  await page.waitForTimeout(260);
  await page.keyboard.press('d');
  await page.waitForTimeout(260);
  const rightLane = (await diag(page)).fox.lane;
  await page.keyboard.press('a');
  await page.waitForTimeout(260);
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  const jumpY = (await diag(page)).fox.y;
  await page.waitForTimeout(600);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(150);
  const sliding = (await diag(page)).fox.sliding;
  await shot(page, 'd02-play-slide');
  await page.waitForTimeout(700);
  await page.keyboard.press('w');
  await page.waitForTimeout(220);
  await shot(page, 'd03-play-jump');
  note('controls', { leftLane, rightLane, jumpY: +jumpY.toFixed(2), sliding });
  check(leftLane === -1 && rightLane === 1 && jumpY > 0.5 && sliding, 'lane / jump / slide respond to keys');

  // Mute toggle (M) and the mute button (mouse).
  await page.keyboard.press('m');
  await page.waitForTimeout(120); // diagnostics publish once per frame
  const mutedKey = (await diag(page)).audio.muted;
  await page.click('#mute-button');
  await page.waitForTimeout(120);
  const mutedBtn = (await diag(page)).audio.muted;
  note('mute', { afterM: mutedKey, afterButton: mutedBtn, buttonClass: await page.getAttribute('#mute-button', 'class') });
  check(mutedKey === true && mutedBtn === false, 'M and mute button toggle sound');

  // Pause (P), frozen time, resume (Esc), pause button (mouse).
  await page.keyboard.press('p');
  await page.waitForTimeout(150);
  const t1 = (await diag(page)).runTime;
  await page.waitForTimeout(600);
  d = await diag(page);
  await shot(page, 'd04-paused');
  note('pause (P)', { state: d.state, frozen: d.runTime === t1, pauseVisible: await page.isVisible('#pause-screen') });
  check(d.state === 'paused' && d.runTime === t1, 'P pauses and freezes time');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const resumed = (await diag(page)).state;
  await page.click('#pause-button');
  await page.waitForTimeout(150);
  const pausedByBtn = (await diag(page)).state;
  await page.click('#resume-button');
  await page.waitForTimeout(200);
  note('resume / pause button', { afterEsc: resumed, afterPauseButton: pausedByBtn, afterResumeButton: (await diag(page)).state });
  check(resumed === 'playing' && pausedByBtn === 'paused', 'Esc resumes, pause button pauses');

  // Hands off: the road hits the fox until game over. Capture the first hit.
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.lives < 3, null, { timeout: 90000 });
  await page.waitForTimeout(120);
  d = await diag(page);
  await shot(page, 'd05-first-hit');
  note('first hit', { lives: d.lives, runTime: +d.runTime.toFixed(1), score: d.score, livesLostIcons: await page.locator('.life.lost').count() });
  await waitState(page, 'gameover');
  await page.waitForTimeout(1000); // count-up finishes
  d = await diag(page);
  const final1 = (await page.textContent('#final-score'))?.trim();
  const stored = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  await shot(page, 'd06-gameover');
  note('game over #1', { score: d.score, final1, best: d.best, newRecord: d.newRecord, ribbon: await page.isVisible('#new-record'), stored, runTime: +d.runTime.toFixed(1) });
  check(final1 === d.score.toLocaleString('ko-KR') && d.newRecord && Object.values(stored).includes(String(d.score)), 'game over shows score and stores best');
  const best1 = d.best;

  // Restart #1 with R.
  await page.keyboard.press('r');
  await page.waitForTimeout(400);
  d = await diag(page);
  await shot(page, 'd07-restart-R');
  const hudClean = {
    lives: d.lives,
    lost: await page.locator('.life.lost').count(),
    score: d.score,
    combo: d.combo,
    power: d.power,
    speed: d.speed,
    gameoverHidden: !(await page.isVisible('#gameover-screen')),
    bestShown: (await page.textContent('#best-value'))?.trim(),
  };
  note('restart (R)', { state: d.state, ...hudClean });
  check(d.state === 'playing' && d.lives === 3 && hudClean.lost === 0 && d.score < 20 && d.speed === 12 && hudClean.gameoverHidden, 'R restarts with a clean state');

  // Game over #2 → restart with the mouse button.
  await waitState(page, 'gameover');
  await page.waitForTimeout(900);
  const ribbon2 = await page.isVisible('#new-record');
  d = await diag(page);
  note('game over #2', { score: d.score, best: d.best, newRecord: d.newRecord, ribbon: ribbon2 });
  check(d.best === Math.max(best1, d.score) && ribbon2 === d.newRecord, 'second game over keeps the best and ribbon is truthful');
  await page.click('#restart-button');
  await page.waitForTimeout(400);
  d = await diag(page);
  note('restart (button)', { state: d.state, lives: d.lives, score: d.score });
  check(d.state === 'playing' && d.lives === 3, 'restart button works');

  // Game over #3 → restart with Space.
  await waitState(page, 'gameover');
  await page.waitForTimeout(900);
  await page.keyboard.press('Space');
  await page.waitForTimeout(400);
  d = await diag(page);
  note('restart (Space)', { state: d.state, lives: d.lives, score: d.score });
  check(d.state === 'playing' && d.lives === 3, 'Space restarts from game over');
  const bestBeforeReload = d.best;

  // Reload: the best survives; clicking the title starts a run.
  await page.reload();
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30, null, { timeout: 20000 });
  const titleBest = (await page.textContent('#title-best'))?.trim();
  await shot(page, 'd08-reload-title');
  await page.mouse.click(720, 200); // empty part of the title screen
  await page.waitForTimeout(500);
  d = await diag(page);
  note('reload + click start', { titleBest, expected: bestBeforeReload.toLocaleString('ko-KR'), state: d.state });
  check(titleBest === bestBeforeReload.toLocaleString('ko-KR') && d.state === 'playing', 'best persists after reload; click starts');
  await page.waitForTimeout(2500);
  await shot(page, 'd09-play-after-reload');

  // Resize mid-run keeps the canvas matched.
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.waitForTimeout(400);
  d = await diag(page);
  note('resize', { canvas: d.canvas });
  check(d.canvas.width === Math.round(1024 * d.canvas.dpr) && d.canvas.height === Math.round(640 * d.canvas.dpr), 'canvas follows resize');
  note('desktop errors', { count: errs.length, errs });
  check(errs.length === 0, 'no desktop console/network errors');
  await ctx.close();
}

// ------------------------------------------------------------------ mobile (touch)
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs = watch(page, 'mobile');
  const cdp = await ctx.newCDPSession(page);
  const swipe = async (dx, dy) => {
    const x = 195, y = 520;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 5; i += 1) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 5, y: y + (dy * i) / 5 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await page.goto(url);
  await page.waitForURL(/game\/dist\/index\.html/, { timeout: 10000 });
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30, null, { timeout: 20000 });
  const startText = (await page.textContent('#start-button'))?.trim();
  await shot(page, 'm01-title');
  await page.touchscreen.tap(195, 420);
  await page.waitForTimeout(800);
  let d = await diag(page);
  note('mobile tap start', { state: d.state, startText });
  check(d.state === 'playing' && startText === '화면을 탭해서 시작', 'tap starts on mobile');
  await swipe(-120, 0);
  await page.waitForTimeout(250);
  const lane = (await diag(page)).fox.lane;
  await swipe(0, -140);
  await page.waitForTimeout(180);
  const y = (await diag(page)).fox.y;
  await shot(page, 'm02-play-jump');
  await page.waitForTimeout(700);
  await swipe(0, 140);
  await page.waitForTimeout(150);
  const sl = (await diag(page)).fox.sliding;
  note('mobile swipes', { lane, jumpY: +y.toFixed(2), sliding: sl });
  check(lane === -1 && y > 0.5 && sl, 'swipes steer / jump / slide');
  await waitState(page, 'gameover');
  await page.waitForTimeout(900);
  await shot(page, 'm03-gameover');
  await page.touchscreen.tap(195, (await page.locator('#restart-button').boundingBox()).y + 20);
  await page.waitForTimeout(400);
  d = await diag(page);
  note('mobile restart tap', { state: d.state, lives: d.lives });
  check(d.state === 'playing' && d.lives === 3, 'restart button by touch');
  note('mobile errors', { count: errs.length, errs });
  check(errs.length === 0, 'no mobile console/network errors');
  await ctx.close();
}

await browser.close();
writeFileSync(`${out}/e2e-static.json`, JSON.stringify({ url, log, problems }, null, 1));
console.log(problems.length ? `PROBLEMS: ${JSON.stringify(problems)}` : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
