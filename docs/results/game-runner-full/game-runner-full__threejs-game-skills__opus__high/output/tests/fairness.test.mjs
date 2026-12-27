// 공정성 규칙 전수 검사: 여러 시드로 각 6분 분량의 줄을 생성해 독립 검증기로 확인한다.
// 실행: node tests/fairness.test.mjs
import { PatternGenerator, validateRow, validateGap, reactionTime, rowHalfDepth, OBSTACLE_SPECS } from '../src/patterns.js';
import { CONFIG, timeAtDistance, speedAtDistance } from '../src/config.js';
import { writeFileSync, mkdirSync } from 'node:fs';

const SEEDS = 200;
const RUN_SECONDS = 360;
const failures = [];
let rows = 0;
let minReaction = Infinity;
let minReactionAfter120 = Infinity;
const templateCount = {};
let earlyMulti = 0;
const powerGaps = [];
let fireflyInsideObstacle = 0;
let powerTooClose = 0;
let firstPowerTimes = [];

function insideObstacle(row, f) {
  for (let l = 0; l < 3; l++) {
    const t = row.lanes[l];
    if (!t) continue;
    if (row.wide && l !== 1) continue;
    const spec = row.wide ? OBSTACLE_SPECS.logWide : OBSTACLE_SPECS[t];
    const laneHit = row.wide || l === f.lane;
    if (!laneHit) continue;
    if (Math.abs(f.d - row.d) < spec.halfD + 0.25 && f.y + 0.2 > spec.minY && f.y - 0.2 < spec.maxY) return true;
  }
  return false;
}

for (let seed = 1; seed <= SEEDS; seed++) {
  const gen = new PatternGenerator(seed);
  let prev = null;
  const recentRows = [];
  const pendingFlies = [];
  let lastPowerT = null;
  for (;;) {
    const { row, fireflies, power } = gen.next();
    const t = timeAtDistance(row.d);
    if (t > RUN_SECONDS) break;
    rows++;
    templateCount[row.template] = (templateCount[row.template] || 0) + 1;
    const r1 = validateRow(row);
    const r2 = validateGap(prev, row);
    if (r1 || r2) failures.push({ seed, t: t.toFixed(2), reason: r1 || r2, row });
    if (t < CONFIG.singleLaneOnlyUntil && row.lanes.filter(Boolean).length !== 1) earlyMulti++;
    if (prev) {
      const rt = reactionTime(prev, row);
      minReaction = Math.min(minReaction, rt);
      if (t > 120) minReactionAfter120 = Math.min(minReactionAfter120, rt);
    }
    recentRows.push(row);
    if (recentRows.length > 4) recentRows.shift();
    pendingFlies.push(...fireflies);
    for (const f of pendingFlies) for (const r of recentRows) if (insideObstacle(r, f)) fireflyInsideObstacle++;
    pendingFlies.length = 0;
    if (power) {
      for (const r of recentRows) if (Math.abs(power.d - r.d) < rowHalfDepth(r) + 3) powerTooClose++;
      const pt = timeAtDistance(power.d);
      if (lastPowerT === null) firstPowerTimes.push(pt);
      else powerGaps.push(pt - lastPowerT);
      lastPowerT = pt;
    }
    prev = row;
  }
}

const result = {
  seeds: SEEDS,
  secondsPerSeed: RUN_SECONDS,
  rowsChecked: rows,
  violations: failures.length,
  earlyMultiLaneRows: earlyMulti,
  minReactionSec: +minReaction.toFixed(3),
  minReactionAfter120Sec: +minReactionAfter120.toFixed(3),
  fireflyInsideObstacle,
  powerTooClose,
  powerIntervalSec: powerGaps.length
    ? { min: +Math.min(...powerGaps).toFixed(2), max: +Math.max(...powerGaps).toFixed(2), n: powerGaps.length }
    : null,
  firstPowerSec: { min: +Math.min(...firstPowerTimes).toFixed(2), max: +Math.max(...firstPowerTimes).toFixed(2) },
  speedAt: Object.fromEntries([0, 30, 60, 120, 180, 240].map((s) => {
    // 시간 → 속도: v(t) = min(24, 12·1.1^(t/30))
    return [`${s}s`, +Math.min(CONFIG.maxSpeed, CONFIG.startSpeed * Math.pow(1.1, s / 30)).toFixed(2)];
  })),
  templates: templateCount,
  sampleFailures: failures.slice(0, 5),
};

// 속도 곡선 자기 검증: timeAtDistance의 역함수가 시간 공식과 일치하는지
const d60 = (() => { let d = 0; for (let t = 0; t < 60; t += 0.001) d += speedAtDistance(d) * 0.001; return d; })();
result.speedCurveCheck = { simulatedTimeAt60s: +timeAtDistance(d60).toFixed(3), speedAt60s: +speedAtDistance(d60).toFixed(3) };

mkdirSync('artifacts', { recursive: true });
writeFileSync('artifacts/fairness-report.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));

const ok =
  failures.length === 0 &&
  earlyMulti === 0 &&
  minReaction >= CONFIG.minReaction &&
  fireflyInsideObstacle === 0 &&
  powerTooClose === 0 &&
  (!powerGaps.length || (Math.min(...powerGaps) >= 20 - 1e-6 && Math.max(...powerGaps) <= 30 + 1e-6));
console.log(ok ? 'FAIRNESS: PASS' : 'FAIRNESS: FAIL');
process.exit(ok ? 0 : 1);
