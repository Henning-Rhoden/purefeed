/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// Browser Translator API is deliberately mocked: this verifies language pairs and stale results,
// not the availability, model download or quality of Chrome's real translation service.
const path = require('path');
const { test, expect } = require('@playwright/test');
const root = path.join(__dirname, '../..');
test('target changes invalidate an in-flight translation and use the new language pair', async ({ page }) => {
  await page.addInitScript(() => {
    const settings = {
      on: true,
      translate: true,
      auto: false,
      targetLang: 'de',
      following: false,
      keywords: '',
      exceptions: ''
    };
    const listeners = [];
    window.__jobs = [];
    window.__changeTarget = (targetLang) => {
      settings.targetLang = targetLang;
      for (const fn of listeners) fn({ targetLang: { newValue: targetLang } }, 'sync');
    };
    window.Translator = {
      create: async (pair) => ({
        translate: (text) => new Promise((resolve) => window.__jobs.push({ pair, text, resolve }))
      })
    };
    Object.defineProperty(window, 'chrome', {
      configurable: true,
      value: {
        i18n: { getMessage: (key) => key },
        runtime: { getURL: () => 'invalid:', onMessage: { addListener: () => {} } },
        storage: {
          sync: { get: async (defaults) => ({ ...defaults, ...settings }), set: async () => {} },
          onChanged: { addListener: (fn) => listeners.push(fn) }
        }
      }
    });
  });
  await page.route('https://x.com/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<main data-testid="primaryColumn"><article data-testid="tweet"><a href="/alice/status/1"><time>t</time></a><div data-testid="tweetText" lang="en">Hello</div></article></main>'
    })
  );
  await page.goto('https://x.com/home');
  for (const name of [
    'content/defaults.js',
    'content/parser.js',
    'content/common.js',
    'content/worker-core.js',
    'content/worker-bridge.js',
    'content/translation.js',
    'content/filters.js',
    'content/ui.js',
    'content/reader.js',
    'content/content.js'
  ])
    await page.addScriptTag({ path: path.join(root, name) });
  await page.locator('.pf-tr button').click();
  await expect.poll(() => page.evaluate(() => window.__jobs.length)).toBe(1);
  expect(await page.evaluate(() => window.__jobs[0].pair)).toEqual({ sourceLanguage: 'en', targetLanguage: 'de' });
  await page.evaluate(() => window.__changeTarget('fr'));
  await expect(page.locator('.pf-tr button')).toBeVisible();
  await page.locator('.pf-tr button').click();
  await expect.poll(() => page.evaluate(() => window.__jobs.length)).toBe(2);
  expect(await page.evaluate(() => window.__jobs[1].pair)).toEqual({ sourceLanguage: 'en', targetLanguage: 'fr' });
  await page.evaluate(() => window.__jobs[0].resolve('VERALTET'));
  await expect(page.locator('.pf-tr')).not.toContainText('VERALTET');
  await page.evaluate(() => window.__jobs[1].resolve('Bonjour'));
  await expect(page.locator('.pf-tr p')).toHaveText('Bonjour');
});
