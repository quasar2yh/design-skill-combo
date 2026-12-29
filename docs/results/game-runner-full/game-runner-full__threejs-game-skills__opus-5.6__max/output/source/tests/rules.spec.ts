import { expect, test } from '@playwright/test';
import { FAIR, FIXED_DT, HIT, JUMP, LANE, LIVES, MOON, PLAYER_BOX, SLIDE, SPEED, laneX } from '../src/config';
import { Autopilot } from '../src/sim/autopilot';
import { RunSim } from '../src/sim/run';
import { Timeline, speedAt, stepSpeed } from '../src/sim/speed';
import { TrackGenerator, findUnfairness } from '../src/sim/track';
import type { Firefly, MoonCharm, Obstacle, Row, SimEvent } from '../src/sim/types';

/** 장애물을 전부 치운 빈 트랙. 조작과 규칙만 따로 재기 위한 것. */
function emptyRun(): RunSim {
  const sim = new RunSim(1);
  sim.rows.length = 0;
  sim.obstacles.length = 0;
  sim.fireflies.length = 0;
  sim.moons.length = 0;
  sim.addRow = () => {};
  sim.addFirefly = () => {};
  sim.addMoon = () => {};
  return sim;
}

const run = (sim: RunSim, seconds: number, each?: () => void): void => {
  const steps = Math.round(seconds / FIXED_DT);
  for (let i = 0; i < steps; i += 1) {
    sim.step();
    each?.();
  }
};

const obstacle = (partial: Partial<Obstacle>): Obstacle => ({
  id: 1,
  row: 0,
  kind: 'rock',
  lane: 1,
  span: 1,
  x: 0,
  z: 20,
  halfWidth: 1,
  halfDepth: 0.7,
  yMin: 0,
  yMax: 2.3,
  look: 0,
  resolved: false,
  brokenAt: -1,
  ...partial,
});

const types = (sim: RunSim): string[] => sim.events.map((event) => event.type);

test.describe('공정성', () => {
  test('3,000판 × 5분: 막힌 줄 없음, 0.8초 이상 간격, 처음 20초는 한 차선만', () => {
    test.setTimeout(120_000);
    let rows = 0;
    let tightest = Infinity;
    const violations: string[] = [];

    for (let seed = 1; seed <= 3000; seed += 1) {
      const generator = new TrackGenerator(seed);
      const timeline = new Timeline();
      let previous: Row | null = null;
      let now = 0;
      while (now < 300) {
        const row: Row = generator.emit({ addRow() {}, addFirefly() {}, addMoon() {} }, now);
        // 실제 게임과 같은 조건: 플레이어가 112m 앞까지 다가왔을 때 내보낸다.
        now = timeline.advanceTo(Math.max(0, row.z - 112));

        const problem = findUnfairness(row, previous);
        if (problem) violations.push(`seed ${seed} ${problem}`);

        // 생성기가 계산한 값을 믿지 않고 충돌 상자만으로 다시 잰다.
        for (const lane of [0, 1, 2]) {
          const blockers = row.obstacles.filter((o) => Math.abs(o.x - laneX(lane)) < o.halfWidth + PLAYER_BOX.halfWidth);
          const jumpable = blockers.every((o) => o.yMax < JUMP.height - 0.4);
          const slidable = blockers.every((o) => o.yMin > PLAYER_BOX.slideHeight);
          if (blockers.length === 0 || jumpable || slidable) break;
          if (lane === 2) violations.push(`seed ${seed} row ${row.index}: 충돌 상자 기준으로 막힘`);
        }
        if (previous) {
          const back = Math.max(...previous.obstacles.map((o) => o.z + o.halfDepth));
          const front = Math.min(...row.obstacles.map((o) => o.z - o.halfDepth));
          const reaction = (front - back - PLAYER_BOX.halfLength * 2) / speedAt(row.time);
          tightest = Math.min(tightest, reaction);
          if (reaction < FAIR.minReaction) violations.push(`seed ${seed} row ${row.index}: ${reaction.toFixed(3)}초`);
        }
        previous = row;
        rows += 1;
      }
    }
    console.log(`검사한 줄 ${rows.toLocaleString()}개, 가장 짧은 반응 시간 ${tightest.toFixed(3)}초, 위반 ${violations.length}건`);
    expect(violations.slice(0, 10)).toEqual([]);
    expect(rows).toBeGreaterThan(400_000);
  });

  test('달의 가호는 20~30초마다 한 번, 장애물과 겹치지 않는다', () => {
    let count = 0;
    const violations: string[] = [];
    for (let seed = 1; seed <= 400; seed += 1) {
      const generator = new TrackGenerator(seed);
      const moons: MoonCharm[] = [];
      const obstacles: Obstacle[] = [];
      let row: Row;
      do {
        row = generator.emit(
          { addRow: (r) => obstacles.push(...r.obstacles), addFirefly() {}, addMoon: (m) => moons.push(m) },
          999,
        );
      } while (row.time < 240);
      let last = 0;
      for (const moon of moons) {
        const interval = moon.time - last;
        if (interval < MOON.every[0] || interval > MOON.every[1]) violations.push(`seed ${seed}: 간격 ${interval.toFixed(2)}초`);
        last = moon.time;
        if (obstacles.some((o) => Math.abs(o.z - moon.z) < o.halfDepth + 1.5)) violations.push(`seed ${seed}: 장애물에 붙어 있음`);
        count += 1;
      }
    }
    expect(violations.slice(0, 10)).toEqual([]);
    expect(count).toBeGreaterThan(3000);
  });

  test('반딧불은 바위 속에 놓이지 않는다', () => {
    let buried = 0;
    let count = 0;
    for (let seed = 1; seed <= 400; seed += 1) {
      const generator = new TrackGenerator(seed);
      const fireflies: Firefly[] = [];
      const rocks: Obstacle[] = [];
      let row: Row;
      do {
        row = generator.emit(
          {
            addRow: (r) => rocks.push(...r.obstacles.filter((o) => o.kind === 'rock')),
            addFirefly: (f) => fireflies.push(f),
            addMoon() {},
          },
          999,
        );
      } while (row.time < 200);
      for (const f of fireflies) {
        count += 1;
        if (rocks.some((o) => Math.abs(o.z - f.z) < o.halfDepth + 0.3 && Math.abs(o.x - f.x) < o.halfWidth + 0.2)) buried += 1;
      }
    }
    expect(count).toBeGreaterThan(50_000);
    expect(buried).toBe(0);
  });

  test('자동 주행(반응 0.25초)이 3분 동안 한 번도 부딪히지 않는다 — 300판', () => {
    test.setTimeout(120_000);
    const failures: string[] = [];
    for (let seed = 1; seed <= 300; seed += 1) {
      const sim = new RunSim(seed);
      const pilot = new Autopilot(0.25, (intent) => sim.press(intent));
      while (sim.time < 180 && !sim.over) {
        // 무적으로 넘어가는 일이 없게 해서, 매 줄을 실제로 피해야 통과되도록 한다.
        sim.moonLeft = 0;
        pilot.update(sim);
        sim.step();
        for (const event of sim.events) {
          if (event.type === 'hit') failures.push(`seed ${seed} t=${sim.time.toFixed(1)} ${event.obstacle.kind}`);
        }
        sim.events.length = 0;
      }
    }
    expect(failures).toEqual([]);
  });
});

test.describe('속도', () => {
  test('12m/s에서 시작해 30초마다 10%씩, 최대 24m/s', () => {
    expect(speedAt(0)).toBe(SPEED.start);
    expect(speedAt(29.9)).toBe(12);
    expect(speedAt(35)).toBeCloseTo(13.2, 5);
    expect(speedAt(65)).toBeCloseTo(14.52, 5);
    expect(speedAt(125)).toBeCloseTo(12 * 1.1 ** 4, 5);
    expect(speedAt(600)).toBe(SPEED.max);
    expect(stepSpeed(99)).toBe(24);
    let slower = 0;
    for (let t = 0; t < 400; t += 0.05) if (speedAt(t + 0.05) < speedAt(t) - 1e-9) slower += 1;
    expect(slower).toBe(0);
  });

  test('생성기가 예측한 도착 시각이 실제 주행과 일치한다', () => {
    const sim = new RunSim(7);
    const seen = new Map<number, number>();
    let worst = 0;
    while (sim.time < 150) {
      sim.moonLeft = 1; // 끝까지 달리게 한다
      sim.step();
      for (const row of sim.rows) {
        const contact = row.z - row.halfDepth - PLAYER_BOX.halfLength;
        if (!seen.has(row.index) && sim.distance >= contact) {
          seen.set(row.index, sim.time);
          worst = Math.max(worst, Math.abs(sim.time - row.time));
        }
      }
    }
    expect(worst).toBeLessThan(0.02);
    expect(seen.size).toBeGreaterThan(60);
  });
});

test.describe('조작', () => {
  test('차선 이동: 2.5m를 0.15초에, 가장자리에서는 멈춘다', () => {
    const sim = emptyRun();
    sim.press('right');
    run(sim, LANE.moveTime / 2);
    const halfway = sim.player.x;
    run(sim, LANE.moveTime / 2);
    expect(sim.player.x).toBeCloseTo(LANE.width, 3);
    expect(halfway).toBeGreaterThan(LANE.width * 0.7); // ease-out: 절반 시간에 70% 이상
    sim.press('right');
    run(sim, 0.3);
    expect(sim.player.x).toBeCloseTo(LANE.width, 3);
    sim.press('left');
    sim.press('left');
    run(sim, 0.2);
    expect(sim.player.x).toBeCloseTo(-LANE.width, 3);
  });

  test('점프: 최고 1.6m, 체공 0.6초', () => {
    const sim = emptyRun();
    sim.press('jump');
    let apex = 0;
    let steps = 0;
    do {
      sim.step();
      steps += 1;
      apex = Math.max(apex, sim.player.y);
    } while (!sim.player.grounded);
    expect(apex).toBeCloseTo(JUMP.height, 2);
    expect(steps * FIXED_DT).toBeCloseTo(JUMP.airTime, 2);
  });

  test('점프 입력 버퍼: 착지 120ms 안이면 실행, 그보다 이르면 무시', () => {
    const jumps = (pressBeforeLanding: number): number => {
      const sim = emptyRun();
      sim.press('jump');
      run(sim, JUMP.airTime - pressBeforeLanding);
      expect(sim.player.grounded).toBe(false);
      sim.press('jump');
      run(sim, pressBeforeLanding + 0.05);
      return types(sim).filter((type) => type === 'jump').length;
    };
    expect(jumps(0.1)).toBe(2);
    expect(jumps(0.118)).toBe(2);
    expect(jumps(0.135)).toBe(1);
    expect(jumps(0.3)).toBe(1);
  });

  test('슬라이드: 0.7초, 공중에서는 빠르게 내려와 이어서 슬라이드', () => {
    const sim = emptyRun();
    sim.press('slide');
    run(sim, SLIDE.duration - 0.02);
    expect(sim.player.sliding).toBe(true);
    run(sim, 0.04);
    expect(sim.player.sliding).toBe(false);

    sim.press('jump');
    run(sim, 0.3);
    expect(sim.player.y).toBeGreaterThan(1.5);
    sim.press('slide');
    let fall = 0;
    while (!sim.player.grounded) {
      sim.step();
      fall += FIXED_DT;
    }
    expect(fall).toBeLessThan(0.08);
    expect(sim.player.sliding).toBe(true);
    expect(sim.player.slideLeft).toBeCloseTo(SLIDE.duration, 1);
  });
});

test.describe('규칙', () => {
  test('부딪히면 목숨 1개, 1.5초 무적, 3번이면 게임 오버', () => {
    const sim = emptyRun();
    sim.obstacles.push(obstacle({ id: 1, z: 6 }), obstacle({ id: 2, z: 16 }), obstacle({ id: 3, z: 40 }), obstacle({ id: 4, z: 70 }));
    run(sim, 0.6);
    expect(sim.lives).toBe(LIVES - 1);
    expect(sim.hurtLeft).toBeGreaterThan(1.2);
    run(sim, 1); // 두 번째 장애물은 무적 시간 안이라 통과
    expect(sim.lives).toBe(LIVES - 1);
    run(sim, HIT.invincible);
    expect(sim.hurtLeft).toBe(0);
    run(sim, 1);
    expect(sim.lives).toBe(LIVES - 2);
    run(sim, 3);
    expect(sim.lives).toBe(0);
    expect(sim.over).toBe(true);
    const frozen = sim.score;
    run(sim, 1);
    expect(sim.score).toBe(frozen);
  });

  test('점수: 1m당 1점, 반딧불 10점 × 콤보(최대 3배), 1초가 지나면 초기화', () => {
    const sim = emptyRun();
    for (const [id, z] of [3, 6, 9, 12, 15].entries()) sim.fireflies.push({ id, x: 0, y: 0.7, z, taken: false });
    sim.fireflies.push({ id: 9, x: 0, y: 0.7, z: 40, taken: false });
    run(sim, 1.5);
    expect(sim.fireflyScore).toBe(10 + 20 + 30 + 30 + 30);
    run(sim, 0.9);
    expect(sim.streak).toBe(0);
    expect(types(sim)).toContain('comboEnd');
    run(sim, 1);
    expect(sim.fireflyScore).toBe(130);
    expect(sim.score).toBe(Math.floor(sim.distance) + 130);
  });

  test('달의 가호: 5초 무적, 끝나기 1초 전에 알림, 부딪혀도 목숨이 줄지 않는다', () => {
    const sim = emptyRun();
    sim.moons.push({ id: 1, x: 0, y: 1, z: 3, time: 0, taken: false });
    sim.obstacles.push(obstacle({ z: 30 }));
    const timeline: Array<{ type: SimEvent['type']; at: number }> = [];
    run(sim, 7, () => {
      for (const event of sim.events) timeline.push({ type: event.type, at: sim.time });
      sim.events.length = 0;
    });
    const at = (type: SimEvent['type']): number => timeline.find((entry) => entry.type === type)?.at ?? NaN;
    expect(at('moonEnd') - at('moonStart')).toBeCloseTo(MOON.duration, 1);
    expect(at('moonEnd') - at('moonWarn')).toBeCloseTo(MOON.warn, 1);
    expect(timeline.some((entry) => entry.type === 'smash')).toBe(true);
    expect(sim.lives).toBe(LIVES);
  });
});
