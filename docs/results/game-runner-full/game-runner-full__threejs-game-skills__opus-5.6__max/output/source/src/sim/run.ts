import {
  DESPAWN_BEHIND,
  FIXED_DT,
  GRAVITY,
  HIT,
  JUMP,
  JUMP_VELOCITY,
  LANE,
  LIVES,
  MOON,
  PLAYER_BOX,
  SCORE,
  SLIDE,
  SPAWN_AHEAD,
  laneX,
} from '../config';
import { speedAt, speedStepAt, stepSpeed } from './speed';
import { TrackGenerator, type TrackSink } from './track';
import type { Firefly, Intent, MoonCharm, Obstacle, Row, SimEvent } from './types';

const easeOut = (k: number): number => 1 - (1 - k) * (1 - k) * (1 - k);

export interface PlayerState {
  lane: number;
  x: number;
  /** 발이 떠 있는 높이(m) */
  y: number;
  vy: number;
  grounded: boolean;
  sliding: boolean;
  /** 남은 슬라이드 시간(초) */
  slideLeft: number;
  /** 이번 점프에서 공중에 떠 있던 시간(초) */
  airTime: number;
  fastFalling: boolean;
}

/**
 * 게임 규칙 전부. 화면·소리·브라우저를 전혀 모르기 때문에
 * 테스트에서 같은 코드를 수천 판 돌려 공정성과 규칙을 검증할 수 있다.
 */
export class RunSim implements TrackSink {
  time = 0;
  distance = 0;
  speed = stepSpeed(0);
  lives: number = LIVES;
  fireflyScore = 0;
  fireflyCount = 0;
  bestStreak = 0;
  over = false;

  /** 남은 시간(초). 0이면 꺼져 있다. */
  hurtLeft = 0;
  moonLeft = 0;

  streak = 0;
  private lastPickupAt = -Infinity;

  readonly player: PlayerState = {
    lane: 1,
    x: 0,
    y: 0,
    vy: 0,
    grounded: true,
    sliding: false,
    slideLeft: 0,
    airTime: 0,
    fastFalling: false,
  };

  readonly rows: Row[] = [];
  readonly obstacles: Obstacle[] = [];
  readonly fireflies: Firefly[] = [];
  readonly moons: MoonCharm[] = [];
  /** 이번 프레임에 일어난 일. 화면과 소리는 이 목록만 보고 반응한다. */
  readonly events: SimEvent[] = [];

  private track: TrackGenerator;
  private laneFrom = 0;
  private laneClock: number = LANE.moveTime;
  private jumpPressedAt = -Infinity;
  private slideQueued = false;
  private accumulator = 0;

  constructor(public seed: number) {
    this.track = new TrackGenerator(seed);
    this.fillTrack();
  }

  get score(): number {
    return Math.floor(this.distance * SCORE.perMeter) + this.fireflyScore;
  }

  /** 지금 반딧불을 먹으면 이어지는 콤보의 남은 시간(초) */
  get comboLeft(): number {
    return Math.max(0, SCORE.comboWindow - (this.time - this.lastPickupAt));
  }

  get multiplier(): number {
    return Math.min(SCORE.comboMax, Math.max(1, this.streak));
  }

  get invincible(): boolean {
    return this.hurtLeft > 0 || this.moonLeft > 0;
  }

  press(intent: Intent): void {
    if (this.over) return;
    const player = this.player;
    if (intent === 'left' || intent === 'right') {
      const dir = intent === 'left' ? -1 : 1;
      const lane = Math.min(LANE.count - 1, Math.max(0, player.lane + dir));
      if (lane === player.lane) return;
      player.lane = lane;
      this.laneFrom = player.x;
      this.laneClock = 0;
      this.events.push({ type: 'laneChange', dir });
      return;
    }
    if (intent === 'jump') {
      if (player.grounded) this.startJump();
      else {
        this.jumpPressedAt = this.time;
        this.slideQueued = false;
      }
      return;
    }
    if (player.grounded) this.startSlide();
    else {
      // 공중에서 아래: 빠르게 내려온 뒤 이어서 슬라이드
      player.vy = Math.min(player.vy, -JUMP.fastFall);
      player.fastFalling = true;
      this.slideQueued = true;
      this.jumpPressedAt = -Infinity;
    }
  }

  /**
   * 실제 경과 시간을 받아 고정 스텝으로 나눠 진행한다. 남은 조각은 다음 프레임으로 넘긴다.
   * 부딪힌 순간에는 그 자리에서 멈춰, 히트스톱이 정확히 충돌 장면에서 시작되게 한다.
   */
  advance(delta: number): void {
    this.accumulator += delta;
    while (this.accumulator >= FIXED_DT) {
      this.accumulator -= FIXED_DT;
      const livesBefore = this.lives;
      this.step();
      if (this.lives < livesBefore) {
        this.accumulator = 0;
        return;
      }
    }
  }

  /**
   * 화면용 위치. 고정 스텝 뒤에 남은 자투리 시간만큼 이어 그려,
   * 모니터 주사율이 시뮬레이션과 맞지 않아도 떨리지 않는다. 판정에는 쓰지 않는다.
   */
  get viewDistance(): number {
    return this.distance + (this.over ? 0 : this.speed * this.accumulator);
  }

  get viewX(): number {
    if (this.laneClock >= LANE.moveTime) return this.player.x;
    const clock = Math.min(LANE.moveTime, this.laneClock + this.accumulator);
    return this.laneFrom + (laneX(this.player.lane) - this.laneFrom) * easeOut(clock / LANE.moveTime);
  }

  get viewY(): number {
    const { y, vy, grounded } = this.player;
    if (grounded) return 0;
    const t = this.accumulator;
    return Math.max(0, y + vy * t - 0.5 * GRAVITY * t * t);
  }

  step(): void {
    if (this.over) return;
    const dt = FIXED_DT;
    const stepBefore = speedStepAt(this.time);
    this.speed = speedAt(this.time);
    this.distance += this.speed * dt;
    this.time += dt;
    const stepAfter = speedStepAt(this.time);
    if (stepAfter > stepBefore && stepSpeed(stepAfter) > stepSpeed(stepBefore)) {
      this.events.push({ type: 'speedUp', step: stepAfter, speed: stepSpeed(stepAfter) });
    }

    this.movePlayer(dt);
    this.tickTimers(dt);
    this.collect();
    this.collide();
    this.fillTrack();
    this.recycle();
  }

  addRow(row: Row): void {
    this.rows.push(row);
    for (const obstacle of row.obstacles) this.obstacles.push(obstacle);
  }

  addFirefly(firefly: Firefly): void {
    this.fireflies.push(firefly);
  }

  addMoon(moon: MoonCharm): void {
    this.moons.push(moon);
  }

  private movePlayer(dt: number): void {
    const player = this.player;
    if (this.laneClock < LANE.moveTime) {
      this.laneClock = Math.min(LANE.moveTime, this.laneClock + dt);
      const target = laneX(player.lane);
      player.x = this.laneFrom + (target - this.laneFrom) * easeOut(this.laneClock / LANE.moveTime);
    }

    if (!player.grounded) {
      player.airTime += dt;
      player.y += player.vy * dt - 0.5 * GRAVITY * dt * dt;
      player.vy -= GRAVITY * dt;
      // 부동소수 오차로 체공이 한 스텝 길어지지 않게 아주 작은 여유를 둔다.
      if (player.y <= 1e-4) this.land();
    } else if (player.sliding) {
      player.slideLeft -= dt;
      if (player.slideLeft <= 0) {
        player.sliding = false;
        player.slideLeft = 0;
        this.events.push({ type: 'slideEnd' });
      }
    }
  }

  private startJump(): void {
    const player = this.player;
    if (player.sliding) {
      player.sliding = false;
      player.slideLeft = 0;
      this.events.push({ type: 'slideEnd' });
    }
    player.grounded = false;
    player.fastFalling = false;
    player.vy = JUMP_VELOCITY;
    player.airTime = 0;
    this.jumpPressedAt = -Infinity;
    this.slideQueued = false;
    this.events.push({ type: 'jump' });
  }

  private startSlide(): void {
    this.player.sliding = true;
    this.player.slideLeft = SLIDE.duration;
    this.slideQueued = false;
    this.events.push({ type: 'slideStart' });
  }

  private land(): void {
    const player = this.player;
    const impact = -player.vy;
    const fast = player.fastFalling;
    player.y = 0;
    player.vy = 0;
    player.grounded = true;
    player.fastFalling = false;
    this.events.push({ type: 'land', impact, fast });
    if (this.time - this.jumpPressedAt <= JUMP.buffer + FIXED_DT / 2) this.startJump();
    else if (this.slideQueued) this.startSlide();
    this.jumpPressedAt = -Infinity;
  }

  private tickTimers(dt: number): void {
    if (this.hurtLeft > 0) this.hurtLeft = Math.max(0, this.hurtLeft - dt);
    if (this.moonLeft > 0) {
      const before = this.moonLeft;
      this.moonLeft = Math.max(0, before - dt);
      if (before > MOON.warn && this.moonLeft <= MOON.warn) this.events.push({ type: 'moonWarn' });
      if (this.moonLeft === 0) this.events.push({ type: 'moonEnd' });
    }
    if (this.streak > 0 && this.time - this.lastPickupAt > SCORE.comboWindow) {
      this.events.push({ type: 'comboEnd', streak: this.streak });
      this.streak = 0;
    }
  }

  private collect(): void {
    const { player } = this;
    const centerY = player.y + (player.sliding ? 0.35 : 0.55);
    for (const firefly of this.fireflies) {
      if (firefly.taken) continue;
      const dz = firefly.z - this.distance;
      if (dz > 0.75) continue;
      if (dz < -0.75 || Math.abs(firefly.x - player.x) > 0.95 || Math.abs(firefly.y - centerY) > 0.95) continue;
      firefly.taken = true;
      this.streak = this.time - this.lastPickupAt <= SCORE.comboWindow ? this.streak + 1 : 1;
      this.lastPickupAt = this.time;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const points = SCORE.firefly * this.multiplier;
      this.fireflyScore += points;
      this.fireflyCount += 1;
      this.events.push({
        type: 'pickup',
        streak: this.streak,
        multiplier: this.multiplier,
        points,
        x: firefly.x,
        y: firefly.y,
        z: firefly.z,
      });
    }
    for (const moon of this.moons) {
      if (moon.taken) continue;
      const dz = Math.abs(moon.z - this.distance);
      if (dz > 0.9 || Math.abs(moon.x - player.x) > 1.05 || Math.abs(moon.y - centerY) > 1.15) continue;
      moon.taken = true;
      this.moonLeft = MOON.duration;
      this.events.push({ type: 'moonStart' });
    }
  }

  private collide(): void {
    const { player } = this;
    const bottom = player.y;
    const top = player.y + (player.sliding ? PLAYER_BOX.slideHeight : PLAYER_BOX.height);
    for (const obstacle of this.obstacles) {
      if (obstacle.resolved) continue;
      if (Math.abs(obstacle.z - this.distance) >= obstacle.halfDepth + PLAYER_BOX.halfLength) continue;
      if (Math.abs(obstacle.x - player.x) >= obstacle.halfWidth + PLAYER_BOX.halfWidth) continue;
      if (bottom >= obstacle.yMax || top <= obstacle.yMin) continue;

      // 한 번 닿은 장애물은 무적이 끝나도 다시 판정하지 않는다.
      obstacle.resolved = true;
      if (this.moonLeft > 0) {
        obstacle.brokenAt = this.time;
        this.events.push({ type: 'smash', obstacle });
        continue;
      }
      if (this.hurtLeft > 0) continue;

      obstacle.brokenAt = this.time;
      this.lives -= 1;
      this.hurtLeft = HIT.invincible;
      this.events.push({ type: 'hit', lives: this.lives, obstacle });
      if (this.lives <= 0) {
        this.over = true;
        this.events.push({ type: 'gameOver' });
        return;
      }
    }
  }

  private fillTrack(): void {
    while (this.track.lastZ < this.distance + SPAWN_AHEAD) this.track.emit(this, this.time);
  }

  private recycle(): void {
    const limit = this.distance - DESPAWN_BEHIND;
    dropBehind(this.rows, limit);
    dropBehind(this.obstacles, limit);
    dropBehind(this.fireflies, limit);
    dropBehind(this.moons, limit);
  }
}

/** 물체는 거리 순으로 들어오므로 앞에서부터만 걷어 내면 된다(반딧불은 살짝 섞여도 다음 스텝에 정리된다). */
function dropBehind(items: Array<{ z: number }>, limit: number): void {
  let count = 0;
  while (count < items.length && items[count].z < limit) count += 1;
  if (count > 0) items.splice(0, count);
}
