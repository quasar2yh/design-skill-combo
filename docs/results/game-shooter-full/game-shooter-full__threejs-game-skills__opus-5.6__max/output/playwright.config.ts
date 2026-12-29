import { defineConfig } from '@playwright/test';

/** npm test: 빌드한 결과물을 정적 서버로 띄워 놓고 기획서의 완료 기준을 확인한다 */
export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'node_modules/.cache/playwright',
  timeout: 240_000,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4188',
    channel: 'chromium',
    viewport: { width: 1280, height: 720 },
    launchOptions: {
      args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
    },
  },
  webServer: {
    command: 'npm run build && npx vite preview --host 127.0.0.1 --port 4188 --strictPort',
    url: 'http://127.0.0.1:4188',
    timeout: 120_000,
  },
});
