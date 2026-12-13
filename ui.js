/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Isolated Shadow DOM controls: progress bar, buttons and reader dialog. */
/* exported pfHost */
const PF_SHADOW_CSS = `:host {
  position: fixed;
  inset: 0;
  width: 0;
  height: 0;
  margin: 0;
  padding: 0;
  border: 0;
  z-index: 2147483646;
  pointer-events: none;
}
:host([data-zen-off]) #pf-read,
:host([data-zen-off]) #pf-open,
:host([data-zen-off]) #pf-count,
:host([data-zen-off]) #pf-bar,
:host([data-zen-off]) #pf-reader { display: none !important; }

#pf-bar {
  position: fixed; top: 0; left: 0; height: 3px; width: 0;
  background: var(--pf-link, #1f5f8b); z-index: 1; pointer-events: none;
}
#pf-read, #pf-open, #pf-count, #pf-zen {
  position: fixed; z-index: 1; padding: 10px 18px;
  border: 1px solid color-mix(in srgb, var(--pf-ink, #14181c) 14%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--pf-bg, #fbfbf8) 78%, transparent);
  color: var(--pf-ink, #14181c);
  font: 600 13px/1.2 system-ui, sans-serif; letter-spacing: .01em;
  cursor: pointer; pointer-events: auto;
  box-shadow: 0 6px 24px #0000001f, inset 0 1px 0 #ffffff80;
  -webkit-backdrop-filter: blur(14px) saturate(1.25);
  backdrop-filter: blur(14px) saturate(1.25);
  transition: transform .15s ease, background-color .15s ease, box-shadow .15s ease;
}
#pf-read { right: 20px; bottom: 240px; }
#pf-open { right: 20px; bottom: 192px; }
#pf-zen {
  right: 20px; bottom: 144px; z-index: 2;
  background: color-mix(in srgb, #b91c1c 92%, transparent);
  border-color: color-mix(in srgb, #7f1d1d 65%, transparent);
  color: #fff; box-shadow: 0 6px 24px #7f1d1d33, inset 0 1px 0 #ffffff40;
}
#pf-read:hover, #pf-open:hover, #pf-count:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--pf-bg, #fbfbf8) 90%, transparent);
  box-shadow: 0 9px 28px #00000026, inset 0 1px 0 #ffffffa6;
}
#pf-zen:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, #b91c1c 97%, transparent);
  box-shadow: 0 9px 28px #7f1d1d40, inset 0 1px 0 #ffffff59;
}
#pf-read:active, #pf-open:active, #pf-count:active, #pf-zen:active { transform: translateY(0); }
#pf-zen[aria-pressed='true'] {
  background: color-mix(in srgb, #166534 92%, transparent);
  border-color: color-mix(in srgb, #14532d 65%, transparent);
  color: #fff; box-shadow: 0 6px 24px #14532d33, inset 0 1px 0 #ffffff40;
}
#pf-zen[aria-pressed='true']:hover {
  background: color-mix(in srgb, #166534 97%, transparent);
  box-shadow: 0 9px 28px #14532d40, inset 0 1px 0 #ffffff59;
}
#pf-read:focus-visible, #pf-open:focus-visible, #pf-count:focus-visible, #pf-zen:focus-visible {
  outline: 3px solid var(--pf-link, #1f5f8b); outline-offset: 2px;
}
#pf-count {
  left: 100px; bottom: 20px; font-size: 12px; padding: 9px 15px;
  max-width: calc(100vw - 220px); text-align: left; white-space: normal;
}
#pf-read[hidden], #pf-open[hidden], #pf-count[hidden] { display: none !important; }

#pf-reader {
  width: min(var(--pf-width, 680px), 92vw);
  height: 92vh;
  box-sizing: border-box;
  padding: 0 40px 40px;
  border: 0;
  border-radius: 12px;
  background: var(--pf-bg, #fbfbf8);
  color: var(--pf-mix, #14181c);
  font: var(--pf-size, 19px)/1.7 var(--pf-font, Georgia, serif);
  pointer-events: auto;
}
#pf-reader::backdrop { background: #000a; }
#pf-reader h1 { font-size: 1.6em; line-height: 1.2; margin: 0; }
#pf-reader p { white-space: pre-wrap; }
#pf-reader .pf-note { font: 12px/1.5 system-ui, sans-serif; opacity: .8; border-left: 3px solid var(--pf-link, #1f5f8b); padding-left: 10px; }
#pf-reader img { max-width: 100%; border-radius: 8px; }
#pf-reader .pf-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; position: sticky; top: 0; z-index: 1; padding: 12px 0; background: var(--pf-bg, #fbfbf8); }
#pf-reader button {
  padding: 8px 14px; border: 1px solid color-mix(in srgb, var(--pf-ink, #14181c) 14%, transparent);
  border-radius: 999px; background: color-mix(in srgb, var(--pf-ink, #14181c) 8%, var(--pf-bg, #fbfbf8));
  color: var(--pf-ink, #14181c); font: 600 13px system-ui, sans-serif; cursor: pointer;
  box-shadow: inset 0 1px 0 #ffffff80; transition: background-color .15s ease, transform .15s ease;
}
#pf-reader button:hover { background: color-mix(in srgb, var(--pf-ink, #14181c) 14%, var(--pf-bg, #fbfbf8)); transform: translateY(-1px); }
#pf-reader button:focus-visible { outline: 3px solid var(--pf-link, #1f5f8b); outline-offset: 2px; }
#pf-line {
  position: sticky; top: 0; height: 3px; width: 0;
  margin: 0 -40px 28px; background: var(--pf-link, #1f5f8b);
}

@media (max-width: 700px) {
  #pf-read, #pf-open, #pf-count, #pf-zen { right: 12px; font-size: 13px; padding: 8px 12px; }
  #pf-read { bottom: 232px; }
  #pf-open { bottom: 184px; }
  #pf-zen { bottom: 136px; }
  #pf-count { left: 12px; bottom: 12px; max-width: calc(100vw - 150px); }
  #pf-reader { width: 96vw; height: 94vh; padding: 0 20px 24px; }
  #pf-reader button { padding: 6px 9px; font-size: 13px; }
}
@media (hover: none) {
  #pf-read, #pf-open, #pf-count, #pf-zen { padding: 12px 16px; min-height: 44px; }
}
@media (max-width: 480px) {
  #pf-reader { padding: 0 16px 20px; }
  #pf-bar { height: 2px; }
  #pf-read, #pf-open, #pf-count, #pf-zen { right: 8px; font-size: 12px; padding: 8px 10px; }
  #pf-read { bottom: 224px; }
  #pf-open { bottom: 176px; }
  #pf-zen { bottom: 128px; }
  #pf-count { left: 8px; max-width: calc(100vw - 130px); }
}
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; }
}`;

/** Shared constructable stylesheet – created once for the Shadow DOM host. */
const pfShadowSheet = (() => {
  if (typeof CSSStyleSheet !== 'function') return null;
  try {
    const sheet = new CSSStyleSheet();
    // replaceSync is sync and cheaper than replace() + promise for static CSS
    sheet.replaceSync(PF_SHADOW_CSS);
    return sheet;
  } catch (_) {
    return null;
  }
})();
const pfAdoptSheets = pfShadowSheet ? Object.freeze([pfShadowSheet]) : null;

/** Real event path (pierces Shadow DOM). */
const pfComposedPath = (e) => (typeof e.composedPath === 'function' ? e.composedPath() : []);
const pfPathFind = (e, selector) => {
  const path = pfComposedPath(e);
  for (let i = 0; i < path.length; i++) {
    const n = path[i];
    if (n && n.nodeType === 1 && n.matches && n.matches(selector)) return n;
  }
  return null;
};
const pfStopPage = (e) => {
  e.stopPropagation();
  if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
};

// Element refs filled in PfChrome constructor / connectedCallback
let pfHost, pfShadow, bar, read, open, reader, count_, zen;

/** Shadow UI controller. A plain host works in Chrome's isolated content world. */
class PfChrome {
  constructor() {
    // Content scripts run in an isolated world where customElements may be unavailable.
    this.element = document.createElement('div');
    this.element.id = 'pf-host';
    this.element.setAttribute('role', 'group');
    this.element.setAttribute('aria-label', 'PureFeed');

    pfShadow = this.element.attachShadow({ mode: 'open' });

    // Constructable path: O(1) assign of a shared frozen sheet list (no per-instance parse)
    this._style = null;
    if (pfAdoptSheets && pfShadow.adoptedStyleSheets !== undefined) {
      try {
        pfShadow.adoptedStyleSheets = pfAdoptSheets;
      } catch (_) {
        // fall through to <style> fallback
        this._style = document.createElement('style');
        this._style.textContent = PF_SHADOW_CSS;
      }
    } else {
      this._style = document.createElement('style');
      this._style.textContent = PF_SHADOW_CSS;
    }

    bar = Object.assign(document.createElement('div'), { id: 'pf-bar', role: 'progressbar' });
    bar.setAttribute('aria-hidden', 'true');
    zen = Object.assign(document.createElement('button'), { id: 'pf-zen', type: 'button' });
    zen.setAttribute('data-pf-action', 'toggle-zen');
    zen.textContent = 'Zen';
    read = Object.assign(document.createElement('button'), { id: 'pf-read', hidden: true, type: 'button' });
    read.setAttribute('data-pf-action', 'speech');
    open = Object.assign(document.createElement('button'), { id: 'pf-open', hidden: true, type: 'button' });
    open.setAttribute('data-pf-action', 'open-article');
    open.textContent = '';
    reader = Object.assign(document.createElement('dialog'), { id: 'pf-reader' });
    count_ = Object.assign(document.createElement('button'), { id: 'pf-count', hidden: true, type: 'button' });
    count_.setAttribute('data-pf-action', 'toggle-filtered');

    this._onClick = this._onClick.bind(this);
    this._onPointer = this._onPointer.bind(this);
    this._wired = false;
  }

  connectedCallback() {
    if (this._wired) return;
    this._wired = true;
    try {
      open.textContent = t('readAsArticle');
      zen.textContent = t('zenButton');
    } catch (_) {
      open.textContent = 'Als Artikel lesen';
      zen.textContent = 'Zen';
    }

    const nodes = [];
    if (this._style) nodes.push(this._style);
    nodes.push(bar, zen, read, open, reader, count_);
    pfShadow.append(...nodes);

    pfShadow.addEventListener('click', this._onClick);
    for (const type of ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend']) {
      pfShadow.addEventListener(type, this._onPointer);
    }
    this._syncZen(this.active);
  }

  /** Public API used by apply() */
  setActive(on) {
    this.element.removeAttribute('data-off');
    this.element.toggleAttribute('data-zen-off', !on);
    this._syncZen(on);
    if (!on) {
      try {
        reader.close();
      } catch (_) {}
    }
  }

  get active() {
    return !this.element.hasAttribute('data-zen-off');
  }

  _syncZen(on) {
    zen.setAttribute('aria-pressed', String(on));
    try {
      zen.setAttribute('aria-label', on ? t('zenDisable') : t('zenEnable'));
      zen.title = `${t('zenMode')} · Alt+Z`;
    } catch (_) {
      zen.setAttribute('aria-label', on ? 'Zen-Modus ausschalten' : 'Zen-Modus einschalten');
      zen.title = 'Zen-Modus · Alt+Z';
    }
  }

  _actionEl(e) {
    const path = pfComposedPath(e);
    for (let i = 0; i < path.length; i++) {
      const n = path[i];
      if (n && n.nodeType === 1 && n.hasAttribute && n.hasAttribute('data-pf-action')) return n;
      if (n === pfShadow) break;
    }
    return null;
  }

  _onClick(e) {
    const el = this._actionEl(e);
    if (!el) return;
    e.preventDefault();
    pfStopPage(e);
    const action = el.getAttribute('data-pf-action');
    if (action === 'speech') toggleSpeech();
    else if (action === 'toggle-zen') toggleZen();
    else if (action === 'open-article') openArticle();
    else if (action === 'save-article') saveArticle();
    else if (action === 'toggle-filtered') {
      root.classList.toggle('pf-reveal');
      scheduleScan(true);
    } else if (action === 'close-reader') {
      try {
        reader.close();
      } catch (_) {}
    }
  }

  _onPointer(e) {
    if (this._actionEl(e) || pfPathFind(e, '#pf-reader')) pfStopPage(e);
  }
}

pfHost = new PfChrome();

if (typeof self !== 'undefined') self.PF_UI = { PF_SHADOW_CSS };
