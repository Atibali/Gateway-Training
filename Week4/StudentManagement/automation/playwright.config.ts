import { defineConfig } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';
const apiBaseURL = process.env.VITE_API_URL || 'http://localhost:5000/api';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  reporter: [
    ['list'],
    ['allure-playwright', { outputFolder: './allure-results' }],
    ['junit', { outputFile: './test-results/junit.xml' }]
  ],
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure'
  },
  webServer: {
    command: 'npm run dev -- --host localhost --port 5173 --strictPort',
    cwd: '../frontend',
    env: { VITE_API_URL: apiBaseURL },
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000
  }
});
