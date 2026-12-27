// Human-model playtest bot (QA only). It plays through the same intent queue
// as the keyboard, but with a human-like perception → decision → action delay,
// timing noise and occasional misreads, so many runs can be "played" to check
// the difficulty curve and to log where and why hits happen.
import type { Intent } from '../core/Input';
import { createSeededRandom } from '../utils/random';
import { FOX_HALF_DEPTH } from './config';
import { laneAction, passableLanes, type LaneAction, type ObstacleRow } from './Spawner';

export interface BotProfile {
  name: string;
  /** Base perception + decision time (s). */
  reaction: number;
  /** Std-dev of the reaction time (s). */
  reactionJitter: number;
  /** Extra decision time per distinct obstacle type in a row (s). */
  complexity: number;
  /** Std-dev of jump/slide press timing (s). */
  timingSigma: number;
  /** Chance to misread a row (wrong action or wrong lane). */
  mistakeRate: number;
  /** How far ahead (s) a row can be read through the fog. */
  vision: number;
}

export const BOT_PROFILES: Record<string, BotProfile> = {
  perfect: { name: 'perfect', reaction: 0, reactionJitter: 0, complexity: 0, timingSigma: 0, mistakeRate: 0, vision: 3 },
  skilled: { name: 'skilled', reaction: 0.26, reactionJitter: 0.04, complexity: 0.03, timingSigma: 0.03, mistakeRate: 0.01, vision: 2.4 },
  average: { name: 'average', reaction: 0.34, reactionJitter: 0.06, complexity: 0.05, timingSigma: 0.045, mistakeRate: 0.025, vision: 2.2 },
  novice: { name: 'novice', reaction: 0.44, reactionJitter: 0.08, complexity: 0.08, timingSigma: 0.065, mistakeRate: 0.05, vision: 2.0 },
};

/** How much the misread rate multiplies under full time pressure. */
const PRESSURE_GAIN = 3;

export interface BotView {
  rows: readonly ObstacleRow[];
  distance: number;
  speed: number;
  runTime: number;
  foxLane: number; // -1..1
  grounded: boolean;
  sliding: boolean;
}

interface Plan {
  rowId: number;
  decideAt: number;
  decided: boolean;
  lane: number; // 0..2
  action: LaneAction;
  pressAt: number;
  pressed: boolean;
}

export class PlaytestBot {
  private rng: () => number;
  private plan: Plan | null = null;
  get planRow(): number { return this.plan ? this.plan.rowId : -1; }
  private lastClearTime = 0;
  private lastRowId = -1;
  /** rowId → why the bot was going to fail it (QA attribution only). */
  readonly notes = new Map<number, string>();
  readonly trace = new Map<number, string>();

  constructor(readonly profile: BotProfile, seed: number) {
    // Hash the seed: neighbouring seeds must not give correlated first draws.
    const h = Math.imul((seed ^ 0x5bd1e995) >>> 0, 0x9e3779b1) ^ Math.imul(seed >>> 0, 0x85ebca6b);
    this.rng = createSeededRandom(h ^ (h >>> 13));
  }

  private gauss(): number {
    const u = Math.max(1e-6, this.rng());
    const v = this.rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  update(view: BotView, push: (intent: Intent) => void): void {
    const p = this.profile;
    const row = view.rows.find((r) => r.d + r.depth + FOX_HALF_DEPTH > view.distance);
    if (!row) return;
    const timeToRow = (row.d - view.distance - FOX_HALF_DEPTH) / view.speed;

    if (!this.plan || this.plan.rowId !== row.id) {
      if (this.lastRowId !== -1 && this.lastRowId !== row.id) this.lastClearTime = view.runTime;
      this.lastRowId = row.id;
      // Attention moves to this row once it is readable and the last one is behind.
      const visibleAt = view.runTime + Math.max(0, timeToRow - p.vision);
      const noticeAt = Math.max(visibleAt, this.lastClearTime - 0.2);
      const kinds = new Set(row.wideLog ? ['log'] : row.cells.filter((c) => c !== 'none')).size;
      const decideAt =
        noticeAt + Math.max(0.08 * Math.sign(p.reaction), p.reaction + this.gauss() * p.reactionJitter + p.complexity * kinds);
      this.plan = { rowId: row.id, decideAt, decided: false, lane: view.foxLane + 1, action: 'run', pressAt: Infinity, pressed: false };
    }
    const plan = this.plan;

    if (!plan.decided && view.runTime >= plan.decideAt) {
      plan.decided = true;
      const foxLane = view.foxLane + 1;
      const lanes = passableLanes(row);
      let best = lanes[0];
      let bestCost = Infinity;
      for (const lane of lanes) {
        const cost = Math.abs(lane - foxLane) + (laneAction(row, lane) === 'run' ? 0 : 0.6);
        if (cost < bestCost) {
          bestCost = cost;
          best = lane;
        }
      }
      plan.lane = best;
      plan.action = laneAction(row, best);
      // Speed–accuracy trade-off: misreads climb when the time left after
      // deciding (minus lane travel) gets short, as they do for people.
      const travel = Math.abs(best - foxLane) * 0.15;
      const slack = timeToRow - travel;
      const pressure = Math.min(1, Math.max(0, (0.6 - slack) / 0.4));
      if (this.rng() < p.mistakeRate * (1 + PRESSURE_GAIN * pressure)) {
        // Misread: wrong verb, or stays in a blocked lane.
        if (plan.action === 'jump') plan.action = 'slide';
        else if (plan.action === 'slide') plan.action = 'jump';
        else plan.lane = foxLane;
        this.notes.set(row.id, 'misread');
      }
      const lead = plan.action === 'jump' ? 0.12 : 0.09;
      const arrival = view.runTime + timeToRow;
      plan.pressAt = arrival - lead + this.gauss() * p.timingSigma;
      // Lane travel needs ~0.12 s before the fox clears the old lane.
      const laneSlack = timeToRow - (Math.abs(plan.lane - foxLane) > 0 ? 0.12 * Math.abs(plan.lane - foxLane) : 0);
      if (!this.notes.has(row.id) && (laneSlack < 0 || plan.pressAt < view.runTime - 0.02)) this.notes.set(row.id, 'too-late');
    }
    if (!plan.decided) return;

    const foxLane = view.foxLane + 1;
    if (plan.lane < foxLane) push('left');
    else if (plan.lane > foxLane) push('right');

    if (!plan.pressed && view.runTime >= plan.pressAt) {
      this.trace.set(plan.rowId, `${plan.action}@L${plan.lane} dec ${plan.decideAt.toFixed(2)} press ${plan.pressAt.toFixed(2)} at ${view.runTime.toFixed(2)} fox L${foxLane} g${view.grounded ? 1 : 0}`);
      if (plan.action === 'jump') {
        push('jump');
        plan.pressed = true;
      } else if (plan.action === 'slide') {
        push('slide');
        plan.pressed = true;
      } else plan.pressed = true;
    }
  }
}
