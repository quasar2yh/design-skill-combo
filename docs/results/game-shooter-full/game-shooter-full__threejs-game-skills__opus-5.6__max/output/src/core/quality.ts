/** 기기에 맞춘 그래픽 설정. 게임 규칙에는 영향을 주지 않는다 */
export interface Quality {
  name: 'high' | 'low' | 'soft';
  /** 캔버스 해상도 배율 상한 */
  maxDpr: number;
  /** 밀릴 때 내려갈 수 있는 해상도 배율 하한 */
  minDpr: number;
  /** 한 장에 그리는 화소 수 상한 */
  maxPixels: number;
  /** 이 속도를 지키도록 해상도를 조절한다 */
  fps: number;
  /** 프레임 간격이 원래 고르지 않은 기기. 튄 프레임을 세지 않고 평균으로 판단한다 */
  uneven: boolean;
  samples: number;
  shadowSize: number;
  /** false면 화물과 난간 그림자만 한 번 그려 두고 쓴다. 로봇과 드론은 발밑 그늘이 대신한다 */
  liveShadows: boolean;
  /** 금속에 비치는 환경. false면 그만큼 하늘빛으로 채운다 */
  reflections: boolean;
  deckTexture: number;
  spaceTexture: number;
  fxLights: number;
  particles: number;
}

export const HIGH: Quality = {
  name: 'high',
  maxDpr: 2,
  minDpr: 0.75,
  maxPixels: Infinity,
  fps: 60,
  uneven: false,
  samples: 4,
  shadowSize: 2048,
  liveShadows: true,
  reflections: true,
  deckTexture: 2048,
  spaceTexture: 1600,
  fxLights: 2,
  particles: 1800,
};

export const LOW: Quality = {
  ...HIGH,
  name: 'low',
  maxDpr: 1.5,
  minDpr: 0.7,
  samples: 0,
  shadowSize: 1024,
  deckTexture: 1024,
  spaceTexture: 1024,
  fxLights: 1,
};

/** 그래픽 가속 없이 CPU로 그리는 브라우저(원격 데스크톱, 가속을 끈 크롬 등) */
export const SOFT: Quality = {
  ...LOW,
  name: 'soft',
  maxDpr: 1,
  minDpr: 0.25,
  maxPixels: 380_000,
  fps: 26,
  uneven: true,
  liveShadows: false,
  reflections: false,
  fxLights: 0,
  particles: 520,
};

export function isTouchDevice(): boolean {
  return window.matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0;
}

/** 그래픽 장치 이름으로 CPU 렌더러인지 알아낸다 */
export function isSoftware(gl: WebGL2RenderingContext): boolean {
  let name = String(gl.getParameter(gl.RENDERER));
  // 크롬과 사파리는 실제 이름을 확장 기능으로만 알려 준다. 파이어폭스에서 이 확장을 부르면 콘솔에 경고가 남는다
  if (/^webkit webgl$/i.test(name)) {
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  }
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

export function pickQuality(params: URLSearchParams, software: boolean): Quality {
  const forced = params.get('quality');
  if (forced === 'high') return HIGH;
  if (forced === 'low') return LOW;
  if (forced === 'soft' || software) return SOFT;
  if (isTouchDevice()) return LOW;
  // 화소가 촘촘한 화면에서는 계단 현상이 거의 보이지 않으므로 MSAA를 줄여 속도를 번다
  return window.devicePixelRatio >= 1.5 ? { ...HIGH, samples: 2 } : HIGH;
}

/** 이 화면에서 쓸 캔버스 배율 */
export function canvasDpr(q: Quality, width: number, height: number): number {
  return Math.min(window.devicePixelRatio || 1, q.maxDpr, Math.sqrt(q.maxPixels / (width * height)));
}

/** 판단 간격(초) */
const WINDOW = 1;
/** 해상도를 끝까지 낮춰도 이보다 느리면 그래픽 단계 자체를 내린다(약 25fps) */
const TOO_SLOW = 1 / 25;

export type Verdict = 'same' | 'resize' | 'downgrade';

/**
 * 프레임이 밀리면 해상도를 한 단계씩 낮추고, 여유가 생기면 되돌린다.
 * 한두 번 튄 프레임은 넘기고, 1초에 6% 넘게 밀리는 일이 두 번 이어지거나 한 번에 크게 밀리면 낮춘다.
 */
export class AdaptiveResolution {
  /** 캔버스 해상도에 곱하는 비율 */
  scale = 1;
  private min = 1;
  private max = 1;
  /** 목표 프레임 시간과, 이보다 오래 걸리면 "밀렸다"고 보는 시간 */
  private goal = 1 / 60;
  private slowAt = 1 / 51;
  private uneven = false;
  private time = 0;
  private frames = 0;
  private slow = 0;
  private cooldown = 0;
  /** 0.1초를 넘긴 프레임이 이어진 횟수 */
  private stalls = 0;
  /** 연달아 밀린 횟수와 연달아 매끄러웠던 횟수 */
  private strained = 0;
  private smooth = 0;
  private raised = false;
  private locked = false;
  /** 처음 낮추기 직전의 평균 프레임 시간과 해상도 */
  private baseline = 0;
  private origin = 1;

  /** 그래픽 단계가 정해지거나 바뀌면 처음부터 다시 맞춘다 */
  restart(q: Quality, dpr: number): void {
    this.min = Math.min(1, q.minDpr / dpr);
    this.max = 1;
    this.scale = 1;
    this.goal = 1 / q.fps;
    this.slowAt = this.goal / 0.85;
    this.uneven = q.uneven;
    this.time = 0;
    this.frames = 0;
    this.slow = 0;
    this.stalls = 0;
    this.strained = 0;
    this.smooth = 0;
    this.baseline = 0;
    this.raised = false;
    this.locked = false;
    this.cooldown = 1.5;
  }

  sample(dt: number): Verdict {
    if (this.locked) return 'same';
    if (dt > 0.1) {
      // 탭 전환이나 순간적인 멈춤은 세지 않는다. 세 번 넘게 이어지면 정말 느린 기기다
      this.stalls += 1;
      if (this.stalls < 4) return 'same';
    } else {
      this.stalls = 0;
    }
    const step = Math.min(dt, 0.5);
    this.cooldown -= step;
    if (this.cooldown > 0) return 'same';
    this.time += step;
    this.frames += 1;
    if (step > this.slowAt) this.slow += 1;
    if (this.time < WINDOW) return 'same';
    const avg = this.time / this.frames;
    const share = this.slow / this.frames;
    this.time = 0;
    this.frames = 0;
    this.slow = 0;
    if (this.uneven) {
      this.strained = avg > this.goal * 1.12 ? 2 : 0;
      this.smooth = avg < this.goal * 0.85 ? this.smooth + 1 : 0;
    } else {
      this.strained = share > 0.3 ? 2 : share > 0.06 ? this.strained + 1 : 0;
      this.smooth = share < 0.02 ? this.smooth + 1 : 0;
    }

    const before = this.scale;
    if (this.strained >= 2) {
      if (this.scale > this.min + 0.01) {
        if (this.baseline === 0) {
          this.baseline = avg;
          this.origin = this.scale;
        }
        // 많이 밀릴수록 크게 낮춘다
        const k = Math.sqrt(this.goal / avg) * 0.97;
        this.scale = Math.max(this.min, this.scale * Math.min(0.88, Math.max(0.72, k)));
        // 올렸다가 다시 밀렸다면 그 위로는 올리지 않는다
        if (this.raised) this.max = this.scale;
        this.raised = false;
      } else if (avg > TOO_SLOW) {
        return 'downgrade';
      } else if (this.baseline > 0 && avg > this.baseline * 0.92) {
        // 끝까지 낮춰도 그대로면 해상도 탓이 아니다(절전 모드의 30fps 제한 등). 원래 선명도로 되돌리고 그만둔다
        this.scale = this.origin;
        this.locked = true;
      }
    } else if (this.smooth >= (avg < this.goal * 0.75 ? 3 : 12)) {
      this.baseline = 0;
      if (this.scale < this.max - 0.01) {
        // 여유가 클수록 크게 올린다
        const k = Math.sqrt(this.goal / avg) * 0.9;
        this.scale = Math.min(this.max, this.scale * Math.min(1.3, Math.max(1.08, k)));
        this.raised = true;
      }
    }
    if (Math.abs(this.scale - before) < 0.005) return 'same';
    this.strained = 0;
    this.smooth = 0;
    this.cooldown = 0.6; // 바꾼 직후 버퍼를 다시 만드느라 튀는 프레임은 세지 않는다
    return 'resize';
  }
}
