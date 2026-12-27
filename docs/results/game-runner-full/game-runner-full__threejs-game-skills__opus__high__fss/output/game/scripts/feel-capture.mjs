// Feel evidence (pass 2): tutorial prompt, a real collision in slow motion,
// combo popups, near-miss, last-life heartbeat, resume hold.
// node scripts/feel-capture.mjs [url] [outDir]
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5188/';
const out = process.argv[3] ?? 'artifacts/pass-2';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30);
const diag = () => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
const hooks = (fn, ...args) => page.evaluate(([f, a]) => window.__THREE_GAME_TEST_HOOKS__[f](...a), [fn, args]);
const shot = (name) => page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 78 });
const report = {};

await hooks('seed', 5);
await page.keyboard.press('Space');
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.runTime > 2.15);
await shot('feel-intro-prompt');

// A real collision with the first (tutorial) log, no input, slowed ×0.25.
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.runTime > 2.8);
await hooks('setTimeScale', 0.25);
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.hits >= 1, null, { polling: 'raf' });
const hitFrames = [];
const t0 = Date.now();
for (const [i, t] of [0, 160, 400, 700, 1100, 1800].entries()) {
  const wait = t - (Date.now() - t0);
  if (wait > 0) await page.waitForTimeout(wait);
  await shot(`feel-hit-${i}`);
  const d = await diag();
  hitFrames.push({ realMs: Date.now() - t0, runTime: +d.runTime.toFixed(3), fov: +d.fov.toFixed(2), lives: d.lives, foxVisible: d.fox.visible });
}
report.hit = hitFrames;
await hooks('setTimeScale', 1);

// Combo popups while the autopilot collects a trail.
await hooks('setAutopilot', true);
await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.combo >= 3, null, { timeout: 40000, polling: 'raf' });
await page.waitForTimeout(60);
await shot('feel-combo-x3');
report.combo = await diag().then((d) => ({ combo: d.combo, chain: d.chain, score: d.score, runTime: d.runTime }));

// Near miss: a human-model bot dodges late often enough.
await hooks('setAutopilot', true, 'novice');
const before = (await diag()).nearMisses;
try {
  await page.waitForFunction((n) => window.__THREE_GAME_DIAGNOSTICS__.nearMisses > n && window.__THREE_GAME_DIAGNOSTICS__.invulnerable === 0, before, { timeout: 30000, polling: 'raf' });
  await page.waitForTimeout(90);
  await shot('feel-near-miss');
  report.nearMiss = (await diag()).nearMisses;
} catch {
  report.nearMiss = 'not observed in 30 s';
}

// Last life: heartbeat vignette.
await hooks('setAutopilot', true);
while ((await diag()).lives > 1) {
  await hooks('forceHit');
  await page.waitForTimeout(100);
}
await page.waitForTimeout(1700);
await shot('feel-last-life');
report.lastLife = await diag().then((d) => d.lives);

// Pause → resume hold: the world must not move for ~0.6 s after resuming.
await hooks('setAutopilot', false);
await page.keyboard.press('KeyP');
await page.waitForTimeout(300);
const pausedAt = (await diag()).runTime;
await page.keyboard.press('KeyP');
await page.waitForTimeout(250);
await shot('feel-resume-hold');
const during = (await diag()).runTime;
await page.waitForTimeout(700);
const after = (await diag()).runTime;
report.resumeHold = { pausedAt, runTimeAfter250ms: during, runTimeAfter950ms: after, heldAt250ms: Math.abs(during - pausedAt) < 1e-6 };

report.errors = errors;
writeFileSync(`${out}/feel-capture.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
