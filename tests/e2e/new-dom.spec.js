/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// Tests the real extension against the current X structure (no data-testid attributes).
const path = require('path');
const fs = require('fs');
const { test, expect, chromium } = require('@playwright/test');
const root = process.env.PF_EXTENSION_DIR || path.join(__dirname, '../..');
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/mock-x-new.html'), 'utf8');

async function setup() {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`, '--no-sandbox']
  });
  let [worker] = context.serviceWorkers();
  if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 15000 });
  const ext = worker.url().split('/')[2];
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${ext}/popup/popup.html`);
  await popup.evaluate(() =>
    chrome.storage.sync.set({ on: true, translate: false, following: false, keywords: '', ads: true })
  );
  return { context, popup, ext };
}

async function mock(context, url) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('https://x.com/**', (route) => route.fulfill({ contentType: 'text/html', body: fixture }));
  await page.goto(url);
  await expect(page.locator('#pf-host')).toHaveCount(1);
  return { page, errors };
}

test('new X layout is centered and uses the reading typography', async () => {
  const { context } = await setup();
  try {
    const { page, errors } = await mock(context, 'https://x.com/home');
    await expect(page.locator('html')).toHaveClass(/(^|\s)pf(\s|$)/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const left = document.querySelector('nav[aria-label="Primär"]')?.closest('div[class~="hidden"]');
          const aside = document.querySelector('aside');
          const main = document.querySelector('main');
          const text = document.querySelector('article div[lang][dir]');
          return {
            left: left ? getComputedStyle(left).display : 'none',
            aside: aside ? getComputedStyle(aside).display : 'none',
            width: main ? getComputedStyle(main).width : '',
            font: text ? getComputedStyle(text).fontFamily : '',
            size: text ? getComputedStyle(text).fontSize : ''
          };
        })
      )
      .toMatchObject({ left: 'none', aside: 'none', width: '680px', size: '19px' });
    expect(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('article div[dir][class*="whitespace-pre-wrap"]')).fontFamily
      )
    ).toContain('Charter');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('new X posts are filtered, ads are hidden and counts are suppressed', async () => {
  const { context, popup } = await setup();
  try {
    await popup.evaluate(() => chrome.storage.sync.set({ keywords: 'coffee', nometrics: true }));
    const { page, errors } = await mock(context, 'https://x.com/home');
    await expect(page.locator('[data-pf-mock="1"]')).toHaveClass(/pf-hidden/);
    await expect(page.locator('[data-pf-mock="2"]')).toHaveClass(/pf-hidden/);
    await expect(page.locator('[data-pf-mock="3"]')).toHaveClass(/pf-hidden/);
    await expect(page.locator('[data-pf-mock="4"]')).toHaveClass(/pf-ad/);
    await expect(page.locator('[data-pf-mock="4"]')).not.toBeVisible();
    await expect(page.locator('[data-pf-mock="5"]')).not.toHaveClass(/pf-hidden/);
    // The reply count stays visible; reposts and likes are suppressed.
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.querySelectorAll('[data-pf-mock="1"] .x-animated-count-visual')].map(
            (el) => getComputedStyle(el).display
          )
        )
      )
      .toEqual(['inline', 'none', 'none']);
    await expect(page.locator('#pf-host').locator('#pf-count')).toContainText('3');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('hidden navigation does not block clicks and opens on the left edge', async () => {
  const { context } = await setup();
  try {
    const { page, errors } = await mock(context, 'https://x.com/home');
    const banner = page.locator('header[role="banner"]');
    const rail = () =>
      page.evaluate(() => getComputedStyle(document.querySelector('header[role="banner"]'), '::before').width);
    expect(await rail()).toBe('16px');
    expect(await banner.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');

    // A click under the invisible 88 px strip must reach the page, not the nav.
    await page.evaluate(() => {
      const probe = document.createElement('button');
      probe.id = 'pf-probe';
      probe.textContent = 'probe';
      probe.style.cssText = 'position:fixed;left:0;top:300px;width:120px;height:40px;z-index:1';
      probe.addEventListener('click', () => (window.__pfProbe = true));
      document.body.append(probe);
    });
    await page.mouse.click(40, 320);
    expect(await page.evaluate(() => window.__pfProbe === true)).toBe(true);

    // Hovering the 16 px rail reveals the navigation.
    expect(await banner.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
    await page.mouse.move(5, 320);
    await expect.poll(() => banner.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(await banner.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('auto');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('new X thread posts get compact styling and the reader shows both posts', async () => {
  const { context } = await setup();
  try {
    const { page, errors } = await mock(context, 'https://x.com/alice/status/1001');
    await expect(page.locator('[data-pf-mock="1"]')).toHaveAttribute('data-pf-own', '');
    await expect(page.locator('[data-pf-mock="2"]')).toHaveAttribute('data-pf-own', '');
    await expect(page.locator('[data-pf-mock="2"]')).toHaveAttribute('data-pf-next', '');
    // Own thread posts hide the avatar, but the action bar stays visible.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const own = document.querySelector('[data-pf-mock="1"]');
          const avatar = own?.querySelector('[data-post-avatar]');
          const group = own?.querySelector('[role="group"]');
          return {
            avatar: avatar ? getComputedStyle(avatar).display : 'missing',
            group: group ? getComputedStyle(group).display : 'missing'
          };
        })
      )
      .toEqual({ avatar: 'none', group: 'block' });
    await page.locator('#pf-host #pf-open').click();
    const reader = page.locator('#pf-host #pf-reader');
    await expect(reader).toBeVisible();
    await expect(reader).toContainText('Hello coffee');
    await expect(reader).toContainText('Second coffee post');
    await page.locator('#pf-host [data-pf-action="close-reader"]').click();
    await expect(reader).not.toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('numbers are visible by default and hide only when the option is on', async () => {
  const { context, popup } = await setup();
  try {
    const { page, errors } = await mock(context, 'https://x.com/home');
    const counts = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('[data-pf-mock="1"] .x-animated-count-visual')].map(
          (el) => getComputedStyle(el).display
        )
      );
    await expect.poll(counts).toEqual(['inline', 'inline', 'inline']);
    await popup.evaluate(() => chrome.storage.sync.set({ nometrics: true }));
    await expect.poll(counts).toEqual(['inline', 'none', 'none']);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('a Grok-translated post keeps its action bar and X translation toggle', async () => {
  const { context, popup } = await setup();
  try {
    await popup.evaluate(() => chrome.storage.sync.set({ translate: true, auto: false, nometrics: false }));
    const { page, errors } = await mock(context, 'https://x.com/alice/status/1001');
    await page.evaluate(() => {
      document
        .querySelector('main ul')
        .insertAdjacentHTML(
          'beforeend',
          '<li><div role="article"><article id="pf-translated">' +
            '<div data-post-avatar="true"><img alt="@alice" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></div>' +
            '<div data-anchor-to-hovered-child><a href="/alice"><span>Alice</span></a><a href="/alice/status/1001"><span>1h</span></a></div>' +
            '<div role="group" aria-label="Übersetzung"><button type="button">Original zeigen</button></div>' +
            '<div lang="de" dir="auto" class="whitespace-pre-wrap">Übersetzter Text</div>' +
            '<div role="group" aria-label="3 Antworten, 2 Reposts, 5 Gefällt mir">' +
            '<button type="button"><span class="x-animated-count-visual">3</span></button>' +
            '<button type="button"><span class="x-animated-count-visual">2</span></button>' +
            '</div></article></div></li>'
        );
    });
    const post = page.locator('#pf-translated');
    await expect(post.locator('button', { hasText: 'Original zeigen' })).toBeVisible();
    await expect(post.locator('[role="group"]').last()).toBeVisible();
    await expect(post.locator('.pf-tr')).toHaveCount(0);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('feed posts open as an article and can be read aloud', async () => {
  const { context } = await setup();
  try {
    const { page, errors } = await mock(context, 'https://x.com/home');
    const open = page.locator('#pf-host #pf-open');
    await expect(open).toBeVisible();
    await expect(page.locator('#pf-host #pf-read')).toBeVisible();
    await open.click();
    const reader = page.locator('#pf-host #pf-reader');
    await expect(reader).toBeVisible();
    await expect(reader).toContainText('Hello coffee');
    await expect(reader).toContainText('Second coffee post');
    await expect(reader).toContainText('coffee health');
    await expect(reader).not.toContainText('Winterstiefel');
    await expect(reader.locator('h1')).toContainText(/Feed/);
    await expect(reader.locator('.pf-note')).toContainText(/Feed|geladen/i);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('reposts and suggestions are hidden when the options are on', async () => {
  const { context, popup } = await setup();
  try {
    await popup.evaluate(() => chrome.storage.sync.set({ reposts: true, suggest: true, keywords: '' }));
    const { page, errors } = await mock(context, 'https://x.com/home');
    await page.evaluate(() => {
      const img = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      document
        .querySelector('main ul')
        .insertAdjacentHTML(
          'beforeend',
          '<li><div role="article"><article id="pf-repost">' +
            `<div data-post-avatar="true"><img alt="@bob" src="${img}"></div>` +
            '<div data-anchor-to-hovered-child><a href="/bob"><span>Bob</span></a><a href="/bob/status/2001"><span>1h</span></a></div>' +
            '<span>Bob reposted</span>' +
            '<div lang="en" dir="auto" class="whitespace-pre-wrap">Reposted text</div>' +
            '<div role="group"><button type="button"><span class="x-animated-count-visual">1</span></button></div>' +
            '</article></div></li>' +
            '<li><div role="article"><article id="pf-suggest">' +
            `<div data-post-avatar="true"><img alt="@carol" src="${img}"></div>` +
            '<div data-anchor-to-hovered-child><a href="/carol"><span>Carol</span></a><a href="/carol/status/2002"><span>2h</span></a></div>' +
            '<span>Suggested for you</span>' +
            '<div lang="en" dir="auto" class="whitespace-pre-wrap">Suggested text</div>' +
            '<div role="group"><button type="button"><span class="x-animated-count-visual">1</span></button></div>' +
            '</article></div></li>'
        );
    });
    await expect(page.locator('#pf-repost')).toHaveAttribute('data-pf-social', 'repost');
    await expect(page.locator('#pf-suggest')).toHaveAttribute('data-pf-social', 'suggest');
    await expect(page.locator('#pf-repost')).not.toBeVisible();
    await expect(page.locator('#pf-suggest')).not.toBeVisible();
    await expect(page.locator('[data-pf-mock="1"]')).toBeVisible();

    await popup.evaluate(() => chrome.storage.sync.set({ reposts: false, suggest: false }));
    await expect(page.locator('#pf-repost')).toBeVisible();
    await expect(page.locator('#pf-suggest')).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('Zen button stays visible and toggles Zen mode', async () => {
  const { context, popup } = await setup();
  try {
    await popup.evaluate(() => chrome.storage.sync.set({ on: false }));
    const { page, errors } = await mock(context, 'https://x.com/home');
    const zen = page.locator('#pf-host #pf-zen');
    await expect(zen).toBeVisible();
    await expect(zen).toHaveAttribute('aria-pressed', 'false');
    const style = await page.evaluate(() => {
      const el = document.querySelector('#pf-host').shadowRoot.querySelector('#pf-zen');
      const s = getComputedStyle(el);
      return { radius: s.borderRadius, border: s.borderTopWidth, bg: s.backgroundColor };
    });
    expect(style.radius).toBe('999px');
    // Feste Knöpfe mit eigener Fläche statt durchscheinender Fläche.
    expect(style.border).toBe('1px');
    expect(style.bg).not.toBe('rgba(0, 0, 0, 0)');
    await expect(page.locator('#pf-host #pf-count')).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)pf(\s|$)/);

    const bg = () =>
      page.evaluate(() => {
        const s = getComputedStyle(document.querySelector('#pf-host').shadowRoot.querySelector('#pf-zen'));
        return { background: s.backgroundColor, color: s.color };
      });
    const offColor = await bg();
    expect(offColor.color).toBe('rgb(255, 255, 255)');

    await zen.click();
    await expect(zen).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveClass(/(^|\s)pf(\s|$)/);
    const onColor = await bg();
    expect(onColor.color).toBe('rgb(255, 255, 255)');
    expect(onColor.background).not.toBe(offColor.background);
    await expect.poll(() => popup.evaluate(() => chrome.storage.sync.get('on').then((v) => v.on))).toBe(true);

    await zen.click();
    await expect(zen).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)pf(\s|$)/);
    await expect.poll(() => popup.evaluate(() => chrome.storage.sync.get('on').then((v) => v.on))).toBe(false);
    await expect(zen).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('page controls sit above the X chat and Grok buttons', async () => {
  const { context } = await setup();
  try {
    const { page, errors } = await mock(context, 'https://x.com/alice/status/1001');
    await page.evaluate(() => {
      for (const [id, bottom] of [
        ['x-chat', 20],
        ['x-grok', 84]
      ]) {
        const b = document.createElement('button');
        b.id = id;
        b.style.cssText = `position:fixed;right:20px;bottom:${bottom}px;width:52px;height:52px;z-index:0`;
        document.body.append(b);
      }
    });
    const boxes = await page.evaluate(() => {
      const root = document.querySelector('#pf-host').shadowRoot;
      const box = (selector) => {
        const r = (selector.startsWith('#pf') ? root : document).querySelector(selector).getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom) };
      };
      return {
        read: box('#pf-read'),
        open: box('#pf-open'),
        zen: box('#pf-zen'),
        chat: box('#x-chat'),
        grok: box('#x-grok')
      };
    });
    expect(boxes.read.bottom).toBeLessThanOrEqual(boxes.grok.top);
    expect(boxes.open.bottom).toBeLessThanOrEqual(boxes.grok.top);
    expect(boxes.read.bottom).toBeLessThanOrEqual(boxes.open.top);
    expect(boxes.open.bottom).toBeLessThanOrEqual(boxes.zen.top);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('new X following tab is selected after the extension retries', async () => {
  const { context, popup } = await setup();
  try {
    const { page, errors } = await mock(context, 'https://x.com/home');
    await popup.evaluate(() => chrome.storage.sync.set({ following: true }));
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.querySelector('[role="tab"][data-pinned-timeline="following"]')?.getAttribute('aria-selected')
        )
      )
      .toBe('true');
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('theme repaints the page surface and the text of the new layout', async () => {
  const { context, popup } = await setup();
  try {
    await popup.evaluate(() => chrome.storage.sync.set({ theme: 'paper', contrast: 92 }));
    const page = await context.newPage();
    const html = `<!doctype html><html><head><style>
      html, body { background: #000; color: #fff; }
      header.x-page-header-surface { display: block; height: 56px; background: #000; }
      header.x-page-header-surface::before { content: ''; position: absolute; inset: 0; background: #000; }
      main { width: 600px; }
    </style></head><body>
      <header class="x-page-header-surface"></header>
      <main><article><div dir="auto" lang="de">Hallo Welt</div></article></main>
    </body></html>`;
    await page.route('https://x.com/**', (route) => route.fulfill({ contentType: 'text/html', body: html }));
    await page.goto('https://x.com/home');
    await expect(page.locator('#pf-host')).toHaveCount(1);
    const surface = () =>
      page.evaluate(() => ({
        html: getComputedStyle(document.documentElement).backgroundColor,
        body: getComputedStyle(document.body).backgroundColor,
        header: getComputedStyle(document.querySelector('header')).backgroundColor,
        headerEdge: getComputedStyle(document.querySelector('header'), '::before').backgroundColor,
        text: getComputedStyle(document.querySelector('article div[lang]')).color
      }));
    await expect.poll(surface).toMatchObject({
      html: 'rgb(251, 251, 248)',
      body: 'rgb(251, 251, 248)',
      header: 'rgb(251, 251, 248)',
      headerEdge: 'rgb(251, 251, 248)'
    });
    expect((await surface()).text).not.toBe('rgb(255, 255, 255)');
    await popup.evaluate(() => chrome.storage.sync.set({ theme: 'night' }));
    await expect.poll(surface).toMatchObject({
      html: 'rgb(22, 26, 32)',
      body: 'rgb(22, 26, 32)',
      header: 'rgb(22, 26, 32)'
    });
    const night = (await surface()).text
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map(Number);
    expect(night[0]).toBeGreaterThan(0.5);
  } finally {
    await context.close();
  }
});
