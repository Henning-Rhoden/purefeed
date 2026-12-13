/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// Markup and UI behavior with an explicit Chrome API stub; real extension tested separately.
const path = require('path');
const { test, expect } = require('@playwright/test');
const root = path.join(__dirname, '../..');
const version = require(path.join(root, 'manifest.json')).version;
const fileUrl = (rel) => 'file://' + path.join(root, rel);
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
  await expect(page.locator('#on')).toBeChecked();
  await expect(page.locator('input[name="theme"][value="night"]')).toBeChecked();
  await expect(page.locator('#dim')).not.toBeChecked();
});
test('options shows current version in its about dialog', async ({ page }) => {
  await page.goto(fileUrl('options.html'));
  await page.locator('#open').click();
  await expect(page.locator('#version')).toHaveText(version);
});
test('about dialog opens and closes', async ({ page }) => {
  await page.goto(fileUrl('popup.html'));
  await page.locator('#open').click();
  await expect(page.locator('dialog#about')).toBeVisible();
  await expect(page.locator('dialog#about')).toContainText('Henning Rhoden (Henne)');
  await page.locator('#about form button').click();
  await expect(page.locator('dialog#about')).not.toBeVisible();
});

test('About links to the author’s X profile in both settings pages', async ({ page }) => {
  for (const file of ['popup.html', 'options.html']) {
    await page.goto(`file://${root}/${file}`);
    await page.locator('#open').click();
    const link = page.locator('#about a.about-social');
    await expect(link).toHaveText('X · @Henne_Real ↗');
    await expect(link).toHaveAttribute('href', 'https://x.com/Henne_Real');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
});
