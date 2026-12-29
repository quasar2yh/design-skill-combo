import { laneX } from '../config';
import { isPassable } from './track';
import type { Intent, Row } from './types';
import type { RunSim } from './run';

/**
 * 테스트용 자동 주행. 사람처럼 "보고 → 반응 시간 뒤에 → 누른다".
 * 규칙을 우회하지 않고 플레이어와 똑같은 네 가지 입력만 쓴다.
 */
export class Autopilot {
  private decidedRow = -1;
  private targetLane = 1;
  private readyAt = 0;
  private actedRow = -1;

  constructor(
    /** 앞줄을 벗어난 뒤 다음 줄에 손이 움직이기까지 걸리는 시간(초) */
    private readonly reactionTime: number,
    private readonly press: (intent: Intent) => void,
  ) {}

  update(sim: RunSim): void {
    const row = this.nextRow(sim);
    if (!row) return;
    const player = sim.player;
    if (row.index !== this.decidedRow) {
      this.decidedRow = row.index;
      this.readyAt = sim.time + this.reactionTime;
      this.targetLane = this.chooseLane(row, player.lane);
    }
    if (sim.time < this.readyAt) return;

    if (player.lane !== this.targetLane) {
      this.press(this.targetLane > player.lane ? 'right' : 'left');
      return;
    }
    const cell = row.cells[this.targetLane];
    if (cell === 'free' || this.actedRow === row.index) return;
    if (Math.abs(player.x - laneX(player.lane)) > 0.4) return;

    const until = (row.z - sim.distance) / sim.speed;
    if (cell === 'log' && player.grounded && until < 0.3) {
      this.press('jump');
      this.actedRow = row.index;
    } else if (cell === 'branch' && until < 0.32) {
      this.press('slide');
      this.actedRow = row.index;
    }
  }

  private nextRow(sim: RunSim): Row | null {
    for (const row of sim.rows) if (row.z + row.halfDepth + 0.4 > sim.distance) return row;
    return null;
  }

  private chooseLane(row: Row, from: number): number {
    let best = from;
    let bestCost = Infinity;
    for (let lane = 0; lane < 3; lane += 1) {
      if (!isPassable(row.cells[lane])) continue;
      const cost = Math.abs(lane - from) * 2 + (row.cells[lane] === 'free' ? 0 : 1);
      if (cost < bestCost) {
        bestCost = cost;
        best = lane;
      }
    }
    return best;
  }
}
