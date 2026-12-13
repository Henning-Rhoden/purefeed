/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Simple i18n helper for popup / options pages */
(function () {
  const t = (key, substitutions) => {
    try {
      return chrome.i18n.getMessage(key, substitutions) || key;
    } catch {
      return key;
    }
  };

  function applyI18n(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const msg = t(key);
      if (msg && msg !== key) el.textContent = msg;
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const msg = t(key);
      if (msg && msg !== key) el.placeholder = msg;
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      const msg = t(key);
      if (msg && msg !== key) el.title = msg;
    });
    root.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      const msg = t(el.getAttribute('data-i18n-aria-label'));
      if (msg) el.setAttribute('aria-label', msg);
    });
    // document title
    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      const msg = t(titleEl.getAttribute('data-i18n'));
      if (msg) document.title = msg;
    }
  }

  // Export for content scripts / other use
  self.pfI18n = { t, applyI18n };

  // Set document language from Chrome UI language
  try {
    const ui = (chrome.i18n.getUILanguage() || 'de').split('-')[0];
    document.documentElement.lang = ['de', 'en'].includes(ui) ? ui : 'de';
  } catch {}

  // Auto-apply on DOMContentLoaded if this is a UI page
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => applyI18n());
  } else {
    applyI18n();
  }
})();
