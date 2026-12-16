/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function readJson(rel) {
  return JSON.parse(read(rel));
}

function loadDefaults() {
  const src = read('content/defaults.js');
  const match = src.match(/const DEFAULTS\s*=\s*(\{[\s\S]*?\});/);
  if (!match) throw new Error('DEFAULTS not found');
  return eval('(' + match[1] + ')');
}

/** Load the pure worker functions (shared by worker and main thread). */
function loadWorkerLogic() {
  const context = {
    self: {},
    console,
    Map,
    BigInt,
    Promise,
    RegExp
  };
  vm.runInNewContext(read('content/worker-core.js'), context, { filename: 'worker-core.js' });
  const api = context.self.PF_WORKER_CORE;
  // Clone results out of the vm realm so assert.deepStrictEqual works (Array proto differs)
  const box =
    (fn) =>
    (...args) => {
      const r = fn(...args);
      if (!r || typeof r.length !== 'number') return r;
      // Build a main-realm array (vm Array.prototype breaks assert.deepStrictEqual)
      const out = [];
      for (let i = 0; i < r.length; i++) {
        const item = r[i];
        out.push(item && typeof item === 'object' ? Object.assign({}, item) : item);
      }
      return out;
    };
  return {
    sortIds: box(api.sortIds),
    jsWordCount: api.wordCount,
    wordCount: api.wordCount,
    chunkSpeech: box(api.chunkSpeech),
    getChunkRegex: api.getChunkRegex
  };
}

/** Load the settings export/import helpers without a DOM. */
function loadSettingsLogic() {
  const context = { self: {} };
  vm.runInNewContext(read('popup/settings.js'), context, { filename: 'settings.js' });
  return context.self.PF_SETTINGS;
}

/** Load the Markdown escaper from common.js without a DOM. */
function loadCommonLogic() {
  const context = { self: {}, chrome: undefined, document: undefined };
  vm.runInNewContext(read('content/common.js'), context, { filename: 'common.js' });
  return context.self.PF_COMMON;
}

/** Load pure filter helpers from filters.js without a DOM. */
function loadFiltersLogic() {
  const context = {
    self: {},
    console,
    URL,
    location: { origin: 'https://x.com' },
    Map,
    Set,
    BigInt,
    RegExp,
    String
  };
  vm.runInNewContext(read('content/filters.js'), context, { filename: 'filters.js' });
  return context.self.PF_FILTERS;
}

module.exports = {
  root,
  read,
  readJson,
  loadDefaults,
  loadWorkerLogic,
  loadFiltersLogic,
  loadCommonLogic,
  loadSettingsLogic
};
