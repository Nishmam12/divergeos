import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Unit tests only. Playwright specs live in tests/e2e and are run separately.
  test: { include: ['src/**/*.test.ts'] },
});
