/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// @ts-check
const { defineConfig } = require('@playwright/test');
const os = require('os');

// Use Playwright-managed Chromium. Recent Google Chrome builds no longer load
// unpacked extensions from the command line, so a system Chrome path breaks the
// extension tests. Set PW_CHROME_PATH to opt into a specific Chromium build.
const executablePath = process.env.PW_CHROME_PATH || undefined;

// Parallel workers: CI stays modest; local uses half of CPUs (min 2, max 6)
const cpu = os.cpus()?.length || 2;
const defaultWorkers = Math.min(6, Math.max(2, Math.floor(cpu / 2)));
const workers = process.env.PW_WORKERS ? Number(process.env.PW_WORKERS) : process.env.CI ? 2 : defaultWorkers;

module.exports = defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  // Run independent tests in parallel (each gets its own page/context)
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers,
  reporter: [['list']],
  use: {
    headless: true,
    viewport: { width: 1280, height: 800 },
    trace: 'off',
    ...(executablePath ? { launchOptions: { executablePath, args: ['--no-sandbox'] } } : {})
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }]
});
