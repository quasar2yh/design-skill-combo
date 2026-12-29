// 60fps 지킴이: 시작할 때 장치의 힘을 직접 재어 모델과 해상도를 고르고, 재생 중에는 실제 프레임 간격과 GPU 시간을 보며 조절한다.
const ROOM = 0.84; // 한 프레임 시간 가운데 GPU가 써도 되는 몫. 60Hz라면 16.7ms 중 14ms
// 그래픽 카드 없이 CPU로 그릴 때는 60fps를 포기하고 알아볼 수 있는 해상도를 지킨다. 되도록 SLOW(ms) 안에서 고르되, 324p까지는 SLOWEST까지 참는다
const SLOW = 125, SLOWEST = 200; // 200ms: 컷 시각의 어긋남(프레임 간격의 절반)이 0.1초를 넘지 않는 한계
const LADDER = [2160, 1800, 1440, 1260, 1080, 960, 864, 756, 648, 540, 450, 396, 324, 270, 216, 162];
const LAST = LADDER.length - 1;
const HEAVY = [1.5, 7.2, 13.6, 18.8, 19.7]; // 숏마다 무거운 순간들
// 720p 한 프레임의 GPU 시간 ÷ 속도 시험 한 번의 시간. 내장 그래픽(Intel)에서 가장 무거운 숏을 재어 맞춘 값
const COST = { light: 22, full: 40 };

export class Governor {
  constructor(renderer) {
    const gl = (this.gl = renderer.getContext()); this.name = String(gl.getParameter(gl.RENDERER));
    if (/^webkit webgl$/i.test(this.name)) { const info = gl.getExtension('WEBGL_debug_renderer_info'); if (info) this.name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)); }
    this.unit = this.probe(); renderer.resetState();
    this.soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(this.name) || this.unit > 2.5; // 그래픽 카드 없이 CPU로 그리는 환경
    this.light = this.soft || this.unit > 0.2; // 내장 그래픽 급: 성긴 모델과 값싼 셰이더로 시작
    this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.pool = []; this.live = []; this.cur = null;
    this.i = 4; this.every = 1; this.vs = 1000 / 60; this.ms = []; this.gaps = []; this.calm = 0; this.last = 0; this.peak = 0; this.gap = 0; this.want = 0; this.late = [];
    this.roof = 0; // 이보다 높은 해상도는 이 장치에 무리
    this.mark = null; this.good = 0; // mark: 처음 느려졌을 때의 해상도와 프레임 간격. 낮춘 것이 효과가 있었는지 견준다. good: 매끄럽게 끝난 숏이 이어진 수
    this.free = 0; // 해상도와 상관없이 느린 환경이면, 프레임 간격이 이 값(ms)을 넘을 때까지 더 낮추지 않는다
  }

  // 장치 이름으로는 힘을 알 수 없으므로, 정해진 계산을 그려 한 번에 걸리는 시간(ms)을 잰다. 쉬던 GPU는 클럭이 천천히 올라 가장 빠른 값을 믿는다
  probe() {
    const gl = this.gl, N = 512, px = new Uint8Array(4), p = gl.createProgram(), f = gl.createFramebuffer(), t = gl.createTexture();
    const add = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, `#version 300 es\n${src}`); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s); };
    add(gl.VERTEX_SHADER, 'void main(){ gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.0-1.0,0.0,1.0); }');
    add(gl.FRAGMENT_SHADER, 'precision highp float; uniform float u; out vec4 o; float h(vec3 p){ p=fract(p*vec3(0.1031,0.1030,0.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); } void main(){ float s=0.0; vec3 q=vec3(gl_FragCoord.xy,u); for(int i=0;i<96;i++){ s+=h(q); q.z+=1.7; q.x+=s*0.01; } o=vec4(s/96.0); }');
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return 0; gl.useProgram(p); const u = gl.getUniformLocation(p, 'u');
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, N, N);
    const lap = (n) => { const a = performance.now(); for (let i = 0; i < n; i++) { gl.uniform1f(u, a % 97 + i); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a; };
    lap(1); let best = 1e9, n = 2; const t0 = performance.now();
    while (performance.now() - t0 < 130 && best > 0.1) { const d = lap(n); if (d < 3 && n < 256) n *= 2; else best = Math.min(best, d / n); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(t); gl.deleteProgram(p); return best;
  }

  // 장치에 맞춘 출발 설정
  quality() {
    const q = { cloudScale: 0.5, cloudSteps: 96, lightSteps: 4, dofTaps: 56, msaa: 4, shadow: 2048, noiseSize: 128, cutPasses: 3, step: 1, shadowEvery: 1, light: this.light, eye: { skin: 4096, grid: [900, 290], frost: 1 } };
    if (this.light) Object.assign(q, { cloudScale: 0.42, shadow: 1024, dofTaps: 40, msaa: 2, cutPasses: 2, step: 1.25, eye: { skin: 2048, grid: [420, 134], frost: 0.6, light: true } });
    if (this.soft) Object.assign(q, { cloudScale: 0.4, cloudSteps: 56, lightSteps: 2, dofTaps: 22, msaa: 0, noiseSize: 64, aniso: 1, cutPasses: 1, step: 1.8, shadowEvery: 3, eye: { skin: 2048, grid: [340, 112], frost: 0.3, light: true } });
    return q;
  }

  // 해상도를 고정하고 조절을 멈춘다(확인·녹화용)
  pin(h) { this.pinned = Math.min(Math.max(h || 1080, 144), 2160) & ~1; this.now = this.pinned; this.nowOut = this.out(this.now); }
  // 화면에 실제로 보이는 높이(px)보다 크게 그릴 필요는 없다
  shown() { const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth * d, h = innerHeight * d; return Math.max(Math.round(Math.min(h, (w * 9) / 16)), 144); }
  height(i = this.i) { if (this.pinned) return this.pinned; const h = Math.min(LADDER[i], this.shown()); return h - (h % 2); }
  // 내보내는 높이: 안쪽 해상도가 화면보다 작으면 윤곽을 살려 키워서 내보낸다
  out(h) { return this.soft ? h : Math.max(h, Math.min(this.shown(), Math.round(h * 2), this.light ? 1440 : 2160)); }
  fit() { const h = this.height(), o = this.out(h); if (h !== this.now || o !== this.nowOut) { this.now = h; this.nowOut = o; this.onResize(h); } }

  async benchmark(size, draw, quality) {
    const px = new Uint8Array(4), gl = this.gl, sync = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }, lap = (t, n) => { const a = performance.now(); for (let i = 0; i < n; i++) draw(t + i * 0.017); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - a) / n; };
    this.vs = await this.refresh(); sync();
    if (this.soft) { // CPU 렌더링: 화소 수에 비례하는 몫과 고정된 몫을 나눠 알맞은 크기를 찾는다
      size(216); lap(13.6, 1); const base = lap(13.7, 2); size(432); lap(13.6, 1); const big = lap(13.7, 1), k = Math.max((big - base) / (432 ** 2 - 216 ** 2), 0), cost = (h) => base + k * (h * h - 216 ** 2);
      const pick = (top, ms) => { const i = LADDER.findIndex((h) => h <= top && cost(h) <= ms); return i < 0 ? 14 : i; };
      this.i = Math.min(pick(540, SLOW), pick(324, SLOWEST), 14); this.bench = cost(this.height());
    } else {
      // 막 켠 직후에는 드라이버가 셰이더를 다듬는 중이라 실제 장면의 시간이 몇 배까지 느리게 나온다. 그래서 속도 시험값으로 크기를 정하고, 어긋나면 재생하며 고친다
      const slot = this.vs * Math.max(Math.floor(17.2 / this.vs), 1), c = Math.max(this.unit * (this.light ? COST.light : COST.full), 1.2), cost = (h) => c * (0.25 + 0.75 * (h / 720) ** 2);
      this.i = LADDER.findIndex((h) => cost(Math.min(h, this.shown())) <= slot * ROOM); if (this.i < 0) this.i = LAST;
      // 고른 크기로 무거운 순간들을 미리 그려 첫 재생이 매끄럽게 시작하도록 자리를 잡는다
      size(this.height()); for (const t of HEAVY) { draw(t); draw(t + 0.017); } sync();
      if (LADDER[this.i] < 400) Object.assign(quality, { step: 1.7, msaa: 0, cutPasses: 1, shadowEvery: 2 });
      this.bench = cost(this.height());
    }
    // 144Hz처럼 빠른 화면에서 힘이 모자라면 한 칸씩 걸러 고르게 그린다
    while (this.vs * this.every < this.bench * 1.18 && this.vs * (this.every + 1) < 17.2) this.every++;
    this.now = this.height(); this.nowOut = this.out(this.now);
  }
  // 모니터 주사 간격(ms)
  async refresh() { const d = []; let p = 0; await new Promise((r) => { const f = (t) => { if (p) d.push(t - p); p = t; d.length < 10 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); d.sort((a, b) => a - b); const m = d[d.length >> 1]; return m > 3 && m < 40 ? m : 1000 / 60; }

  // 지금 그리는 그림은 다음 화면 갱신 때 보인다. 느린 장치에서는 그만큼 앞선 시각을 그려야 컷이 제때 바뀐다
  lead() { return this.gap > 30 ? Math.min(this.gap, 400) : 0; }

  begin(ts) {
    // 다른 프로그램 때문에 한 번 멈칫한 것은 힘이 모자란 증거가 아니므로, 한 프레임이 끼치는 영향을 네 칸까지만 센다
    if (this.last) { const g = ts - this.last; if (g < 1500) { this.gaps.push(this.soft ? g : Math.min(g, this.vs * this.every * 4)); this.gap = this.gap ? this.gap + (g - this.gap) * 0.2 : g; } } this.last = ts;
    if (this.ext && this.live.length < 6) { const q = (this.cur = this.pool.pop() || this.gl.createQuery()); this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q); }
  }
  end() {
    const gl = this.gl; if (this.cur) { gl.endQuery(this.ext.TIME_ELAPSED_EXT); this.live.push(this.cur); this.cur = null; }
    while (this.live.length && gl.getQueryParameter(this.live[0], gl.QUERY_RESULT_AVAILABLE)) { const q = this.live.shift(); if (!gl.getParameter(this.ext.GPU_DISJOINT_EXT)) this.ms.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); this.pool.push(q); }
    // 눈에 띄게 끊기면 컷을 기다리지 않고 바로 손쓴다
    const n = this.gaps.length; if (!this.soft && n >= 24 && n % 12 === 0) { const f = avg(this.gaps.slice(-24)); if (f > this.vs * this.every * 1.45 && f > 21 && this.ease(f, this.load(), f > 34 ? 2 : 1)) { this.gaps.length = this.ms.length = 0; this.want = 0; this.fit(); } }
  }
  // GPU가 한 프레임에 쓰는 시간(ms). 잴 수 없는 브라우저에서는 0
  load() { return this.ms.length > 12 ? pct(this.ms, 0.9) : 0; }
  lower(k) { this.roof = this.i + 1; this.i = Math.min(this.i + k, LAST); while (this.i < LAST && LADDER[this.i] >= this.shown()) this.i++; this.calm = -2; }
  // 느려졌을 때(f: 프레임 간격, g: GPU 시간) k칸 낮춘다. 다만 낮추는 것이 정말 도움이 되는지 따져 본다
  // 화면 녹화나 절전 모드처럼 GPU 밖에서 막힌 경우에는 낮춰도 그림만 흐려지기 때문이다
  ease(f, g, k) {
    // 144Hz처럼 빠른 화면에서는 해상도를 깎기 전에 먼저 걸러 그린다(60fps 아래로는 가지 않는다)
    const most = Math.floor(17.2 / this.vs); if (this.every < most) { this.every = f > 21 ? most : this.every + 1; return true; }
    if ((g && g < this.vs * this.every * 0.66) || f < this.free) return false; // GPU는 여유가 있다
    const m = this.mark, px = (i) => this.height(i) ** 2;
    if (m && px(this.i) < px(m.i) * 0.35) { // 화소를 3분의 1로 줄여 본 뒤에 판단한다
      this.mark = null; if (f > m.f * 0.72) { this.i = this.roof = m.i + 1; this.free = m.f * 2.2; return true; } // 별 차이가 없다 → 되돌리고 그만둔다
    }
    this.mark ??= { i: this.i, f }; this.lower(k); return true;
  }

  // 컷: 방금 끝난 숏의 기록을 보고 다음 숏의 해상도를 정한다. 숏 5에서 1로 넘어가는 이음새는 화면이 이어지므로 다음 컷까지 미룬다
  cut(prev) {
    if (prev) {
      const n = this.gaps.length, frame = this.vs * this.every, g = this.load(), f = n > 8 ? avg(this.gaps) : 0, miss = n > 8 ? this.gaps.filter((x) => x > frame * 1.5).length / n : 0; this.peak = Math.max(this.peak, g);
      if (this.soft) { if (f > SLOWEST * 1.25 && this.i < 14) this.want = 1; }
      else if (f > frame * 1.12 + 0.6 || miss > 0.04) { this.want = Math.max(this.want, g > 22 ? 2 : 1); this.late = [f, g]; this.good = 0; }
      else {
        if (++this.good >= 5) this.mark = null;
        // 한 바퀴 내내 끊김이 없고 GPU가 넉넉히 남았으면 한 칸 올린다. 올렸다가 끊긴 해상도로는 다시 가지 않는다
        if (prev.id === 5 && this.ext && this.i > this.roof && LADDER[this.i] < this.shown() && this.peak < frame * 0.62 && ++this.calm > 0) this.want = -1;
      }
      if (prev.id === 5) this.peak = 0;
      this.gpu = g; this.fps = f ? 1000 / f : 0;
      if (prev.id !== 5) {
        if (this.want > 0) { if (this.soft) this.lower(this.want); else this.ease(...this.late, this.want); } else if (this.want < 0) { this.i--; this.calm = -1; }
        this.want = 0; this.fit();
      }
    }
    this.ms.length = 0; this.gaps.length = 0; this.last = 0;
  }
}
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const pct = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(Math.floor(b.length * p), b.length - 1)]; };
