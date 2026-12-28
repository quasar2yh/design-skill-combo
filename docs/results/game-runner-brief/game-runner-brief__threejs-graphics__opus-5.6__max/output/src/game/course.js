/**
 * 코스 생성. 미리 짜 둔 악절(phrase)을 난이도에 맞춰 이어 붙인다.
 * 줄 하나는 세 칸이다.  . 빈 칸   B 가시덤불   L 낮은 통나무   R 뿌리째 뽑힌 밑동   T 걸쳐진 나무(아래로 통과)
 *   B, R 은 비켜 가고, L 은 뛰어넘고, T 는 미끄러져 지난다. 'TBT'는 가운데가 막힌 채 걸쳐진 나무.
 * 모든 줄에는 지나갈 길이 하나 이상 있고, 반딧불은 그 길을 따라 놓인다.
 */
import { PLAY, WORLD } from '../config.js';
import { Rng, clamp, lerp } from '../core/math.js';

/** [줄, 앞 줄과의 간격 배수] */
const PHRASES = {
  easy: [
    [['.B.', 1], ['B..', 1]],
    [['..B', 1], ['LLL', 1.15]],
    [['B.B', 1], ['.B.', 1]],
    [['LLL', 1], ['.B.', 1.1]],
    [['TTT', 1], ['B..', 1.1]],
    [['BB.', 1], ['.BB', 1.25]],
    [['.B.', 1], ['TTT', 1.15]],
  ],
  mid: [
    [['BB.', 1], ['LLL', 1], ['.BB', 1]],
    [['B..', 1], ['.B.', 0.72], ['..B', 0.72], ['.B.', 0.72]],
    [['RLL', 1.05], ['B.B', 1]],
    [['TTT', 1], ['LLL', 1.05]],
    [['LLL', 1], ['LLL', 1]],
    [['B.B', 1], ['TBT', 1.1]],
    [['TTB', 1.05], ['.BB', 1]],
    [['.BB', 1], ['TTT', 1], ['BB.', 1.05]],
    [['LLR', 1.05], ['TTT', 1.1]],
  ],
  hard: [
    [['LLL', 1], ['TTT', 0.95], ['LLL', 0.95]],
    [['BB.', 1], ['.BB', 0.95], ['BB.', 0.95]],
    [['B.B', 1], ['.BB', 0.8], ['B.B', 0.8], ['BB.', 0.8]],
    [['RLL', 1], ['.BB', 0.9], ['TTT', 0.95]],
    [['TBT', 1], ['LLL', 0.95], ['B.B', 0.9]],
    [['TTT', 1], ['TBB', 0.95], ['LLL', 1]],
    [['LLR', 1], ['LLL', 0.9], ['BB.', 0.9]],
    [['.BB', 1], ['LLB', 0.95], ['.BB', 0.9], ['TTT', 0.95]],
  ],
};

const LANES = [-1, 0, 1];
const JUMP_G = (8 * PLAY.jumpHeight) / PLAY.jumpTime ** 2;

export const speedAt = (s) =>
  Math.min(PLAY.maxSpeed, Math.sqrt(PLAY.startSpeed ** 2 + 2 * PLAY.accel * Math.max(0, s)));
export const timeAt = (s) => (speedAt(s) - PLAY.startSpeed) / PLAY.accel;

export class Course {
  /** gentle: 처음 하는 사람에게 세 가지 동작을 하나씩 보여 준다. */
  constructor(seed, gentle = true) {
    this.rng = new Rng(seed);
    this.hazards = [];
    this.flies = [];
    this.nextId = 1;
    this.lane = 0; // 반딧불이 이끄는 길
    this.s = 44;
    this.count = 0;
    this.sinceFeast = 0;
    this.last = null;
    this.trail(12, 42, 0, 0, 9);
    this.opening(gentle);
  }

  opening(gentle) {
    const wide = gentle ? 1.7 : 1.25;
    this.row('.B.', wide, 'side');
    this.row('LLL', wide * 1.1, 'jump');
    this.row('TTT', wide * 1.1, 'slide');
    this.feast();
  }

  /** s까지 코스가 채워지도록 이어 붙인다. */
  extend(until) {
    while (this.s < until) this.phrase();
  }

  phrase() {
    const { rng } = this;
    const t = timeAt(this.s);
    this.sinceFeast++;
    if (this.sinceFeast >= 3 + (rng.chance(0.4) ? 1 : 0)) {
      this.feast();
      return;
    }
    const hard = clamp((t - 55) / 80, 0, 0.75);
    const mid = clamp((t - 14) / 34, 0, 1) * (1 - hard);
    const tier = rng.weighted({ easy: Math.max(0.05, 1 - mid - hard), mid, hard });
    let pick = rng.pick(PHRASES[tier]);
    if (pick === this.last) pick = rng.pick(PHRASES[tier]);
    this.last = pick;
    const mirror = rng.chance(0.5);
    pick.forEach(([row, gap], i) => {
      this.row(mirror ? [...row].reverse().join('') : row, i === 0 ? gap * 1.12 : gap);
    });
  }

  /** 장애물 없이 반딧불이 물결치는 쉼표 구간 */
  feast() {
    const { rng } = this;
    this.sinceFeast = 0;
    const v = speedAt(this.s);
    const start = this.s + v * 0.5;
    const count = rng.int(12, 16);
    const step = v * 0.135;
    const phase = rng.sign();
    const wave = rng.pick([1, 1.5, 2]);
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const x = PLAY.laneWidth * Math.sin(u * Math.PI * 2 * wave * 0.5) * phase;
      this.fly(start + i * step, x, 0.75 + 0.2 * Math.sin(u * 9));
    }
    this.lane = Math.round(Math.sin(Math.PI * wave) * phase);
    this.s = start + count * step;
  }

  row(cells, gapScale, hint) {
    const { rng } = this;
    const t = timeAt(this.s);
    const v = speedAt(this.s);
    const gap = lerp(1.38, 0.8, clamp(t / 150, 0, 1)) * gapScale;
    let s = this.s + v * gap;
    // 구간이 바뀌는 홍살문 앞뒤는 비워 둔다.
    const gate = Math.round(s / WORLD.biomeLength) * WORLD.biomeLength;
    if (gate > 0 && Math.abs(s - gate) < 7) s = gate + 9;
    const list = [...cells];

    // 지나갈 칸을 고른다. 대개 가까운 쪽이지만 가끔은 먼 쪽으로 부른다.
    const open = LANES.filter((l) => list[l + 1] !== 'B' && list[l + 1] !== 'R');
    const near = [...open].sort((a, b) => Math.abs(a - this.lane) - Math.abs(b - this.lane));
    const lane = rng.chance(0.28) && gapScale >= 1 ? near.at(-1) : near[0];

    const add = (type, extra) => this.hazards.push({ id: this.nextId++, type, s, hint, seed: rng.next(), ...extra });
    LANES.forEach((l) => {
      if (list[l + 1] === 'B') add('bramble', { x: l * PLAY.laneWidth });
    });
    if (list.includes('T')) add('arch', {});
    if (list.includes('L')) {
      const root = list.indexOf('R') - 1;
      const solid = list.includes('R');
      const gapLanes = LANES.filter((l) => list[l + 1] === 'B' || list[l + 1] === '.');
      add('log', { root: solid ? root : 0, blocked: gapLanes });
    }

    this.guide(s, lane, list[lane + 1], v, gap);
    this.lane = lane;
    this.s = s;
    this.count++;
  }

  /** 앞 줄에서 이 줄까지 반딧불로 길을 잇는다. */
  guide(s, lane, cell, v, gap) {
    const { rng } = this;
    const from = this.lane * PLAY.laneWidth;
    const to = lane * PLAY.laneWidth;
    const before = this.s;
    if (cell === 'L') {
      // 도약 곡선과 똑같은 호. 제때 뛰면 모두 모인다.
      const n = 6;
      for (let i = 0; i < n; i++) {
        const at = (i / (n - 1) - 0.5) * PLAY.jumpTime * 0.86;
        const y = PLAY.jumpHeight - 0.5 * JUMP_G * at * at;
        this.fly(s + at * v, to, 0.62 + y);
      }
    } else if (cell === 'T') {
      for (let i = 0; i < 5; i++) this.fly(s + (i / 4 - 0.5) * v * 0.52, to, 0.38);
    } else if (rng.chance(0.72)) {
      const n = rng.int(3, 5);
      for (let i = 0; i < n; i++) this.fly(s + (i - (n - 1) / 2) * v * 0.115, to, 0.72);
    }
    // 줄 사이의 길잡이
    if (gap > 0.95 && rng.chance(0.62)) {
      const a = before + v * 0.42;
      const b = s - v * 0.46;
      if (b - a > v * 0.2) this.trail(a, b, from, to, Math.max(2, Math.round((b - a) / (v * 0.15))));
    }
  }

  trail(a, b, from, to, count) {
    for (let i = 0; i < count; i++) {
      const u = count > 1 ? i / (count - 1) : 0.5;
      this.fly(lerp(a, b, u), lerp(from, to, u * u * (3 - 2 * u)), 0.72);
    }
  }

  fly(s, x, y) {
    this.flies.push({ id: this.nextId++, s, x, y, seed: this.rng.next(), taken: 0 });
  }
}
