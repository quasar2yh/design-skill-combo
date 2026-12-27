// VFX evidence (pass 4): anticipation → climax → aftermath frame sheets for
// score, collision, blessing (attack) and smash (destruction).
// Frames are stepped deterministically with fastForward while the render
// loop keeps drawing (setPausedForScreenshot only freezes real-time updates).
// node scripts/vfx-capture.mjs [url] [outDir]
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5188/';
const out = process.argv[3] ?? 'artifacts/pass-4';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30);
const hooks = (fn, ...args) => page.evaluate(([f, a]) => window.__THREE_GAME_TEST_HOOKS__[f](...a), [fn, args]);
const diag = () => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);
const frame = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const crop = { x: 360, y: 190, w: 560, h: 480 };
const grab = async () => PNG.sync.read(await page.screenshot({ clip: { x: crop.x, y: crop.y, width: crop.w, height: crop.h } }));
const full = (name) => page.screenshot({ path: `${out}/${name}.png` });
const report = { errors };

function writeSheet(name, frames) {
  const sheet = new PNG({ width: crop.w * frames.length, height: crop.h });
  frames.forEach((f, i) => PNG.bitblt(f, sheet, 0, 0, crop.w, crop.h, i * crop.w, 0));
  writeFileSync(`${out}/${name}.png`, PNG.sync.write(sheet));
}

/** Step the game by `dt` seconds (autopilot as given) and capture. */
async function stepGrab(dt, autopilot) {
  if (dt > 0) await hooks('fastForward', dt, autopilot);
  await frame();
  const d = await diag();
  return { png: await grab(), d };
}

async function sequence(name, trigger, times, autopilot = true) {
  const frames = [];
  const meta = [];
  const stats = trigger ? await trigger() : null;
  let last = 0;
  for (const t of times) {
    const { png, d } = await stepGrab(t - last, autopilot);
    last = t;
    frames.push(png);
    meta.push({ t, calls: d.renderer.calls, tris: d.renderer.triangles, vfx: d.vfx, lives: d.lives, power: +d.power.toFixed(2), foxVisible: d.fox.visible });
    if (t === times[Math.min(2, times.length - 1)]) await full(`${name}-peak`);
  }
  writeSheet(name, frames);
  report[name] = { trigger: stats, frames: meta };
}

await hooks('seed', 21);
await hooks('setState', 'active-play');
await hooks('setPausedForScreenshot', true);
await hooks('setAutopilot', true);
await frame();
await full('idle-active-play');
report.idle = (await diag()).renderer;

// 1. Score: firefly ×3 tier-up — glint → crescent sweep → motes home into the tail.
await sequence('vfx-score', () => hooks('triggerVfx', 'collect'), [0.016, 0.06, 0.12, 0.2, 0.3, 0.45]);
await hooks('fastForward', 0.8, true);

// 2. Collision: a real hit (no input) — hold (hitstop) → pop → shards/dust → embers.
await hooks('setAutopilot', false);
const hitBefore = (await diag()).hits;
const preHit = [];
for (let i = 0; i < 600; i += 1) {
  await hooks('fastForward', 1 / 60, false);
  const d = await diag();
  if (d.hits > hitBefore) break;
}
await page.waitForTimeout(1200); // let the DOM score popups from fast-forwarding expire
await sequence('vfx-hit', null, [0, 0.04, 0.09, 0.14, 0.26, 0.5, 0.9], false);
await hooks('setAutopilot', true);
await hooks('fastForward', 1.6, true);

// 3. Attack: the blessing — orb suction is pre-pickup; beam drop → sigil + shockwave → trail.
await page.waitForTimeout(1200);
await sequence('vfx-blessing', () => hooks('triggerVfx', 'blessing'), [0.03, 0.07, 0.11, 0.2, 0.4, 0.8, 1.4]);

// 4. Destruction: blessed fox smashes a real obstacle — aura charge → cleave → shards.
const passBefore = (await diag()).shieldPasses;
const ring = [];
let smashed = false;
for (let i = 0; i < 120 && !smashed; i += 1) {
  await hooks('fastForward', 1 / 30, false);
  await frame();
  ring.push(await grab());
  if (ring.length > 3) ring.shift();
  const d = await diag();
  if (d.shieldPasses > passBefore) smashed = true;
  if (d.power <= 0.05) break;
}
if (smashed) {
  const after = [];
  for (const dt of [0.03, 0.06, 0.1, 0.2, 0.3]) after.push((await stepGrab(dt, false)).png);
  writeSheet('vfx-smash', [...ring, ...after]);
  report.smash = 'captured (3 anticipation frames + 5 after contact)';
} else report.smash = 'no obstacle reached during the blessing';

// 4b. Same cleave, triggered at the fox for a scrubbable sheet.
await hooks('fastForward', 1.2, true);
await sequence('vfx-smash-triggered', () => hooks('triggerVfx', 'smash', 'log'), [0.016, 0.05, 0.1, 0.18, 0.3, 0.5]);

// 5. Blessing end: warning flakes (final second) → aura shatter.
await hooks('triggerVfx', 'blessing');
await hooks('fastForward', 4.3, true);
await page.waitForTimeout(1200);
await sequence('vfx-blessing-end', () => hooks('triggerVfx', 'blessing-end'), [0, 0.05, 0.12, 0.25, 0.45, 0.8], true);

await hooks('setPausedForScreenshot', false);
await page.waitForTimeout(500);
report.final = await diag().then((d) => ({ state: d.state, renderer: d.renderer, vfx: d.vfx }));
writeFileSync(`${out}/vfx-capture.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ errors, smash: report.smash, idle: report.idle }, null, 1));
await browser.close();
