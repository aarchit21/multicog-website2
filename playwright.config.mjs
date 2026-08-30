import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const presentationRoot = `/${(process.env.PRESENTATION_ROOT || 'multicog-website').replace(/^\/+|\/+$/g, '')}/`;
if (process.platform === 'win32') process.env.PLAYWRIGHT_BROWSERS_PATH ||= path.join(root, '.tools', 'playwright');
const installedChrome = process.platform === 'win32' && existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : undefined;

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  outputDir: 'test-results',
  use: {
    baseURL: `http://127.0.0.1:4173${presentationRoot}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    reducedMotion: 'reduce',
    launchOptions: { executablePath: installedChrome },
  },
  webServer: {
    command: 'node scripts/serve.mjs',
    url: `http://127.0.0.1:4173${presentationRoot}`,
    reuseExistingServer: true,
    timeout: 20_000,
  },
});
