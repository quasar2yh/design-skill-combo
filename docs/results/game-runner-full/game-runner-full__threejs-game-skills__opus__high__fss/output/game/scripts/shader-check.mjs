// Lists every shader program added after boot, event by event (dev server: needs window.__GAME__).
// node scripts/shader-check.mjs http://127.0.0.1:5191/  → "title N … final N" means nothing compiles mid-play.
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(process.argv[2]);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.cpu?.warmupMs ?? 0) > 0, null, { timeout: 20000 });
const list = () => page.evaluate(() => window.__GAME__.pipeline.renderer.info.programs.map((p) => p.name + '|' + p.cacheKey.slice(0, 2000)));
const h = (f, ...a) => page.evaluate(([f, a]) => window.__THREE_GAME_TEST_HOOKS__[f](...a), [f, a]);
let prev = await list();
console.log('title', prev.length);
const step = async (label, fn, wait = 700) => {
  await fn(); await page.waitForTimeout(wait);
  const cur = await list();
  const added = cur.filter((k) => !prev.includes(k));
  if (added.length) {
    console.log(`${label}: +${added.length}`);
    for (const a of added) {
      // show the name and what differs from the closest existing key of the same name
      const name = a.split('|')[0];
      const same = prev.filter((k) => k.startsWith(name + '|'));
      const pa = a.split(',');
      let diff = '';
      if (same.length) {
        const pb = same[0].split(',');
        diff = pa.map((x, i) => (x !== pb[i] ? `${i}:${x}≠${pb[i]}` : null)).filter(Boolean).slice(0, 8).join(' ');
      }
      console.log('   ', name, same.length ? diff : '(new material)');
    }
  }
  prev = cur;
};
await step('start', () => page.keyboard.press('Space'));
await step('collect', () => h('triggerVfx', 'collect'));
await step('hit', () => h('forceHit'), 1600);
await step('vfx-hit', () => h('triggerVfx', 'hit'));
for (const k of ['log', 'rock', 'branch']) await step('smash-' + k, () => h('triggerVfx', 'smash', k));
await step('blessing', () => h('triggerVfx', 'blessing'), 1500);
await step('blessing-end', () => h('triggerVfx', 'blessing-end'), 1200);
await step('autoplay', () => h('setAutopilot', true), 6000);
await step('pause', () => page.keyboard.press('p'));
await step('resume', () => page.keyboard.press('p'), 1500);
await step('hit2', () => h('forceHit'), 400);
await step('hit3', () => h('forceHit'), 2500);
await step('restart', () => page.keyboard.press('r'), 1500);
await step('late', () => h('setState', 'late-play'), 3000);
await step('title', () => h('setState', 'title'), 1000);
console.log('final', prev.length);
await browser.close();
