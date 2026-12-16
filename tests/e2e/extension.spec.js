/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
const path = require('path');
const fs = require('fs');
const { test, expect, chromium } = require('@playwright/test');
const root = process.env.PF_EXTENSION_DIR || path.join(__dirname, '../..');
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/mock-x.html'), 'utf8');

test('real unpacked extension initializes, filters, persists and survives column replacement', async () => {
  test.setTimeout(90_000);
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`, '--no-sandbox']
  });
  try {
    let [worker] = context.serviceWorkers();
    if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 15000 });
    const match = worker.url().match(/^chrome-extension:\/\/([a-p]{32})\//);
    expect(match).not.toBeNull();
    const extId = match[1];
    const popup = await context.newPage();
    const popupErrors = [];
    popup.on('pageerror', (e) => popupErrors.push(String(e)));
    await popup.goto(`chrome-extension://${extId}/popup/popup.html`);
    await expect(popup.locator('#on')).not.toBeChecked();
    await popup.locator('#open').click();
    await expect(popup.locator('#about')).toBeVisible();
    await expect(popup.locator('#about')).toContainText('Henning Rhoden (Henne)');
    await expect(popup.locator('#about')).toContainText('GPLv3');
    await expect(popup.locator('#about .about-features li')).toHaveCount(12);
    await popup.locator('#about form button').click();
    await expect(popup.locator('#about')).not.toBeVisible();
    await popup.evaluate(async () =>
      chrome.storage.sync.set({ on: true, keywords: 'coffee', translate: false, following: false })
    );

    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(String(e));
      console.log('PAGE ERROR:', e.stack);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') console.log('CONSOLE:', m.text());
    });
    await page.route('https://x.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: fixture })
    );
    await page.goto('https://x.com/home');
    await expect(page.locator('#pf-host')).toHaveCount(1);
    await expect(page.locator('#pf-host').locator('#pf-count')).toBeVisible();
    await expect(page.locator('[data-pf-mock="1"]')).toHaveClass(/pf-hidden/);
    await expect(page.locator('[data-pf-mock="2"]')).toHaveClass(/pf-ad/);
    // Replace the observed subtree as an SPA might do; new posts must still be scanned.
    await page.evaluate(() => {
      const old = document.querySelector('[data-testid="primaryColumn"]');
      old.replaceWith(old.cloneNode(true));
      document.querySelector('[data-pf-mock="3"] [data-testid="tweetText"]').textContent = 'coffee again';
    });
    await expect(page.locator('[data-pf-mock="3"]')).toHaveClass(/pf-hidden/);
    await popup.reload();
    await popup.locator('#t3').check();
    await expect(popup.locator('#keywords')).toHaveValue('coffee');
    await popup.locator('#on').uncheck();
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)pf(\s|$)/);
    await popup.locator('#on').check();
    await page.goto('https://x.com/alice/status/1001');
    const articleButton = page.locator('#pf-host').locator('#pf-open');
    await expect(articleButton).toBeVisible();
    await articleButton.click();
    await expect(page.locator('#pf-host').locator('#pf-reader')).toBeVisible();
    await expect(page.locator('#pf-host').locator('#pf-reader article')).toContainText('coffee');
    await page.locator('#pf-host').locator('[data-pf-action="close-reader"]').click();
    await expect(page.locator('#pf-host').locator('#pf-reader')).not.toBeVisible();
    expect(popupErrors).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
