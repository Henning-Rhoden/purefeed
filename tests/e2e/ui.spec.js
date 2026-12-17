/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// Markup and UI behavior with an explicit Chrome API stub; real extension tested separately.
const path = require('path');
const fs = require('fs');
const os = require('os');
const { test, expect } = require('@playwright/test');
const root = path.join(__dirname, '../..');
const version = require(path.join(root, 'manifest.json')).version;
const fileUrl = (rel) =>
  'file://' +
  path.join(root, rel === 'popup.html' ? 'popup/popup.html' : rel === 'options.html' ? 'options/options.html' : rel);
let pageErrors;
test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.addInitScript((version) => {
    const store = {};
    Object.defineProperty(window, 'chrome', {
      configurable: true,
      value: {
        runtime: { getManifest: () => ({ version }) },
        i18n: { getMessage: () => '', getUILanguage: () => 'de' },
        storage: {
          sync: {
            get: async (defaults) => ({ ...defaults, ...store }),
            set: async (values) => Object.assign(store, values)
          },
          onChanged: { addListener: () => {} }
        }
      }
    });
  }, version);
});
test.afterEach(async () => {
  expect(pageErrors).toEqual([]);
});
test('popup and options share the 420 px width and stay centered', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 });
  for (const file of ['popup.html', 'options.html']) {
    await page.goto(fileUrl(file));
    const box = await page.evaluate(() => {
      const rect = document.body.getBoundingClientRect();
      return { width: Math.round(rect.width), left: Math.round(rect.left) };
    });
    expect(box).toEqual({ width: 420, left: 240 });
  }
});

test('popup renders controls and defaults', async ({ page }) => {
  await page.goto(fileUrl('popup.html'));
  await expect(page.locator('#on')).not.toBeChecked();
  await expect(page.locator('input[name="theme"][value="night"]')).toBeChecked();
  await expect(page.locator('#dim')).not.toBeChecked();
  await expect(page.locator('#reposts')).toBeChecked();
  await expect(page.locator('#suggest')).toBeChecked();
});
test('options shows current version in its about dialog', async ({ page }) => {
  await page.goto(fileUrl('options.html'));
  await page.locator('#open').click();
  await expect(page.locator('#version')).toHaveText(version);
});
test('contrast slider range is 20 to 100 percent in popup and options', async ({ page }) => {
  for (const file of ['popup.html', 'options.html']) {
    await page.goto(fileUrl(file));
    await expect(page.locator('#contrast')).toHaveAttribute('min', '20');
    await expect(page.locator('#contrast')).toHaveAttribute('max', '100');
  }
});
test('about dialog opens and closes', async ({ page }) => {
  await page.goto(fileUrl('popup.html'));
  await page.locator('#open').click();
  await expect(page.locator('dialog#about')).toBeVisible();
  await expect(page.locator('dialog#about')).toContainText('Henning Rhoden (Henne)');
  await page.locator('#about form button').click();
  await expect(page.locator('dialog#about')).not.toBeVisible();
});

test('settings can be exported and imported as a JSON file', async ({ page }) => {
  await page.goto(fileUrl('options.html'));
  await page.locator('#t3').check();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#export').click()]);
  expect(download.suggestedFilename()).toMatch(/^purefeed-settings-\d{4}-\d{2}-\d{2}\.json$/);
  const exported = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
  expect(exported.app).toBe('PureFeed');
  expect(exported.settings.theme).toBe('night');
  expect(exported.settings.size).toBe(19);

  const file = path.join(os.tmpdir(), 'purefeed-import-test.json');
  fs.writeFileSync(file, JSON.stringify({ settings: { theme: 'sepia', size: 999, dim: true, unknownKey: 1 } }), 'utf8');
  await page.locator('#import-file').setInputFiles(file);
  await expect(page.locator('#backup-status')).toBeVisible();
  await expect(page.locator('input[name="theme"][value="sepia"]')).toBeChecked();
  await expect(page.locator('#dim')).toBeChecked();
  await expect(page.locator('#size')).toHaveValue('24');
});

test('About links to the author’s X profile in both settings pages', async ({ page }) => {
  for (const file of ['popup.html', 'options.html']) {
    await page.goto(fileUrl(file));
    await page.locator('#open').click();
    const link = page.locator('#about a.about-social');
    await expect(link).toHaveText('X · @Henne_Real ↗');
    await expect(link).toHaveAttribute('href', 'https://x.com/Henne_Real');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
});
