// course.js — 장애물/반딧불 배치 로직 (three.js 없음, 브라우저와 Node 양쪽에서 사용)
// 모든 거리는 "앞으로 달린 월드 거리(m)" 기준. 게임에서는 z = -dist 로 배치한다.

export const EMPTY = 0, LOG = 1, BRANCH = 2, ROCK = 3;
export const CELL_NAME = ['빈칸', '통나무', '가지', '바위'];

export const TUNING = {
  startSpeed: 12,       // m/s
  maxSpeed: 24,
  speedStep: 0.10,      // 30초마다 +10%
  stepInterval: 30,
  rampTime: 1.5,        // 단계 상승을 1.5초에 걸쳐 부드럽게
  minReaction: 0.8,     // 연속 장애물 사이 최소 반응 시간(초)
  playerHalfLen: 0.45,  // 판정용 여우 몸 반길이(m)
  singleOnlyUntil: 20,  // 처음 20초는 한 차선 장애물만
  firstRowDist: 48,     // 첫 장애물까지의 거리
  spawnAhead: 115,      // 이만큼 앞까지 미리 배치
};

// 장애물 판정 깊이(z 방향, m)
export const DEPTH = { [EMPTY]: 0, [LOG]: 0.9, [BRANCH]: 0.6, [ROCK]: 1.5 };

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/** 경과 시간 t(초)에서의 달리기 속도. 단조 증가. */
export function speedAt(t) {
  const T = TUNING;
  const n = Math.floor(Math.max(0, t) / T.stepInterval);
  const cur = T.startSpeed * Math.pow(1 + T.speedStep, n);
  if (n === 0) return Math.min(T.maxSpeed, cur);
  const prev = T.startSpeed * Math.pow(1 + T.speedStep, n - 1);
  const k = clamp((t - n * T.stepInterval) / T.rampTime, 0, 1);
  const e = k * k * (3 - 2 * k);
  return Math.min(T.maxSpeed, lerp(prev, cur, e));
}

export function rowPassable(cells) {
  return cells.some((c) => c !== ROCK);
}

export function rowDepth(cells) {
  let d = 0;
  for (const c of cells) d = Math.max(d, DEPTH[c]);
  return d;
}

/**
 * 패턴 목록. minT 이후에만 등장, weight(t)는 등장 비중.
 * make(rng)는 [왼, 가운데, 오른] 차선 셀 배열과 full 여부를 돌려준다.
 */
const pickLane = (rng) => Math.floor(rng() * 3);
const others = (l) => [0, 1, 2].filter((x) => x !== l);

const PATTERNS = [
  {
    kind: 'single', minT: 0, weight: (t) => (t < 20 ? 1 : lerp(1.0, 0.35, clamp((t - 20) / 100, 0, 1))),
    make(rng) {
      const cells = [EMPTY, EMPTY, EMPTY];
      const r = rng();
      cells[pickLane(rng)] = r < 0.36 ? LOG : r < 0.66 ? BRANCH : ROCK;
      return { cells, full: null };
    },
  },
  {
    kind: 'rock2', minT: 20, weight: (t) => lerp(0.55, 0.8, clamp((t - 110) / 60, 0, 1)),
    make(rng, ctx) {
      // 110초 이후엔 빈 차선이 좌우 끝으로 번갈아 나오는 '슬라롬'이 섞인다
      let free = pickLane(rng);
      if (ctx.t > 110 && ctx.lastFree !== undefined && rng() < 0.6) free = ctx.lastFree === 0 ? 2 : ctx.lastFree === 2 ? 0 : (rng() < 0.5 ? 0 : 2);
      ctx.lastFree = free;
      const cells = [ROCK, ROCK, ROCK];
      cells[free] = EMPTY;
      return { cells, full: null };
    },
  },
  {
    kind: 'fullLog', minT: 20, weight: () => 0.45,
    make() { return { cells: [LOG, LOG, LOG], full: LOG }; },
  },
  {
    kind: 'fullBranch', minT: 30, weight: () => 0.4,
    make() { return { cells: [BRANCH, BRANCH, BRANCH], full: BRANCH }; },
  },
  {
    kind: 'rockLog', minT: 40, weight: (t) => lerp(0.3, 0.6, clamp((t - 40) / 60, 0, 1)),
    make(rng) {
      const l = pickLane(rng);
      const cells = [ROCK, ROCK, ROCK];
      cells[l] = LOG;
      if (rng() < 0.4) cells[others(l)[Math.floor(rng() * 2)]] = EMPTY;
      return { cells, full: null };
    },
  },
  {
    kind: 'rockBranch', minT: 40, weight: (t) => lerp(0.3, 0.6, clamp((t - 40) / 60, 0, 1)),
    make(rng) {
      const l = pickLane(rng);
      const cells = [ROCK, ROCK, ROCK];
      cells[l] = BRANCH;
      if (rng() < 0.4) cells[others(l)[Math.floor(rng() * 2)]] = EMPTY;
      return { cells, full: null };
    },
  },
  {
    kind: 'logBranch', minT: 55, weight: (t) => lerp(0.25, 0.5, clamp((t - 55) / 60, 0, 1)),
    make(rng) {
      const l = pickLane(rng);
      const a = rng() < 0.5 ? LOG : BRANCH;
      const cells = [a, a, a];
      cells[l] = a === LOG ? BRANCH : LOG;
      return { cells, full: null };
    },
  },
  {
    kind: 'trio', minT: 75, weight: (t) => lerp(0.2, 0.5, clamp((t - 75) / 60, 0, 1)),
    make(rng) {
      const order = [LOG, BRANCH, ROCK];
      for (let i = 2; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      return { cells: order, full: null };
    },
  },
];

/** 목표 반응 시간(초): 앞 장애물 뒤끝을 지난 뒤 다음 장애물 앞끝에 닿기까지. */
export function gapTimeFor(t, rng) {
  const p = clamp(t / 150, 0, 1);
  const p2 = clamp((t - 150) / 60, 0, 1); // 2분 30초 이후 추가 압박
  const lo = lerp(1.75, 0.82, p);
  const hi = lerp(lerp(2.45, 1.2, p), 0.98, p2);
  let g = lo + rng() * (hi - lo);
  if (t > 30 && rng() < 0.08 * (1 - 0.6 * p2)) g += 0.9; // 가끔 숨 고르기
  return Math.max(TUNING.minReaction, g);
}

export class Course {
  constructor(seed, startDist = 0) {
    this.rng = mulberry32(seed);
    this.startDist = startDist;
    this.lastBack = startDist + TUNING.firstRowDist; // 다음 줄 앞끝 기준점
    this.first = true;
    this.history = [];
    this.wantOrb = false;
    this.rowCount = 0;
    this.ctx = { t: 0, lastFree: undefined };
  }

  pickPattern(t) {
    const rng = this.rng;
    const pool = PATTERNS.filter((p) => t >= p.minT);
    const last2 = this.history.slice(-2);
    let cand = pool.filter((p) => !(last2.length === 2 && last2[0] === p.kind && last2[1] === p.kind));
    if (!cand.length) cand = pool;
    let sum = 0;
    for (const p of cand) sum += p.weight(t);
    let r = rng() * sum;
    for (const p of cand) { r -= p.weight(t); if (r <= 0) return p; }
    return cand[cand.length - 1];
  }

  /**
   * 플레이어 진행 상태를 받아 필요한 만큼 새 줄과 픽업을 만든다.
   * t: 현재 경과 시간, dist: 현재 월드 거리.
   * 반환: { rows: [...], pickups: [...] }
   */
  update(t, dist) {
    const out = { rows: [], pickups: [] };
    const T = TUNING;
    let guard = 0;
    while (this.lastBack < dist + T.spawnAhead && guard++ < 20) {
      const vNow = speedAt(t);
      const ahead = Math.max(0, this.lastBack - dist);
      const tLatest = t + ahead / vNow;                    // 가장 늦은 도착(속도는 줄지 않으므로)
      const vSafe = speedAt(tLatest + 2.0);                // 도착 무렵 낼 수 있는 가장 빠른 속도
      const tEarliest = t + ahead / vSafe;                 // 가장 이른 도착(보수적 하한)
      // 20초 규칙·난이도는 '가장 이른 도착 시각' 기준: 일찍 도착해도 규칙을 지키도록
      const tPattern = tEarliest;
      const tDifficulty = tEarliest;

      const pat = this.pickPattern(tPattern < T.singleOnlyUntil ? 0 : tPattern);
      this.ctx.t = tPattern;
      const { cells, full } = pat.make(this.rng, this.ctx);
      const depth = rowDepth(cells);

      let front;
      let gapTime = 0;
      if (this.first) {
        front = this.lastBack;
        this.first = false;
      } else {
        gapTime = gapTimeFor(tDifficulty, this.rng);
        front = this.lastBack + gapTime * vSafe + 2 * T.playerHalfLen;
      }
      const row = {
        id: this.rowCount++,
        dist: front + depth / 2,
        depth,
        cells,
        full,
        kind: pat.kind,
        spawnT: t,
        plannedGap: gapTime,
      };
      const gapStart = this.lastBack;
      this.lastBack = front + depth;
      this.history.push(pat.kind);
      if (this.history.length > 6) this.history.shift();
      out.rows.push(row);
      this.planPickups(gapStart, row, vSafe, out.pickups);
    }
    return out;
  }

  /** 앞 줄 뒤끝(gapStart)부터 이번 줄까지의 틈에 반딧불/달의 가호를 배치 */
  planPickups(gapStart, row, v, list) {
    const rng = this.rng;
    const rowFront = row.dist - row.depth / 2;
    const gapLen = rowFront - gapStart;
    const passLanes = [0, 1, 2].filter((l) => row.cells[l] !== ROCK);

    if (this.wantOrb && gapLen > 8) {
      const lane = passLanes[Math.floor(rng() * passLanes.length)];
      list.push({ type: 'orb', lane, dist: gapStart + gapLen * 0.5, y: 1.0 });
      this.wantOrb = false;
      return;
    }
    if (rng() > 0.68) return;

    // 보상 차선: 통나무/가지가 있으면 그쪽 위·아래로 이어지게
    const special = passLanes.filter((l) => row.cells[l] === LOG || row.cells[l] === BRANCH);
    const lane = special.length && rng() < 0.65
      ? special[Math.floor(rng() * special.length)]
      : passLanes[Math.floor(rng() * passLanes.length)];
    const cell = row.cells[lane];
    const spacing = 2.6;
    const n = 4 + Math.floor(rng() * 4);
    const halfJump = 0.3 * v; // 체공 중 이동 거리의 절반

    let lineEnd; // 줄 끝(이 지점 전까지 지면 높이 줄)
    if (cell === LOG) lineEnd = row.dist - halfJump - 0.6;
    else lineEnd = rowFront - 0.4;
    const lineStart = Math.max(gapStart + 1.5, lineEnd - spacing * (n - 1));
    for (let d = lineEnd; d >= lineStart - 0.01; d -= spacing) {
      list.push({ type: 'firefly', lane, dist: d, y: 0.7 });
    }
    if (cell === LOG) {
      for (let i = -2; i <= 2; i++) {
        const dz = (i / 2.5) * halfJump;
        const y = 0.55 + 1.6 * (1 - Math.pow(dz / halfJump, 2));
        list.push({ type: 'firefly', lane, dist: row.dist + dz, y });
      }
    } else if (cell === BRANCH) {
      list.push({ type: 'firefly', lane, dist: row.dist, y: 0.32 });
      list.push({ type: 'firefly', lane, dist: row.dist + 2.0, y: 0.32 });
    } else {
      list.push({ type: 'firefly', lane, dist: row.dist, y: 0.7 });
      list.push({ type: 'firefly', lane, dist: row.dist + 2.4, y: 0.7 });
    }
  }
}

/**
 * 공정성 검사: rows는 dist 순서. arrival(dist) => 플레이어 몸 앞끝이 그 거리에 닿는 시각.
 * 반환: 위반 목록(빈 배열이면 통과)
 */
export function checkFairness(rows, arrivalTime, speedOf) {
  const issues = [];
  const H = TUNING.playerHalfLen;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!rowPassable(r.cells)) issues.push({ row: r.id, rule: 'no-path', cells: r.cells });
    const tArr = arrivalTime(r.dist - r.depth / 2 - H);
    const multi = r.cells.filter((c) => c !== EMPTY).length > 1;
    if (tArr < TUNING.singleOnlyUntil && multi) issues.push({ row: r.id, rule: 'combo-before-20s', t: tArr });
    if (i > 0) {
      const p = rows[i - 1];
      const tLeave = arrivalTime(p.dist + p.depth / 2 + H); // 몸 뒤끝이 앞 장애물을 벗어난 시각
      const reaction = tArr - tLeave;
      if (reaction < TUNING.minReaction - 1e-6) issues.push({ row: r.id, rule: 'reaction', reaction, v: speedOf(tArr) });
    }
  }
  return issues;
}
