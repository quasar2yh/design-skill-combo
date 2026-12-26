// 공정성 규칙 자동 검증: node tests/fairness.test.mjs
// 게임과 같은 Spawner·speedAt 를 사용해 여러 시드로 4분씩 시뮬레이션하고,
// 실제 도착 시각(적분된 거리)으로 규칙을 검사한다.
import { CFG, OB, WIDE_HX, laneX, speedAt } from '../src/config.js';
import { Spawner, isRowFair, isSingle } from '../src/spawner.js';
import { makeRng } from '../src/rng.js';

const SEEDS = 300, DURATION = 240, DT = 1 / 120;
const pz = CFG.player.halfZ;
let fails = 0, rowsChecked = 0, minReactionSeen = Infinity, powerCount = 0;
const powerGaps = [];
const fail = (seed, msg) => { if (fails++ < 20) console.error(`[seed ${seed}] ${msg}`); };

for (let seed = 1; seed <= SEEDS; seed++) {
  const sp = new Spawner(makeRng(seed));
  const rows = [], ffs = [], pus = [];
  const trace = []; // [t, dist]
  let t = 0, dist = 0;
  while (t < DURATION) {
    const o = sp.generate({ t, dist });
    rows.push(...o.rows); ffs.push(...o.fireflies); pus.push(...o.powerups);
    trace.push([t, dist]);
    // 게임과 동일하게 위치를 적분 (구간 평균 대신 시작 속도 → 실제 게임 루프와 같은 방식)
    dist += speedAt(t) * DT;
    t += DT;
  }
  const tAt = (s) => { // 선형 탐색 대신 이분 탐색
    let lo = 0, hi = trace.length - 1;
    if (s > trace[hi][1]) return Infinity;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (trace[m][1] < s) lo = m; else hi = m; }
    const [t0, d0] = trace[lo], [t1, d1] = trace[hi];
    return t0 + (t1 - t0) * ((s - d0) / Math.max(1e-9, d1 - d0));
  };

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const arrive = tAt(r.s - r.hd - pz);
    if (arrive > DURATION) break;
    rowsChecked++;
    if (!isRowFair(r)) fail(seed, `불공정한 줄 #${r.id} ${JSON.stringify(r.cells)} wide=${r.wide}`);
    if (arrive < CFG.singleLaneUntil && !isSingle(r)) fail(seed, `20초 전 여러 차선 장애물 #${r.id} t=${arrive.toFixed(2)}`);
    if (i > 0) {
      const a = rows[i - 1];
      const react = arrive - tAt(a.s + a.hd + pz);
      minReactionSeen = Math.min(minReactionSeen, react);
      if (react < CFG.minReaction - 1e-3) fail(seed, `반응 시간 ${react.toFixed(3)}s < 0.8 (#${a.id}→#${r.id})`);
    }
    // 길 차선은 반드시 통과 가능
    const pt = r.wide || r.cells[r.path];
    if (!(pt === null || pt === 'log' || pt === 'branch')) fail(seed, `길 차선이 막힘 #${r.id}`);
  }

  // 반딧불 · 파워업이 바위 속에 있지 않아야 함
  const inside = (p, pad) => rows.some((r) => {
    if (Math.abs(p.s - r.s) > (r.wide ? OB[r.wide].hd : r.hd) + pad) return false;
    if (r.wide) return r.wide === 'log' ? p.y < OB.log.y1 + 0.1 : (p.y > OB.branch.y0 - 0.1);
    return r.cells.some((c, li) => c && Math.abs(p.x - laneX(li)) < OB[c].hx + 0.1 &&
      p.y > OB[c].y0 - 0.1 && p.y < OB[c].y1 + 0.1);
  });
  for (const f of ffs) if (inside(f, 0.25)) { fail(seed, `반딧불이 장애물 속 s=${f.s.toFixed(1)} x=${f.x}`); break; }
  for (const p of pus) if (inside(p, 0.6)) fail(seed, `파워업이 장애물 속 s=${p.s.toFixed(1)}`);

  // 파워업 간격 (실제 도착 시각 기준)
  const pt = pus.map((p) => tAt(p.s)).filter((x) => x < DURATION);
  powerCount += pt.length;
  if (pt.length && (pt[0] < CFG.powerMin - 2 || pt[0] > CFG.powerMax + 4)) fail(seed, `첫 파워업 시각 ${pt[0].toFixed(1)}`);
  for (let i = 1; i < pt.length; i++) {
    const g = pt[i] - pt[i - 1];
    powerGaps.push(g);
    if (g < CFG.powerMin - 2 || g > CFG.powerMax + 4) fail(seed, `파워업 간격 ${g.toFixed(1)}s`);
  }
}

const avg = powerGaps.reduce((a, b) => a + b, 0) / Math.max(1, powerGaps.length);
console.log(`시드 ${SEEDS}개 · 줄 ${rowsChecked}개 검사 · 최소 반응 시간 ${minReactionSeen.toFixed(3)}s`);
console.log(`파워업 ${powerCount}개 · 간격 ${Math.min(...powerGaps).toFixed(1)}–${Math.max(...powerGaps).toFixed(1)}s (평균 ${avg.toFixed(1)}s)`);
console.log(`속도: 0s ${speedAt(0).toFixed(1)} · 60s ${speedAt(60).toFixed(1)} · 120s ${speedAt(120).toFixed(1)} · 180s ${speedAt(180).toFixed(1)} m/s`);
if (fails) { console.error(`실패 ${fails}건`); process.exit(1); }
console.log('통과: 공정성 규칙 위반 없음');
void WIDE_HX;
