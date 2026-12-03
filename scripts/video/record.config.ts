import { defineConfig, devices } from '@playwright/test';
import { homedir } from 'node:os';
import { join } from 'node:path';

// DV-11: records the judge path from the live site for the demo video.
// Run: npx playwright test --config scripts/video/record.config.ts
// Kept out of tests/e2e so `npm run test:e2e` never runs it. Video lands outside the repo.
const SIZE = { width: 1366, height: 768 };

export default defineConfig({
  testDir: '.',
  testMatch: 'judge-path.video.ts',
  outputDir: process.env.VIDEO_OUT ?? join(homedir(), 'Videos', 'divergeos-dv11'),
  reporter: 'list',
  timeout: 180_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.VIDEO_BASE_URL ?? 'https://divergeos.nabilishmam3.workers.dev',
    viewport: SIZE,
    deviceScaleFactor: 1,
    video: { mode: 'on', size: SIZE },
  },
});
