import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: 'http://localhost:4321',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 14'] },
    },
  ],

  webServer: {
    // --ignore-lock keeps `astro preview` in the foreground. Without it, Astro
    // backgrounds itself when it detects an AI agent, and Playwright reports
    // that the server "exited early".
    command: 'npm run build && npm run preview -- --ignore-lock',
    // Tests run against known fixture data, not the real results.
    env: { QUIZ_CONTENT_DIR: './tests/fixtures/content' },
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
  },
});
