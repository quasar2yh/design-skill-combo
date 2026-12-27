// Many simulated runs per skill profile → difficulty curve + hit-cause report.
// node scripts/playtest.mjs [url] [runsPerProfile] [outJson]
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://127.0.0.1:5188/';
const runs = Number(process.argv[3] ?? 24);
const outJson = process.argv[4] ?? null;
const profiles = ['novice', 'average', 'skilled'];
const BUCKETS = [
  [0, 10],
  [10, 30],
  [30, 60],
  [60, 120],
  [120, 180],
  [180, 300],
];

const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(url);
await page.waitForFunction(() => (window.__THREE_GAME_DIAGNOSTICS__?.frame ?? 0) > 5);

const pct = (arr, q) => {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};
const report = {};
for (const profile of profiles) {
  const results = [];
  for (let i = 0; i < runs; i += 1) {
    results.push(await page.evaluate(([p, seed]) => window.__THREE_GAME_TEST_HOOKS__.playtest(p, seed, 300), [profile, 1000 + i * 17]));
  }
  const deaths = results.map((r) => (r.died ? r.runTime : 300));
  const hits = results.flatMap((r) => r.hits.filter((h) => !h.forgiven));
  const buckets = BUCKETS.map(([a, b]) => {
    const alive = results.reduce((sum, r) => sum + Math.max(0, Math.min(b, r.died ? r.runTime : 300) - a), 0);
    const n = hits.filter((h) => h.t >= a && h.t < b).length;
    return { range: `${a}-${b}s`, hits: n, hitsPerMinute: alive > 0 ? +((n / alive) * 60).toFixed(2) : null };
  });
  const causes = {};
  for (const h of hits) causes[h.cause] = (causes[h.cause] ?? 0) + 1;
  const firstHit = results.map((r) => r.hits.find((h) => !h.forgiven)?.t ?? 300);
  report[profile] = {
    runs,
    deathMedian: +pct(deaths, 0.5).toFixed(1),
    deathP25: +pct(deaths, 0.25).toFixed(1),
    deathP75: +pct(deaths, 0.75).toFixed(1),
    survived300: deaths.filter((d) => d >= 300).length,
    hitsBefore10s: hits.filter((h) => h.t < 10).length,
    firstHitMedian: +pct(firstHit, 0.5).toFixed(1),
    buckets,
    causes,
    scoreMedian: pct(results.map((r) => r.score), 0.5),
    nearMissesPerMin: +((results.reduce((n, r) => n + (r.nearMisses ?? 0), 0) / results.reduce((n, r) => n + r.runTime, 0)) * 60).toFixed(2),
    misreadShare: hits.length ? +(hits.filter((h) => h.cause.includes('/misread')).length / hits.length).toFixed(2) : 0,
  };
  console.log(profile, JSON.stringify(report[profile]));
}
await browser.close();
if (outJson) writeFileSync(outJson, JSON.stringify(report, null, 2));
console.log('errors:', errors.length ? errors.join('\n') : 'none');
