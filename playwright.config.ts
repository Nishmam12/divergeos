import { defineConfig, devices } from '@playwright/test';

// End-to-end checks against the static export, at the two widths the team reviews.
// `testDir` keeps Playwright away from the Vitest files under src/.
const PORT = 3000; // `npm start` = `serve out`, which listens on 3000.

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'tests/results',
  reporter: 'list',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: 'mobile-390', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
    { name: 'desktop-1366', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
  ],
  webServer: {
    command: 'npm run build && npm start',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
