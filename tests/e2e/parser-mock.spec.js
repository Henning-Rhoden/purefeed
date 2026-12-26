/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// @ts-check
const path = require('path');
const { test, expect } = require('@playwright/test');

const root = path.join(__dirname, '../..');
const mockUrl = 'file://' + path.join(root, 'tests/e2e/fixtures/mock-x.html');
const newMockUrl = 'file://' + path.join(root, 'tests/e2e/fixtures/mock-x-new.html');
const parserPath = path.join(root, 'content/parser.js');

test.describe('Parser on mock X DOM', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(mockUrl);
    await page.addScriptTag({ path: parserPath });
    await page.waitForFunction(() => !!(globalThis.PF_PARSER && globalThis.PF_PARSER.findPosts));
  });

  test('findPosts returns three mock articles', async ({ page }) => {
    const n = await page.evaluate(() => globalThis.PF_PARSER.findPosts().length);
    expect(n).toBe(3);
  });

  test('normalize extracts text and id', async ({ page }) => {
    const data = await page.evaluate(() => {
      const posts = globalThis.PF_PARSER.findPosts();
      return posts.map(({ text, id, imgs }) => ({ text, id, imgs }));
    });
    expect(data[0].text).toMatch(/coffee/i);
    expect(data[0].id).toBe('1001');
    expect(data[2].imgs.length).toBeGreaterThanOrEqual(1);
  });

  test('isAd detects promoted label on second post', async ({ page }) => {
    const flags = await page.evaluate(() => {
      const posts = globalThis.PF_PARSER.findPosts();
      return posts.map((p) => globalThis.PF_PARSER.isAd(p));
    });
    expect(flags).toEqual([false, true, false]);
  });

  test('actual ad parser ignores an ad word inside post text', async ({ page }) => {
    const result = await page.evaluate(() => {
      const post = globalThis.PF_PARSER.findPosts()[0];
      const marker = document.createElement('span');
      marker.textContent = 'Ad';
      post.node.querySelector('[data-testid="tweetText"]').append(marker);
      return globalThis.PF_PARSER.isAd(post);
    });
    expect(result).toBe(false);
  });

  test('diagnose reports primaryColumn and posts', async ({ page }) => {
    const report = await page.evaluate(() => globalThis.PF_PARSER.diagnose());
    expect(report.primaryColumn).toBe(true);
    expect(report.count).toBe(3);
  });

  test('findPosts keeps new-structure articles next to legacy cells', async ({ page }) => {
    const ids = await page.evaluate(() => {
      const article = document.createElement('article');
      article.innerHTML = '<a href="/new/status/2001"><time>t</time></a><div lang="de" dir="auto">Neuer Beitrag</div>';
      document.body.append(article);
      return globalThis.PF_PARSER.findPosts().map((p) => p.id);
    });
    expect(ids).toContain('2001');
    expect(ids.length).toBe(4);
  });

  test('a translation toggle in a quoted post does not mark the main post translated', async ({ page }) => {
    const flags = await page.evaluate(() => {
      const post = globalThis.PF_PARSER.findPosts()[0];
      const quote = document.createElement('div');
      quote.setAttribute('role', 'link');
      quote.innerHTML = '<div lang="en">Quoted</div><button type="button">Show original</button>';
      post.node.append(quote);
      globalThis.PF_PARSER.invalidate(post.node);
      const afterQuote = globalThis.PF_PARSER.findPosts().find((p) => p.node === post.node).translated;
      const own = document.createElement('button');
      own.type = 'button';
      own.textContent = 'Original zeigen';
      post.node.append(own);
      globalThis.PF_PARSER.invalidate(post.node);
      const afterOwn = globalThis.PF_PARSER.findPosts().find((p) => p.node === post.node).translated;
      return { afterQuote, afterOwn };
    });
    expect(flags).toEqual({ afterQuote: false, afterOwn: true });
  });

  test('findFollowingTab finds Following', async ({ page }) => {
    const label = await page.evaluate(() => {
      const tab = globalThis.PF_PARSER.findFollowingTab();
      return tab ? tab.textContent.trim() : null;
    });
    expect(label).toMatch(/Following/i);
  });
});

test.describe('Parser on current X DOM (no data-testid)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(newMockUrl);
    await page.addScriptTag({ path: parserPath });
    await page.waitForFunction(() => !!(globalThis.PF_PARSER && globalThis.PF_PARSER.findPosts));
  });

  test('findPosts reads articles from the new structure', async ({ page }) => {
    const data = await page.evaluate(() => {
      const posts = globalThis.PF_PARSER.findPosts();
      return posts.map(({ id, text, handle, imgs, lang }) => ({ id, text, handle, imgs, lang }));
    });
    expect(data.map((p) => p.id)).toEqual(['1001', '1002', '1003', '1004', '1005']);
    expect(data[0]).toMatchObject({ text: 'Hello coffee', handle: 'alice', lang: 'en' });
    expect(data[1].text).toBe('Second coffee post');
    expect(data[4].imgs.length).toBe(1);
  });

  test('new structure ads are detected outside post text', async ({ page }) => {
    const flags = await page.evaluate(() => globalThis.PF_PARSER.findPosts().map((p) => globalThis.PF_PARSER.isAd(p)));
    expect(flags).toEqual([false, false, false, true, false]);
  });

  test('ads without a status link are still included and detected', async ({ page }) => {
    const result = await page.evaluate(() => {
      const li = document.createElement('li');
      li.innerHTML =
        '<div role="article"><article data-pf-mock="6"><div data-anchor-to-hovered-child><a href="/dave"><span>Dave</span></a><a href="/ads"><span>Anzeige</span></a></div><div lang="de" dir="auto" class="whitespace-pre-wrap">Werbetext</div></article></div>';
      document.querySelector('main').append(li);
      const posts = globalThis.PF_PARSER.findPosts();
      const ad = posts.find((p) => p.node.getAttribute('data-pf-mock') === '6');
      return { found: !!ad, isAd: ad ? globalThis.PF_PARSER.isAd(ad) : null };
    });
    expect(result).toEqual({ found: true, isAd: true });
  });

  test('findFollowingTab uses the pinned timeline attribute', async ({ page }) => {
    const pinned = await page.evaluate(() => {
      const tab = globalThis.PF_PARSER.findFollowingTab();
      return tab?.getAttribute('data-pinned-timeline');
    });
    expect(pinned).toBe('following');
  });

  test('diagnose recognizes the main column without data-testid', async ({ page }) => {
    const report = await page.evaluate(() => globalThis.PF_PARSER.diagnose());
    expect(report.primaryColumn).toBe(true);
    expect(report.count).toBe(5);
  });
});
