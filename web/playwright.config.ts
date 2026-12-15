import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  use: {
    baseURL: 'http://127.0.0.1:4187',
    viewport: { width: 1280, height: 900 },
    locale: 'zh-CN',
    reducedMotion: 'reduce',
  },
  webServer: {
    command:
      'npm run showcase:build && vite preview --config vite.showcase.config.ts --host 127.0.0.1 --port 4187 --strictPort',
    url: 'http://127.0.0.1:4187',
    timeout: 120000,
  },
});
