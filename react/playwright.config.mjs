import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './e2e', testMatch: '**/*.spec.mjs', timeout: 60000, use: { headless: true, viewport: { width: 1280, height: 800 } }, projects: [{ name: 'chromium', use: { browserName: 'chromium' } }] });
