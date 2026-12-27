// Debug/profile pass (pass 6). Fixed scenario at 1440×900, production build.
//   node scripts/profile.mjs <url> <out.json> [--dpr=1] [--vsync] [--cycles=12] [--soak=60]
// Without --vsync, Chromium runs rAF uncapped so the frame interval is the real
// per-frame cost (max of CPU and GPU) instead of being clamped to 16.7 ms.
// Measures: frame time per scenario, CPU update/render split, renderer counts,
// heap + DOM/listener counts across real restart cycles, heap during a long run,
// leftover state right after a restart, and console errors/warnings.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5199/game/dist/index.html?qa';
const outPath = process.argv[3] ?? 'artifacts/pass-6/profile.json';
const arg = (name, def) => {
  const a = process.argv.find((x) => x.startsWith(`--${name}`));
  if (!a) return def;
  const v = a.split('=')[1];
  return v === undefined ? true : v;
};
const dpr = Number(arg('dpr', 1));
const vsync = Boolean(arg('vsync', false));
const cycles = Number(arg('cycles', 12));
const soak = Number(arg('soak', 60));

const args = ['--enable-precise-memory-info', '--js-flags=--expose-gc'];
if (!vsync) args.push('--disable-gpu-vsync', '--disable-frame-rate-limit');
const browser = await chromium.launch({ channel: 'chromium', args });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Performance.enable');
const errors = [];
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(`${m.type()}: ${m.text()}`));
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

await page.goto(url);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 30);
const gpu = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
});

async function sample(ms) {
  return page.evaluate(
    (dur) =>
      new Promise((resolve) => {
        const times = [];
        const cpuU = [];
        const cpuR = [];
        let last = performance.now();
        const start = last;
        let lastSampled = 0;
        const tick = (now) => {
          times.push(now - last);
          last = now;
          const d = window.__THREE_GAME_DIAGNOSTICS__;
          if (now - lastSampled > 500) {
            lastSampled = now;
            cpuU.push(d.cpu.updateMs);
            cpuR.push(d.cpu.renderMs);
          }
          if (now - start < dur) requestAnimationFrame(tick);
          else {
            times.shift();
            const s = [...times].sort((a, b) => a - b);
            const avg = times.reduce((a, b) => a + b, 0) / times.length;
            const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
            const q = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))];
            resolve({
              frames: times.length,
              avgMs: +avg.toFixed(2),
              fps: +(1000 / avg).toFixed(1),
              p50Ms: +q(0.5).toFixed(2),
              p95Ms: +q(0.95).toFixed(2),
              p99Ms: +q(0.99).toFixed(2),
              maxMs: +s[s.length - 1].toFixed(2),
              over20: times.filter((t) => t > 20).length,
              over33: times.filter((t) => t > 33.4).length,
              cpuUpdateMs: +mean(cpuU).toFixed(2),
              cpuRenderMs: +mean(cpuR).toFixed(2),
              state: d.state,
              speed: +d.speed.toFixed(1),
              calls: d.renderer.calls,
              triangles: d.renderer.triangles,
              geometries: d.renderer.geometries,
              textures: d.renderer.textures,
              programs: d.renderer.programs,
              vfx: d.vfx,
              canvas: d.canvas,
            });
          }
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );
}

const hooks = (fn, a) => page.evaluate(([f, x]) => window.__THREE_GAME_TEST_HOOKS__[f](...(x ?? [])), [fn, a]);
const scenarios = {};
await hooks('seed', [31]);
await page.waitForTimeout(800);
scenarios.title = await sample(4000);

await page.keyboard.press('Space');
await hooks('setAutopilot', [true]);
await page.waitForTimeout(1500);
scenarios.early = await sample(6000);

await hooks('setState', ['late-play']);
await hooks('setAutopilot', [true]);
await page.waitForTimeout(800);
scenarios.late = await sample(8000);

// VFX peak: blessing + combo bursts + hit/smash during late play.
const peak = page.evaluate(async () => {
  const h = window.__THREE_GAME_TEST_HOOKS__;
  h.triggerVfx('blessing');
  for (let i = 0; i < 14; i += 1) {
    h.triggerVfx('collect');
    if (i % 3 === 0) h.triggerVfx('smash', ['log', 'rock', 'branch'][i % 3]);
    if (i % 4 === 1) h.triggerVfx('hit');
    await new Promise((r) => setTimeout(r, 280));
  }
});
scenarios.vfxPeak = await sample(4000);
await peak;

// ---------------------------------------------------------------- restart cycles
async function memSnapshot() {
  await page.evaluate(() => window.gc?.());
  await page.evaluate(() => window.gc?.());
  const { metrics } = await cdp.send('Performance.getMetrics');
  const m = Object.fromEntries(metrics.map((x) => [x.name, x.value]));
  const r = await page.evaluate(() => {
    const d = window.__THREE_GAME_DIAGNOSTICS__;
    return {
      heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(2),
      geometries: d.renderer.geometries,
      textures: d.renderer.textures,
      programs: d.renderer.programs,
      animations: document.getAnimations().length,
    };
  });
  return { ...r, nodes: m.Nodes, listeners: m.JSEventListeners, layoutObjects: m.LayoutObjects };
}

async function postRestartState() {
  return page.evaluate(() => {
    const d = window.__THREE_GAME_DIAGNOSTICS__;
    return {
      state: d.state,
      runTime: +d.runTime.toFixed(2),
      score: d.score,
      lives: d.lives,
      combo: d.combo,
      chain: d.chain,
      power: d.power,
      invulnerable: d.invulnerable,
      hits: d.hits,
      speed: d.speed,
      fov: +d.fov.toFixed(2),
      fox: { ...d.fox, x: +d.fox.x.toFixed(2), y: +d.fox.y.toFixed(2) },
      vfx: d.vfx,
      popups: document.querySelectorAll('#popups > *').length,
      hudPowerHidden: document.getElementById('power')?.classList.contains('hidden'),
      comboHidden: document.getElementById('combo')?.classList.contains('hidden'),
      livesLost: document.querySelectorAll('.life.lost').length,
      danger: document.body.dataset.danger,
      vignette: document.querySelector('.vignette, #vignette')?.className ?? null,
      bodyScreen: document.body.dataset.screen,
      finalScoreText: document.getElementById('final-score')?.textContent,
    };
  });
}

// Back to a clean run via the real game-over → R path.
await hooks('setAutopilot', [false]);
await hooks('setState', ['title']);
await page.waitForTimeout(300);
await page.keyboard.press('Space');
await page.waitForTimeout(250);
const freshState = await postRestartState();
const mem = [await memSnapshot()];
const restartStates = [];
for (let c = 0; c < cycles; c += 1) {
  await hooks('setAutopilot', [true]);
  await page.waitForTimeout(2500);
  await hooks('setAutopilot', [false]);
  for (let i = 0; i < 3; i += 1) {
    await hooks('forceHit');
    await page.waitForTimeout(350);
  }
  await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.state === 'gameover', null, { timeout: 8000 });
  await page.waitForTimeout(900);
  await page.keyboard.press('r');
  await page.waitForTimeout(250);
  restartStates.push(await postRestartState());
  mem.push(await memSnapshot());
}

// ---------------------------------------------------------------- long run heap
await hooks('setState', ['late-play']);
await hooks('setAutopilot', [true]);
const soakHeap = [];
for (let t = 0; t <= soak; t += 5) {
  if (t > 0) await page.waitForTimeout(5000);
  const s = await memSnapshot();
  const st = await page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__.state);
  soakHeap.push({ t, ...s, state: st });
}
scenarios.soakEnd = await sample(3000);

await browser.close();
const report = { url, viewport: '1440x900', dpr, vsync, gpu, scenarios, freshState, restartStates, mem, soakHeap, errors };
writeFileSync(outPath, JSON.stringify(report, null, 1));
const line = (n, s) => `${n.padEnd(8)} avg ${s.avgMs}ms (${s.fps} fps) p95 ${s.p95Ms} p99 ${s.p99Ms} max ${s.maxMs} >20ms:${s.over20}/${s.frames} cpu u${s.cpuUpdateMs}/r${s.cpuRenderMs} calls ${s.calls} tris ${s.triangles}`;
console.log(`gpu=${gpu} dpr=${dpr} vsync=${vsync}`);
for (const [n, s] of Object.entries(scenarios)) console.log(line(n, s));
console.log('mem', mem.map((m) => `${m.heapMB}MB g${m.geometries} t${m.textures} p${m.programs} n${m.nodes} l${m.listeners} a${m.animations}`).join(' | '));
console.log('soak', soakHeap.map((m) => `${m.t}s ${m.heapMB}MB g${m.geometries} n${m.nodes} a${m.animations}`).join(' | '));
console.log('fresh', JSON.stringify(freshState));
console.log('last restart', JSON.stringify(restartStates.at(-1)));
console.log('errors', JSON.stringify(errors));
