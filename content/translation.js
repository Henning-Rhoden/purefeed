/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Optional translation using Chrome's built-in Translator API. */
/* exported offerTranslation */
const translators = {};
const translationEntries = new WeakMap();
const targetLanguages = new Set(['de', 'en', 'es', 'fr', 'it', 'pt', 'ja', 'ko']);
const targetLanguage = () => (targetLanguages.has(s.targetLang) ? s.targetLang : 'de');
const pair = (from, to) => ({ sourceLanguage: from, targetLanguage: to });
const translator = (from, to) => {
  const key = `${from}:${to}`;
  return (translators[key] ||= Translator.create(pair(from, to)).catch((e) => {
    delete translators[key];
    throw e;
  }));
};

/** Drop cached translators when the page changes and release created instances. */
function clearTranslators() {
  for (const key of Object.keys(translators)) {
    const pending = translators[key];
    delete translators[key];
    Promise.resolve(pending).then(
      (tr) => {
        try {
          tr?.destroy?.();
        } catch (_) {
          /* ignore release errors */
        }
      },
      () => {}
    );
  }
}

/**
 * Offer a translation box below one post text element.
 * Skips posts that X already translated with Grok: X's own toggle must stay the only control.
 */
function offerTranslation(el, providedText, xTranslated) {
  const code = el?.lang?.split('-')[0];
  const from = { in: 'id', iw: 'he' }[code] ?? code;
  const text = providedText ?? el.innerText;
  const to = targetLanguage();
  const old = translationEntries.get(el);
  if (xTranslated) {
    if (old) {
      old.box.remove();
      translationEntries.delete(el);
    }
    return;
  }
  if (old && old.text === text && old.from === from && old.to === to && old.box.isConnected) return;
  if (old) old.box.remove();
  if (!from || /^(und|zxx|art|q..)$/.test(from) || from === to || !text.trim()) return;
  const box = Object.assign(document.createElement('div'), { className: 'pf-tr' });
  const btn = Object.assign(document.createElement('button'), { textContent: t('translateBtn'), type: 'button' });
  const out = document.createElement('p');
  const current = () =>
    s.on &&
    s.translate &&
    targetLanguage() === to &&
    el.isConnected &&
    box.isConnected &&
    el.innerText === text &&
    translationEntries.get(el)?.box === box;
  btn.onclick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!current()) return;
    if (!('Translator' in self)) return void (out.textContent = t('noTranslator'));
    btn.disabled = true;
    out.textContent = t('translating');
    try {
      const tr = await translator(from, to);
      if (!current()) return;
      const result = await tr.translate(text);
      if (!current()) return;
      out.textContent = result;
      btn.hidden = true;
    } catch {
      if (current()) {
        out.textContent = t('translateFail');
        btn.disabled = false;
      }
    }
  };
  translationEntries.set(el, { box, text, from, to });
  box.append(btn, out);
  el.after(box);
  if (s.on && s.auto)
    self.Translator?.availability?.(pair(from, to))
      .then((state) => {
        if (state === 'available' && current()) btn.click();
      })
      .catch(() => {});
}

if (typeof self !== 'undefined') {
  self.PF_TRANSLATION = { clearTranslators, targetLanguages };
}
