#!/usr/bin/env node
// Full-run bot playtest driven by REAL input (mouse aim + held left click, WASD,
// Space dash, 1/2/3 upgrade keys, R restart). Game state is only *read* through
// window.__THREE_GAME_TEST_HOOKS__.snapshot() to decide where to aim/move.
//   node scripts/qa-bot.mjs [--url URL] [--invuln] [--tag NAME] [--max-seconds N] [--restart-check]
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : def;
};
const url = opt('--url', 'http://127.0.0.1:4188/');
const invuln = args.includes('--invuln');
const tag = opt('--tag', invuln ? 'bot-invuln' : 'bot');
const maxSeconds = Number(opt('--max-seconds', '330'));
const restartCheck = args.includes('--restart-check');
const passive = args.includes('--passive'); // no input at all: verifies the defeat path
const outDir = 'artifacts/bot';
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
await page.goto(url);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 10);
await page.evaluate((s) => window.__THREE_GAME_TEST_HOOKS__.seed(s), 4242);
if (invuln) await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.setInvulnerable(true));

// start from the title screen with a real click
await page.click('#start-button');

const held = new Set();
async function setKeys(want) {
  for (const k of [...held]) if (!want.has(k)) {
    await page.keyboard.up(k);
    held.delete(k);
  }
  for (const k of want) if (!held.has(k)) {
    await page.keyboard.down(k);
    held.add(k);
  }
}

const timeline = [];
let lastPhase = '';
let mouseDown = false;
let dashes = 0;
let picks = [];
const t0 = Date.now();
let shotScreens = 0;
let result = null;
const seenWaves = new Set();

while ((Date.now() - t0) / 1000 < maxSeconds) {
  const s = await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.snapshot());
  const d = await page.evaluate(() => {
    const g = window.__THREE_GAME_DIAGNOSTICS__;
    return { wave: g.wave, hp: g.hp, phase: g.phase, mode: g.mode, bossHp: g.bossHp, enemies: g.enemies, fps: g.fps };
  });
  const key = `${d.mode}/${d.phase}/w${d.wave}`;
  if (key !== lastPhase) {
    timeline.push({ t: Number(((Date.now() - t0) / 1000).toFixed(1)), mode: d.mode, phase: d.phase, wave: d.wave, hp: d.hp });
    lastPhase = key;
  }
  if (d.mode === 'play' && !seenWaves.has(d.wave) && d.phase === 'wave' && d.enemies >= 3) {
    seenWaves.add(d.wave);
    await page.screenshot({ path: `${outDir}/${tag}-wave${d.wave}.png` });
  }
  if (d.phase === 'boss' && shotScreens < 3 && d.bossHp !== null && d.bossHp < 120 - shotScreens * 45) {
    shotScreens += 1;
    await page.screenshot({ path: `${outDir}/${tag}-boss-${shotScreens}.png` });
  }

  if (s.mode === 'upgrade') {
    if (mouseDown) {
      await page.mouse.up();
      mouseDown = false;
    }
    await setKeys(new Set());
    await page.screenshot({ path: `${outDir}/${tag}-upgrade-${picks.length + 1}.png` });
    await page.waitForTimeout(450);
    // prefer twin > rate > pierce > heal (if hurt) > others
    const pref = ['twin', 'rate', 'pierce', 'heal', 'dashcd', 'speed'];
    let best = 0;
    let bestScore = 99;
    s.options.forEach((o, i) => {
      let sc = pref.indexOf(o);
      if (o === 'heal' && s.player.hp <= 3) sc = -1;
      if (sc < bestScore) {
        bestScore = sc;
        best = i;
      }
    });
    picks.push(s.options[best]);
    await page.keyboard.press(`Digit${best + 1}`);
    await page.waitForTimeout(150);
    continue;
  }
  if (s.mode === 'result') {
    if (mouseDown) {
      await page.mouse.up();
      mouseDown = false;
    }
    await setKeys(new Set());
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${outDir}/${tag}-result.png` });
    result = await page.evaluate(() => {
      const g = window.__THREE_GAME_DIAGNOSTICS__;
      return {
        victory: g.victory,
        score: g.score,
        kills: g.kills,
        shotsFired: g.shotsFired,
        shotsHit: g.shotsHit,
        runTime: g.elapsed,
        wave: g.wave,
        sniperShots: g.sniperShots,
        minSniperTelegraph: g.minSniperTelegraph,
        hitsBy: g.hitsBy,
        taken: g.taken,
        resultTitle: document.querySelector('#result-title').textContent,
        stats: [...document.querySelectorAll('.stats strong, #stat-score')].map((e) => e.textContent),
      };
    });
    break;
  }
  if (s.mode !== 'play' || passive) {
    await page.waitForTimeout(100);
    continue;
  }

  const p = s.player;
  // ---- aim: boss (when exposed preferably) or nearest enemy
  let target = null;
  let bestD = 1e9;
  for (const e of s.enemies) {
    const dd = Math.hypot(e.x - p.x, e.z - p.z) - (e.kind === 'sniper' && e.aiming ? 4 : 0) - (e.kind === 'splitter' ? 2 : 0);
    if (dd < bestD) {
      bestD = dd;
      target = e;
    }
  }
  if (s.boss && (s.boss.state === 'recover' || !target || bestD > 6)) target = s.boss;
  if (target) {
    const scr = await page.evaluate(([x, z]) => window.__THREE_GAME_TEST_HOOKS__.worldToScreen(x, z), [target.x, target.z]);
    const sx = Math.max(5, Math.min(1275, scr.x));
    const sy = Math.max(5, Math.min(715, scr.y));
    await page.mouse.move(sx, sy);
    if (!mouseDown) {
      await page.mouse.down();
      mouseDown = true;
    }
  }

  // ---- move: flee nearby threats, drift to a comfortable ring around the reactor
  let mx = 0;
  let mz = 0;
  for (const e of s.enemies) {
    const dx = p.x - e.x;
    const dz = p.z - e.z;
    const dd = Math.hypot(dx, dz) || 0.01;
    if (dd < 8) {
      mx += (dx / dd) * (8 - dd);
      mz += (dz / dd) * (8 - dd);
    }
  }
  if (s.boss) {
    const dx = p.x - s.boss.x;
    const dz = p.z - s.boss.z;
    const dd = Math.hypot(dx, dz) || 0.01;
    if (dd < 9) {
      mx += (dx / dd) * (9 - dd) * 1.5;
      mz += (dz / dd) * (9 - dd) * 1.5;
    }
  }
  const r = Math.hypot(p.x, p.z) || 0.01;
  const ringR = 8;
  mx += (-p.x / r) * (r - ringR) * 0.35;
  mz += (-p.z / r) * (r - ringR) * 0.35;
  // orbit tangentially to avoid getting cornered
  mx += (-p.z / r) * 1.2;
  mz += (p.x / r) * 1.2;

  // ---- dodge: sniper line about to fire, or bullets closing in
  let dodge = false;
  for (const e of s.enemies) {
    if (!e.aiming || e.timer > 0.55) continue;
    const vx = p.x - e.x;
    const vz = p.z - e.z;
    const along = vx * e.aimX + vz * e.aimZ;
    const perp = vx * -e.aimZ + vz * e.aimX;
    if (along > 0 && Math.abs(perp) < 1.4) {
      dodge = true;
      const side = perp >= 0 ? 1 : -1;
      mx = -e.aimZ * side * 6;
      mz = e.aimX * side * 6;
    }
  }
  for (const b of s.enemyBullets) {
    const dx = p.x - b.x;
    const dz = p.z - b.z;
    const dd = Math.hypot(dx, dz);
    const sp = Math.hypot(b.vx, b.vz) || 1;
    const closing = (dx * b.vx + dz * b.vz) / sp;
    if (dd < 2.2 && closing > 0) {
      const perp = (dx * -b.vz + dz * b.vx) / sp;
      dodge = true;
      mx += (-b.vz / sp) * (perp >= 0 ? 1 : -1) * 4;
      mz += (b.vx / sp) * (perp >= 0 ? 1 : -1) * 4;
    }
  }
  const want = new Set();
  const m = Math.hypot(mx, mz);
  if (m > 0.3) {
    if (mx / m > 0.38) want.add('KeyD');
    if (mx / m < -0.38) want.add('KeyA');
    if (mz / m > 0.38) want.add('KeyS');
    if (mz / m < -0.38) want.add('KeyW');
  }
  await setKeys(want);
  if (dodge && s.dashReady) {
    await page.keyboard.press('Space');
    dashes += 1;
  }
  await page.waitForTimeout(30);
}

if (mouseDown) await page.mouse.up();
await setKeys(new Set());

let restart = null;
if (restartCheck && result) {
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(700);
  restart = await page.evaluate(() => {
    const g = window.__THREE_GAME_DIAGNOSTICS__;
    return { mode: g.mode, phase: g.phase, wave: g.wave, hp: g.hp, score: g.score, kills: g.kills, stats: g.stats, taken: g.taken, bossHp: g.bossHp };
  });
  await page.screenshot({ path: `${outDir}/${tag}-after-restart.png` });
}

const report = {
  tag,
  invuln,
  wallSeconds: Number(((Date.now() - t0) / 1000).toFixed(1)),
  timeline,
  picks,
  dashes,
  result,
  restart,
  consoleErrors: errors,
};
await writeFile(`${outDir}/${tag}-report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
await browser.close();
