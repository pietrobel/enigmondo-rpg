import fs from 'node:fs';
import { defineConfig, chromium } from '@playwright/test';

const fallbackShell = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
const defaultExec = chromium.executablePath();
const resolvedExecutablePath =
  !fs.existsSync(defaultExec) && fs.existsSync(fallbackShell) ? fallbackShell : undefined;

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: {
    timeout: 8_000,
  },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'off',
    screenshot: 'off',
    video: 'off',
    ...(resolvedExecutablePath ? { launchOptions: { executablePath: resolvedExecutablePath } } : {}),
  },
  webServer: {
    command: 'npx vite preview --port 4173 --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
