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
  const src = read('defaults.js');
  const match = src.match(/const DEFAULTS\s*=\s*(\{[\s\S]*?\});/);
  if (!match) throw new Error('DEFAULTS not found');
  return eval('(' + match[1] + ')');
}

/** Load pure functions from thread-worker.js without browser APIs. */
function loadWorkerLogic() {
  let src = read('thread-worker.js');
  // Drop the message bridge for pure-function unit tests
  src = src.replace(/self\.onmessage[\s\S]*$/, '');
  const context = {
    self: { location: null },
    console,
    Map,
    BigInt,
    Promise,
    module: { exports: {} },
    exports: {}
  };
  context.global = context;
  const wrapped = src + '\n; module.exports = { sortIds, jsWordCount, wordCount, chunkSpeech, getChunkRegex };\n';
  vm.runInNewContext(wrapped, context, { filename: 'thread-worker.js' });
  const api = context.module.exports;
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
    jsWordCount: api.jsWordCount,
    wordCount: api.wordCount,
    chunkSpeech: box(api.chunkSpeech),
    getChunkRegex: api.getChunkRegex
  };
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
  vm.runInNewContext(read('filters.js'), context, { filename: 'filters.js' });
  return context.self.PF_FILTERS;
}

module.exports = {
  root,
  read,
  readJson,
  loadDefaults,
  loadWorkerLogic,
  loadFiltersLogic
};
