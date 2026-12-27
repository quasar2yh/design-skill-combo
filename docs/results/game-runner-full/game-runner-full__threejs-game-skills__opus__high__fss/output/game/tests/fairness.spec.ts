// Pure-logic fairness proof for the obstacle generator. Runs many seeds for
// ten minutes of run time each and re-checks every rule independently of the
// spawner's own validator.
import { expect, test } from '@playwright/test';
import { FOX_HALF_DEPTH, MAX_SPEED, MIN_REACTION_TIME, SINGLE_LANE_ONLY_UNTIL } from '../src/game/config';
import { distanceAt, speedAt, timeAtDistance } from '../src/game/difficulty';
import {
  Spawner,
  laneAction,
  occupiedCells,
  passableLanes,
  type ObstacleRow,
  type SpawnOutput,
} from '../src/game/Spawner';

test('speed curve follows spec: 12 m/s, +10% per 30 s, capped at 24 m/s', () => {
  expect(speedAt(0)).toBeCloseTo(12);
  expect(speedAt(29.9)).toBeCloseTo(12);
  expect(speedAt(32)).toBeCloseTo(13.2);
  expect(speedAt(62)).toBeCloseTo(14.52);
  expect(speedAt(600)).toBeCloseTo(MAX_SPEED);
  for (const t of [5, 31, 47.3, 95, 400]) {
    expect(timeAtDistance(distanceAt(t))).toBeCloseTo(t, 4);
  }
});

test('no generated row breaks the fairness rules (30 seeds × 10 min)', () => {
  const report = { rows: 0, minReaction: Infinity, firstMulti: Infinity, powers: 0, fireflies: 0 };
  const powerGaps: number[] = [];
  for (let seed = 1; seed <= 30; seed += 1) {
    const spawner = new Spawner(seed);
    const out: SpawnOutput = { rows: [], pickups: [] };
    // Feed the spawner like the game loop does: a little further every frame.
    for (let t = 0; t <= 600; t += 1 / 30) spawner.update(distanceAt(t) + 96, out);
    expect(timeAtDistance(out.rows[out.rows.length - 1].d)).toBeGreaterThan(600);
    let prev: ObstacleRow | null = null;
    for (const row of out.rows) {
      // 1. Always at least one escape lane.
      expect(passableLanes(row).length, `seed ${seed} row ${row.id}`).toBeGreaterThan(0);
      // 2. ≥ 0.8 s reaction time at the real arrival speed.
      const arrival = timeAtDistance(row.d - FOX_HALF_DEPTH);
      if (prev) {
        const cleared = timeAtDistance(prev.d + prev.depth + FOX_HALF_DEPTH);
        const reaction = arrival - cleared;
        expect(reaction, `seed ${seed} row ${row.id}`).toBeGreaterThanOrEqual(MIN_REACTION_TIME);
        report.minReaction = Math.min(report.minReaction, reaction);
      }
      // 3. Only single-lane obstacles for the first 20 s.
      if (arrival < SINGLE_LANE_ONLY_UNTIL) expect(occupiedCells(row), `seed ${seed} row ${row.id}`).toBe(1);
      else if (occupiedCells(row) > 1) report.firstMulti = Math.min(report.firstMulti, arrival);
      // 4. Never three rocks.
      expect(row.cells.filter((c) => c === 'rock').length).toBeLessThan(3);
      prev = row;
    }
    // Pickups never sit inside a rock.
    let lastPower = 0;
    for (const pickup of out.pickups) {
      for (const row of out.rows) {
        if (pickup.d >= row.d - 0.2 && pickup.d <= row.d + row.depth + 0.2) {
          expect(laneAction(row, pickup.lane), `seed ${seed} pickup in rock`).not.toBe('blocked');
        }
      }
      if (pickup.kind === 'power') {
        const t = timeAtDistance(pickup.d);
        powerGaps.push(t - lastPower);
        lastPower = t;
        report.powers += 1;
      } else report.fireflies += 1;
    }
    expect(spawner.stats.violations, spawner.stats.violationLog.join('\n')).toBe(0);
    report.rows += out.rows.length;
  }
  // Power-up cadence ≈ 20–30 s (first one measured from t=0).
  for (const gap of powerGaps) {
    expect(gap).toBeGreaterThanOrEqual(19.5);
    expect(gap).toBeLessThanOrEqual(30.5);
  }
  console.log('fairness report', JSON.stringify({ ...report, powerGapMin: Math.min(...powerGaps), powerGapMax: Math.max(...powerGaps) }));
});
