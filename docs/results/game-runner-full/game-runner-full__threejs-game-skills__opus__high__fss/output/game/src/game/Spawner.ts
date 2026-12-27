// Pure (three.js-free) obstacle/pickup generator with a built-in fairness
// validator. Imported directly by tests/fairness.spec.ts.
import {
  FIRST_OBSTACLE_TIME,
  FOX_HALF_DEPTH,
  LANE_CHANGE_TIME,
  MIN_REACTION_TIME,
  POWER_MAX_INTERVAL,
  POWER_MIN_INTERVAL,
  SINGLE_LANE_ONLY_UNTIL,
} from './config';
import { distanceAt, timeAtDistance } from './difficulty';
import { createSeededRandom } from '../utils/random';

export type Cell = 'none' | 'log' | 'branch' | 'rock';
export type LaneAction = 'run' | 'jump' | 'slide' | 'blocked';
export type PatternName = 'single' | 'rock2' | 'wideLog' | 'mix2' | 'mix3' | 'branchWall';

export interface ObstacleRow {
  id: number;
  /** Absolute distance (m) of the row's front edge (the edge the fox meets first). */
  d: number;
  depth: number;
  cells: [Cell, Cell, Cell];
  wideLog: boolean;
  pattern: PatternName;
  /** Run time when the fox's nose reaches the row. */
  arrivalTime: number;
  /** Time between the fox clearing the previous row and reaching this one. */
  reactionTime: number;
}

export interface PickupSpawn {
  kind: 'firefly' | 'power';
  d: number;
  lane: number; // 0..2
  y: number;
}

export const CELL_DEPTH: Record<Cell, number> = {
  none: 0,
  log: 0.9,
  branch: 0.7,
  rock: 1.6,
};
export const WIDE_LOG_DEPTH = 0.95;

/** The first three rows each teach one verb (log → branch → rock), middle lane. */
export const INTRO_LESSONS: Cell[] = ['log', 'branch', 'rock'];

export function laneAction(row: ObstacleRow, lane: number): LaneAction {
  if (row.wideLog) return 'jump';
  switch (row.cells[lane]) {
    case 'log':
      return 'jump';
    case 'branch':
      return 'slide';
    case 'rock':
      return 'blocked';
    default:
      return 'run';
  }
}

export function passableLanes(row: ObstacleRow): number[] {
  const lanes: number[] = [];
  for (let lane = 0; lane < 3; lane += 1) {
    if (laneAction(row, lane) !== 'blocked') lanes.push(lane);
  }
  return lanes;
}

export function occupiedCells(row: ObstacleRow): number {
  if (row.wideLog) return 3;
  return row.cells.filter((cell) => cell !== 'none').length;
}

/** Time the fox needs between two rows when it must also switch lanes. */
function laneSwitchTime(fromLanes: number[], toLanes: number[]): number {
  // Worst case over every lane the player might legitimately be in.
  let worst = 0;
  for (const from of fromLanes) {
    let best = Infinity;
    for (const to of toLanes) best = Math.min(best, Math.abs(from - to) * LANE_CHANGE_TIME);
    worst = Math.max(worst, best);
  }
  return worst;
}

/**
 * Independent fairness check (spec): a passable lane always exists, consecutive
 * rows leave ≥ 0.8 s of reaction time at the real arrival speed, only
 * single-lane obstacles in the first 20 s, and lane switches fit inside the gap.
 */
export function validateRow(prev: ObstacleRow | null, row: ObstacleRow): string[] {
  const problems: string[] = [];
  const passable = passableLanes(row);
  if (passable.length === 0) problems.push(`row ${row.id}: no passable lane`);
  const rocks = row.cells.filter((cell) => cell === 'rock').length;
  if (rocks > 2) problems.push(`row ${row.id}: ${rocks} rocks`);
  if (row.wideLog && row.cells.some((cell) => cell !== 'none')) {
    problems.push(`row ${row.id}: wide log mixed with cells`);
  }
  const arrival = timeAtDistance(row.d - FOX_HALF_DEPTH);
  if (arrival < SINGLE_LANE_ONLY_UNTIL && occupiedCells(row) !== 1) {
    problems.push(`row ${row.id}: multi-lane obstacle at t=${arrival.toFixed(2)}s`);
  }
  if (prev) {
    const cleared = timeAtDistance(prev.d + prev.depth + FOX_HALF_DEPTH);
    const reaction = arrival - cleared;
    if (reaction < MIN_REACTION_TIME - 1e-6) {
      problems.push(`row ${row.id}: reaction ${reaction.toFixed(3)}s < ${MIN_REACTION_TIME}s`);
    }
    const switchTime = laneSwitchTime(passableLanes(prev), passable);
    if (switchTime > reaction - 0.25) {
      problems.push(`row ${row.id}: lane switch ${switchTime.toFixed(2)}s does not fit`);
    }
  }
  return problems;
}

export interface SpawnerStats {
  rows: number;
  violations: number;
  minReaction: number;
  patterns: Record<PatternName, number>;
  fireflies: number;
  powers: number;
  firstMultiLaneTime: number;
  violationLog: string[];
}

export interface SpawnOutput {
  rows: ObstacleRow[];
  pickups: PickupSpawn[];
}

type Weighted<T> = Array<[T, number]>;

const PHASE_WEIGHTS: Array<Weighted<PatternName>> = [
  [['single', 1]],
  [
    ['single', 0.45],
    ['rock2', 0.2],
    ['wideLog', 0.13],
    ['mix2', 0.22],
  ],
  [
    ['single', 0.14],
    ['rock2', 0.2],
    ['wideLog', 0.12],
    ['mix2', 0.26],
    ['mix3', 0.2],
    ['branchWall', 0.08],
  ],
  [
    ['single', 0.05],
    ['rock2', 0.2],
    ['wideLog', 0.12],
    ['mix2', 0.25],
    ['mix3', 0.3],
    ['branchWall', 0.08],
  ],
];

// Reaction-time curve (seconds between rows) vs. arrival time: generous for the
// first minute, near the 0.8 s floor after ~3 minutes (pass-2 tuning from bot playtests).
const GAP_CURVE: Array<[number, number]> = [
  [0, 2.25],
  [20, 2.0],
  [40, 1.65],
  [60, 1.38],
  [90, 1.15],
  [120, 1.0],
  [150, 0.92],
  [180, 0.86],
];

export function gapSecondsAt(time: number): number {
  if (time <= GAP_CURVE[0][0]) return GAP_CURVE[0][1];
  for (let i = 1; i < GAP_CURVE.length; i += 1) {
    const [t1, g1] = GAP_CURVE[i];
    if (time <= t1) {
      const [t0, g0] = GAP_CURVE[i - 1];
      return g0 + ((g1 - g0) * (time - t0)) / (t1 - t0);
    }
  }
  return GAP_CURVE[GAP_CURVE.length - 1][1];
}

export class Spawner {
  private rng: () => number;
  private prev: ObstacleRow | null = null;
  private nextId = 1;
  private rowsUntilRest = 6;
  private nextPowerTime = 25;
  private introPlaced = false;
  stats: SpawnerStats = Spawner.emptyStats();

  constructor(seed = 1) {
    this.rng = createSeededRandom(seed);
    this.reset(seed);
  }

  static emptyStats(): SpawnerStats {
    return {
      rows: 0,
      violations: 0,
      minReaction: Infinity,
      patterns: { single: 0, rock2: 0, wideLog: 0, mix2: 0, mix3: 0, branchWall: 0 },
      fireflies: 0,
      powers: 0,
      firstMultiLaneTime: Infinity,
      violationLog: [],
    };
  }

  reset(seed: number): void {
    this.rng = createSeededRandom(seed);
    this.prev = null;
    this.nextId = 1;
    this.rowsUntilRest = 6 + Math.floor(this.rng() * 3);
    this.nextPowerTime = POWER_MIN_INTERVAL + this.rng() * (POWER_MAX_INTERVAL - POWER_MIN_INTERVAL);
    this.introPlaced = false;
    this.stats = Spawner.emptyStats();
  }

  /** Generate every row whose front edge lies before `limitDistance`. */
  update(limitDistance: number, out: SpawnOutput): void {
    if (!this.introPlaced) {
      this.introPlaced = true;
      // Teaching trail: fireflies down the middle lane during the safe intro.
      const firstFront = distanceAt(FIRST_OBSTACLE_TIME);
      for (let d = 10; d < firstFront - 6; d += 2.4) this.pushFirefly(out, d, 1, 0.6);
    }
    for (let guard = 0; guard < 64; guard += 1) {
      const nextFront = this.peekNextFront();
      if (nextFront >= limitDistance) return;
      this.generateRow(nextFront, out);
    }
  }

  private peekNextFront(): number {
    if (!this.prev) return distanceAt(FIRST_OBSTACLE_TIME) + FOX_HALF_DEPTH;
    return this.pendingFront;
  }

  private pendingFront = 0;

  private generateRow(front: number, out: SpawnOutput): void {
    const arrival = timeAtDistance(front - FOX_HALF_DEPTH);
    const phase = arrival < SINGLE_LANE_ONLY_UNTIL ? 0 : arrival < 60 ? 1 : arrival < 120 ? 2 : 3;

    let row: ObstacleRow | null = null;
    let problems: string[] = [];
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const pattern = attempt < 10 ? this.pick(PHASE_WEIGHTS[phase]) : 'single';
      const candidate = this.buildRow(pattern, front, arrival);
      problems = validateRow(this.prev, candidate);
      if (problems.length === 0) {
        row = candidate;
        break;
      }
    }
    if (!row) {
      // Should be unreachable; record it so tests and diagnostics flag it.
      row = this.buildRow('single', front, arrival);
      this.stats.violations += problems.length;
      this.stats.violationLog.push(...problems);
    }

    this.placePickups(row, out);

    this.stats.rows += 1;
    this.stats.patterns[row.pattern] += 1;
    if (this.prev) this.stats.minReaction = Math.min(this.stats.minReaction, row.reactionTime);
    if (occupiedCells(row) > 1) {
      this.stats.firstMultiLaneTime = Math.min(this.stats.firstMultiLaneTime, row.arrivalTime);
    }
    out.rows.push(row);
    this.prev = row;
    this.nextId += 1;

    // Schedule the next row from the exact time the fox clears this one.
    const cleared = timeAtDistance(row.d + row.depth + FOX_HALF_DEPTH);
    const jitter = this.rng() * (phase === 0 ? 0.35 : phase === 1 ? 0.28 : phase === 2 ? 0.18 : 0.14);
    let reaction = Math.max(MIN_REACTION_TIME + 0.02, gapSecondsAt(cleared) + jitter);
    this.rowsUntilRest -= 1;
    this.restPending = false;
    if (this.rowsUntilRest <= 0) {
      // Compression → release: a breathing gap filled with fireflies.
      reaction += phase === 3 ? 1.1 : 1.3;
      this.rowsUntilRest = (phase === 3 ? 8 : 6) + Math.floor(this.rng() * 3);
      this.restPending = true;
    }
    this.pendingFront = distanceAt(cleared + reaction) + FOX_HALF_DEPTH;
  }

  private restPending = false;

  private buildRow(pattern: PatternName, front: number, arrival: number): ObstacleRow {
    const cells: [Cell, Cell, Cell] = ['none', 'none', 'none'];
    let wideLog = false;
    const r = () => this.rng();
    const lane = () => Math.floor(r() * 3);
    // Mid/late game: the open lane often swings away from the last row's
    // open lanes, so reading must turn into lane changes (zig-zag).
    const zig = arrival < 60 ? 0 : arrival < 120 ? 0.3 : 0.5;
    const freeLane = (): number => {
      if (!this.prev || r() >= zig) return lane();
      const prevRun = passableLanes(this.prev);
      let best = lane();
      let bestDist = -1;
      for (let l = 0; l < 3; l += 1) {
        const dist = Math.min(...prevRun.map((p) => Math.abs(p - l)));
        if (dist > bestDist) {
          bestDist = dist;
          best = l;
        }
      }
      return best;
    };
    const nonRock = (): Cell => (r() < 0.55 ? 'log' : 'branch');
    switch (pattern) {
      case 'single': {
        if (this.nextId <= INTRO_LESSONS.length) {
          // Tutorial beats: jump → slide → dodge, each in the starting lane.
          cells[1] = INTRO_LESSONS[this.nextId - 1];
          break;
        }
        const roll = r();
        const type: Cell = roll < 0.36 ? 'log' : roll < 0.66 ? 'branch' : 'rock';
        let l = lane();
        // Avoid repeating the exact same single obstacle back to back.
        if (this.prev && this.prev.pattern === 'single' && this.prev.cells[l] === type) {
          l = (l + 1 + Math.floor(r() * 2)) % 3;
        }
        cells[l] = type;
        break;
      }
      case 'rock2': {
        const free = freeLane();
        for (let i = 0; i < 3; i += 1) if (i !== free) cells[i] = 'rock';
        break;
      }
      case 'wideLog':
        wideLog = true;
        break;
      case 'mix2': {
        const free = freeLane();
        const others = [0, 1, 2].filter((i) => i !== free);
        cells[others[0]] = r() < 0.5 ? 'rock' : nonRock();
        cells[others[1]] = cells[others[0]] === 'rock' ? nonRock() : r() < 0.5 ? 'rock' : nonRock();
        break;
      }
      case 'mix3': {
        const rocks = r() < 0.6 ? 2 : 1;
        const order = [0, 1, 2].sort(() => r() - 0.5);
        for (let i = 0; i < 3; i += 1) cells[order[i]] = i < rocks ? 'rock' : nonRock();
        break;
      }
      case 'branchWall':
        cells[0] = 'branch';
        cells[1] = 'branch';
        cells[2] = 'branch';
        break;
    }
    let depth = wideLog ? WIDE_LOG_DEPTH : 0;
    for (const cell of cells) depth = Math.max(depth, CELL_DEPTH[cell]);
    const reactionTime = this.prev
      ? arrival - timeAtDistance(this.prev.d + this.prev.depth + FOX_HALF_DEPTH)
      : Infinity;
    return {
      id: this.nextId,
      d: front,
      depth,
      cells,
      wideLog,
      pattern,
      arrivalTime: arrival,
      reactionTime,
    };
  }

  private placePickups(row: ObstacleRow, out: SpawnOutput): void {
    const passable = passableLanes(row);
    const gapStart = this.prev ? this.prev.d + this.prev.depth + 2.0 : row.d - 14;
    const gapEnd = row.d - 1.6;

    // Trail lane: always a lane that is passable in the row ahead (guidance).
    const actionLanes = passable.filter((l) => laneAction(row, l) !== 'run');
    const runLanes = passable.filter((l) => laneAction(row, l) === 'run');
    let trailLane: number;
    if (actionLanes.length > 0 && (runLanes.length === 0 || this.rng() < 0.55)) {
      trailLane = actionLanes[Math.floor(this.rng() * actionLanes.length)];
    } else {
      trailLane = runLanes[Math.floor(this.rng() * runLanes.length)];
    }

    const isIntro = row.arrivalTime < SINGLE_LANE_ONLY_UNTIL;
    const wantTrail = isIntro || this.restBefore || this.rng() < 0.6;
    if (wantTrail && gapEnd - gapStart > 3) {
      const maxCount = this.restBefore ? 10 : 6;
      const spacing = 2.4;
      const count = Math.min(maxCount, Math.floor((gapEnd - gapStart) / spacing) + 1);
      for (let i = 0; i < count; i += 1) {
        this.pushFirefly(out, gapEnd - i * spacing, trailLane, 0.6);
      }
      const action = laneAction(row, trailLane);
      if (action === 'jump') {
        // Arc that a well-timed jump sweeps through.
        this.pushFirefly(out, row.d - 0.9, trailLane, 1.45);
        this.pushFirefly(out, row.d + row.depth * 0.5, trailLane, 1.95);
        this.pushFirefly(out, row.d + row.depth + 0.9, trailLane, 1.45);
      } else if (action === 'slide') {
        this.pushFirefly(out, row.d + 0.05, trailLane, 0.38);
        this.pushFirefly(out, row.d + row.depth - 0.05, trailLane, 0.38);
      } else {
        this.pushFirefly(out, row.d + 0.4, trailLane, 0.6);
      }
    }

    // Moon blessing power-up every 20–30 s, in a safe lane.
    // Placed at the scheduled time itself (clamped into this gap) so the
    // interval stays inside the 20–30 s spec window.
    const lo = gapStart + 1;
    const hi = gapEnd - 1;
    if (this.prev && hi > lo && timeAtDistance(hi) >= this.nextPowerTime) {
      const d = Math.min(hi, Math.max(lo, distanceAt(this.nextPowerTime)));
      const choices = passable.filter((l) => l !== trailLane);
      const lane = choices.length > 0 ? choices[Math.floor(this.rng() * choices.length)] : trailLane;
      out.pickups.push({ kind: 'power', d, lane, y: 0.9 });
      this.stats.powers += 1;
      this.nextPowerTime = timeAtDistance(d) + POWER_MIN_INTERVAL + this.rng() * (POWER_MAX_INTERVAL - POWER_MIN_INTERVAL);
    }
  }

  /** True while generating the row that follows a rest gap. */
  private get restBefore(): boolean {
    return this.restPending;
  }

  private pushFirefly(out: SpawnOutput, d: number, lane: number, y: number): void {
    out.pickups.push({ kind: 'firefly', d, lane, y });
    this.stats.fireflies += 1;
  }

  private pick<T>(weights: Weighted<T>): T {
    let total = 0;
    for (const [, w] of weights) total += w;
    let roll = this.rng() * total;
    for (const [value, w] of weights) {
      roll -= w;
      if (roll <= 0) return value;
    }
    return weights[weights.length - 1][0];
  }
}
