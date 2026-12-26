// 스테이지 검증 도구 (헤드리스, 브라우저 불필요)
//   npm install && npm run verify
// 1) 구조물 안정성: 모든 블록을 깨워도 저절로 무너지지 않는지
// 2) 기준 해법: 정해진 돌 안에서 모든 깃발을 떨어뜨리는지 + 점수/별
// 수치를 조정한 뒤 다시 돌려 해법이 살아 있는지 확인하세요.
import { Sim, SETTLE, DT } from '../src/sim.js';
import { STAGES } from '../src/stages.js';

const SOLUTIONS = [
  { stage: 0, name: '정면 한 방 (보통)', shots: [{ type: 'normal', yaw: 0, elev: 40, pull: 2.0 }] },
  { stage: 1, name: '폭발 돌을 두 탑 사이에서', shots: [{ type: 'bomb', yaw: 4, elev: 40, pull: 1.7, abilityAt: -25 }] },
  { stage: 1, name: '보통 돌 두 발로 넘겨 치기', shots: [{ type: 'normal', yaw: 0, elev: 48, pull: 1.7 }, { type: 'normal', yaw: 7.8, elev: 48, pull: 1.7 }] },
  { stage: 2, name: '앞 기둥 두 개 (보통 ×2)', shots: [{ type: 'normal', yaw: 5.4, elev: 25, pull: 1.1 }, { type: 'normal', yaw: -5.4, elev: 25, pull: 1.1 }] },
  { stage: 2, name: '앞 기둥 사이 폭발', shots: [{ type: 'bomb', yaw: 0, elev: 32, pull: 1.0, abilityAt: -20.6 }] },
];

function runShot(sim, s) {
  sim.launch(s.type, s.yaw, s.elev, s.pull);
  let t = 0, used = false;
  while (t < SETTLE.maxWait) {
    if (!used && s.abilityAt !== undefined) {
      const p = sim.shot.projs.find((q) => q.alive);
      if (p && p.body.position.z <= s.abilityAt) { sim.ability(); used = true; }
    }
    sim.step(); t += DT;
    if (t > 0.6 && sim.settled) break;
  }
  if (!sim.settled) sim.forceSleep();
  return t;
}

console.log('── 안정성 (모든 블록을 깨우고 10초) ──');
for (const st of STAGES) {
  const sim = new Sim();
  sim.load(st, st.seed);
  sim.armed = true;
  for (const e of sim.entities) if (e.body.type === 1) e.body.wakeUp();
  for (let i = 0; i < 600; i++) sim.step();
  console.log(`  ${st.id}. ${st.name}: 블록 ${sim.entities.length}, 저절로 부서짐 ${sim.blockScore}점, 떨어진 깃발 ${sim.flagsDown}, 정지 ${sim.settled ? '예' : '아니오'}`);
}

console.log('── 기준 해법 ──');
let ok = true;
for (const sol of SOLUTIONS) {
  const st = STAGES[sol.stage];
  const sim = new Sim();
  sim.load(st, st.seed);
  const left = { ...st.stones };
  let times = [];
  for (const s of sol.shots) {
    if (!left[s.type]) throw new Error('돌 부족: ' + s.type);
    left[s.type]--;
    times.push(runShot(sim, s).toFixed(1) + 's');
    if (sim.allFlagsDown) break;
  }
  const remain = Object.values(left).reduce((a, b) => a + b, 0);
  const total = sim.blockScore + (sim.allFlagsDown ? remain * 1000 : 0);
  const stars = sim.allFlagsDown ? 1 + (total >= st.stars[0]) + (total >= st.stars[1]) : 0;
  if (!sim.allFlagsDown) ok = false;
  console.log(`  ${st.id}. ${sol.name}: ${sim.allFlagsDown ? '클리어' : '실패'} · 블록 ${sim.blockScore} + 보너스 ${remain * 1000} = ${total} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · 정지까지 ${times.join(', ')}`);
}
process.exit(ok ? 0 : 1);
