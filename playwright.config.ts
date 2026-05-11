import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'bun run preview',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'iPhone SE', use: { ...devices['iPhone SE'] } },
    { name: 'iPhone 15', use: { ...devices['iPhone 15'] } },
    { name: 'Android mid', use: { viewport: { width: 360, height: 800 }, isMobile: true } },
    { name: 'Desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
});
