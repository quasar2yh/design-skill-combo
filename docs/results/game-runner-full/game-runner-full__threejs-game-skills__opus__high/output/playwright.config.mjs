import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.mjs/,
  timeout: 420_000,
  workers: 1,
  reporter: [['list']],
  outputDir: 'artifacts/test-results',
  use: {
    baseURL: 'http://127.0.0.1:5188',
    channel: 'chromium',
    viewport: { width: 1280, height: 720 },
    launchOptions: { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] },
  },
  webServer: {
    command: 'node tools/static-server.mjs 5188',
    url: 'http://127.0.0.1:5188/',
    reuseExistingServer: true,
    timeout: 20_000,
  },
});
