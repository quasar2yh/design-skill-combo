// 장애물 · 반딧불 · 파워업 배치기. three.js에 의존하지 않는 순수 로직이라 Node에서 공정성 테스트가 가능하다.
import { CFG, OBST, speedAt } from './config.js';

export const PLAYER_DEPTH = 0.7;          // 플레이어 충돌 박스 앞뒤 길이
const MAX_DEPTH = Math.max(OBST.log.depth, OBST.branch.depth, OBST.rock.depth);

// 한 차선이 어떤 행동으로 통과 가능한지
export function laneEscape(type) {
  if (!type) return 'run';
  if (type === 'log') return 'jump';
  if (type === 'branch') return 'slide';
  return null; // rock: 통과 불가
}

// 공정성 규칙 1: 같은 줄에 피할 수 있는 길이 하나 이상
export function rowPassable(cells) {
  return cells.some((c) => laneEscape(c) !== null);
}

export function rowDepth(cells) {
  let d = 0;
  for (const c of cells) if (c) d = Math.max(d, OBST[c].depth);
  return d;
}

// 연속된 두 줄 사이의 빈 거리(앞 줄 뒤끝 → 다음 줄 앞끝, 플레이어 몸길이 포함)
export function edgeGap(a, b) {
  return (b.d - b.depth / 2) - (a.d + a.depth / 2) - PLAYER_DEPTH;
}

// 시간대별 난이도: 반응 시간(초) 범위와 패턴 가중치
function tier(t) {
  if (t < CFG.singleOnlyUntil) return { gap: [1.55, 2.1], w: { single: 1 } };
  if (t < 60) return {
    gap: [1.2, 1.65],
    w: { single: 5, rock2: 2, fullLog: 1.5, logRock: 1.5, branchRock: 1.2 },
  };
  if (t < 100) return {
    gap: [0.98, 1.38],
    w: { single: 3, rock2: 2.5, fullLog: 1.5, fullBranch: 1.2, logRock: 1.6, branchRock: 1.6, logBranch: 1, rock2Log: 1, rock2Branch: 1 },
  };
  if (t < 150) return {
    gap: [0.88, 1.2],
    w: { single: 2, rock2: 2.5, fullLog: 1.4, fullBranch: 1.4, logRock: 1.5, branchRock: 1.5, logBranch: 1.2, rock2Log: 1.6, rock2Branch: 1.6, mixed3: 1.4 },
  };
  return {
    gap: [0.8, 1.04],
    w: { single: 1, rock2: 2.5, fullLog: 1.2, fullBranch: 1.2, logRock: 1.4, branchRock: 1.4, logBranch: 1.2, rock2Log: 2, rock2Branch: 2, mixed3: 2 },
  };
}

export class Spawner {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.nextD = CFG.firstRowDistance;
    this.prev = null;
    this.nextPowerT = this.range(CFG.powerMin, CFG.powerMax);
    this.lastPattern = '';
    this.history = []; // 디버그 · 테스트용 (최근 줄만 유지)
  }

  range(a, b) { return a + (b - a) * this.rng(); }
  int(n) { return Math.floor(this.rng() * n); }
  pick(arr) { return arr[this.int(arr.length)]; }

  weighted(w) {
    let total = 0;
    for (const k in w) total += w[k];
    let r = this.rng() * total;
    for (const k in w) { r -= w[k]; if (r <= 0) return k; }
    return Object.keys(w)[0];
  }

  shuffledLanes() {
    const l = [0, 1, 2];
    for (let i = 2; i > 0; i--) { const j = this.int(i + 1); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  makeCells(pattern) {
    const c = [null, null, null];
    const [a, b, d] = this.shuffledLanes();
    switch (pattern) {
      case 'single': c[a] = this.pick(['log', 'branch', 'rock']); break;
      case 'rock2': c[a] = 'rock'; c[b] = 'rock'; break;
      case 'fullLog': c[0] = c[1] = c[2] = 'log'; break;
      case 'fullBranch': c[0] = c[1] = c[2] = 'branch'; break;
      case 'logRock': c[a] = 'rock'; c[b] = 'log'; break;
      case 'branchRock': c[a] = 'rock'; c[b] = 'branch'; break;
      case 'logBranch': c[a] = 'log'; c[b] = 'branch'; break;
      case 'rock2Log': c[a] = 'rock'; c[b] = 'rock'; c[d] = 'log'; break;
      case 'rock2Branch': c[a] = 'rock'; c[b] = 'rock'; c[d] = 'branch'; break;
      case 'mixed3': c[a] = 'rock'; c[b] = 'log'; c[d] = 'branch'; break;
    }
    return c;
  }

  // D: 플레이어가 달린 거리, t: 경과 시간, v: 현재 속도
  update(D, t, v, out) {
    out.rows.length = 0; out.flies.length = 0; out.powers.length = 0;
    const horizon = D + CFG.spawnAhead;
    let guard = 0;
    while (this.nextD < horizon && guard++ < 8) {
      // 이 줄에 도달할 예상 시각 (속도는 단조 증가 → 실제 도달은 더 이르고, 그때 속도는 이 값 이하)
      const tArr = t + (this.nextD - D) / Math.max(v, 1);
      // 패턴 선택은 도달 시각을 보수적으로(이르게) 잡아 '처음 20초 단일 차선' 규칙을 지킨다
      const tr = tier(tArr - 0.5);
      let pattern = this.weighted(tr.w);
      if (pattern === this.lastPattern && pattern !== 'single') pattern = this.weighted(tr.w);
      let cells = this.makeCells(pattern);
      if (!rowPassable(cells)) { pattern = 'single'; cells = this.makeCells('single'); } // 안전장치
      const full = pattern === 'fullLog' ? 'log' : pattern === 'fullBranch' ? 'branch' : null;
      let row = { d: this.nextD, cells, full, depth: rowDepth(cells), pattern, tArr };

      // 공정성 규칙 2: 앞 줄과의 반응 시간 확보 (안전장치 — 계획 단계에서 이미 보장)
      if (this.prev) {
        const vArr = speedAt(tArr);
        const need = CFG.minReactionTime * vArr;
        const g = edgeGap(this.prev, row);
        if (g < need) row.d += need - g + 0.01;
      }

      out.rows.push(row);
      this.placeExtras(this.prev, row, tArr, out);
      this.history.push(row);
      if (this.history.length > 64) this.history.shift();
      this.prev = row;
      this.lastPattern = pattern;

      // 다음 줄 위치 계획: 반응 시간 × 도달 시점 속도(+여유) + 두 줄의 깊이 + 몸길이
      const gapT = Math.max(CFG.minReactionTime, this.range(tr.gap[0], tr.gap[1]));
      const vNext = speedAt(tArr + gapT + 0.5);
      this.nextD = row.d + row.depth / 2 + PLAYER_DEPTH + gapT * vNext + MAX_DEPTH / 2;
    }
    return out;
  }

  // 반딧불 줄과 파워업 배치 (앞 줄 a → 이번 줄 b 사이의 구간)
  placeExtras(a, b, tArr, out) {
    const start = a ? a.d + a.depth / 2 + 2.2 : b.d - 26;
    const end = b.d + 2.6;
    const v = speedAt(tArr);

    // 다음 줄에서 통과 가능한 차선을 따라 반딧불을 깔아 '읽는 길'을 안내
    const open = [0, 1, 2].filter((l) => laneEscape(b.cells[l]) !== null);
    let trailLane = -1;
    if (this.rng() < 0.72 && open.length) {
      trailLane = this.pick(open);
      const type = b.cells[trailLane];
      const spacing = 2.3;
      const len = end - start;
      const n = Math.min(12, Math.floor(len / spacing));
      const s0 = end - n * spacing;
      for (let i = 0; i <= n; i++) {
        const d = s0 + i * spacing;
        if (d < start - 0.01) continue;
        const dd = d - b.d;
        let y = 0.95;
        if (type === 'log') {
          const half = v * CFG.jumpTime * 0.5;
          if (Math.abs(dd) < half) y = Math.max(0.95, 0.55 + CFG.jumpHeight * (1 - (dd / half) ** 2));
        } else if (type === 'branch') {
          if (Math.abs(dd) < 2.0) y = 0.42;
        }
        out.flies.push({ d, lane: trailLane, y });
      }
    }

    // 파워업 "달의 가호": 20–30초 간격으로 한 번
    if (a && tArr >= this.nextPowerT) {
      const empties = [0, 1, 2].filter((l) => !b.cells[l] && !a.cells[l]);
      let cands = empties.filter((l) => l !== trailLane);
      if (!cands.length) cands = empties;
      if (!cands.length) cands = [0, 1, 2].filter((l) => l !== trailLane);
      const lane = this.pick(cands);
      out.powers.push({ d: (a.d + b.d) / 2, lane, y: 1.0 });
      // 다음 줄이 올 때까지 최대 ~1.5초 밀릴 수 있으므로 상한을 살짝 당겨 20–30초 간격을 지킨다
      this.nextPowerT = tArr + this.range(CFG.powerMin, CFG.powerMax - 1.6);
    }
  }
}
