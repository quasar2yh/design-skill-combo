import { expect, test } from '@playwright/test';
import { AdaptiveQuality, type Quality } from '../src/core/Quality';

const DESKTOP: Quality = { kind: 'desktop', maxPixelRatio: 2, maxPixels: 3_700_000, samples: 4, shadowSize: 2048, density: 1, particles: 1, motes: 130, fur: 1, slowFrame: 17.7 };

/** 60Hz 화면에서 한 프레임을 그리는 데 full(ms)이 걸리는 기기. 화질을 낮추면 그만큼 빨라진다. */
function live(full: number, seconds: number, hz = 60, hitchEvery = 0): AdaptiveQuality {
  const quality = new AdaptiveQuality(DESKTOP, () => {});
  const refresh = 1 / hz;
  let elapsed = 0;
  for (let frame = 1; elapsed < seconds; frame += 1) {
    const antialias = quality.samples >= 4 ? 1 : quality.samples >= 2 ? 0.7 : 0.5;
    const cost = (full / 1000) * quality.scale * quality.scale * antialias;
    const shown = hitchEvery && frame % hitchEvery === 0 ? 0.3 : Math.max(1, Math.ceil(cost / refresh)) * refresh;
    quality.sample(shown);
    elapsed += shown;
  }
  return quality;
}

test.describe('화질 자동 조절', () => {
  test('넉넉한 기기는 가끔 끊겨도 최고 화질을 지킨다', () => {
    expect(live(10, 60).level).toBe(0);
    expect(live(10, 60, 60, 300).level).toBe(0);
  });

  test('느린 기기는 60fps가 나올 때까지만 낮춘다', () => {
    const quality = live(24, 30);
    expect(quality.level).toBeGreaterThan(0);
    expect(quality.scale).toBeGreaterThanOrEqual(0.72);
  });

  test('한 프레임이 0.35초 걸릴 만큼 느려도 10초 안에 가장 낮은 단계까지 내려간다', () => {
    expect(live(350, 10).scale).toBe(0.5);
  });

  test('화면 갱신이 30Hz로 묶인 것이면 화질을 되돌린다', () => {
    const quality = live(10, 30, 30);
    expect(quality.level).toBe(0);
  });
});
