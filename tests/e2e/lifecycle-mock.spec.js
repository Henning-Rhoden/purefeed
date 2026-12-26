/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// These tests simulate browser speech/storage APIs, not real X or installed voices.
const path = require('path');
const { test, expect } = require('@playwright/test');
const root = path.join(__dirname, '../..');
const scripts = async (page) => {
  for (const f of [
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
    await page.addScriptTag({ path: path.join(root, f) });
};
const html =
  '<main data-testid="primaryColumn"><div id="timeline"><div data-testid="cellInnerDiv"><article data-testid="tweet"><a href="/alice/status/1001"><time>t</time></a><div data-testid="tweetText" lang="de">Erster Beitrag</div></article></div></div></main>';
test('speech inside the reader uses its displayed snapshot', async ({ page }) => {
  await page.addInitScript(() => {
    const storage = { on: true, thread: true, translate: false, following: false, keywords: '', exceptions: '' };
    Object.defineProperty(window, 'chrome', {
      configurable: true,
      value: {
        i18n: { getMessage: (k) => k },
        runtime: { getURL: () => 'invalid:', onMessage: { addListener() {} } },
        storage: {
          sync: { get: async (d) => ({ ...d, ...storage }), set: async () => {} },
          onChanged: { addListener() {} }
        }
      }
    });
    window.__spoken = [];
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speaking: false,
        pending: false,
        cancel() {},
        speak(u) {
          window.__spoken.push(u.text);
        }
      }
    });
    window.SpeechSynthesisUtterance = class {
      constructor(t) {
        this.text = t;
      }
    };
  });
  await page.route('https://x.com/**', (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await page.goto('https://x.com/alice/status/1001');
  await scripts(page);
  await page.locator('#pf-host').locator('#pf-open').click();
  await page
    .locator('#timeline')
    .evaluate((el) =>
      el.insertAdjacentHTML(
        'beforeend',
        '<div data-testid="cellInnerDiv"><article data-testid="tweet"><a href="/alice/status/1002"><time>t</time></a><div data-testid="tweetText" lang="de">Neuer Beitrag</div></article></div>'
      )
    );
  await expect(page.locator('#timeline article').last()).toHaveAttribute('data-pf-own', '');
  await expect(page.locator('#pf-host').locator('#pf-reader article')).not.toContainText('Neuer Beitrag');
  await page.locator('#pf-host').locator('#pf-reader [data-pf-action="speech"]').click();
  await expect.poll(() => page.evaluate(() => window.__spoken)).toEqual(['Erster Beitrag']);
});
test('speech in the feed keeps the display order even when IDs are not sorted', async ({ page }) => {
  await page.addInitScript(() => {
    const storage = { on: true, thread: true, translate: false, following: false, keywords: '', exceptions: '' };
    Object.defineProperty(window, 'chrome', {
      configurable: true,
      value: {
        i18n: { getMessage: (k) => k },
        runtime: { getURL: () => 'invalid:', onMessage: { addListener() {} } },
        storage: {
          sync: { get: async (d) => ({ ...d, ...storage }), set: async () => {} },
          onChanged: { addListener() {} }
        }
      }
    });
    window.__spoken = [];
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speaking: false,
        pending: false,
        cancel() {},
        speak(u) {
          window.__spoken.push(u.text);
        }
      }
    });
    window.SpeechSynthesisUtterance = class {
      constructor(t) {
        this.text = t;
      }
    };
  });
  const feed =
    '<main data-testid="primaryColumn"><div id="timeline">' +
    '<div data-testid="cellInnerDiv"><article data-testid="tweet"><a href="/alice/status/1002"><time>t</time></a><div data-testid="tweetText" lang="de">Angepinnt</div></article></div>' +
    '<div data-testid="cellInnerDiv"><article data-testid="tweet"><a href="/alice/status/1001"><time>t</time></a><div data-testid="tweetText" lang="de">Neuer</div></article></div>' +
    '</div></main>';
  await page.route('https://x.com/**', (r) => r.fulfill({ contentType: 'text/html', body: feed }));
  await page.goto('https://x.com/home');
  await scripts(page);
  await page.locator('#pf-host').locator('#pf-read').click();
  await expect.poll(() => page.evaluate(() => window.__spoken)).toEqual(['Angepinnt', 'Neuer']);
});

test('storage read failure leaves the page unmodified and does not write defaults', async ({ page }) => {
  await page.addInitScript(() => {
    window.__writes = [];
    window.__listeners = [];
    Object.defineProperty(window, 'chrome', {
      configurable: true,
      value: {
        i18n: { getMessage: (k) => k },
        runtime: { getURL: () => 'invalid:', onMessage: { addListener: (fn) => window.__listeners.push(fn) } },
        storage: {
          sync: {
            get: async () => {
              throw Error('storage failed');
            },
            set: async (v) => window.__writes.push(v)
          },
          onChanged: { addListener() {} }
        }
      }
    });
  });
  await page.route('https://x.com/**', (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await page.goto('https://x.com/alice/status/1001');
  await scripts(page);
  await expect(page.locator('#pf-storage-error').getByRole('alert')).toContainText('contentStorageError');
  expect(await page.evaluate(() => document.documentElement.classList.contains('pf'))).toBe(false);
  await page.evaluate(() => window.__listeners.forEach((fn) => fn({ type: 'toggle-zen' })));
  expect(await page.evaluate(() => window.__writes)).toEqual([]);
  await expect(page.locator('article')).not.toHaveAttribute('data-pf-own');
});
