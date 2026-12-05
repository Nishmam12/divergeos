import { defineConfig, devices } from '@playwright/test';
import { homedir } from 'node:os';
import { join } from 'node:path';

// DV-11: records the judge path from the live site for the demo video.
// Run: npx playwright test --config scripts/video/record.config.ts
// Kept out of tests/e2e so `npm run test:e2e` never runs it. Video lands outside the repo.
const SIZE = { width: 1600, height: 900 };

export default defineConfig({
  testDir: '.',
  testMatch: 'judge-path.video.ts',
  outputDir: process.env.VIDEO_OUT ?? join(homedir(), 'Videos', 'divergeos-dv11'),
  reporter: 'list',
  timeout: 180_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.VIDEO_BASE_URL ?? 'https://divergeos.vercel.app',
    // System Chromium decodes H.264, so the Sylva hero film plays (the bundled build shows a frozen frame).
    launchOptions: { executablePath: '/usr/bin/chromium' },
    viewport: SIZE,
    deviceScaleFactor: 1,
    video: { mode: 'on', size: SIZE },
  },
});
