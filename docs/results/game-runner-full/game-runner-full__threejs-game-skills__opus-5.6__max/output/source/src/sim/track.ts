import {
  FAIR,
  GRAVITY,
  JUMP,
  JUMP_VELOCITY,
  LANE,
  MOON,
  OBSTACLE_BOX,
  PLAYER_BOX,
  laneX,
} from '../config';
import { createRng, pick, pickWeighted, range, type Rng } from './rng';
import { Timeline, speedAt } from './speed';
import type { Cell, Firefly, MoonCharm, Obstacle, Row } from './types';

/** 생성기가 만든 물체를 받아 가는 쪽(시뮬레이션 또는 테스트) */
export interface TrackSink {
  addRow(row: Row): void;
  addFirefly(firefly: Firefly): void;
  addMoon(moon: MoonCharm): void;
}

/**
 * 한 줄 = 차선 3칸. L 통나무 / B 낮은 가지 / R 이끼 바위 / . 빈 길
 * 'LLL'·'BBB'는 길 전체를 막는 하나의 장애물, 'RR'은 두 차선 바위 하나가 된다.
 */
interface Pattern {
  id: string;
  /** 이 도착 시각(초)부터 나온다 */
  from: number;
  /** 이 시각 이후로는 점점 덜 나온다 */
  fade?: number;
  weight: number;
  rows: string[];
  /** 연속 줄 사이 간격 배율(1보다 작으면 빽빽하다). 최소 반응 시간은 그래도 지킨다. */
  tight?: number;
}

interface PlannedRow {
  symbols: string;
  tight: number;
}

const PATTERNS: Pattern[] = [
  // 한 차선: 모든 구간의 기본 박자
  { id: 'log', from: 0, fade: 60, weight: 3, rows: ['L..'] },
  { id: 'log-mid', from: 0, fade: 60, weight: 1.5, rows: ['.L.'] },
  { id: 'branch', from: 0, fade: 60, weight: 3, rows: ['B..'] },
  { id: 'branch-mid', from: 0, fade: 60, weight: 1.5, rows: ['.B.'] },
  { id: 'rock', from: 0, fade: 60, weight: 3, rows: ['R..'] },
  { id: 'rock-mid', from: 0, fade: 60, weight: 1.5, rows: ['.R.'] },

  // 두 차선 조합
  { id: 'boulder', from: 20, weight: 3, rows: ['RR.'] },
  { id: 'rock-gate', from: 20, weight: 2, rows: ['R.R'] },
  { id: 'log-rock', from: 20, weight: 1.6, rows: ['L.R'] },
  { id: 'branch-rock', from: 20, weight: 1.6, rows: ['B.R'] },
  { id: 'log-branch', from: 20, weight: 1.6, rows: ['LB.'] },
  { id: 'log-full', from: 24, weight: 2.4, rows: ['LLL'] },

  // 길 전체를 읽어야 하는 조합
  { id: 'branch-full', from: 45, weight: 2.2, rows: ['BBB'] },
  { id: 'boulder-log', from: 45, weight: 2, rows: ['RRL'] },
  { id: 'gate-log', from: 45, weight: 1.6, rows: ['RLR'] },
  { id: 'boulder-branch', from: 50, weight: 2, rows: ['RRB'] },
  { id: 'gate-branch', from: 50, weight: 1.6, rows: ['RBR'] },
  { id: 'mixed', from: 55, weight: 2, rows: ['LRB'] },

  // 연속기: 두세 줄을 한 호흡으로
  { id: 'slalom', from: 70, weight: 2.2, rows: ['RR.', '.RR'], tight: 0.9 },
  { id: 'jump-slide', from: 75, weight: 2, rows: ['LLL', 'BBB'], tight: 0.9 },
  { id: 'slide-jump', from: 75, weight: 2, rows: ['BBB', 'LLL'], tight: 0.9 },
  { id: 'hurdles', from: 80, weight: 1.6, rows: ['LLL', 'LLL'], tight: 0.92 },
  { id: 'gate-weave', from: 95, weight: 2, rows: ['RLR', 'LRR'], tight: 0.9 },
  { id: 'long-slalom', from: 110, weight: 2.2, rows: ['RR.', '.RR', 'RR.'], tight: 0.86 },
  { id: 'needle', from: 120, weight: 2.4, rows: ['RRL', 'BRR', 'RLR'], tight: 0.86 },
  { id: 'storm', from: 130, weight: 2.4, rows: ['LRB', 'BBB', 'RLR'], tight: 0.86 },
  { id: 'crossing', from: 140, weight: 2.2, rows: ['RRB', 'LRR', 'LLL'], tight: 0.86 },
];

/** 도착 시각별 줄 사이 빈 시간(초). 처음 1분은 1.45초 이상, 2분부터 1.05초 아래로 조인다. */
const PACE: Array<[time: number, reaction: number]> = [
  [0, 1.9],
  [20, 1.75],
  [45, 1.58],
  [60, 1.46],
  [90, 1.22],
  [120, 1.04],
  [150, 0.95],
  [180, 0.89],
  [240, 0.83],
];

function pace(time: number): number {
  for (let i = 1; i < PACE.length; i += 1) {
    const [t1, r1] = PACE[i];
    if (time > t1) continue;
    const [t0, r0] = PACE[i - 1];
    return r0 + ((r1 - r0) * (time - t0)) / (t1 - t0);
  }
  return PACE[PACE.length - 1][1];
}

const SYMBOL: Record<string, Cell> = { L: 'log', B: 'branch', R: 'rock', '.': 'free' };
const mirror = (row: string): string => row.split('').reverse().join('');
const isSingle = (rows: string[]): boolean => rows.length === 1 && rows[0].replace(/\./g, '').length === 1;
const family = (id: string): string => id.split('-')[0];

export const parseCells = (row: string): [Cell, Cell, Cell] =>
  [SYMBOL[row[0]], SYMBOL[row[1]], SYMBOL[row[2]]] as [Cell, Cell, Cell];

/** 바위만 막힌 길이다. 통나무는 점프, 가지는 슬라이드로 지나갈 수 있다. */
export const isPassable = (cell: Cell): boolean => cell !== 'rock';

const fullSpan = (cells: Cell[]): boolean =>
  cells[0] === cells[1] && cells[1] === cells[2] && (cells[0] === 'log' || cells[0] === 'branch');

const rowHalfDepth = (cells: Cell[]): number =>
  cells.reduce((depth, cell) => (cell === 'free' ? depth : Math.max(depth, OBSTACLE_BOX[cell].halfDepth)), 0);

export class TrackGenerator {
  /** 마지막으로 내보낸 줄의 위치 */
  lastZ = 0;

  private readonly rng: Rng;
  private readonly timeline = new Timeline();
  private previous: Row | null = null;
  private rowIndex = 0;
  private nextId = 1;
  private guideLane = 1;
  private queue: PlannedRow[] = [];
  private lastPattern = '';
  private rowsUntilRest = 6;
  private resting = false;
  private nextMoonAt: number;

  constructor(seed: number) {
    this.rng = createRng(seed);
    this.nextMoonAt = this.scheduleMoon(0);
  }

  /** 다음 줄 하나와 그 앞 구간의 반딧불·파워업을 만든다. */
  emit(sink: TrackSink, spawnTime: number): Row {
    const previous = this.previous;
    const clearAt = previous ? previous.z + previous.halfDepth + PLAYER_BOX.halfLength : 0;
    const clearTime = this.timeline.advanceTo(clearAt);

    const plan = this.planRow(clearTime, spawnTime);
    const cells = parseCells(plan.symbols);
    const halfDepth = rowHalfDepth(cells);

    // 목표 간격만큼 비운 뒤, 도착 순간의 속도로 재도 최소 반응 시간이 남는지 다시 확인한다.
    let lead = this.timeline.advanceToTime(clearTime + this.gapFor(clearTime, plan.tight));
    const floor = FAIR.minReaction * 1.015;
    while ((lead - clearAt) / speedAt(this.timeline.time) < floor) {
      lead = this.timeline.advanceToTime(this.timeline.time + 1 / 120);
    }

    const z = lead + halfDepth + PLAYER_BOX.halfLength;
    const time = this.timeline.time;
    const speed = speedAt(time);
    const row: Row = {
      index: this.rowIndex,
      z,
      halfDepth,
      cells,
      time,
      speed,
      spawnedAt: spawnTime,
      reaction: (lead - clearAt) / speed,
      obstacles: this.buildObstacles(cells, z),
    };

    const fromLane = this.guideLane;
    this.guideLane = this.chooseGuide(cells);
    const moonPlaced = this.placeMoon(sink, clearTime, clearAt, time, lead);
    this.placeFireflies(sink, row, fromLane, this.guideLane, clearAt, moonPlaced);

    sink.addRow(row);
    this.previous = row;
    this.lastZ = z;
    this.rowIndex += 1;
    return row;
  }

  /** 앞줄을 벗어난 뒤 이 줄까지 비워 둘 시간(초) */
  private gapFor(clearTime: number, tight: number): number {
    this.resting = false;
    if (this.rowIndex === 0) return 3.2;
    const base = pace(clearTime);
    if (tight !== 1) return base * tight;
    this.rowsUntilRest -= 1;
    if (this.rowsUntilRest <= 0) {
      // 몰아친 뒤에는 숨 돌릴 구간을 준다.
      this.rowsUntilRest = 5 + Math.floor(this.rng() * 4);
      this.resting = true;
      return base * 1.55;
    }
    return base * range(this.rng, 0.95, 1.08);
  }

  private planRow(time: number, spawnTime: number): PlannedRow {
    // 첫 세 줄은 점프 → 차선 이동 → 슬라이드를 하나씩 가르친다.
    if (this.rowIndex === 0) return { symbols: '.L.', tight: 1 };
    if (this.rowIndex === 1) return { symbols: this.single('R', this.guideLane), tight: 1 };
    if (this.rowIndex === 2) return { symbols: this.single('B', this.guideLane), tight: 1 };

    const queued = this.queue.shift();
    if (queued) return queued;

    const singlesOnly = spawnTime < FAIR.singlesUntil;
    const pattern = pickWeighted(this.rng, PATTERNS, (candidate) => {
      if (time < candidate.from || (singlesOnly && !isSingle(candidate.rows))) return 0;
      let weight = candidate.weight;
      if (candidate.fade !== undefined && time > candidate.fade) weight *= Math.max(0.12, 1 - (time - candidate.fade) / 60);
      // 같은 계열이 연달아 나오지 않게 한다.
      if (family(candidate.id) === family(this.lastPattern)) weight *= 0.25;
      return weight;
    });
    this.lastPattern = pattern.id;

    const rows = this.faceGuideLane(pattern);
    this.queue = rows.slice(1).map((symbols) => ({ symbols, tight: pattern.tight ?? 1 }));
    return { symbols: rows[0], tight: 1 };
  }

  /** 좌우 반전 중 지금 달리는 차선을 실제로 막는 쪽을 고른다. 가만히 서서 지나가는 줄을 줄인다. */
  private faceGuideLane(pattern: Pattern): string[] {
    const flipped = pattern.rows.map(mirror);
    const [first, second] = this.rng() < 0.5 ? [pattern.rows, flipped] : [flipped, pattern.rows];
    const blocks = (rows: string[]): boolean => rows[0][this.guideLane] !== '.';
    if (blocks(first)) return first;
    if (blocks(second)) return second;
    if (isSingle(pattern.rows) && this.rng() < 0.8) {
      return [this.single(pattern.rows[0].replace(/\./g, ''), this.guideLane)];
    }
    return first;
  }

  private single(symbol: string, lane: number): string {
    return ['.', '.', '.'].map((cell, index) => (index === lane ? symbol : cell)).join('');
  }

  private chooseGuide(cells: Cell[]): number {
    const lanes = [0, 1, 2].filter((lane) => isPassable(cells[lane]));
    return pickWeighted(this.rng, lanes, (lane) => {
      const distance = Math.abs(lane - this.guideLane);
      const appeal = cells[lane] === 'free' ? 1 : 0.9;
      return appeal * (distance === 0 ? 1.3 : distance === 1 ? 1 : 0.35);
    });
  }

  private buildObstacles(cells: [Cell, Cell, Cell], z: number): Obstacle[] {
    if (fullSpan(cells)) return [this.obstacle(cells[0] as Obstacle['kind'], 0, 3, z)];
    const obstacles: Obstacle[] = [];
    for (let lane = 0; lane < LANE.count; lane += 1) {
      const cell = cells[lane];
      if (cell === 'free') continue;
      if (cell === 'rock' && cells[lane + 1] === 'rock') {
        obstacles.push(this.obstacle('rock', lane, 2, z));
        lane += 1;
        continue;
      }
      obstacles.push(this.obstacle(cell, lane, 1, z));
    }
    return obstacles;
  }

  private obstacle(kind: Obstacle['kind'], lane: number, span: 1 | 2 | 3, z: number): Obstacle {
    const box = OBSTACLE_BOX[kind];
    const halfWidth = (box.halfWidth as Record<number, number>)[span];
    return {
      id: this.nextId++,
      row: this.rowIndex,
      kind,
      lane,
      span,
      x: (laneX(lane) + laneX(lane + span - 1)) / 2,
      z,
      halfWidth,
      halfDepth: box.halfDepth,
      yMin: box.yMin,
      yMax: box.yMax,
      look: this.rng(),
      resolved: false,
      brokenAt: -1,
    };
  }

  private scheduleMoon(from: number): number {
    // 줄 사이 한가운데에만 놓으므로 최대 3초쯤 밀린다. 밀려도 30초를 넘지 않게 여유를 둔다.
    return from + range(this.rng, MOON.every[0], MOON.every[1] - 3.6);
  }

  private placeMoon(sink: TrackSink, clearTime: number, clearAt: number, leadTime: number, lead: number): boolean {
    const time = (clearTime + leadTime) / 2;
    if (time < this.nextMoonAt) return false;
    const lanes = [0, 1, 2].filter((lane) => Math.abs(lane - this.guideLane) <= 1);
    sink.addMoon({
      id: this.nextId++,
      x: laneX(pick(this.rng, lanes)),
      y: 1.05,
      z: (clearAt + lead) / 2,
      time,
      taken: false,
    });
    this.nextMoonAt = this.scheduleMoon(time);
    return true;
  }

  /**
   * 반딧불은 "이 줄을 지나는 좋은 길"을 따라 놓는다.
   * 초반에는 피하는 법을 가르치는 화살표가 되고, 후반에는 점프·슬라이드 차선으로 유혹한다.
   */
  private placeFireflies(sink: TrackSink, row: Row, from: number, to: number, clearAt: number, moonPlaced: boolean): void {
    const teaching = this.rowIndex < 3;
    if (this.rowIndex === 0) {
      // 출발 직후 첫 보상: 가만히 달려도 모이는 한 줄
      this.line(sink, 1, 15, 5, row.speed, 0.72);
    }
    if (!teaching && this.rng() > (this.resting ? 0.92 : 0.6)) return;

    const cell = row.cells[to];
    const v = row.speed;
    if (cell === 'log') {
      const count = 5;
      for (let i = 0; i < count; i += 1) {
        const tau = (i / (count - 1) - 0.5) * 0.46;
        const air = tau + JUMP.airTime / 2;
        const y = 0.55 + JUMP_VELOCITY * air - 0.5 * GRAVITY * air * air;
        this.firefly(sink, laneX(to), y, row.z + v * tau);
      }
      return;
    }
    if (cell === 'branch') {
      const count = 4;
      for (let i = 0; i < count; i += 1) {
        this.firefly(sink, laneX(to), 0.42, row.z + v * 0.15 * (i - (count - 1) / 2));
      }
      return;
    }

    // 빈 길: 이전 차선에서 새 차선으로 이어지는 완만한 곡선
    const step = Math.min(3.2, Math.max(2.1, v * 0.17));
    const available = row.z + 1.2 - (clearAt + (moonPlaced ? (row.z - clearAt) * 0.62 : 1.5));
    const count = Math.min(4 + Math.floor(this.rng() * 3), Math.floor(available / step) + 1);
    const end = row.z + 1.2;
    const turnAt = (clearAt + row.z) / 2;
    const turnLength = v * 0.3;
    for (let i = 0; i < count; i += 1) {
      const z = end - (count - 1 - i) * step;
      const k = Math.min(1, Math.max(0, (z - turnAt) / turnLength + 0.5));
      const ease = k * k * (3 - 2 * k);
      this.firefly(sink, laneX(from) + (laneX(to) - laneX(from)) * ease, 0.72, z);
    }
  }

  private line(sink: TrackSink, lane: number, start: number, count: number, speed: number, y: number): void {
    const step = Math.min(3.2, Math.max(2.1, speed * 0.17));
    for (let i = 0; i < count; i += 1) this.firefly(sink, laneX(lane), y, start + i * step);
  }

  private firefly(sink: TrackSink, x: number, y: number, z: number): void {
    sink.addFirefly({ id: this.nextId++, x, y, z, taken: false });
  }
}

/** 배치 하나가 공정성 규칙을 어기면 이유를 돌려준다. 테스트와 개발용 확인에서 쓴다. */
export function findUnfairness(row: Row, previous: Row | null): string | null {
  if (!row.cells.some(isPassable)) return `row ${row.index}: 피할 수 있는 차선이 없음`;
  if (row.spawnedAt < FAIR.singlesUntil) {
    if (row.obstacles.length !== 1 || row.obstacles[0].span !== 1) return `row ${row.index}: 처음 20초에 한 차선이 아닌 장애물`;
  }
  if (!previous) return null;
  const gap = row.z - row.halfDepth - (previous.z + previous.halfDepth) - PLAYER_BOX.halfLength * 2;
  const reaction = gap / speedAt(row.time);
  if (reaction < FAIR.minReaction) return `row ${row.index}: 반응 시간 ${reaction.toFixed(3)}초`;
  return null;
}
