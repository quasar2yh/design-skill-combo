import { defineConfig, devices } from '@playwright/test';

const PORT = 5188;
/** 실제 브라우저처럼 사용자 동작이 있어야만 소리가 켜지게 한다(자동화 기본값은 이 제한을 풀어 둔다). */
const AUTOPLAY = ['--autoplay-policy=user-gesture-required'];

export default defineConfig({
  testDir: './tests',
  // WebGL 화면을 동시에 여러 개 띄우면 GPU를 나눠 써서 시간이 어긋난다.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 5_000 },
  reporter: [['list']],
  outputDir: './test-results',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'off',
  },
  // 개발 서버가 아니라 실제로 넘길 빌드 결과(상위 폴더)를 정적 서버로 열어 검사한다.
  webServer: process.env.NO_SERVER ? undefined : {
    command: `node scripts/static-server.mjs .. ${PORT}`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    reuseExistingServer: true,
    timeout: 20_000,
  },
  projects: [
    { name: 'rules', testMatch: /(rules|quality)\.spec\.ts/ },
    {
      name: 'desktop',
      testMatch: /game\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        // 기본 헤드리스 셸은 GPU 없이 CPU로 그린다. 전체 Chromium이어야 프레임 수치가 의미 있다.
        channel: 'chromium',
        launchOptions: { args: AUTOPLAY },
        viewport: { width: 1280, height: 720 },
      },
    },
    {
      // 그래픽 가속이 꺼진 브라우저. CPU로 그린다.
      name: 'software',
      testMatch: /software\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chromium',
        launchOptions: { args: [...AUTOPLAY, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
        viewport: { width: 1280, height: 720 },
      },
    },
    {
      name: 'mobile',
      testMatch: /touch\.spec\.ts/,
      use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium', channel: 'chromium', launchOptions: { args: AUTOPLAY } },
    },
  ],
});
