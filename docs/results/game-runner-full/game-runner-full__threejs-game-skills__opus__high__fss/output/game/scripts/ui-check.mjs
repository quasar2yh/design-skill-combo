// UI fit check (pass 5): every screen on six viewports with the longest likely
// values; reports clipped/overflowing text, HUD cluster overlap, panels that do
// not fit, and touch targets under 44 px. Screenshots go to the output folder.
// node scripts/ui-check.mjs [url] [outDir]
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5188/';
const out = process.argv[3] ?? 'artifacts/pass-5';
mkdirSync(out, { recursive: true });

const viewports = [
  { name: 'desktop', width: 1280, height: 720 },
  { name: 'laptop', width: 1024, height: 640 },
  { name: 'tablet', width: 768, height: 1024, touch: true },
  { name: 'phone', width: 390, height: 844, touch: true },
  { name: 'small-phone', width: 360, height: 640, touch: true },
  { name: 'phone-landscape', width: 844, height: 390, touch: true },
];
const states = ['title', 'active-play', 'power', 'paused', 'gameover'];

const browser = await chromium.launch({ channel: 'chromium' });
const report = { errors: [], findings: [], checked: 0 };

for (const vp of viewports) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: !!vp.touch, isMobile: !!vp.touch, deviceScaleFactor: vp.touch ? 2 : 1 });
  const page = await context.newPage();
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && report.errors.push(`${vp.name}: ${m.text()}`));
  page.on('pageerror', (e) => report.errors.push(`${vp.name}: ${e.message}`));
  await page.goto(url);
  await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 20);
  for (const state of states) {
    await page.evaluate((s) => {
      const h = window.__THREE_GAME_TEST_HOOKS__;
      h.setPausedForScreenshot(false);
      h.setState(s);
      h.setPausedForScreenshot(true);
    }, state);
    await page.waitForTimeout(state === 'gameover' ? 900 : 250);
    // Longest likely values (HUD updates are frozen while paused for screenshot).
    await page.evaluate((s) => {
      const set = (id, text) => {
        const n = document.getElementById(id);
        if (n) n.textContent = text;
      };
      set('score-value', '9,999,999');
      set('best-value', '9,999,999');
      set('title-best', '9,999,999');
      set('pause-score', '9,999,999');
      document.getElementById('hud-record')?.classList.remove('hidden');
      if (s === 'active-play' || s === 'power') {
        const c = document.getElementById('combo');
        c?.classList.remove('hidden');
        c?.classList.add('max');
        set('combo-value', '×3');
        set('combo-chain', '99연속');
      }
      if (s === 'power') set('power-time', '5.0초');
      if (s === 'gameover') {
        set('final-score', '9,999,999');
        set('final-best', '9,999,999');
        set('final-distance', '99,999m');
        set('final-fireflies', '9,999');
        set('final-combo', '×3');
        set('final-time', '59:59');
        document.getElementById('new-record')?.classList.remove('hidden');
      }
      const toast = document.getElementById('toast');
      if (toast && s === 'active-play') {
        toast.textContent = '반딧불이 흩어졌다…';
        toast.getAnimations().forEach((a) => a.cancel());
        toast.style.opacity = '1';
      } else if (toast) toast.style.opacity = '';
    }, state);
    await page.waitForTimeout(80);
    const findings = await page.evaluate(({ s, vp }) => {
      const res = [];
      const vw = innerWidth;
      const vh = innerHeight;
      const visible = (n) => {
        const st = getComputedStyle(n);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
        const r = n.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && n.offsetParent !== null;
      };
      const roots = [document.getElementById('hud'), ...document.querySelectorAll('.screen'), document.getElementById('toast')].filter((n) => n && visible(n));
      for (const root of roots) {
        for (const n of root.querySelectorAll('*')) {
          if (!visible(n) || n.closest('svg')) continue;
          const hasText = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!hasText) continue;
          const r = n.getBoundingClientRect();
          const label = `${n.id ? '#' + n.id : n.className || n.tagName} "${n.textContent.trim().slice(0, 16)}"`;
          if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflow !== 'visible') res.push(`overflow ${label}`);
          if (r.left < -1 || r.right > vw + 1 || r.top < -1 || r.bottom > vh + 1) res.push(`off-screen ${label} [${r.left|0},${r.top|0},${r.right|0},${r.bottom|0}]`);
          const panel = n.closest('.panel');
          if (panel) {
            const p = panel.getBoundingClientRect();
            if (r.left < p.left - 1 || r.right > p.right + 1) res.push(`outside-panel ${label}`);
          }
          // Single Korean word split across lines (keep-all should prevent it).
          // Count rendered text lines (distinct line-box tops) instead of comparing box height,
          // so tall buttons with one line of text are not flagged.
          // Per text node: a node whose glyph rects sit on more than one line wrapped.
          const range = document.createRange();
          const fs = parseFloat(getComputedStyle(n).fontSize) || 14;
          const nowrap = getComputedStyle(n).whiteSpace === 'nowrap' || n.matches('h1,h2,button,.label,.move-name,.move-keys,.best-title,.pause-score,.final-best,dt,dd');
          for (const t of n.childNodes) {
            if (t.nodeType !== 3 || !t.textContent.trim()) continue;
            range.selectNodeContents(t);
            let minTop = Infinity, maxTop = -Infinity;
            for (const lr of range.getClientRects()) {
              if (lr.width < 0.5) continue;
              minTop = Math.min(minTop, lr.top);
              maxTop = Math.max(maxTop, lr.top);
            }
            if (nowrap && maxTop - minTop > fs * 0.6) res.push(`wrapped-line ${label} "${t.textContent.trim()}"`);
          }
        }
      }
      for (const panel of document.querySelectorAll('.screen:not(.hidden) .panel')) {
        const p = panel.getBoundingClientRect();
        if (p.top < -1 || p.bottom > vh + 1) res.push(`panel-does-not-fit h=${p.height | 0} vh=${vh}`);
      }
      const hud = document.getElementById('hud');
      if (hud && visible(hud)) {
        const a = document.querySelector('.hud-left').getBoundingClientRect();
        const b = document.querySelector('.hud-right').getBoundingClientRect();
        if (a.right > b.left - 4 && a.bottom > b.top && b.bottom > a.top) res.push(`hud-overlap left.right=${a.right | 0} right.left=${b.left | 0}`);
        // HUD must stay out of the road/read area: bottom of the HUD vs the top 34% band.
        const lowest = Math.max(a.bottom, b.bottom);
        if (lowest > vh * 0.36) res.push(`hud-too-tall bottom=${lowest | 0} (${((lowest / vh) * 100) | 0}% of height)`);
      }
      for (const btn of document.querySelectorAll('button')) {
        if (!visible(btn)) continue;
        const r = btn.getBoundingClientRect();
        if (r.width < 44 || r.height < 44) res.push(`small-target #${btn.id} ${r.width | 0}x${r.height | 0}`);
      }
      return res.map((f) => `${vp}/${s}: ${f}`);
    }, { s: state, vp: vp.name });
    report.findings.push(...findings);
    report.checked += 1;
    await page.screenshot({ path: `${out}/ui-${vp.name}-${state}.png` });
  }
  await context.close();
}
writeFileSync(`${out}/ui-check.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
await browser.close();
