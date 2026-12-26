// 공정성 규칙 검사: node tools/fairness-test.mjs [시드 개수]
// 실제 게임과 같은 Course 코드로 5분짜리 코스를 여러 시드로 만들고,
// 실제 속도 곡선으로 달렸을 때의 반응 시간·통로·20초 규칙·픽업 위치를 검사한다.
import { Course, speedAt, checkFairness, TUNING, ROCK, LOG, BRANCH, EMPTY } from '../js/course.js';

const seeds = Number(process.argv[2] || 300);
const DT = 1 / 120;
const DURATION = 300;
let totalRows = 0, totalIssues = 0, minReaction = Infinity, pickupIssues = 0;
const kinds = {};

for (let s = 1; s <= seeds; s++) {
  const course = new Course(s * 7919, 0);
  const rows = [], pickups = [];
  const ts = [0], ds = [0];
  let t = 0, dist = 0, nextOrb = 25;
  while (t < DURATION) {
    if (t >= nextOrb) { course.wantOrb = true; nextOrb = t + 25; }
    const out = course.update(t, dist);
    rows.push(...out.rows);
    pickups.push(...out.pickups);
    dist += speedAt(t) * DT;
    t += DT;
    ts.push(t); ds.push(dist);
  }
  const arrival = (d) => {
    if (d <= 0) return 0;
    let lo = 0, hi = ds.length - 1;
    if (d > ds[hi]) return Infinity;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ds[m] < d) lo = m; else hi = m; }
    const k = (d - ds[lo]) / (ds[hi] - ds[lo]);
    return ts[lo] + k * (ts[hi] - ts[lo]);
  };
  const reached = rows.filter((r) => r.dist < dist);
  const issues = checkFairness(reached, arrival, speedAt);
  for (let i = 1; i < reached.length; i++) {
    const p = reached[i - 1], r = reached[i];
    const re = arrival(r.dist - r.depth / 2 - TUNING.playerHalfLen) - arrival(p.dist + p.depth / 2 + TUNING.playerHalfLen);
    minReaction = Math.min(minReaction, re);
  }
  // 픽업이 바위 안이나 장애물 몸통 속에 있으면 안 됨
  for (const pk of pickups) {
    for (const r of reached) {
      if (Math.abs(pk.dist - r.dist) < r.depth / 2 + 0.3) {
        const c = r.cells[pk.lane];
        const bad = c === ROCK || (c === LOG && pk.y < 1.0) || (c === BRANCH && pk.y > 0.5);
        if (bad) { pickupIssues++; if (pickupIssues < 5) console.log('pickup issue', s, pk, r.cells); }
      }
    }
  }
  for (const r of reached) kinds[r.kind] = (kinds[r.kind] || 0) + 1;
  totalRows += reached.length;
  totalIssues += issues.length;
  if (issues.length && totalIssues < 10) console.log('seed', s, issues.slice(0, 3));
}

console.log(`시드 ${seeds}개, 장애물 줄 ${totalRows}개 검사`);
console.log(`공정성 위반: ${totalIssues}, 픽업 위치 위반: ${pickupIssues}`);
console.log(`가장 짧은 반응 시간: ${minReaction.toFixed(3)}초 (기준 ${TUNING.minReaction}초)`);
console.log('패턴 분포:', kinds);
process.exit(totalIssues + pickupIssues === 0 ? 0 : 1);
