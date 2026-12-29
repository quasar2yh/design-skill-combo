// 휴대폰 조작: 왼쪽 스틱 이동, 오른쪽 스틱 조준과 자동 사격, 대시 버튼.
// 스틱은 손가락이 닿은 자리에서 나타나므로 정확한 위치를 찾지 않아도 됩니다.

import { CONFIG } from '../config.js';

const RADIUS = 52; // 스틱이 끝까지 기우는 거리(px)
const DEAD = 0.16;
const FIRE_AT = 0.32; // 오른쪽 스틱을 이만큼 기울이면 사격

export class Touch {
  constructor(canvas, input, onActive) {
    this.input = input;
    this.active = false;
    this.onActive = onActive;
    this.lastAt = -1e9;
    this.move = { x: 0, y: 0 };
    this.aim = { x: 0, y: -1 }; // 마지막 조준 방향을 기억합니다.
    this.firing = false;
    this.sticks = [
      { el: document.getElementById('stick-l'), id: null, bx: 0, by: 0, side: 0 },
      { el: document.getElementById('stick-r'), id: null, bx: 0, by: 0, side: 1 },
    ];
    this.dash = document.getElementById('t-dash');
    input.touch = this;

    canvas.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.drag(e));
    addEventListener('pointerup', (e) => this.up(e));
    addEventListener('pointercancel', (e) => this.up(e));
    this.dash.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.lastAt = performance.now();
      input.dashQueued = true;
    });
    // 메뉴를 터치로 눌러 시작해도 바로 터치 조작이 보이게
    addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'touch') {
          this.lastAt = performance.now();
          this.setActive(true);
        }
      },
      true,
    );
    this.layout();
    addEventListener('resize', () => this.layout());
  }

  setActive(on) {
    if (this.active === on) return;
    this.active = on;
    this.release();
    this.onActive(on);
  }

  layout() {
    const w = innerWidth;
    const h = innerHeight;
    const low = h < 480;
    const y = h - (low ? 88 : 128);
    const x = low ? 112 : 92;
    this.rest = [
      [x, y],
      [w - x, y],
    ];
    // 가로 화면은 오른쪽 스틱 옆. 폭이 좁으면 가운데의 로봇을 가리므로 스틱 위로 올립니다.
    const [dx, dy] = !low ? [w - 62, y - 122] : w < 640 ? [w - 56, y - 108] : [w - x - 128, h - 58];
    this.dash.style.left = `${dx}px`;
    this.dash.style.top = `${dy}px`;
    this.sticks.forEach((s) => s.id === null && this.park(s));
  }

  park(s) {
    s.id = null;
    [s.bx, s.by] = this.rest[s.side];
    s.el.style.transform = `translate(${s.bx}px, ${s.by}px)`;
    s.el.firstElementChild.style.transform = '';
    s.el.classList.remove('held');
  }

  down(e) {
    if (e.pointerType !== 'touch') return;
    e.preventDefault();
    const s = this.sticks[e.clientX < innerWidth / 2 ? 0 : 1];
    if (s.id !== null) return;
    s.id = e.pointerId;
    const m = RADIUS + 14;
    s.bx = Math.min(Math.max(e.clientX, m), innerWidth - m);
    s.by = Math.min(Math.max(e.clientY, m), innerHeight - m);
    s.el.style.transform = `translate(${s.bx}px, ${s.by}px)`;
    s.el.classList.add('held');
    this.apply(s, e.clientX, e.clientY);
  }

  drag(e) {
    if (e.pointerType !== 'touch') return;
    this.lastAt = performance.now();
    const s = this.sticks.find((v) => v.id === e.pointerId);
    if (s) this.apply(s, e.clientX, e.clientY);
  }

  apply(s, px, py) {
    let dx = (px - s.bx) / RADIUS;
    let dy = (py - s.by) / RADIUS;
    const l = Math.hypot(dx, dy);
    if (l > 1) {
      dx /= l;
      dy /= l;
    }
    s.el.firstElementChild.style.transform = `translate(${dx * RADIUS}px, ${dy * RADIUS}px)`;
    const on = Math.min(l, 1) > DEAD;
    if (s.side === 0) {
      this.move.x = on ? dx : 0;
      this.move.y = on ? dy : 0;
    } else {
      this.firing = l > FIRE_AT;
      if (on) {
        this.aim.x = dx / Math.min(l, 1);
        this.aim.y = dy / Math.min(l, 1);
      }
    }
  }

  up(e) {
    if (e.pointerType !== 'touch') return;
    this.lastAt = performance.now();
    const s = this.sticks.find((v) => v.id === e.pointerId);
    if (!s) return;
    this.stop(s);
  }

  stop(s) {
    if (s.side === 0) this.move.x = this.move.y = 0;
    else this.firing = false;
    this.park(s);
  }

  release() {
    this.sticks.forEach((s) => this.stop(s));
  }

  /** 스틱 조준은 마우스보다 거칠어서, 조준 방향 12° 안의 적에게 살짝 붙여 줍니다. */
  aimPoint(world, out) {
    const p = world.player;
    let ax = this.aim.x;
    let az = this.aim.y;
    let dist = 8;
    let best = 0.978; // cos 12°
    const consider = (x, z) => {
      const dx = x - p.x;
      const dz = z - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.5 || d > 17 || !world.view.contains(x, z)) return;
      const c = (dx * this.aim.x + dz * this.aim.y) / d;
      if (c <= best) return;
      best = c;
      ax = this.aim.x * 0.25 + (dx / d) * 0.75;
      az = this.aim.y * 0.25 + (dz / d) * 0.75;
      dist = d;
    };
    if (this.firing) {
      for (const e of world.enemies.list) {
        // 다가오는 적은 탄이 닿을 때쯤의 위치를 겨눕니다.
        const t = Math.hypot(e.x - p.x, e.z - p.z) / CONFIG.weapon.bulletSpeed;
        consider(e.x + e.vx * t, e.z + e.vz * t);
      }
      if (world.boss.active) consider(world.boss.x, world.boss.z);
    }
    const l = Math.hypot(ax, az) || 1;
    out.aimX = p.x + (ax / l) * dist;
    out.aimZ = p.z + (az / l) * dist;
  }
}
