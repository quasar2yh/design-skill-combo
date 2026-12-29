/** 기기에 맞춘 시작 품질. 실제로 느리면 AdaptiveQuality가 더 낮춘다. */
export interface Quality {
  kind: 'desktop' | 'mobile' | 'software';
  /** 화면 픽셀 배율의 상한 */
  maxPixelRatio: number;
  /** 한 프레임에 그리는 픽셀 수의 상한 */
  maxPixels: number;
  samples: number;
  shadowSize: number;
  /** 숲의 밀도와 입자 수 배율 */
  density: number;
  particles: number;
  motes: number;
  /** 여우 털 껍질 수의 배율 */
  fur: number;
  /** 평균 프레임 시간이 이보다 길면 화질을 낮춘다(ms) */
  slowFrame: number;
}

/** 60fps(16.7ms)에서 조금 밀린 정도, 약 56fps */
const SMOOTH = 17.7;
/** 그래픽 가속이 없으면 부드러움보다 "느려지지 않고 제 속도로 달리는 것"이 먼저다. 한 프레임이 0.1초를 넘으면 게임이 느려진다. */
const REAL_TIME = 95;

export function detectQuality(context: WebGL2RenderingContext | WebGLRenderingContext): Quality {
  if (drawsOnCpu(context)) {
    return { kind: 'software', maxPixelRatio: 1, maxPixels: 420_000, samples: 0, shadowSize: 1024, density: 0.6, particles: 0.6, motes: 60, fur: 0.6, slowFrame: REAL_TIME };
  }
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const small = Math.min(window.screen.width, window.screen.height) < 820;
  if (coarse && small) {
    return { kind: 'mobile', maxPixelRatio: 1.75, maxPixels: 1_500_000, samples: 2, shadowSize: 1024, density: 0.6, particles: 0.6, motes: 70, fur: 0.6, slowFrame: SMOOTH };
  }
  return { kind: 'desktop', maxPixelRatio: 2, maxPixels: 3_700_000, samples: 4, shadowSize: 2048, density: 1, particles: 1, motes: 130, fur: 1, slowFrame: SMOOTH };
}

/** 그래픽 가속이 꺼져 CPU로 그리는 브라우저인지 */
function drawsOnCpu(context: WebGL2RenderingContext | WebGLRenderingContext): boolean {
  let name = String(context.getParameter(context.RENDERER));
  // 크롬은 이름을 가려 두므로 확장으로 다시 묻는다.
  if (/^webkit/i.test(name)) {
    const info = context.getExtension('WEBGL_debug_renderer_info');
    if (info) name = String(context.getParameter(info.UNMASKED_RENDERER_WEBGL));
  }
  return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
}

/** 한 번 판단하는 데 보는 구간: 45프레임, 느린 기기에서는 1.2초 */
const WINDOW_FRAMES = 45;
const WINDOW_SECONDS = 1.2;
/** 한 번쯤 이만큼 끊기는 것(탭 전환 등)은 성능 문제로 치지 않는다(초) */
const HITCH = 0.12;

interface Step {
  /** 해상도 배율 */
  scale: number;
  samples: number;
  shadowSize: number;
}

/**
 * 낮추는 순서. 숲의 잎사귀 때문에 안티앨리어싱이 가장 비싸고, 줄여도 가장 덜 보인다.
 * 그래서 해상도보다 안티앨리어싱을 먼저 줄인다.
 */
const STEPS: Step[] = [
  { scale: 1, samples: 4, shadowSize: 2048 },
  { scale: 1, samples: 2, shadowSize: 2048 },
  { scale: 0.85, samples: 2, shadowSize: 2048 },
  { scale: 0.72, samples: 2, shadowSize: 1024 },
  { scale: 0.6, samples: 2, shadowSize: 1024 },
  { scale: 0.5, samples: 0, shadowSize: 1024 },
];

/** 프레임이 밀리면 화질을 한 단계씩 내린다. 오르내리며 출렁이지 않도록 되올리지는 않는다. */
export class AdaptiveQuality {
  level: number;
  /** 단계마다 잰 프레임 시간(ms) */
  private measured: number[] = [];
  private locked = false;
  private sum = 0;
  private slowest = 0;
  private count = 0;
  private hitched = false;
  private settle = 1.2;

  constructor(private readonly quality: Quality, private readonly onChange: () => void) {
    // 처음부터 안티앨리어싱이 2배 이하인 기기는 첫 단계를 건너뛴다.
    this.level = quality.samples >= STEPS[0].samples ? 0 : 1;
  }

  get scale(): number {
    return STEPS[this.level].scale;
  }

  get samples(): number {
    return Math.min(this.quality.samples, STEPS[this.level].samples);
  }

  get shadowSize(): number {
    return Math.min(this.quality.shadowSize, STEPS[this.level].shadowSize);
  }

  pixelRatio(width: number, height: number): number {
    const cap = Math.sqrt(this.quality.maxPixels / Math.max(1, width * height));
    return Math.max(0.35, Math.min(window.devicePixelRatio || 1, this.quality.maxPixelRatio, cap) * this.scale);
  }

  /** 잠깐 재지 않는다(화면 전환 직후) */
  rest(seconds: number): void {
    this.settle = Math.max(this.settle, seconds);
    this.clear();
  }

  /** 창 크기가 바뀌면 그리는 양도 달라지므로 처음부터 다시 잰다. */
  remeasure(): void {
    this.rest(0.6);
    this.measured = [];
    this.locked = false;
  }

  sample(frameSeconds: number): void {
    if (this.locked) return;
    if (this.settle > 0) {
      this.settle -= frameSeconds;
      return;
    }
    // 한 번 크게 끊긴 것은 넘기되, 이어서 또 끊기면 정말 느린 것이다.
    const hitch = frameSeconds > HITCH;
    const first = hitch && !this.hitched;
    this.hitched = hitch;
    if (first) return;

    const ms = frameSeconds * 1000;
    this.sum += ms;
    this.slowest = Math.max(this.slowest, ms);
    this.count += 1;
    if (this.count < WINDOW_FRAMES && (this.count < 4 || this.sum < WINDOW_SECONDS * 1000)) return;
    // 어쩌다 한 번 튄 프레임은 뺀다.
    const typical = (this.sum - this.slowest) / (this.count - 1);
    this.clear();
    this.judge(typical);
  }

  private judge(typical: number): void {
    const { slowFrame } = this.quality;
    this.measured[this.level] = typical;
    if (typical <= slowFrame) return;
    const before = this.measured[this.level - 2];
    if (before !== undefined && typical > before * 0.95) {
      // 두 단계를 낮춰도 그대로면 기기가 느린 게 아니라 화면 갱신이 묶인 것이다(절전 모드 등). 화질을 되돌리고 그만 잰다.
      this.level -= 2;
      this.locked = true;
    } else if (this.level < STEPS.length - 1) {
      // 많이 느리면 두 단계씩 내린다.
      this.level = Math.min(STEPS.length - 1, this.level + (typical > slowFrame * 2.2 ? 2 : 1));
      this.settle = 0.8;
    } else {
      return;
    }
    this.onChange();
  }

  private clear(): void {
    this.count = this.sum = this.slowest = 0;
  }
}
