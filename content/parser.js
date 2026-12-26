/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/**
 * PureFeed – resilient feed parser
 *
 * Strategy:
 *  1. Primary: classic data-testid selectors (fast while they last)
 *  2. Fallback A: article + status link + text or media
 *  3. Fallback B: timeline cells
 *
 * Returns a consistent PostDescriptor so the rest of the content scripts stay simple.
 */

const PF_PARSER = (() => {
  // ---------- Selector sets ----------
  const SELECTORS = {
    // Primary (legacy X UI)
    tweet: [
      'article[data-testid="tweet"]',
      'article[data-testid="tweetDetail"]',
      'div[data-testid="cellInnerDiv"] article'
    ],
    text: [
      '[data-testid="tweetText"]',
      '[data-testid="tweetText"] span',
      'div[lang][dir]',
      'div[dir][class*="whitespace-pre-wrap"]',
      'div[lang]'
    ],
    userName: ['[data-testid="User-Name"]', '[data-anchor-to-hovered-child]', 'a[role="link"][href^="/"] span'],
    photo: ['[data-testid="tweetPhoto"] img', 'div[data-testid="tweetPhoto"] img', 'img[src*="pbs.twimg.com/media"]'],
    statusLink: ['a[href*="/status/"] time', 'a[href*="/status/"]'],
    primaryColumn: ['[data-testid="primaryColumn"]', 'main[role="main"]', 'main'],
    tab: ['[data-testid="primaryColumn"] [role="tab"]', '[role="tablist"] [role="tab"]', '[role="tab"]'],
    cell: ['[data-testid="cellInnerDiv"]', 'div[data-testid="cellInnerDiv"]']
  };

  /** Return first matching element for a list of selectors */
  function first(root, list) {
    for (const sel of list) {
      const el = (root || document).querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  /** Return all matching elements, preferring the first selector that yields results */
  function all(root, list) {
    for (const sel of list) {
      const els = [...(root || document).querySelectorAll(sel)];
      if (els.length) return els;
    }
    return [];
  }

  /** Find the author profile handle without relying on data-testid. */
  function profileHandle(node) {
    for (const link of node.querySelectorAll('a[href^="/"]')) {
      const href = link.getAttribute('href') || '';
      const match = href.match(/^\/([A-Za-z0-9_]{1,15})\/?$/);
      if (match) return match[1];
    }
    return '';
  }

  /** Prefer the status link that belongs to the post author. */
  function statusHref(node, handle) {
    const timeLink = node.querySelector('a[href*="/status/"] time')?.parentElement;
    if (timeLink) return timeLink.getAttribute('href');
    const links = [...node.querySelectorAll('a[href*="/status/"]')];
    const own = handle ? links.find((a) => (a.getAttribute('href') || '').includes(`/${handle}/status/`)) : null;
    return own?.getAttribute('href') || links[0]?.getAttribute('href') || null;
  }

  /**
   * Find all tweet/post articles currently in the DOM.
   * Tries primary selectors first, then falls back.
   */
  function findPosts() {
    // Collect legacy selectors and current-structure articles in one pass so a
    // mixed rollout of X's markup does not drop either kind of post.
    const articles = [...document.querySelectorAll('article')];
    let posts = articles.filter((a) => {
      if (
        a.matches('article[data-testid="tweet"], article[data-testid="tweetDetail"]') ||
        a.closest('div[data-testid="cellInnerDiv"]')
      )
        return true;
      const hasStatus = a.querySelector('a[href*="/status/"]');
      const hasText = a.querySelector('[data-testid="tweetText"], div[lang], div[dir][class*="whitespace-pre-wrap"]');
      const hasMedia = a.querySelector('img[src*="pbs.twimg.com/media"]');
      return (hasStatus && (hasText || hasMedia)) || hasAdLabel(a);
    });
    if (posts.length) return posts.map(normalize);

    // Last resort: divs that look like timeline cells
    posts = all(document, SELECTORS.cell)
      .map((cell) => cell.querySelector('article') || cell)
      .filter((el) => el.querySelector('a[href*="/status/"]'));
    return posts.map(normalize);
  }

  /**
   * Descriptors are cached per article. content.js invalidates a node when the
   * page mutates it, so unchanged posts are not read from the DOM again.
   */
  const normalized = new WeakMap();
  let generation = 0;

  /** Drop the cached descriptor for the article that contains `target`. */
  function invalidate(target) {
    const el = target?.nodeType === 1 ? target : target?.parentElement;
    const article = el?.closest?.('article') || el;
    if (article) normalized.delete(article);
  }

  /** Drop every cached descriptor, e.g. after an in-app navigation. */
  function invalidateAll() {
    generation++;
  }

  /** Labels of X's own translation toggle (“Original zeigen” / “Show original”). */
  const X_TRANSLATION_LABEL = /^(Original zeigen|Original anzeigen|Original ansehen|Show original|View original)$/i;

  /**
   * X translates a post with Grok and adds a toggle back to the original text.
   * When that toggle exists, PureFeed must not offer its own translation.
   */
  function hasXTranslation(node) {
    for (const el of node.querySelectorAll('button, [role="button"]')) {
      // Ignore controls inside quoted posts: their toggle must not suppress
      // PureFeed's translation offer for the main post.
      if (el.closest('[role="link"]')) continue;
      const ownArticle = el.closest('article');
      if (ownArticle && ownArticle !== node) continue;
      const label = (el.getAttribute('aria-label') || el.textContent || '').trim();
      if (X_TRANSLATION_LABEL.test(label)) return true;
    }
    return false;
  }

  /**
   * Normalize a raw DOM node into a PostDescriptor
   */
  function normalize(node) {
    const hit = normalized.get(node);
    if (hit && hit.gen === generation) return hit;
    const textEls = all(node, SELECTORS.text);
    const texts = textEls.map((e) => e.innerText);
    // Prefer the text element that is not inside a quoted/retweet link
    const mainTextEl = textEls.find((e) => !e.closest('[role="link"]')) || textEls[0] || null;
    const text = (mainTextEl ? texts[textEls.indexOf(mainTextEl)] : '').trim();

    // Status link / ID
    const handle = profileHandle(node);
    const href = statusHref(node, handle);
    const id = href ? href.match(/\/status\/(\d+)/)?.[1] || href.split('/').pop().split('?')[0] : null;

    // Images
    const photos = all(node, SELECTORS.photo).filter((img) => img.src);
    const imgs = photos.map((img) => img.src);
    const imgAlts = photos.map((img) => img.alt || '');

    // Language
    const lang = mainTextEl?.lang || mainTextEl?.getAttribute('lang') || '';

    const labels = labelInfo(node);
    const descriptor = {
      node,
      id,
      href,
      text,
      lang,
      imgs,
      imgAlts,
      handle,
      textEls,
      texts,
      translated: hasXTranslation(node),
      ad: labels.ad,
      social: labels.social,
      gen: generation
    };
    normalized.set(node, descriptor);
    return descriptor;
  }

  const AD_LABEL = /^(Ad|Anzeige|Promoted|Gesponsert|Sponsored)$/i;
  const REPOST_LABEL = /\b(reposted|retweeted|hat repostet|hat retweetet|hat erneut gepostet|erneut gepostet)\b/i;
  const SUGGEST_LABEL =
    /\b(suggested for you|recommended for you|because you follow|für dich empfohlen|empfohlen für dich|vorgeschlagen für dich)\b/i;

  /**
   * Read all short labels outside the post text in one pass: ad markers, repost
   * headers and suggestion notes. Post text is excluded on purpose.
   */
  function labelInfo(node) {
    let ad = false;
    let social = '';
    // X setzt die Marker auch in Links und Absätze, nicht nur in Spans.
    for (const n of node.querySelectorAll('span, a, p')) {
      const t = (n.textContent || '').trim();
      if (!t || t.length > 60) continue;
      if (n.closest('[data-testid="tweetText"], div[lang], div[dir][class*="whitespace-pre-wrap"]')) continue;
      if (!ad && AD_LABEL.test(t)) ad = true;
      if (!social) {
        if (REPOST_LABEL.test(t)) social = 'repost';
        else if (SUGGEST_LABEL.test(t)) social = 'suggest';
      }
      if (ad && social) break;
    }
    return { ad, social };
  }

  /** Detect a short promotional label outside the main text. */
  function hasAdLabel(node) {
    return labelInfo(node).ad;
  }

  /**
   * Detect ads by looking for short promotional labels outside the main text.
   * The result is cached on the descriptor until the post mutates.
   */
  function isAd(post) {
    if (!post) return false;
    if (post.ad === undefined) post.ad = hasAdLabel(post.node);
    return post.ad;
  }

  /**
   * Find the “Following / Folge ich” tab
   */
  function findFollowingTab() {
    const pinned = document.querySelector('[role="tab"][data-pinned-timeline="following"]');
    if (pinned) return pinned;
    const tabs = all(document, SELECTORS.tab);
    return tabs.find((tab) => /^(Following|Folge ich)$/i.test(tab.innerText.trim())) || null;
  }

  /**
   * Debug / test helper – returns a summary of what the parser currently sees
   */
  function diagnose() {
    const posts = findPosts();
    return {
      strategy: posts.length ? 'ok' : 'none',
      count: posts.length,
      sample: posts.slice(0, 3).map((p) => ({
        id: p.id,
        handle: p.handle,
        text: p.text.slice(0, 80),
        imgs: p.imgs.length,
        isAd: isAd(p)
      })),
      primaryColumn: !!first(document, SELECTORS.primaryColumn),
      followingTab: !!findFollowingTab()
    };
  }

  // Public API
  return {
    findPosts,
    isAd,
    invalidate,
    invalidateAll,
    findFollowingTab,
    diagnose,
    SELECTORS
  };
})();

// Make available for content.js and for console testing
if (typeof self !== 'undefined') self.PF_PARSER = PF_PARSER;
