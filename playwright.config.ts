import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: true, // run tests inside each file in parallel too
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : 4, // override: WORKERS=2 npx playwright test
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: 'https://www.myntra.com',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    viewport: { width: 1366, height: 768 },
    locale: 'en-IN',
  },
  projects: [
    {
      name: 'chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: process.env.PW_CHANNEL || 'chrome', // real Chrome (installed in the Docker image too)
        headless: true,
        launchOptions: {
          args: ['--disable-blink-features=AutomationControlled', '--disable-http2'],
        },
      },
    },
  ],
});
