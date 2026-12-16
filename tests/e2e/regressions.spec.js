/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
const path = require('path');
const { test, expect, chromium } = require('@playwright/test');
const root = process.env.PF_EXTENSION_DIR || path.join(__dirname, '../..');
const cell = (user, id, text) =>
  `<div data-testid="cellInnerDiv"><article data-testid="tweet" id="p${id}"><a href="/${user}/status/${id}"><time>t</time></a><div data-testid="tweetText" lang="de">${text}</div></article></div>`;
async function setup() {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`, '--no-sandbox']
  });
  let [worker] = context.serviceWorkers();
  if (!worker) worker = await context.waitForEvent('serviceworker');
  const ext = worker.url().split('/')[2];
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${ext}/popup/popup.html`);
  await popup.evaluate(() => chrome.storage.sync.set({ on: true, translate: false, following: false, keywords: '' }));
  return { context, popup, ext };
}
async function mock(context, html, url) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('https://x.com/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<main data-testid="primaryColumn"><div id="timeline">${html}</div></main>`
    })
  );
  await page.goto(url);
  await expect(page.locator('#pf-host')).toHaveCount(1);
  return { page, errors };
}
test('characterData and image alt changes trigger scanning; aria reflects filter action', async () => {
  const { context, popup } = await setup();
  try {
    await popup.evaluate(() => chrome.storage.sync.set({ keywords: 'coffee' }));
    const { page, errors } = await mock(context, cell('alice', '1001', 'Wasser'), 'https://x.com/home');
    await expect(page.locator('#p1001')).not.toHaveClass(/pf-hidden/);
    await page.locator('[data-testid=tweetText]').evaluate((el) => {
      el.firstChild.data = 'coffee';
    });
    await expect(page.locator('#p1001')).toHaveClass(/pf-hidden/);
    const counter = page.locator('#pf-host').locator('#pf-count');
    await expect(counter).toHaveAttribute('aria-label', /filtered|gefiltert/i);
    const before = await counter.getAttribute('aria-label');
    await counter.click();
    await expect(counter).not.toHaveAttribute('aria-label', before);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
test('thread adjacency is recomputed and disabling thread removes styling', async () => {
  const { context, popup } = await setup();
  try {
    const { page, errors } = await mock(
      context,
      cell('alice', '1001', 'Start') + cell('alice', '1003', 'Weiter'),
      'https://x.com/alice/status/1001'
    );
    const second = page.locator('#p1003');
    await expect(second).toHaveAttribute('data-pf-own', '');
    await second
      .locator('xpath=..')
      .evaluate((el) =>
        el.insertAdjacentHTML(
          'beforebegin',
          '<div data-testid="cellInnerDiv" id="bob"><article data-testid="tweet"><a href="/bob/status/1002"><time>t</time></a><div data-testid="tweetText" lang="de">Fremd</div></article></div>'
        )
      );
    await expect(second).not.toHaveAttribute('data-pf-own');
    await page.locator('#bob').evaluate((el) => el.remove());
    await expect(second).toHaveAttribute('data-pf-own', '');
    await expect(second).toHaveAttribute('data-pf-next', '');
    await popup.evaluate(() => chrome.storage.sync.set({ thread: false }));
    await expect(second).not.toHaveAttribute('data-pf-next');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
test('image-only post opens article and preserves alternative text', async () => {
  const { context } = await setup();
  try {
    const html =
      '<div data-testid="cellInnerDiv"><article data-testid="tweet"><a href="/alice/status/1001"><time>t</time></a><div data-testid="tweetPhoto"><img alt="Ein Baum" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></div></article></div>';
    const { page, errors } = await mock(context, html, 'https://x.com/alice/status/1001');
    await page.locator('#pf-host').locator('#pf-open').click();
    await expect(page.locator('#pf-host').locator('#pf-reader img')).toHaveAttribute('alt', 'Ein Baum');
    await expect(page.locator('#pf-host').locator('#pf-reader .pf-note')).toBeVisible();
    await expect(page.locator('#pf-host').locator('#pf-reader [data-pf-action="speech"]')).toBeHidden();
    await page.locator('#pf-host').locator('[data-pf-action="close-reader"]').click();
    await page.locator('[data-testid=tweetPhoto] img').evaluate((el) => {
      el.alt = 'Ein Wald';
    });
    await expect
      .poll(async () => {
        await page.locator('#pf-host').locator('#pf-open').click();
        const alt = await page.locator('#pf-host').locator('#pf-reader img').getAttribute('alt');
        await page.locator('#pf-host').locator('[data-pf-action="close-reader"]').click();
        return alt;
      })
      .toBe('Ein Wald');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
test('open settings stay synchronized while local edits remain intact', async () => {
  const { context, popup, ext } = await setup();
  try {
    const options = await context.newPage();
    await options.goto(`chrome-extension://${ext}/options/options.html`);
    await expect(options.locator('#on')).toBeChecked();
    await popup.locator('#on').uncheck();
    await expect(options.locator('#on')).not.toBeChecked();
    await options.locator('#t3').check();
    const keywords = options.locator('#keywords');
    await keywords.fill('lokale Eingabe');
    await popup.evaluate(() => chrome.storage.sync.set({ keywords: 'andere Eingabe' }));
    await expect(keywords).toHaveValue('lokale Eingabe');
    await keywords.blur();
    await expect
      .poll(() => popup.evaluate(() => chrome.storage.sync.get('keywords').then((v) => v.keywords)))
      .toBe('lokale Eingabe');
    await expect(popup.locator('#keywords')).toHaveValue('lokale Eingabe');
  } finally {
    await context.close();
  }
});

test('exceptions protect exact accounts and whole terms but do not override ad filtering', async () => {
  const { context, popup } = await setup();
  try {
    await popup.evaluate(() =>
      chrome.storage.sync.set({ keywords: 'coffee', exceptions: '@alice, health', ads: true })
    );
    const html =
      cell('alice', '1001', 'coffee').replace('href="/alice/status/1001"', 'href="https://x.com/alice/status/1001"') +
      cell('bob', '1002', 'coffee health') +
      cell('carol', '1003', 'coffee unhealthy') +
      cell('alice', '1004', 'coffee').replace('</article>', '<span>Ad</span></article>');
    const { page, errors } = await mock(context, html, 'https://x.com/home');
    await expect(page.locator('#p1001')).not.toHaveClass(/pf-hidden/);
    await expect(page.locator('#p1002')).not.toHaveClass(/pf-hidden/);
    await expect(page.locator('#p1003')).toHaveClass(/pf-hidden/);
    await expect(page.locator('#p1004')).toHaveClass(/pf-ad/);
    await expect(page.locator('#p1004')).not.toBeVisible();
    await popup.evaluate(() => chrome.storage.sync.set({ exceptions: 'C++' }));
    await page.locator('#p1002 [data-testid=tweetText]').evaluate((el) => {
      el.firstChild.data = 'coffee C++';
    });
    await expect(page.locator('#p1001')).toHaveClass(/pf-hidden/);
    await expect(page.locator('#p1002')).not.toHaveClass(/pf-hidden/);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('target language setting persists and switches which posts offer translation', async () => {
  const { context, popup } = await setup();
  try {
    await popup.evaluate(() => chrome.storage.sync.set({ translate: true, auto: false, targetLang: 'de' }));
    const html = cell('alice', '1001', 'Hallo') + cell('bob', '1002', 'Hello').replace('lang="de"', 'lang="en"');
    const { page, errors } = await mock(context, html, 'https://x.com/home');
    await expect(page.locator('#p1001 .pf-tr')).toHaveCount(0);
    await expect(page.locator('#p1002 .pf-tr')).toHaveCount(1);
    await popup.locator('#t2').check();
    await popup.locator('#targetLang').selectOption('en');
    await expect(page.locator('#p1001 .pf-tr')).toHaveCount(1);
    await expect(page.locator('#p1002 .pf-tr')).toHaveCount(0);
    await popup.reload();
    await popup.locator('#t2').check();
    await expect(popup.locator('#targetLang')).toHaveValue('en');
    await popup.locator('#targetLang').selectOption('fr');
    await expect(page.locator('#p1001 .pf-tr')).toHaveCount(1);
    await expect(page.locator('#p1002 .pf-tr')).toHaveCount(1);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('article can be downloaded as a local Markdown snapshot', async () => {
  const { context } = await setup();
  try {
    const { page, errors } = await mock(
      context,
      cell('alice', '1001', 'Ein erster Beitrag.') + cell('alice', '1002', 'Zweiter Beitrag.'),
      'https://x.com/alice/status/1001'
    );
    await page.locator('#pf-host').locator('#pf-open').click();
    await expect(page.locator('#pf-host').locator('#pf-reader article')).toContainText('Zweiter Beitrag.');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#pf-host').locator('[data-pf-action="save-article"]').click()
    ]);
    expect(download.suggestedFilename()).toBe('purefeed-alice-1001.md');
    const content = require('fs').readFileSync(await download.path(), 'utf8');
    expect(content).toContain('Ein erster Beitrag');
    expect(content).toContain('Zweiter Beitrag');
    expect(content).toContain('https://x.com/alice/status/1001');
    expect(content).toMatch(/loaded posts|geladene Beiträge/i);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('absolute canonical status links support threads; foreign hosts do not', async () => {
  const { context } = await setup();
  try {
    const html =
      cell('alice', '1001', 'Start').replace('href="/alice/status/1001"', 'href="https://x.com/alice/status/1001"') +
      cell('alice', '1002', 'Weiter').replace(
        'href="/alice/status/1002"',
        'href="https://twitter.com/alice/status/1002"'
      ) +
      cell('alice', '1003', 'Fremd').replace(
        'href="/alice/status/1003"',
        'href="https://evil.example/alice/status/1003"'
      );
    const { page, errors } = await mock(context, html, 'https://x.com/alice/status/1001');
    await expect(page.locator('#p1001')).toHaveAttribute('data-pf-own', '');
    await expect(page.locator('#p1002')).toHaveAttribute('data-pf-own', '');
    await expect(page.locator('#p1003')).not.toHaveAttribute('data-pf-own');
    await page.locator('#pf-host').locator('#pf-open').click();
    const article = page.locator('#pf-host').locator('#pf-reader article');
    await expect(article).toContainText('Weiter');
    await expect(article).not.toContainText('Fremd');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('ads are excluded from article and export when ad filtering is enabled, including after toggles', async () => {
  const { context, popup } = await setup();
  try {
    const html =
      cell('alice', '1001', 'Start') +
      cell('alice', '1002', 'Werbetext').replace('</article>', '<span>Ad</span></article>');
    const { page, errors } = await mock(context, html, 'https://x.com/alice/status/1001');
    const open = page.locator('#pf-host').locator('#pf-open'),
      article = page.locator('#pf-host').locator('#pf-reader article');
    await expect(page.locator('#p1002')).toHaveClass(/pf-ad/);
    await open.click();
    await expect(article).not.toContainText('Werbetext');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#pf-host').locator('[data-pf-action="save-article"]').click()
    ]);
    expect(require('fs').readFileSync(await download.path(), 'utf8')).not.toContain('Werbetext');
    await page.locator('#pf-host').locator('[data-pf-action="close-reader"]').click();
    await popup.evaluate(() => chrome.storage.sync.set({ ads: false }));
    await expect(page.locator('#p1002')).not.toHaveClass(/pf-ad/);
    await open.click();
    await expect(article).toContainText('Werbetext');
    await page.locator('#pf-host').locator('[data-pf-action="close-reader"]').click();
    await popup.evaluate(() => chrome.storage.sync.set({ ads: true }));
    await expect(page.locator('#p1002')).toHaveClass(/pf-ad/);
    await open.click();
    await expect(article).not.toContainText('Werbetext');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('popup saves pending text input when closed before the debounce ends', async () => {
  const { context, popup, ext } = await setup();
  try {
    await popup.locator('label:has(#t3)').click();
    await popup.locator('#keywords').fill('kurz vor schliessen');
    await popup.close();
    const check = await context.newPage();
    await check.goto(`chrome-extension://${ext}/options/options.html`);
    await expect
      .poll(() => check.evaluate(() => chrome.storage.sync.get('keywords').then((v) => v.keywords)))
      .toBe('kurz vor schliessen');
  } finally {
    await context.close();
  }
});

test('feed article follows display order after prepending posts and a search query change clears old posts', async () => {
  const { context } = await setup();
  try {
    const html = cell('alice', '1001', 'Erster Beitrag') + cell('alice', '1002', 'Zweiter Beitrag');
    const { page, errors } = await mock(context, html, 'https://x.com/search?q=eins');
    await page.locator('#pf-host').locator('#pf-open').click();
    const article = page.locator('#pf-host').locator('#pf-reader article');
    await expect(article).toContainText('Erster Beitrag');
    await page.locator('#pf-host').locator('[data-pf-action="close-reader"]').click();
    await page.evaluate(
      (extra) => {
        document.querySelector('#timeline').insertAdjacentHTML('afterbegin', extra);
      },
      cell('alice', '1003', 'Neuester Beitrag')
    );
    await expect
      .poll(async () => {
        await page.locator('#pf-host').locator('#pf-open').click();
        const text = await article.textContent();
        await page.locator('#pf-host').locator('[data-pf-action="close-reader"]').click();
        return text;
      })
      .toMatch(/Neuester Beitrag[\s\S]*Erster Beitrag[\s\S]*Zweiter Beitrag/);
    // Same-path search change: drop one old post from the DOM and update the query.
    await page.evaluate(() => {
      document.querySelector('#p1001').closest('[data-testid="cellInnerDiv"]').remove();
      window.history.pushState({}, '', '/search?q=zwei');
      document.querySelector('#p1002 [data-testid="tweetText"]').firstChild.data = 'Zweiter Beitrag neu';
    });
    await page.waitForTimeout(700);
    await page.locator('#pf-host').locator('#pf-open').click();
    await expect(article).not.toContainText('Erster Beitrag');
    await expect(article).toContainText('Zweiter Beitrag neu');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('/i/status links identify the opened author and include thread posts', async () => {
  const { context } = await setup();
  try {
    const html = cell('alice', '1001', 'Start') + cell('alice', '1002', 'Weiter');
    const { page, errors } = await mock(context, html, 'https://x.com/i/status/1001');
    await page.locator('#pf-host').locator('#pf-open').click();
    const article = page.locator('#pf-host').locator('#pf-reader article');
    await expect(article).toContainText('Start');
    await expect(article).toContainText('Weiter');
    await expect(page.locator('#p1002')).toHaveAttribute('data-pf-own', '');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
