import { DURATION, clamp } from './timeline.js';
import { R } from './engine/core.js';

/* 구간마다 그리는 부담이 다르므로 내부 해상도도 따로 정한다.
   바뀌는 순간은 눈에 띄지 않는 곳: 어둠에 적응하는 4.7초, 문을 지나는 12.6초, 흰빛으로 덮이는 이음새 */
const ZONES = [{ end: 4.7, probe: [1.3, 2.9] }, { end: 12.6, probe: [5.3, 9.5] }, { end: DURATION, probe: [13.2, 17.6] }];
const BUDGET = 11.0;   // 한 장에 쓸 GPU 시간(ms). 60fps의 16.7ms에서 여유를 남긴다
const MIN = 0.42;

export class Player {
  constructor(world, canvas, stage) {
    this.w = world; this.canvas = canvas; this.stage = stage; this.t = 0; this.playing = false; this.scale = [1, 1, 1]; this.zone = -1; this.loops = 0;
    this.stat = ZONES.map(() => ({ n: 0, slow: 0 })); this.fps = 60; this.dts = []; this.hits = []; this.onFrame = null;
  }

  /* 화면 크기: 16:9 칸의 실제 픽셀 수(최대 2560x1440) */
  layout() {
    const r = this.stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(Math.min(2560, Math.max(320, r.width * dpr)) / 16) * 16;
    if (W === this.W) return false;
    this.W = W; this.H = W * 9 / 16; R.gl.setPixelRatio(1); R.gl.setSize(this.W, this.H, false); this.zone = -1; return true;
  }
  dims(z) { const w = Math.round(this.W * this.scale[z] / 16) * 16; return [w, w * 9 / 16]; }
  use(z) { if (z === this.zone) return; this.zone = z; const [w, h] = this.dims(z); this.w.post.size(w, h, this.w.Q); }
  prepare() { const { post, Q } = this.w, keys = [0, 1, 2].map(z => post.size(...this.dims(z), Q)); post.keep(keys); this.zone = -1; }
  zoneOf(t) { return t < ZONES[0].end ? 0 : t < ZONES[1].end ? 1 : 2; }
  draw(t) { this.use(this.zoneOf(t)); return this.w.frame(t); }

  // 그리기가 실제로 끝날 때까지 기다린다
  sync() { const gl = R.gl.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.px = this.px || new Uint8Array(4)); }

  /* 작은 그림 두 장으로 어림한다. 그래픽 가속이 없는 컴퓨터라면 오래 재지 않고 가벼운 설정으로 바로 시작한다 */
  glance() {
    this.scale = [0.25, 0.25, 0.25]; this.zone = -1; this.draw(1.3); this.sync(); const t0 = performance.now(); this.draw(1.4); this.sync();
    this.slow = performance.now() - t0 > 60; this.scale = this.slow ? [MIN, MIN, MIN] : [1, 1, 1]; this.zone = -1;
    if (this.slow) Object.assign(this.w.Q, { msaa: 2, shadows: 2 });
  }

  /* 불러오는 동안 이 컴퓨터의 속도를 재서 구간별 해상도를 정한다 */
  async calibrate(pause) {
    if (this.slow) return; const sync = () => this.sync();
    const time = async (z, s, n) => { // 두 시각 가운데 더 무거운 쪽
      this.scale[z] = s; this.zone = -1; let worst = 0;
      for (const t of ZONES[z].probe) { for (let i = 0; i < 3; i++) this.draw(t + i * 0.01); sync(); const t0 = performance.now(); for (let i = 0; i < n; i++) this.draw(t + i * 0.01); sync(); worst = Math.max(worst, (performance.now() - t0) / n); await pause(); }
      return worst;
    };
    const fit = async () => {
      for (let z = 0; z < 3; z++) {
        const a = await time(z, 0.5, 5); let s = 1;
        if (a > BUDGET) s = 0.5 * Math.sqrt(Math.max(0.05, (BUDGET - 0.3 * a) / (0.7 * a))); // 절반 크기도 벅차면 더 재지 않는다
        else if (a > 2.2) { const b = await time(z, 0.75, 5), k = Math.max(0.5, (b - a) / 0.3125), f = Math.max(0, a - 0.25 * k); s = Math.sqrt(Math.max(0.05, (BUDGET - f) / k)); }
        this.scale[z] = clamp(Math.floor(s * 20) / 20, MIN, 1);
      }
    };
    for (let i = 0, t0 = performance.now(); i < 24 && performance.now() - t0 < 700; i++) { this.scale = [0.5, 0.5, 0.5]; this.draw(1 + i * 0.05); sync(); } // 클럭이 올라올 때까지
    await pause(); await fit();
    if (Math.min(...this.scale) * this.W < 1000) { Object.assign(this.w.Q, { msaa: 2, shadows: 3 }); await fit(); } // 내장 그래픽: 가장자리 표본을 줄이고 해상도를 얻는다
    this.prepare();
  }

  start(t = 0) { this.t = t; this.playing = true; this.last = 0; this.raf = requestAnimationFrame(n => this.tick(n)); }
  seek(t) { this.t = ((t % DURATION) + DURATION) % DURATION; this.still = true; }
  toggle() { this.playing = !this.playing; this.still = true; this.dts.length = 0; }

  tick(now) {
    this.raf = requestAnimationFrame(n => this.tick(n));
    const raw = this.last ? now - this.last : 0; this.last = now;
    if (this.playing && raw > 0) {
      // 프레임 간격의 잔떨림을 눌러 움직임을 고르게 하고, 실제 시간과 어긋난 만큼은 조금씩 되돌린다
      this.dts.push(raw); if (this.dts.length > 15) this.dts.shift(); const mid = [...this.dts].sort((a, b) => a - b)[this.dts.length >> 1];
      const hitch = raw > 120 && raw > mid * 3, H = this.hits; if (hitch) { H.push(now); if (H.length > 4) H.shift(); }
      const often = H.length > 3 && now - H[0] < 5000; // 한 번 멈칫한 것은 건너뛰지 않고 이어 가되, 자꾸 멈칫하는 컴퓨터에서는 실제 시간을 따라간다
      this.debt = hitch ? 0 : (this.debt || 0) + raw - mid; const fix = clamp(this.debt * 0.12, -mid * 0.25, mid * 0.25); this.debt -= fix;
      this.t += (!hitch ? mid + fix : often ? Math.min(raw, 1000) : 16.7) / 1000; this.fps += (1000 / mid - this.fps) * 0.08;
      const st = this.stat[this.zoneOf(this.t % DURATION)]; if (!hitch) { st.n++; if (raw > 20.5) st.slow++; }
      if (this.t >= DURATION) { this.t -= DURATION; this.loops++; this.adapt(); }
    }
    if (!this.playing && !this.still) return;
    this.still = false; const s = this.draw(this.t); this.onFrame && this.onFrame(s, this);
  }

  /* 흰빛에 덮인 이음새에서만 해상도를 고친다: 밀린 구간은 낮춘다 */
  adapt() {
    let changed = false;
    this.stat.forEach((s, z) => { if (s.n > 60 && s.slow / s.n > 0.05 && this.scale[z] > MIN) { this.scale[z] = Math.max(MIN, this.scale[z] * (s.slow / s.n > 0.4 ? 0.78 : 0.90)); changed = true; } s.n = s.slow = 0; });
    if (changed) this.prepare();
  }
}
