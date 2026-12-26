// 장애물 · 반딧불 · 파워업 배치기 (three.js 의존 없음 → Node 테스트 가능)
//
// 좌표: s = 트랙 위 누적 거리(m). 플레이어는 항상 s = dist 에 있다.
//
// 공정성 보장 방식
//  1) 줄(row)마다 isRowFair: 비어 있거나 점프/슬라이드로 지나갈 수 있는 차선이 최소 하나.
//     바위(못 넘음)는 한 줄에 최대 두 개.
//  2) 반응 시간: 앞줄을 완전히 지난 순간부터 다음 줄에 닿기까지 ≥ 0.8초.
//     속도는 시간에 대해 단조 증가하므로, "현재 속도로 계산한 도착 예상 시각"(실제보다 늦거나 같음)의
//     속도 vUp 은 두 줄 사이 실제 속도의 상한이다. 빈 거리 ≥ 0.8 × vUp 이면 실제 반응 시간 ≥ 0.8초.
//  3) 처음 20초: 도착 시각의 하한 tLow = t + (s - dist)/vUp 이 20초 미만이면 한 차선 장애물만.

import { CFG, OB, laneX, speedAt } from './config.js';

export const TIERS = [
  // t: 도착 시각 하한(초)부터 적용, gap: 목표 반응 시간 범위(초)
  { t: 0,   gap: [1.6, 2.2],  trail: 0.7, pats: { single: 1 } },
  { t: 20,  gap: [1.2, 1.75], trail: 0.65, pats: { single: 0.38, rock2: 0.2, log3: 0.14, branch3: 0.1, mix2: 0.18 } },
  { t: 60,  gap: [1.0, 1.45], trail: 0.6,  pats: { single: 0.14, rock2: 0.2, log3: 0.1, branch3: 0.1, mix2: 0.2, rock2x: 0.14, mix3: 0.12 } },
  { t: 110, gap: [0.8, 1.2],  trail: 0.6,  pats: { single: 0.06, rock2: 0.2, log3: 0.1, branch3: 0.1, mix2: 0.18, rock2x: 0.2, mix3: 0.16 } },
];

export function tierAt(t) {
  let tier = TIERS[0];
  for (const T of TIERS) if (t >= T.t) tier = T;
  return tier;
}

export function rowHalfDepth(row) {
  if (row.wide) return OB[row.wide].hd;
  let hd = 0;
  for (const c of row.cells) if (c) hd = Math.max(hd, OB[c].hd);
  return hd;
}

export function passable(type) { return type === null || type === 'log' || type === 'branch'; }

export function isRowFair(row) {
  if (row.wide) {
    return row.cells.every((c) => c === null) && (row.wide === 'log' || row.wide === 'branch');
  }
  const n = row.cells.filter(Boolean).length;
  if (n === 0) return false;
  const rocks = row.cells.filter((c) => c === 'rock').length;
  return rocks <= 2 && row.cells.some(passable);
}

export function isSingle(row) {
  return !row.wide && row.cells.filter(Boolean).length === 1;
}

const TYPE_W = { log: 0.38, rock: 0.36, branch: 0.26 };

function makePattern(kind, rng) {
  const cells = [null, null, null];
  let wide = null;
  switch (kind) {
    case 'single': cells[rng.int(3)] = rng.weighted(TYPE_W); break;
    case 'rock2': { const f = rng.int(3); for (let i = 0; i < 3; i++) if (i !== f) cells[i] = 'rock'; break; }
    case 'log3': wide = 'log'; break;
    case 'branch3': wide = 'branch'; break;
    case 'mix2': {
      const f = rng.int(3);
      const pair = rng.pick([['rock', 'log'], ['rock', 'branch'], ['log', 'branch'], ['log', 'log'], ['branch', 'branch'], ['rock', 'rock']]);
      const lanes = [0, 1, 2].filter((i) => i !== f);
      if (rng() < 0.5) pair.reverse();
      cells[lanes[0]] = pair[0]; cells[lanes[1]] = pair[1];
      break;
    }
    case 'rock2x': { const f = rng.int(3); for (let i = 0; i < 3; i++) cells[i] = i === f ? (rng() < 0.55 ? 'log' : 'branch') : 'rock'; break; }
    case 'mix3': {
      const set = rng.pick([['rock', 'log', 'branch'], ['rock', 'log', 'log'], ['rock', 'branch', 'branch'], ['log', 'branch', 'log']]);
      for (let i = set.length - 1; i > 0; i--) { const j = rng.int(i + 1); [set[i], set[j]] = [set[j], set[i]]; }
      for (let i = 0; i < 3; i++) cells[i] = set[i];
      break;
    }
  }
  return { cells, wide };
}

export class Spawner {
  constructor(rng) { this.rng = rng; this.reset(); }

  reset() {
    this.prev = null;           // 직전 줄
    this.nextId = 1;
    this.nextPowerT = this.rng.range(CFG.powerMin, CFG.powerMax);
    this.rowsMade = 0;
  }

  // ctx: { t: 플레이 시간, dist: 달린 거리 }
  // 반환: { rows, fireflies, powerups } (이번 호출에서 새로 만든 것만)
  generate(ctx) {
    const out = { rows: [], fireflies: [], powerups: [] };
    let guard = 0;
    while (guard++ < 64) {
      const nextMin = this.prev ? this.prev.s : 0;
      if (nextMin > ctx.dist + CFG.spawnAhead) break;
      this._makeRow(ctx, out);
    }
    return out;
  }

  _vNow(ctx) { return Math.max(1, speedAt(ctx.t)); }
  // 위치 s의 도착 속도 상한
  _vUp(ctx, s) { return speedAt(ctx.t + Math.max(0, s - ctx.dist) / this._vNow(ctx)); }
  _tLow(ctx, s) { return ctx.t + Math.max(0, s - ctx.dist) / this._vUp(ctx, s); }
  _tEst(ctx, s) { return ctx.t + Math.max(0, s - ctx.dist) / this._vNow(ctx); }

  _makeRow(ctx, out) {
    const rng = this.rng;
    const prev = this.prev;
    const pz = CFG.player.halfZ;

    // 1) 줄 내용 결정 (등급은 직전 줄 도착 하한 시각 기준 → 새 줄은 그보다 늦게 도착하므로 안전)
    const refS = prev ? prev.s : CFG.firstRowDistance;
    const tLowRef = prev ? this._tLow(ctx, refS) : 0;
    const tier = tierAt(tLowRef);
    const single = tLowRef < CFG.singleLaneUntil;
    let pat;
    for (let tries = 0; tries < 16; tries++) {
      const kind = single ? 'single' : rng.weighted(tier.pats);
      pat = makePattern(kind, rng);
      // 같은 전체폭 장애물이 연달아 나오지 않게
      if (prev && pat.wide && prev.wide === pat.wide) continue;
      if (isRowFair(pat)) break;
    }
    const row = { id: this.nextId++, cells: pat.cells, wide: pat.wide, s: 0, hd: 0, path: 1, tLow: 0, vUp: 0 };
    row.hd = rowHalfDepth(row);

    // 2) 위치 결정 — 반응 시간 보장
    if (!prev) {
      row.s = CFG.firstRowDistance;
    } else {
      let gapT = rng.range(tier.gap[0], tier.gap[1]);
      if (rng() < 0.1) gapT *= 1.6;               // 가끔 숨 돌릴 구간
      gapT = Math.max(gapT, CFG.minReaction);
      const fixed = prev.hd + row.hd + 2 * pz;
      // vUp(s)는 s에 대해 단조 증가 → 넉넉한 시험 위치에서 구한 vUp 은 실제 위치의 vUp 이상
      const sTest = prev.s + fixed + gapT * CFG.speedMax;
      const vUp = this._vUp(ctx, sTest);
      row.s = prev.s + fixed + gapT * vUp;
      row.vUp = vUp;
    }
    row.tLow = this._tLow(ctx, row.s);

    // 3) 반딧불 길 차선 선택
    const prevPath = prev ? prev.path : 1;
    if (row.wide) {
      row.path = prevPath;
    } else {
      const w = row.cells.map((c, i) => {
        if (!passable(c)) return 0;
        const d = Math.abs(i - prevPath);
        return (c === null ? 3 : 1.2) * (d === 0 ? 1.6 : d === 1 ? 1.0 : 0.6);
      });
      let sum = w[0] + w[1] + w[2], r = rng() * sum;
      row.path = 0;
      for (let i = 0; i < 3; i++) { r -= w[i]; if (r <= 0 && w[i] > 0) { row.path = i; break; } }
      if (w[row.path] === 0) row.path = w.findIndex((v) => v > 0);
    }

    out.rows.push(row);

    // 4) 반딧불 · 파워업 (직전 줄 ~ 이번 줄 사이)
    const startS = prev ? prev.s + prev.hd + 1.6 : ctx.dist + 12;
    const endS = row.s - row.hd - 1.6;
    const ff = [];
    if (endS - startS > 3 && rng() < tier.trail) {
      const fromX = laneX(prevPath), toX = laneX(row.path);
      const step = 3.0;
      const len = endS - startS;
      const n = Math.max(2, Math.floor(len / step));
      // 길이가 길면 줄 바로 앞 일부만 (너무 많은 반딧불 방지)
      const maxN = 4;     // 줄 앞 짧은 무리(최대 5개 + 통과 반딧불) — 콤보는 무리를 이어 갈 때만 유지
      const first = Math.max(0, n - maxN);
      for (let k = first; k <= n; k++) {
        const s = startS + (len * k) / n;
        const u = (s - startS) / len;
        const m = Math.min(1, u / 0.45);
        const x = fromX + (toX - fromX) * (m * m * (3 - 2 * m));
        ff.push({ s, x, y: 0.8 });
      }
      // 이번 줄의 길 차선 통과 방식에 맞춘 반딧불
      const pathType = row.wide || row.cells[row.path];
      const px = laneX(row.path);
      if (pathType === 'log') {
        ff.push({ s: row.s - 1.5, x: px, y: 1.55 }, { s: row.s, x: px, y: 2.05 }, { s: row.s + 1.5, x: px, y: 1.55 });
      } else if (pathType === 'branch') {
        ff.push({ s: row.s - 1.0, x: px, y: 0.38 }, { s: row.s, x: px, y: 0.38 }, { s: row.s + 1.0, x: px, y: 0.38 });
      } else {
        ff.push({ s: row.s, x: px, y: 0.8 });
      }
    }

    // 파워업: 간격 중간 70% 지점, 길 차선 위
    if (prev && endS - startS > 4) {
      const sp = startS + (endS - startS) * 0.72;
      if (this._tLow(ctx, sp) >= this.nextPowerT) {
        const pu = { s: sp, x: laneX(row.path), y: 1.0 };
        out.powerups.push(pu);
        this.nextPowerT = this._tEst(ctx, sp) + rng.range(CFG.powerMin, CFG.powerMax);
        for (let i = ff.length - 1; i >= 0; i--) if (Math.abs(ff[i].s - sp) < 1.8) ff.splice(i, 1);
      }
    }
    for (const f of ff) out.fireflies.push(f);

    this.prev = row;
    this.rowsMade++;
    return row;
  }
}
