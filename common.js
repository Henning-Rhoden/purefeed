/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Shared helpers for the PureFeed content scripts. */
const FONTS = {
  serif: 'Charter, "Iowan Old Style", "Source Serif 4", Cambria, Georgia, serif',
  sans: 'system-ui, "Segoe UI", sans-serif',
  mono: 'ui-monospace, "Cascadia Code", Consolas, monospace'
};

const t = (key, substitutions) => {
  try {
    return chrome.i18n.getMessage(key, substitutions) || key;
  } catch {
    return key;
  }
};

const make = (tag, props) => Object.assign(document.createElement(tag), props);

if (typeof self !== 'undefined') self.PF_COMMON = { FONTS, t, make };
