// 공정성 규칙 검증: node tests/fairness.test.mjs
// 실제 게임과 같은 속도 곡선으로 여러 판을 시뮬레이션하고 모든 장애물 줄을 검사한다.
import { CFG, speedAt } from '../js/config.js';
import { Spawner, rowPassable, edgeGap } from '../js/spawner.js';

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RUNS = 300;
const DURATION = 330; // s (최고 속도 구간까지 포함)
const DT = 1 / 60;
let rowsChecked = 0, failures = 0, minReaction = Infinity, powerCount = 0;
const powerGaps = [];
const out = { rows: [], flies: [], powers: [] };

for (let run = 0; run < RUNS; run++) {
  const sp = new Spawner(mulberry32(run + 1));
  let D = 0, t = 0;
  const rows = [];
  const arrival = new Map(); // row → 도달 시각
  let lastPowerT = 0;
  while (t < DURATION) {
    const v = speedAt(t);
    sp.update(D, t, v, out);
    for (const r of out.rows) rows.push(r);
    for (const p of out.powers) {
      powerCount++;
      const at = t + (p.d - D) / v;
      if (lastPowerT) powerGaps.push(at - lastPowerT);
      lastPowerT = at;
    }
    D += v * DT; t += DT;
    for (const r of rows) if (!arrival.has(r) && D >= r.d - r.depth / 2) arrival.set(r, t);
  }
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!arrival.has(r)) continue;
    rowsChecked++;
    const ta = arrival.get(r);
    if (!rowPassable(r.cells)) { failures++; console.error('막힌 줄', run, r); }
    const multi = r.cells.filter(Boolean).length > 1 || r.full;
    if (ta < CFG.singleOnlyUntil && multi) { failures++; console.error('20초 전 조합 장애물', run, ta.toFixed(2), r.pattern); }
    if (i > 0) {
      const p = rows[i - 1];
      const gap = edgeGap(p, r);
      const reaction = gap / speedAt(ta); // 도달 시점 속도(구간 내 최대 속도) 기준
      minReaction = Math.min(minReaction, reaction);
      if (reaction < CFG.minReactionTime - 1e-6) { failures++; console.error('반응 시간 부족', run, reaction.toFixed(3), p.pattern, '→', r.pattern); }
    }
  }
}

const pMin = Math.min(...powerGaps), pMax = Math.max(...powerGaps);
console.log(`검사한 줄: ${rowsChecked}, 위반: ${failures}, 최소 반응 시간: ${minReaction.toFixed(3)}s`);
console.log(`파워업 ${powerCount}개, 등장 간격(예상) ${pMin.toFixed(1)}–${pMax.toFixed(1)}s`);
if (failures > 0) process.exit(1);
console.log('공정성 테스트 통과');
