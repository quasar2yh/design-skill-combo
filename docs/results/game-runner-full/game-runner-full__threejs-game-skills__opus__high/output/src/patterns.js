// 장애물 패턴 생성기 + 공정성 검증기. three.js 비의존 순수 모듈 — Node 테스트에서 그대로 실행된다.
import { CONFIG, speedAtDistance, timeAtDistance } from './config.js';
import { createRng } from './rng.js';

// 충돌 박스(차선 중심 기준). halfX: 좌우 절반, y: 바닥~위, halfD: 진행 방향 절반 두께.
export const OBSTACLE_SPECS = {
  log: { halfX: 1.05, minY: 0, maxY: 0.76, halfD: 0.38 }, // 점프로 넘음
  logWide: { halfX: 3.75, minY: 0, maxY: 0.76, halfD: 0.4 }, // 세 차선 통나무
  branch: { halfX: 1.15, minY: 1.0, maxY: 9, halfD: 0.3 }, // 슬라이드로 지나감(머리 높이)
  rock: { halfX: 0.95, minY: 0, maxY: 1.9, halfD: 0.8 }, // 점프 최고점(1.6m)보다 높음 → 차선 이동만
};

// 플레이어 충돌 박스
export const PLAYER_BOX = { halfX: 0.32, halfD: 0.35, standHeight: 1.15, slideHeight: 0.55 };

const PASSABLE = new Set([null, 'log', 'branch']);

export function rowHalfDepth(row) {
  if (row.wide) return OBSTACLE_SPECS.logWide.halfD;
  let h = 0;
  for (const t of row.lanes) if (t) h = Math.max(h, OBSTACLE_SPECS[t].halfD);
  return h;
}

/** 줄 하나의 공정성. 위반이면 사유 문자열, 통과면 null. */
export function validateRow(row) {
  if (!Array.isArray(row.lanes) || row.lanes.length !== CONFIG.lanes) return 'lane-count';
  if (row.wide && !row.lanes.every((t) => t === 'log')) return 'wide-not-log';
  const filled = row.lanes.filter((t) => t !== null).length;
  if (filled === 0) return 'empty-row';
  if (!row.lanes.some((t) => PASSABLE.has(t))) return 'no-escape'; // 피할 길이 하나도 없음
  if (timeAtDistance(row.d) < CONFIG.singleLaneOnlyUntil && (filled !== 1 || row.wide)) return 'multi-lane-before-20s';
  return null;
}

/** 연속 두 줄 사이 반응 시간. a가 먼저(가까운) 줄. */
export function reactionTime(a, b) {
  const clear = b.d - rowHalfDepth(b) - (a.d + rowHalfDepth(a));
  // 도착 속도(더 빠른 쪽, 보수적)로 나눈다.
  return clear / speedAtDistance(b.d);
}

export function validateGap(a, b) {
  if (!a) return null;
  if (b.d <= a.d) return 'order';
  if (reactionTime(a, b) < CONFIG.minReaction) return 'reaction-too-short';
  return null;
}

// 간격(초) 키프레임: [도착시간, 최소, 최대]
const GAP_KEYS = [
  [0, 1.6, 2.2],
  [20, 1.4, 2.0],
  [60, 1.05, 1.65],
  [120, 0.92, 1.35],
  [180, 0.86, 1.2],
];
function gapRange(t) {
  if (t <= GAP_KEYS[0][0]) return [GAP_KEYS[0][1], GAP_KEYS[0][2]];
  for (let i = 1; i < GAP_KEYS.length; i++) {
    const [t1, a1, b1] = GAP_KEYS[i];
    const [t0, a0, b0] = GAP_KEYS[i - 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0);
      return [a0 + (a1 - a0) * k, b0 + (b1 - b0) * k];
    }
  }
  const last = GAP_KEYS[GAP_KEYS.length - 1];
  return [last[1], last[2]];
}

function tierAt(t) {
  if (t < CONFIG.singleLaneOnlyUntil) return 0;
  if (t < 60) return 1;
  if (t < 120) return 2;
  return 3;
}

const TEMPLATE_WEIGHTS = [
  // single, rock2, wideLog, branchWide, pairPass, rock2Pass, triMix, rockPair
  [1, 0, 0, 0, 0, 0, 0, 0],
  [0.45, 0.2, 0.12, 0.1, 0.13, 0, 0, 0],
  [0.2, 0.18, 0.12, 0.08, 0.12, 0.15, 0.08, 0.07],
  [0.1, 0.18, 0.1, 0.08, 0.1, 0.2, 0.12, 0.12],
];
const TEMPLATE_NAMES = ['single', 'rock2', 'wideLog', 'branchWide', 'pairPass', 'rock2Pass', 'triMix', 'rockPair'];

export class PatternGenerator {
  constructor(seed = 1) {
    this.reset(seed);
  }

  reset(seed) {
    this.seed = seed;
    this.rng = createRng(seed);
    this.lastRow = null;
    this.rowsSinceBreather = 0;
    this.breatherEvery = this.rng.int(7, 9);
    this.lastSingleLane = -1;
    this.sameLaneCount = 0;
    this.nextPowerTime = this.powerInterval();
    this.stats = { rows: 0, violations: 0, minReaction: Infinity, powerTimes: [], templates: {} };
    this.introDone = false;
    this.lastSafe = [0, 1, 2];
  }

  // 목표 간격은 20~27초로 뽑고, 빈 구간을 기다리는 지연(최대 ≈3초)을 더해 실제 등장 간격이 20~30초에 들어오게 한다.
  powerInterval() {
    return this.rng.range(CONFIG.powerMinInterval, CONFIG.powerMaxInterval - 3);
  }

  /** 다음 줄 하나를 생성. { row, fireflies:[{d,lane,y}], power:{d,lane,y}|null } */
  next() {
    const rng = this.rng;
    const fireflies = [];
    if (!this.introDone) {
      // 첫 반딧불 줄: 시작 직후 가운데 차선 → 수집을 바로 가르친다.
      this.introDone = true;
      for (let i = 0; i < 6; i++) fireflies.push({ d: 14 + i * 3, lane: 1, y: 0.75 });
    }

    const prev = this.lastRow;
    let row;
    if (!prev) {
      row = this.buildRow(CONFIG.firstRowDistance, 0);
    } else {
      const tPrev = timeAtDistance(prev.d);
      this.rowsSinceBreather++;
      let gapT;
      if (this.rowsSinceBreather >= this.breatherEvery) {
        gapT = rng.range(2.4, 3.0);
        this.rowsSinceBreather = 0;
        this.breatherEvery = rng.int(7, 9);
      } else {
        const [a, b] = gapRange(tPrev);
        gapT = rng.range(a, b);
      }
      const vEst = speedAtDistance(prev.d + gapT * speedAtDistance(prev.d));
      const tier = tierAt(timeAtDistance(prev.d + gapT * vEst));
      const centerGap = gapT * vEst + rowHalfDepth(prev) + 0.8; // 0.8 ≈ 가장 두꺼운 장애물 절반
      row = this.buildRow(prev.d + centerGap, tier);
      // 공정성 강제: 반응 시간이 부족하면 뒤로 민다(속도가 오르는 것까지 반영).
      let guard = 0;
      while (validateGap(prev, row) && guard++ < 200) row.d += 0.5;
    }

    // 최종 검증 — 실패하면 항상 안전한 한 차선 바위로 대체.
    let reason = validateRow(row) || validateGap(prev, row);
    if (reason) {
      this.stats.violations++;
      row = { d: row.d, lanes: [null, 'rock', null], wide: false, template: 'fallback' };
      while (validateGap(prev, row)) row.d += 0.5;
    }
    if (prev) this.stats.minReaction = Math.min(this.stats.minReaction, reactionTime(prev, row));
    this.stats.rows++;
    this.stats.templates[row.template] = (this.stats.templates[row.template] || 0) + 1;

    // 반딧불 줄: 앞 줄과 이 줄 사이
    const fireflyLane = this.placeFireflies(prev, row, fireflies);

    // 달의 가호: 20–30초 간격, 두 줄 사이 한가운데(장애물과 충분히 떨어짐)
    let power = null;
    if (prev && timeAtDistance(row.d) >= this.nextPowerTime) {
      const clearStart = prev.d + rowHalfDepth(prev);
      const clearEnd = row.d - rowHalfDepth(row);
      const pd = (clearStart + clearEnd) / 2;
      // 목표 시각 이후의 빈 구간에만 둔다 → 간격이 20초 아래로 내려가지 않음
      if (clearEnd - clearStart >= 8 && timeAtDistance(pd) >= this.nextPowerTime) {
        const lanes = [0, 1, 2].filter((l) => l !== fireflyLane);
        power = { d: pd, lane: rng.pick(lanes), y: 1.0 };
        this.stats.powerTimes.push(timeAtDistance(pd));
        this.nextPowerTime = timeAtDistance(pd) + this.powerInterval();
      }
    }

    this.lastSafe = [0, 1, 2].filter((l) => (row.wide ? true : row.lanes[l] !== 'rock'));
    this.lastRow = row;
    return { row, fireflies, power };
  }

  /** 바위 줄의 탈출 차선. 60초 이후엔 직전 줄의 안전 차선과 다른 쪽을 고를 확률을 높여 차선 전환 판단을 강제한다. */
  escapeLane(tier) {
    const rng = this.rng;
    if (tier >= 2 && rng.chance(tier >= 3 ? 0.7 : 0.55)) {
      const away = [0, 1, 2].filter((l) => !this.lastSafe.includes(l));
      if (away.length) return rng.pick(away);
      // 직전 줄이 모두 안전했다면, 가운데에서 먼 바깥 차선
      return rng.chance(0.5) ? 0 : 2;
    }
    return rng.int(0, 2);
  }

  buildRow(d, tier) {
    const rng = this.rng;
    const lanes = [null, null, null];
    let wide = false;
    const name = TEMPLATE_NAMES[rng.weighted(TEMPLATE_WEIGHTS[tier].map((w, i) => [i, w]))];
    const passType = () => (rng.chance(0.5) ? 'log' : 'branch');
    const shuffled = () => {
      const a = [0, 1, 2];
      for (let i = 2; i > 0; i--) {
        const j = Math.floor(rng.next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    switch (name) {
      case 'single': {
        let lane = rng.int(0, 2);
        if (lane === this.lastSingleLane && ++this.sameLaneCount >= 2) {
          lane = (lane + rng.int(1, 2)) % 3;
          this.sameLaneCount = 0;
        } else if (lane !== this.lastSingleLane) this.sameLaneCount = 0;
        this.lastSingleLane = lane;
        lanes[lane] = rng.weighted([
          ['rock', 0.4],
          ['log', 0.3],
          ['branch', 0.3],
        ]);
        break;
      }
      case 'rock2': {
        const free = this.escapeLane(tier);
        for (let i = 0; i < 3; i++) if (i !== free) lanes[i] = 'rock';
        break;
      }
      case 'wideLog':
        lanes[0] = lanes[1] = lanes[2] = 'log';
        wide = true;
        break;
      case 'branchWide':
        lanes[0] = lanes[1] = lanes[2] = 'branch';
        break;
      case 'pairPass': {
        const [a, b] = shuffled();
        lanes[a] = passType();
        lanes[b] = lanes[a] === 'log' ? 'branch' : 'log';
        break;
      }
      case 'rock2Pass': {
        const p = this.escapeLane(tier);
        for (let i = 0; i < 3; i++) lanes[i] = i === p ? passType() : 'rock';
        break;
      }
      case 'triMix': {
        const [a, b, c] = shuffled();
        lanes[a] = 'rock';
        lanes[b] = 'log';
        lanes[c] = 'branch';
        break;
      }
      case 'rockPair': {
        const r = rng.int(0, 2);
        const t = passType();
        for (let i = 0; i < 3; i++) lanes[i] = i === r ? 'rock' : t;
        break;
      }
    }
    return { d, lanes, wide, template: name };
  }

  placeFireflies(prev, row, out) {
    const rng = this.rng;
    const t = timeAtDistance(row.d);
    if (!rng.chance(t < 60 ? 0.8 : 0.65)) return -1;
    const candidates = [0, 1, 2].filter((l) => PASSABLE.has(row.lanes[l]));
    // 위험한(통나무/가지) 차선에 보상 줄을 둘 확률
    const risky = candidates.filter((l) => row.lanes[l] !== null);
    const free = candidates.filter((l) => row.lanes[l] === null);
    let lane;
    if (risky.length && (free.length === 0 || rng.chance(0.4))) lane = rng.pick(risky);
    else lane = rng.pick(free.length ? free : candidates);

    const startD = prev ? prev.d + rowHalfDepth(prev) + 2.2 : 33;
    const type = row.lanes[lane];
    const v = speedAtDistance(row.d);
    if (type === 'log') {
      // 점프 궤적을 따라 호를 그린다(통나무 중심에서 점프 정점).
      const span = v * CONFIG.jumpTime;
      for (let x = -span * 0.42; x <= span * 0.42 + 0.01; x += span / 7) {
        const k = 0.5 + x / span;
        const y = 0.55 + 4 * CONFIG.jumpHeight * k * (1 - k);
        if (row.d + x > startD) out.push({ d: row.d + x, lane, y });
      }
      for (let d = row.d - span * 0.5 - 2.8; d > startD && out.length < 10; d -= 2.8) out.push({ d, lane, y: 0.75 });
    } else if (type === 'branch') {
      for (let d = row.d + 2.5; d > Math.max(startD, row.d - 12); d -= 2.0) out.push({ d, lane, y: 0.35 });
    } else {
      const endD = row.d + 3;
      let n = 0;
      for (let d = endD; d > startD && n < 8; d -= 2.8, n++) out.push({ d, lane, y: 0.75 });
    }
    return lane;
  }
}
