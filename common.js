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

/**
 * Escape text for Markdown without making it unreadable.
 *
 * Only characters that would change structure are escaped inline. Block markers
 * such as "-", "#" or "1." are escaped only at the start of a line, so words
 * like "well-known" or "C++" stay as written.
 */
const escapeMarkdown = (value) =>
  String(value || '')
    .replace(/([\\`*_[\]<>])/g, (match) => '\\' + match)
    .replace(/^(\s*)(\d+)([.)])(?=\s)/gm, (line, space, number, punct) => space + number + '\\' + punct)
    .replace(/^(\s*)([#>+-])(?=\s)/gm, (line, space, marker) => space + '\\' + marker);

if (typeof self !== 'undefined') self.PF_COMMON = { FONTS, t, make, escapeMarkdown };
