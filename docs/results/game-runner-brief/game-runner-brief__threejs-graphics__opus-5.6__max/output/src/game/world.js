/**
 * 게임 규칙. 화면이나 소리를 전혀 모르는 순수한 상태 기계다.
 * 바깥에서는 jump/slide/lane/steer로 조작하고, step 뒤에 events를 읽어 연출에 쓴다.
 */
import { PLAY, WORLD } from '../config.js';
import { clamp, spring } from '../core/math.js';
import { Course } from './course.js';

const STEP = 1 / 120;
const GRAVITY = (8 * PLAY.jumpHeight) / PLAY.jumpTime ** 2;
const LAUNCH = (4 * PLAY.jumpHeight) / PLAY.jumpTime;

/** 여우의 판정 크기. 보이는 몸보다 조금 작아 스치는 것은 봐준다. */
export const BODY = { halfWidth: 0.26, front: 0.55, back: 0.35, stand: 1.2, crouch: 0.6 };

/** 장애물의 판정 크기 */
export const SHAPE = {
  bramble: { halfWidth: 0.82, depth: 0.42, top: 1.55 },
  log: { depth: 0.36, top: 0.74 },
  root: { halfWidth: 0.95, depth: 0.5, top: 2.1 },
  arch: { depth: 0.36, bottom: 1.0, top: 2.8 },
};

export class World {
  constructor(seed, { gentle = true } = {}) {
    this.seed = seed;
    this.course = new Course(seed, gentle);
    this.phase = 'ready'; // ready → run → dying → over
    this.time = 0;
    this.s = 0;
    this.speed = 0;
    this.side = { x: 0, v: 0 };
    this.targetX = 0;
    this.lane = 0;
    this.y = 0;
    this.vy = 0;
    this.airborne = false;
    this.sliding = 0; // 남은 시간
    this.slideSpent = 0;
    this.slideHeld = false;
    this.buffer = null;
    this.light = PLAY.lightMax;
    this.tails = 1;
    this.bestTails = 1;
    this.progress = 0; // 다음 꼬리까지 모은 반딧불
    this.score = 0;
    this.collected = 0;
    this.streak = 0;
    this.streakTimer = 0;
    this.invulnerable = 0;
    this.slow = 0;
    this.hits = 0;
    this.dyingTime = 0;
    this.events = [];
    this.course.extend(WORLD.spawnAhead);
  }

  get hazards() {
    return this.course.hazards;
  }
  get flies() {
    return this.course.flies;
  }
  get x() {
    return this.side.x;
  }
  get distance() {
    return Math.floor(this.s);
  }
  /** 다음 꼬리까지 진행률 */
  get tailProgress() {
    return this.tails >= PLAY.maxTails ? 1 : this.progress / PLAY.tailCost[this.tails - 1];
  }

  emit(type, data) {
    this.events.push({ type, ...data });
  }

  // ── 조작 ──────────────────────────────────────────────
  start() {
    if (this.phase !== 'ready') return;
    this.phase = 'run';
    this.emit('start');
  }

  laneStep(direction) {
    if (this.phase !== 'run') return;
    const next = clamp(this.lane + direction, -1, 1);
    if (next === this.lane && Math.abs(this.targetX - next * PLAY.laneWidth) < 0.05) return;
    this.lane = next;
    this.targetX = next * PLAY.laneWidth;
    this.emit('lane', { direction });
  }

  steer(x) {
    if (this.phase !== 'run') return;
    this.targetX = clamp(x, -PLAY.reachX, PLAY.reachX);
    this.lane = clamp(Math.round(this.targetX / PLAY.laneWidth), -1, 1);
  }

  jump() {
    this.buffer = { action: 'jump', left: PLAY.inputBuffer };
  }

  slide() {
    this.buffer = { action: 'slide', left: PLAY.inputBuffer };
  }

  // ── 진행 ──────────────────────────────────────────────
  update(dt) {
    let left = Math.min(dt, 0.1);
    const steps = Math.max(1, Math.ceil(left / STEP - 1e-6));
    left /= steps;
    for (let i = 0; i < steps; i++) this.step(left);
  }

  step(dt) {
    if (this.phase === 'ready' || this.phase === 'over') return;
    this.time += dt;
    const running = this.phase === 'run';

    // 속도: 시간에 따라 꾸준히 오르고, 부딪히면 잠시 떨어진다.
    let goal = Math.min(PLAY.maxSpeed, PLAY.startSpeed + PLAY.accel * this.time);
    if (this.slow > 0) {
      const u = this.slow / PLAY.hitRecover;
      goal *= 1 - (1 - PLAY.hitSlow) * u * u;
      this.slow = Math.max(0, this.slow - dt);
    }
    if (!running) goal = 0;
    const response = running ? (this.time < 2 ? 2.6 : 9) : 1.9;
    this.speed += (goal - this.speed) * (1 - Math.exp(-response * dt));
    this.s += this.speed * dt;

    spring(this.side, running ? this.targetX : this.side.x, PLAY.steerStiffness, PLAY.steerDamping, dt);
    this.vertical(dt);
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.streakTimer -= dt;
    if (this.streakTimer <= 0) this.streak = 0;

    if (running) {
      this.collide();
      this.collect();
      if (this.time > 3) {
        const before = this.light;
        this.light -= PLAY.drain(this.time) * dt;
        if (before > 25 && this.light <= 25) this.emit('low');
      }
      this.score += this.speed * dt;
      if (this.light <= 0) this.die();
    } else {
      this.dyingTime += dt;
      if (this.dyingTime > 2.3) {
        this.phase = 'over';
        this.emit('over');
      }
    }

    this.course.extend(this.s + WORLD.spawnAhead);
    this.retire();
  }

  vertical(dt) {
    if (this.buffer) {
      const { action } = this.buffer;
      if (action === 'jump' && !this.airborne) {
        this.airborne = true;
        this.vy = LAUNCH;
        this.sliding = 0;
        this.buffer = null;
        this.emit('jump');
      } else if (action === 'slide') {
        if (!this.airborne) {
          this.beginSlide();
          this.buffer = null;
        } else {
          // 공중에서 누르면 빠르게 내려와 그대로 미끄러진다.
          this.diving = true;
          this.buffer.left = PLAY.inputBuffer;
        }
      }
      if (this.buffer && (this.buffer.left -= dt) <= 0) this.buffer = null;
    }

    if (this.airborne) {
      const g = GRAVITY + (this.diving ? PLAY.fastFall : 0);
      this.y += this.vy * dt - 0.5 * g * dt * dt;
      this.vy -= g * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.airborne = false;
        this.emit('land', { hard: this.diving });
        if (this.diving) this.beginSlide();
        this.diving = false;
      }
    } else if (this.sliding > 0) {
      this.sliding -= dt;
      this.slideSpent += dt;
      if (this.slideHeld && this.sliding <= 0.05 && this.slideSpent < PLAY.slideHold) this.sliding = 0.05;
    }
  }

  beginSlide() {
    if (this.sliding <= 0) this.emit('slide');
    this.sliding = PLAY.slideTime;
    this.slideSpent = 0;
  }

  get rise() {
    return clamp(this.vy / LAUNCH, -1, 1);
  }

  /** 장애물 h에 닿았는지. 닿은 부위를 돌려준다. */
  touches(h) {
    const ds = h.s - this.s;
    const near = (depth) => ds < depth + BODY.front && ds > -(depth + BODY.back);
    const top = this.y + (this.sliding > 0 && !this.airborne ? BODY.crouch : BODY.stand);
    if (h.type === 'bramble') {
      const b = SHAPE.bramble;
      return near(b.depth) && Math.abs(this.x - h.x) < b.halfWidth + BODY.halfWidth && this.y < b.top;
    }
    if (h.type === 'arch') {
      const a = SHAPE.arch;
      return near(a.depth) && top > a.bottom && this.y < a.top;
    }
    if (h.root) {
      const r = SHAPE.root;
      if (near(r.depth) && Math.abs(this.x - h.root * PLAY.laneWidth) < r.halfWidth + BODY.halfWidth && this.y < r.top) return true;
    }
    return near(SHAPE.log.depth) && this.y < SHAPE.log.top;
  }

  collide() {
    for (const h of this.hazards) {
      if (h.s - this.s > 3) break;
      if (h.done || !this.touches(h)) continue;
      if (this.invulnerable > 0) continue;
      h.done = true;
      this.hits++;
      this.invulnerable = PLAY.invulnerable;
      this.slow = PLAY.hitRecover;
      this.light -= PLAY.hitCost(this.time);
      const lost = this.tails > 1;
      if (lost) this.tails--;
      this.progress = 0;
      this.streak = 0;
      this.emit('hit', { hazard: h, x: this.x, y: this.y, s: this.s, lost });
    }
  }

  collect() {
    const center = this.y + (this.sliding > 0 && !this.airborne ? 0.35 : 0.68);
    for (const f of this.flies) {
      const ds = f.s - this.s;
      if (ds > 2) break;
      if (f.taken || ds < -1.2 || ds > 0.7) continue;
      if (Math.hypot(f.x - this.x, (f.y - center) * 0.9) > PLAY.magnet) continue;
      f.taken = 1;
      this.collected++;
      this.streak++;
      this.streakTimer = 0.75;
      this.light = Math.min(PLAY.lightMax, this.light + PLAY.lightPerFirefly);
      const points = PLAY.pointsPerFirefly * this.tails;
      this.score += points;
      this.emit('collect', { fly: f, points, streak: this.streak });
      if (this.tails < PLAY.maxTails && ++this.progress >= PLAY.tailCost[this.tails - 1]) {
        this.tails++;
        this.progress = 0;
        this.bestTails = Math.max(this.bestTails, this.tails);
        this.emit('tail', { count: this.tails });
      }
    }
  }

  die() {
    this.light = 0;
    this.phase = 'dying';
    this.sliding = 0;
    this.emit('die');
  }

  retire() {
    const limit = this.s - WORLD.despawnBehind;
    const drop = (list) => {
      let n = 0;
      while (n < list.length && list[n].s < limit) n++;
      if (n) list.splice(0, n);
    };
    drop(this.course.hazards);
    drop(this.course.flies);
  }
}
