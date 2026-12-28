import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:3173';
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.mjs',
  retries: 0,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
    locale: 'en-US',
    timezoneId: 'America/Chicago',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node tests/serve.mjs',
    env: { HOST: '127.0.0.1', PORT: '3173' },
    url: baseURL,
    reuseExistingServer: false,
  },
});
