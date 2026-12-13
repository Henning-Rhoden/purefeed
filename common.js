/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Shared helpers for the PureFeed content scripts. */
const FONTS = {
  serif: 'Charter, "Iowan Old Style", "Source Serif 4", Cambria, Georgia, serif',
  sans: 'system-ui, "Segoe UI", sans-serif',
  mono: 'ui-monospace, "Cascadia Code", Consolas, monospace'
};

/** Farben der drei Lese-Themen; content.js setzt sie direkt als Variablen. */
const THEMES = {
  paper: { bg: '#fbfbf8', ink: '#14181c', link: '#1f5f8b', surface: '#ffffff', line: 'rgba(20, 24, 28, 0.16)' },
  sepia: { bg: '#cdb99a', ink: '#7a5332', link: '#6b3a0a', surface: '#dcccb0', line: 'rgba(74, 48, 24, 0.3)' },
  night: { bg: '#161a20', ink: '#dfe3e8', link: '#8fbcdf', surface: '#222831', line: 'rgba(223, 227, 232, 0.22)' }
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

if (typeof self !== 'undefined') self.PF_COMMON = { FONTS, THEMES, t, make, escapeMarkdown };
