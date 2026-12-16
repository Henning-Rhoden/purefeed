/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Word filter, exceptions and author detection. */
/* exported cachedExceptions, rebuildFilter */
let cachedFilter = null;
let lastWords = '';
let lastExceptions = '';
let cachedExceptions = { accounts: new Set(), terms: null };

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Split a comma/newline separated settings value into trimmed entries. */
const splitList = (value) =>
  String(value || '')
    .split(/[,\n]/)
    .map((w) => w.trim())
    .filter(Boolean);

/** Build a whole-word regular expression from a list of literal terms. */
function buildWordPattern(terms, flags = 'iu') {
  if (!terms.length) return null;
  return new RegExp(
    `(?<![\\p{L}\\p{M}\\p{N}_])(?:${terms.map(escapeRegex).join('|')})(?![\\p{L}\\p{M}\\p{N}_])`,
    flags
  );
}

/** Split exceptions into account names and remaining terms. */
function buildExceptionSets(value) {
  const items = splitList(value);
  const accounts = new Set(items.filter((w) => /^@[a-z0-9_]{1,15}$/i.test(w)).map((w) => w.slice(1).toLowerCase()));
  const terms = items.filter((w) => !/^@[a-z0-9_]{1,15}$/i.test(w));
  return { accounts, terms: buildWordPattern(terms) };
}

function rebuildFilter() {
  if (s.keywords === lastWords && s.exceptions === lastExceptions) return cachedFilter;
  lastWords = s.keywords;
  lastExceptions = s.exceptions;
  cachedExceptions = buildExceptionSets(s.exceptions);
  root.classList.remove('pf-reveal');
  const words = splitList(s.keywords).map((w) => w.toLowerCase());
  cachedFilter = buildWordPattern(words);
  return cachedFilter;
}

// Only canonical X/Twitter status links may identify a post author.
function statusAuthor(href) {
  if (!href) return '';
  try {
    const url = new URL(href, location.origin);
    if (url.protocol !== 'https:' || !['x.com', 'twitter.com'].includes(url.hostname.toLowerCase())) return '';
    return url.pathname.match(/^\/([a-z0-9_]{1,15})\/status\/\d+(?:\/|$)/i)?.[1]?.toLowerCase() || '';
  } catch (_) {
    return '';
  }
}

if (typeof self !== 'undefined') {
  self.PF_FILTERS = { escapeRegex, splitList, buildWordPattern, buildExceptionSets, statusAuthor };
}
