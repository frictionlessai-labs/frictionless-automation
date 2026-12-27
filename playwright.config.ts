import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const baseURL = `http://127.0.0.1:${port}`;
const ci = Boolean(process.env.CI);
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const chromiumOptions = executablePath ? { launchOptions: { executablePath } } : {};

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  workers: ci ? 2 : 3,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'artifacts/results.json' }],
    ['junit', { outputFile: 'artifacts/junit.xml' }]
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    actionTimeout: 10_000,
  },
  webServer: {
    command: 'npm run demo',
    url: `${baseURL}/api/health`,
    timeout: 20_000,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'api', testMatch: 'api/**/*.spec.ts' },
    { name: 'chromium', testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'], ...chromiumOptions } },
    { name: 'firefox', testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Safari'] } },
    { name: 'mobile', testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Pixel 7'], ...chromiumOptions } },
    { name: 'accessibility', testMatch: 'a11y/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'], ...chromiumOptions } }
  ],
});
