/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// Captures the real unpacked popup, without a mock Chrome API or a live X login.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..');
  const output = path.join(root, 'docs');
  fs.mkdirSync(output, { recursive: true });
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    locale: 'de-DE',
    viewport: { width: 420, height: 600 },
    deviceScaleFactor: 2,
    env: { ...process.env, LANG: 'de_DE.UTF-8', LC_ALL: 'de_DE.UTF-8', LANGUAGE: 'de' },
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`, '--no-sandbox', '--lang=de']
  });
  try {
    let [worker] = context.serviceWorkers();
    if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 15000 });
    const match = worker.url().match(/^chrome-extension:\/\/([a-p]{32})\//);
    if (!match) throw new Error('Extension service worker did not load');
    const page = await context.newPage();
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(`chrome-extension://${match[1]}/popup/popup.html`);
      await page.waitForSelector('input[name="theme"]:checked');
      if ((await page.evaluate(() => chrome.i18n.getUILanguage().split('-')[0])) !== 'de')
        throw new Error('Browser-Oberfläche ist nicht deutsch');
      if ((await page.locator('[data-i18n=tabLook]').textContent()).trim() !== 'Aussehen')
        throw new Error('Deutsche Übersetzung fehlt');
      for (const [name, selector] of [
        ['aussehen', '#t1'],
        ['lesen', '#t2'],
        ['filter', '#t3']
      ]) {
        await page.locator(selector).check();
        await page.screenshot({
          path: path.join(output, `${name}-${scheme}.png`),
          fullPage: true,
          animations: 'disabled'
        });
      }
      await page.setViewportSize({ width: 420, height: 850 });
      await page.locator('#open').click();
      await page.screenshot({ path: path.join(output, `about-${scheme}.png`), fullPage: true, animations: 'disabled' });
      await page.locator('#about form button').click();
      await page.setViewportSize({ width: 420, height: 600 });
    }
  } finally {
    await context.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
