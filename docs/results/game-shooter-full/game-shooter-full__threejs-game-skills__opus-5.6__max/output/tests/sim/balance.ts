/**
 * 밸런스 측정: 같은 게임 규칙(src/sim)을 화면 없이 빠르게 돌려 웨이브 시간·승률·보스전 길이를 잰다.
 *   npm run balance            모든 실력 × 60판
 *   npm run balance -- 200     판 수 지정
 */
import { createRng } from '../../src/sim/rng.ts';
import { BOSS_WAVE, Sim } from '../../src/sim/sim.ts';
import { createBot, pickUpgrade, SKILLS } from './bot.ts';

const RUNS = Number(process.argv[2] ?? 60);
const DT = 1 / 60;

interface Result {
  won: boolean;
  time: number;
  reached: number;
  waveTime: number[];
  hpAt: number[];
  accuracy: number;
  score: number;
  bossTime: number;
  bossOpenShare: number;
  stuck: boolean;
}

function play(seed: number, skillKey: string): Result {
  const sim = new Sim();
  const rng = createRng(seed * 7919 + 13);
  const bot = createBot(SKILLS[skillKey], rng);
  sim.start(seed);
  const waveTime = new Array<number>(BOSS_WAVE + 1).fill(0);
  const hpAt = new Array<number>(BOSS_WAVE + 1).fill(-1);
  hpAt[0] = sim.player.hp;
  let open = 0;
  let bossFrames = 0;
  let guard = 0;
  while (sim.phase !== 'won' && sim.phase !== 'dead' && guard < 60 * 600) {
    guard += 1;
    if (sim.phase === 'choose') {
      sim.choose(pickUpgrade(sim, rng));
      hpAt[sim.wave] = sim.player.hp;
      continue;
    }
    sim.step(DT, bot(sim, DT));
    if (sim.phase === 'fight' || sim.phase === 'intro') waveTime[sim.wave] += DT;
    if (sim.boss.active) {
      bossFrames += 1;
      if (sim.boss.open) open += 1;
    }
  }
  return {
    won: sim.phase === 'won',
    time: sim.run.time,
    reached: sim.wave,
    waveTime,
    hpAt,
    accuracy: sim.accuracy,
    score: sim.run.score,
    bossTime: waveTime[BOSS_WAVE],
    bossOpenShare: bossFrames ? open / bossFrames : 0,
    stuck: guard >= 60 * 600,
  };
}

const avg = (list: number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const pct = (v: number) => `${Math.round(v * 100)}%`;

for (const key of Object.keys(SKILLS)) {
  const results: Result[] = [];
  for (let i = 0; i < RUNS; i += 1) results.push(play(1000 + i, key));
  const wins = results.filter((r) => r.won);
  console.log(`\n■ ${SKILLS[key].name} (${RUNS}판)`);
  console.log(`  승률 ${pct(wins.length / RUNS)}  평균 도달 웨이브 ${avg(results.map((r) => r.reached + 1)).toFixed(1)}  멈춘 판 ${results.filter((r) => r.stuck).length}`);
  const waves: string[] = [];
  for (let w = 0; w <= BOSS_WAVE; w += 1) {
    const reached = results.filter((r) => r.reached > w || (r.reached === w && r.won));
    const hp = results.filter((r) => r.hpAt[w] >= 0).map((r) => r.hpAt[w]);
    const died = results.filter((r) => r.reached === w && !r.won).length;
    waves.push(`${w === BOSS_WAVE ? '보스' : `W${w + 1}`} ${avg(reached.map((r) => r.waveTime[w])).toFixed(0)}초(체력 ${avg(hp).toFixed(1)}, 사망 ${died})`);
  }
  console.log(`  ${waves.join('  ')}`);
  console.log(`  승리 시 시간 ${avg(wins.map((r) => r.time)).toFixed(0)}초  명중률 ${pct(avg(results.map((r) => r.accuracy)))}  점수 ${Math.round(avg(results.map((r) => r.score)))}  보스 장갑 열림 ${pct(avg(results.filter((r) => r.reached === BOSS_WAVE).map((r) => r.bossOpenShare)))}`);
}
