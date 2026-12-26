/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Main content script: settings, scanning, filtering and page lifecycle. */

let s = { ...DEFAULTS },
  path = '',
  viewKey = '',
  followed = false,
  queued = false,
  raf = 0;
const thread = new Map(); // Tweet-ID -> Text (X entfernt Tweets beim Scrollen aus dem DOM)
const feed = new Map(); // ID -> Beitrag der geladenen Timeline, in DOM-Reihenfolge
const MAX_FEED = 200; // Speichergrenze für den Feed-Modus
const root = document.documentElement;
const hidden = new Set(); // IDs der gefilterten Posts dieser Seite
let end = 0; // Dokumentposition, an der der Thread endet
let wordCount = 0;
let wordCountDirty = true;
let pendingVisible = false;
let followingAttempts = 0;
let followingTimer = 0;

function apply() {
  root.classList.toggle('pf', s.on);
  root.classList.toggle('pf-dim', s.dim);
  root.classList.toggle('pf-nometrics', s.nometrics);
  root.classList.toggle('pf-hide-reposts', s.reposts);
  root.classList.toggle('pf-hide-suggest', s.suggest);
  root.dataset.pfTheme = s.theme;
  // Farben direkt am Wurzelelement setzen: so gewinnt das gewählte Thema auch
  // gegen fremde Stylesheets, und der Kontrast wirkt in jedem Thema.
  const palette = THEMES[s.theme] || THEMES.night;
  root.style.setProperty('--pf-bg', palette.bg);
  root.style.setProperty('--pf-ink', palette.ink);
  root.style.setProperty('--pf-link', palette.link);
  root.style.setProperty('--pf-surface', palette.surface);
  root.style.setProperty('--pf-line', palette.line);
  root.style.setProperty('--pf-mix', `color-mix(in srgb, ${palette.ink} ${s.contrast}%, ${palette.bg})`);
  root.style.setProperty('--pf-font', FONTS[s.font]);
  root.style.setProperty('--pf-size', s.size + 'px');
  root.style.setProperty('--pf-width', s.width + 'px');
  root.style.setProperty('--pf-contrast', s.contrast + '%');
  if (!s.on) {
    cancelSpeech();
    pfHost.setActive(false);
  } else {
    pfHost.setActive(true);
    pfWorker.prewarm();
  }
  scheduleScan();
}

/** Coalesce rapid MutationObserver callbacks into at most one scan per animation frame + short delay */
let scanTimer = 0;
function scheduleScan(immediate = false) {
  if (queued && !immediate) return;
  queued = true;
  if (raf) cancelAnimationFrame(raf);
  if (scanTimer) {
    clearTimeout(scanTimer);
    scanTimer = 0;
  }
  const run = () => {
    raf = 0;
    scanTimer = setTimeout(
      () => {
        scanTimer = 0;
        queued = false;
        scan();
      },
      immediate ? 0 : 120
    );
  };
  raf = requestAnimationFrame(run);
}

function updateReadLabel(source) {
  const count = wordCount;
  read.hidden = !source.size || !count;
  open.hidden = !source.size;
  open.textContent = t('readAsArticle');
  const label = count < 150 ? t('readAloud') : t('readingTime', [String(Math.max(1, Math.round(count / 220)))]);
  if (!speechActive && !speechSynthesis.speaking && !speechSynthesis.pending) {
    if (read.textContent !== label) read.textContent = label;
    read.setAttribute('aria-label', count < 150 ? t('readAloud') : `${t('readAloud')} · ${label}`);
  }
}

const sameList = (a, b) => {
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
};

/** Find the previous post: legacy cells, new list items, or a plain wrapper. */
function previousArticle(node) {
  const wrapper = node.closest('li') || node.closest('[data-testid="cellInnerDiv"]');
  return (
    wrapper?.previousElementSibling?.querySelector('article') ||
    node.parentElement?.previousElementSibling?.querySelector('article') ||
    null
  );
}

function findFollowingTab() {
  return (
    self.PF_PARSER?.findFollowingTab?.() ||
    [...document.querySelectorAll('[role="tab"]')].find((tab) =>
      /^(Following|Folge ich)$/.test(tab.innerText.trim())
    ) ||
    null
  );
}

function scan() {
  // Do not scan a background tab; resume with a full scan when it becomes visible.
  if (document.hidden) {
    pendingVisible = true;
    return;
  }

  const page = location.pathname.match(/^\/[^/]+\/status\/\d+/)?.[0] ?? location.pathname;
  const view = page === location.pathname ? page + location.search : page;
  if (view !== viewKey || page !== path) {
    viewKey = view;
    path = page;
    thread.clear();
    feed.clear();
    clearTranslators();
    self.PF_PARSER?.invalidateAll?.();
    pfWorker.invalidateWordCount();
    wordCount = 0;
    end = 0;
    try {
      reader.close();
    } catch (_) {}
    hidden.clear();
    root.classList.remove('pf-reveal');
    cancelSpeech();
    wordCountDirty = true;
  }
  if (!pfHost.element.isConnected) {
    (document.documentElement || document.body).appendChild(pfHost.element);
    pfHost.connectedCallback();
  }

  // When Zen is off, keep UI elements hidden and skip heavy work
  if (!s.on) {
    read.hidden = open.hidden = count_.hidden = true;
    bar.style.width = '0';
    return;
  }

  const status = path.match(/^\/([^/]+)\/status\//);
  const filter = rebuildFilter();
  const posts = self.PF_PARSER ? self.PF_PARSER.findPosts() : fallbackFindPosts();
  const openedId = status ? path.split('/').pop() : null;
  const openedPost = openedId ? posts.find((post) => post.id === openedId) : null;
  let statusUser = status ? status[1].toLowerCase() : '';
  // /i/status/<id> is a valid X link, but the author is only known from the opened post.
  if (statusUser === 'i' && openedPost)
    statusUser = (statusAuthor(openedPost.href) || openedPost.handle || '').toLowerCase() || statusUser;
  let threadMutated = false;

  // Rebuild filter set from posts currently in the DOM (avoid stale IDs)
  hidden.clear();
  // Re-evaluate adjacency every scan; do not permanently blacklist a post.
  const aside = new Set();
  const feedOrder = [];
  const seenFeed = new Set();

  for (const post of posts) {
    const a = post.node;
    const els = post.textEls?.length ? post.textEls : [...a.querySelectorAll('[data-testid="tweetText"]')];
    // Parser descriptors carry the text already; only fall back to DOM reads.
    const elTexts = post.texts ?? els.map((e) => e.innerText);
    const el = els.find((e) => !e.closest('[role="link"]')) || els[0];
    const text = post.text || (el ? elTexts[els.indexOf(el)] : '') || '';
    const id = post.id;

    if (s.translate) {
      for (let i = 0; i < els.length; i++) offerTranslation(els[i], elTexts[i], post.translated);
    } else if (a.querySelector('.pf-tr')) {
      a.querySelectorAll('.pf-tr').forEach((n) => n.remove());
    }

    const opened = !!openedId && id === openedId;
    const allText = elTexts.join(' ');
    const author = statusAuthor(post.href);
    const exempt = cachedExceptions.accounts.has(author) || !!cachedExceptions.terms?.test(allText);
    const shouldHide = !opened && !!filter && !exempt && filter.test(allText);
    a.classList.toggle('pf-hidden', shouldHide);

    const mine = !!statusUser && author === statusUser;
    const isAd = self.PF_PARSER ? self.PF_PARSER.isAd(post) : legacyIsAd(a);
    const social = post.social || '';
    if (a.dataset.pfSocial !== social) {
      if (social) a.dataset.pfSocial = social;
      else delete a.dataset.pfSocial;
    }
    const blockedAd = s.ads && isAd;
    const blockedSocial = (s.reposts && social === 'repost') || (s.suggest && social === 'suggest');
    const blocked = blockedAd || blockedSocial;
    const prev = previousArticle(a);
    if (mine && !opened && prev && !prev.pfOwn && id != null) aside.add(id);
    const own = (a.pfOwn = mine && !aside.has(id));

    if (!own) {
      if (id != null && thread.has(id)) {
        thread.delete(id);
        threadMutated = true;
      }
      if (prev?.pfOwn) end = prev.getBoundingClientRect().bottom + scrollY;
    }

    a.toggleAttribute('data-pf-own', own && s.thread);

    // Two collections: the thread of a status page and the loaded feed posts.
    const inThread = !!status && own;
    const inFeed = !status;
    if (shouldHide || blocked) {
      if (id != null) {
        if (shouldHide && !blocked) hidden.add(id);
        if (inThread && thread.has(id)) {
          thread.delete(id);
          threadMutated = true;
        }
        if (inFeed && feed.has(id)) {
          feed.delete(id);
          threadMutated = true;
        }
      }
    } else if (id != null && (inThread || inFeed)) {
      const imgs = post.imgs?.length
        ? post.imgs
        : [...a.querySelectorAll('[data-testid="tweetPhoto"] img')].map((i) => i.src);
      const imgAlts = post.imgAlts || [...a.querySelectorAll('[data-testid="tweetPhoto"] img')].map((i) => i.alt || '');
      if (text || imgs.length) {
        const target = inThread ? thread : feed;
        const prevEntry = target.get(id);
        const lang = post.lang || el?.lang || '';
        if (
          !prevEntry ||
          prevEntry.text !== text ||
          prevEntry.lang !== lang ||
          !sameList(prevEntry.imgs, imgs) ||
          !sameList(prevEntry.imgAlts, imgAlts) ||
          prevEntry.isAd !== isAd ||
          prevEntry.handle !== (author || post.handle?.toLowerCase() || '')
        ) {
          target.set(id, {
            text,
            lang,
            imgs,
            imgAlts,
            isAd,
            handle: author || post.handle?.toLowerCase() || ''
          });
          threadMutated = true;
        }
        if (inFeed && !seenFeed.has(id)) {
          seenFeed.add(id);
          feedOrder.push(id);
        }
      }
    }

    a.classList.toggle('pf-ad', blockedAd);
  }

  // Keep the loaded feed in DOM display order so newly prepended posts lead
  // the article and read-aloud views too. Posts no longer in the DOM stay
  // available after the current view until the 200-post cap removes them.
  if (!status) {
    const ordered = new Map();
    for (const id of feedOrder) if (feed.has(id)) ordered.set(id, feed.get(id));
    for (const [id, entry] of feed) if (!ordered.has(id)) ordered.set(id, entry);
    while (ordered.size > MAX_FEED) {
      let last;
      for (const id of ordered.keys()) last = id;
      ordered.delete(last);
    }
    const oldKeys = [...feed.keys()],
      newKeys = [...ordered.keys()];
    if (oldKeys.length !== newKeys.length || oldKeys.some((id, i) => id !== newKeys[i])) {
      feed.clear();
      for (const [id, entry] of ordered) feed.set(id, entry);
    }
  }

  // Remove stale styling when the thread option is switched off.
  if (!s.thread || !status) for (const post of posts) post.node.removeAttribute('data-pf-next');

  // data-pf-next needs the first thread id – compute once
  if (s.thread && status) {
    const first = pfWorker.sync.sortIds([...thread.keys()])[0];
    for (const post of posts) {
      const a = post.node;
      if (!a.pfOwn) continue;
      const prev = previousArticle(a);
      a.toggleAttribute('data-pf-next', post.id !== first && !!prev?.pfOwn);
    }
  }

  if (s.following && path === '/home' && !followed) {
    const tab = findFollowingTab();
    if (tab?.getAttribute('aria-selected') === 'true') {
      followed = true;
    } else if (tab && followingAttempts < 6 && !followingTimer) {
      // X hydrates the tab bar after load. Retry until the selection sticks.
      followingAttempts++;
      tab.click();
      followingTimer = setTimeout(() => {
        followingTimer = 0;
        scheduleScan(true);
      }, 900);
    }
  }

  // The reader and the read-aloud button use the thread of a status page or
  // the loaded posts of the current feed.
  const source = status ? thread : feed;
  if (threadMutated) wordCountDirty = true;
  if (wordCountDirty) {
    wordCountDirty = false;
    const texts = [...source.values()].map((v) => v.text);
    if (texts.length < pfWorker.THRESHOLD) {
      pfWorker.invalidateWordCount();
      wordCount = pfWorker.sync.wordCount(texts);
    } else {
      pfWorker
        .wordCount(texts)
        .then(({ n, gen }) => {
          // only the latest request may update the UI
          if (gen !== pfWorker.currentWcGen()) return;
          wordCount = n;
          updateReadLabel(source);
        })
        .catch(() => {});
    }
  }

  updateReadLabel(source);

  count_.hidden = !hidden.size;
  const action = root.classList.contains('pf-reveal') ? t('hideFiltered') : t('show');
  const info = hidden.size === 1 ? t('filteredOne', [action]) : t('filteredMany', [String(hidden.size), action]);
  if (count_.textContent !== info) count_.textContent = info;
  count_.setAttribute('aria-label', info);
  progress();
}

// Legacy fallbacks (if parser.js fails to load)
function fallbackFindPosts() {
  return [...document.querySelectorAll('article[data-testid="tweet"]')].map((node) => ({
    node,
    id: node.querySelector('a[href*="/status/"] time')?.parentElement?.getAttribute('href')?.split('/').pop(),
    href: node.querySelector('a[href*="/status/"] time')?.parentElement?.getAttribute('href'),
    text: node.querySelector('[data-testid="tweetText"]')?.innerText ?? '',
    lang: node.querySelector('[data-testid="tweetText"]')?.lang ?? '',
    imgs: [...node.querySelectorAll('[data-testid="tweetPhoto"] img')].map((i) => i.src),
    imgAlts: [...node.querySelectorAll('[data-testid="tweetPhoto"] img')].map((i) => i.alt || ''),
    textEls: [...node.querySelectorAll('[data-testid="tweetText"]')]
  }));
}

function legacyIsAd(a) {
  return [...a.querySelectorAll('span')].some(
    (n) =>
      /^(Ad|Anzeige|Promoted|Gesponsert)$/.test(n.textContent.trim()) &&
      !n.closest('[data-testid="tweetText"],[data-testid="User-Name"],[role="link"]')
  );
}

function progress() {
  if (!s.on || !/\/status\//.test(path)) {
    bar.style.width = '0';
    return;
  }
  const max = (end || root.scrollHeight) - innerHeight;
  const share = max > 0 ? Math.min(100, (scrollY / max) * 100) : end ? 100 : 0;
  bar.style.width = share + '%';
}

// The service worker receives the user-configurable Chrome command.
let settingsReady = false,
  settingsFailed = false;
const pendingSettings = {};
function toggleZen() {
  if (settingsReady) chrome.storage.sync.set({ on: !s.on }).catch(console.error);
}
chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === 'toggle-zen') toggleZen();
});

addEventListener('scroll', progress, { passive: true });
addEventListener('popstate', () => scheduleScan(true));
addEventListener('pagehide', cancelSpeech);
addEventListener('visibilitychange', () => {
  if (!document.hidden && pendingVisible) {
    pendingVisible = false;
    scheduleScan(true);
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync' || settingsFailed) return;
  if (!settingsReady) {
    for (const [key, value] of Object.entries(changes))
      if (Object.hasOwn(DEFAULTS, key)) pendingSettings[key] = value.newValue ?? DEFAULTS[key];
    return;
  }
  for (const [k, v] of Object.entries(changes)) if (Object.hasOwn(DEFAULTS, k)) s[k] = v.newValue ?? DEFAULTS[k];
  if ('auto' in changes || 'translate' in changes || 'targetLang' in changes) {
    clearTranslators();
    document.querySelectorAll('.pf-tr').forEach((n) => n.remove());
  }
  if ('ads' in changes && s.ads) {
    for (const [id, post] of thread)
      if (post.isAd) {
        thread.delete(id);
        wordCountDirty = true;
      }
  }
  if ('keywords' in changes || 'exceptions' in changes) {
    lastWords = '\0';
    cachedFilter = null;
  } // force rebuild
  apply();
});

chrome.storage.sync.get(DEFAULTS).then(
  (stored) => {
    s = { ...stored, ...pendingSettings };
    settingsReady = true;
    apply();
    // Observe the stable document body so replacing the X primary column or
    // navigating within the SPA does not leave us observing a detached node.
    const observeOptions = {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['src', 'href', 'lang', 'alt']
    };
    const observer = new MutationObserver((records) => {
      // The parser caches descriptors per article; a change invalidates only that article.
      for (const record of records) self.PF_PARSER?.invalidate?.(record.target);
      if (document.hidden) {
        pendingVisible = true;
        return;
      }
      // Ignore our own widgets and unrelated page noise. Scan only when an
      // article/timeline region changed or a column/main node was added/removed.
      const relevantNode = (node) =>
        node?.nodeType === Node.ELEMENT_NODE &&
        (node.matches?.('article, main, [data-testid="primaryColumn"], [data-testid="cellInnerDiv"]') ||
          !!node.querySelector?.('article, main, [data-testid="primaryColumn"], [data-testid="cellInnerDiv"]'));
      if (
        records.some((record) => {
          const el = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
          if (el?.closest?.('.pf-tr, #pf-host')) return false;
          if (record.type === 'attributes' || record.type === 'characterData') {
            return !!el?.closest?.('article, [data-testid="cellInnerDiv"]');
          }
          if (record.type !== 'childList') return false;
          if (el?.closest?.('article, [data-testid="cellInnerDiv"], main, [data-testid="primaryColumn"]')) return true;
          for (const node of record.addedNodes) if (relevantNode(node)) return true;
          for (const node of record.removedNodes) if (relevantNode(node)) return true;
          return false;
        })
      )
        scheduleScan();
    });
    observer.observe(document.body, observeOptions);
    addEventListener('pagehide', () => observer.disconnect());
    addEventListener('pageshow', () => {
      observer.observe(document.body, observeOptions);
      scheduleScan();
    });
  },
  (error) => {
    // Fail closed: leave the page unchanged and never write default settings.
    settingsFailed = true;
    console.error('PureFeed: settings could not be loaded', error);
    const host = document.createElement('div');
    host.id = 'pf-storage-error';
    const shadow = host.attachShadow({ mode: 'open' });
    const notice = document.createElement('div');
    notice.setAttribute('role', 'alert');
    notice.style.cssText =
      'position:fixed;z-index:2147483647;right:16px;bottom:16px;max-width:min(360px,90vw);padding:14px;border-radius:10px;background:#202e2d;color:#fff;font:14px/1.4 system-ui;box-shadow:0 4px 20px #0006';
    const message = document.createElement('span');
    message.textContent = t('contentStorageError');
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = t('close');
    close.style.cssText = 'display:block;margin-top:8px;padding:5px 10px;cursor:pointer';
    close.onclick = () => host.remove();
    notice.append(message, close);
    shadow.append(notice);
    (document.body || document.documentElement).append(host);
  }
);
