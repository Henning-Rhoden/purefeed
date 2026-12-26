/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/**
 * PureFeed automated tests (Node.js, no external runner).
 * Run: node tests/defaults.test.js
 *  or: node tests/run.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {
  root,
  read,
  readJson,
  loadDefaults,
  loadWorkerLogic,
  loadFiltersLogic,
  loadCommonLogic,
  loadSettingsLogic
} = require('./helpers');

let failed = 0;
function test(name, fn) {
  try {
    fn();
    console.log('✓', name);
  } catch (err) {
    failed++;
    console.error('✗', name);
    console.error('  ', err.message);
  }
}

// --- Defaults & manifest ---

test('defaults shape', () => {
  const d = loadDefaults();
  assert.strictEqual(typeof d.on, 'boolean');
  assert.strictEqual(d.theme, 'night');
  assert.strictEqual(d.dim, false);
  assert.ok(['serif', 'sans', 'mono'].includes(d.font));
  assert.ok(d.size >= 15 && d.size <= 24);
  assert.ok(d.width >= 560 && d.width <= 860);
  assert.ok(d.contrast >= 20 && d.contrast <= 100);
  for (const k of ['dim', 'nometrics', 'reposts', 'suggest', 'following', 'thread', 'translate', 'auto', 'ads']) {
    assert.strictEqual(typeof d[k], 'boolean', k);
  }
  assert.strictEqual(typeof d.keywords, 'string');
  assert.strictEqual(typeof d.exceptions, 'string');
  assert.strictEqual(d.targetLang, 'de');
});

test('manifest structure', () => {
  const m = readJson('manifest.json');
  assert.strictEqual(m.manifest_version, 3);
  assert.ok(m.default_locale);
  assert.ok(m.options_ui?.page);
  assert.ok(m.content_scripts?.length);
  assert.ok(m.commands?.['toggle-zen']);
  assert.ok(m.version);
  assert.ok(m.permissions?.includes('storage'));
  const js = m.content_scripts[0].js;
  for (const file of [
    'content/defaults.js',
    'content/parser.js',
    'content/common.js',
    'content/worker-core.js',
    'content/worker-bridge.js',
    'content/translation.js',
    'content/filters.js',
    'content/ui.js',
    'content/reader.js',
    'content/content.js'
  ]) {
    assert.ok(js.includes(file), file);
  }
  assert.ok(js.indexOf('content/parser.js') < js.indexOf('content/content.js'));
  assert.ok(js.indexOf('content/defaults.js') < js.indexOf('content/parser.js'));
  assert.ok(js.indexOf('content/worker-core.js') < js.indexOf('content/worker-bridge.js'), 'core before bridge');
  assert.strictEqual(js[js.length - 1], 'content/content.js', 'content.js runs last');
});

test('locales parity DE/EN', () => {
  const de = readJson('_locales/de/messages.json');
  const en = readJson('_locales/en/messages.json');
  const keys = Object.keys(de);
  assert.ok(keys.length > 30);
  for (const k of keys) {
    assert.ok(en[k], `missing EN key: ${k}`);
    assert.ok(de[k].message, `empty DE: ${k}`);
    assert.ok(en[k].message, `empty EN: ${k}`);
  }
  for (const k of Object.keys(en)) {
    assert.ok(de[k], `extra EN key without DE: ${k}`);
  }
});

test('required files present', () => {
  const required = [
    'content/common.js',
    'content/worker-bridge.js',
    'content/translation.js',
    'content/filters.js',
    'content/ui.js',
    'content/reader.js',
    'content/content.js',
    'popup/popup.js',
    'popup/popup.html',
    'popup/popup.css',
    'content/zen.css',
    'content/defaults.js',
    'popup/i18n.js',
    'options/options.html',
    'options/options.css',
    'content/parser.js',
    'content/thread-worker.js',
    'background/service-worker.js',
    'manifest.json',
    'LICENSE.md',
    'README.md',
    'README.en.md',
    'MAINTAINERS.md',
    'STORE.md',
    'eslint.config.js',
    '.prettierrc.json',
    'icons/16.png',
    'icons/48.png',
    'icons/128.png'
  ];
  for (const f of required) {
    assert.ok(fs.existsSync(path.join(root, f)), `missing: ${f}`);
  }
});

// --- Version consistency ---

test('version consistency (manifest, popup, options, README)', () => {
  const m = readJson('manifest.json');
  const v = m.version;
  assert.ok(/^\d+\.\d+\.\d+$/.test(v), 'semver-like version');
  for (const f of ['popup/popup.html', 'options/options.html']) {
    const html = read(f);
    assert.ok(html.includes('>' + v + '<'), f + ' version span');
  }
  assert.ok(read('README.md').includes(v), 'README.md version');
  assert.ok(read('README.en.md').includes(v), 'README.en.md version');
  assert.strictEqual(readJson('package.json').version, v, 'package version');
  assert.strictEqual(readJson('package-lock.json').version, v, 'lockfile version');
  assert.strictEqual(readJson('package-lock.json').packages[''].version, v, 'lockfile root version');
  assert.ok(read('STORE.md').includes('PureFeed ' + v), 'STORE version');
  assert.ok(read('MAINTAINERS.md').includes('Architektur ' + v), 'maintainer version');
  for (const lang of ['de', 'en'])
    assert.ok(readJson(`_locales/${lang}/messages.json`).aboutRelease.message.includes(v), lang + ' release');
});

// --- Content / parser static ---

test('content scripts: i18n, shortcut, UI modules', () => {
  const common = read('content/common.js');
  const ui = read('content/ui.js');
  const reader = read('content/reader.js');
  const content = read('content/content.js');
  assert.ok(common.includes('chrome.i18n.getMessage'));
  assert.ok(content.includes("message?.type === 'toggle-zen'"));
  assert.ok(read('background/service-worker.js').includes('chrome.commands.onCommand'));
  assert.ok(ui.includes('class PfChrome'));
  assert.ok(ui.includes('attachShadow'));
  assert.ok(ui.includes('adoptedStyleSheets') || ui.includes('CSSStyleSheet'));
  assert.ok(ui.includes('data-pf-action'));
  assert.ok(ui.includes('#pf-zen'), 'Zen button');
  assert.ok(ui.includes("action === 'toggle-zen'"), 'Zen action');
  assert.ok(content.includes('function toggleZen'), 'Zen toggle');
  assert.ok(reader.includes('data-pf-action'));
  assert.ok(content.includes('reader.close()'));
  assert.ok(content.includes('clearTranslators()'));
});

test('parser.js API surface and current X selectors', () => {
  const src = read('content/parser.js');
  for (const name of [
    'findPosts',
    'diagnose',
    'isAd',
    'invalidate',
    'invalidateAll',
    'SELECTORS',
    'findFollowingTab'
  ]) {
    assert.ok(src.includes(name), name);
  }
  assert.ok(src.includes('self.PF_PARSER'));
  assert.ok(src.includes('whitespace-pre-wrap'), 'translated post text');
  assert.ok(src.includes('data-pinned-timeline="following"'), 'following tab');
  assert.ok(src.includes('data-post-avatar') || read('content/zen.css').includes('data-post-avatar'), 'new avatar');
});

test('zen.css targets the current X structure', () => {
  const css = read('content/zen.css');
  for (const selector of [
    'aside',
    "nav[aria-label='Primär']",
    'div:has(> main)',
    'div[lang][dir]',
    '[data-post-avatar]',
    '.x-animated-count-visual'
  ]) {
    assert.ok(css.includes(selector), selector);
  }
});

test('shadow CSS has a single source in ui.js', () => {
  const src = read('content/ui.js');
  const m = src.match(/const PF_SHADOW_CSS = `([\s\S]*?)`;/);
  assert.ok(m, 'PF_SHADOW_CSS missing');
  assert.ok(m[1].includes(':host'), 'host rule present');
  assert.ok(m[1].includes('#pf-reader'), 'reader styles present');
  assert.ok(m[1].includes('border-radius: 999px'), 'pill buttons');
  assert.ok(m[1].includes('var(--pf-surface'), 'solid button surface');
  assert.ok(m[1].includes('#b91c1c'), 'Zen red when off');
  assert.ok(m[1].includes('#166534'), 'Zen green when on');
  assert.ok(!fs.existsSync(path.join(root, 'shadow-ui.css')), 'duplicate shadow-ui.css removed');
});

// --- Worker pure logic ---

test('worker sortIds', () => {
  const { sortIds } = loadWorkerLogic();
  assert.deepStrictEqual(sortIds(['3', '1', '2']), ['1', '2', '3']);
  // null/empty dropped; different lengths → numeric BigInt order
  assert.deepStrictEqual(sortIds([null, '10', '', '2']), ['2', '10']);
  assert.deepStrictEqual(sortIds(['100', '20', '3']), ['3', '20', '100']);
  assert.deepStrictEqual(sortIds(['42']), ['42']);
});

test('worker jsWordCount', () => {
  const { jsWordCount } = loadWorkerLogic();
  assert.strictEqual(jsWordCount(['']), 0);
  assert.strictEqual(jsWordCount(['hello']), 1);
  assert.strictEqual(jsWordCount(['hello world']), 2);
  assert.strictEqual(jsWordCount(['a  b\tc\nd']), 4);
  assert.strictEqual(jsWordCount(['eins\u2003zwei\u2028drei']), 3);
  assert.strictEqual(jsWordCount(['one', 'two three']), 3);
});

test('worker chunkSpeech keeps the passed order', () => {
  const { chunkSpeech } = loadWorkerLogic();
  const parts = chunkSpeech(
    [
      { id: '2', text: 'bbbbbbbbbbbb', lang: 'en' },
      { id: '1', text: 'aaaa', lang: 'de' },
      { id: null, text: 'skip' }
    ],
    10
  );
  assert.ok(Array.isArray(parts) && parts.length >= 2);
  // Callers pass threads sorted by id and feeds in display order.
  assert.deepStrictEqual(
    parts.map((p) => p.chunk),
    ['bbbbbbbbbb', 'bb', 'aaaa']
  );
  assert.deepStrictEqual(
    parts.map((p) => p.lang),
    ['en', 'en', 'de']
  );
  assert.ok(parts.every((p) => typeof p.chunk === 'string' && p.chunk.length <= 10));
});

// Worker is exposed for content-script use; opaque binary WASM is not required.
test('worker resource and command wiring', () => {
  const m = readJson('manifest.json');
  assert.strictEqual(m.background.service_worker, 'background/service-worker.js');
  assert.ok(m.web_accessible_resources.some((w) => w.resources.includes('content/thread-worker.js')));
  assert.ok(m.web_accessible_resources.some((w) => w.resources.includes('content/worker-core.js')));
  assert.ok(!m.web_accessible_resources.some((w) => w.resources.includes('pf.wasm')));
});

// --- Syntax: node --check ---

test('JS syntax (node --check)', () => {
  const { execFileSync } = require('child_process');
  for (const f of [
    'content/common.js',
    'content/worker-bridge.js',
    'content/translation.js',
    'content/filters.js',
    'content/ui.js',
    'content/reader.js',
    'content/content.js',
    'content/parser.js',
    'content/thread-worker.js',
    'background/service-worker.js',
    'popup/popup.js',
    'popup/i18n.js',
    'content/defaults.js'
  ]) {
    execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'pipe' });
  }
});

test('worker word count handles Unicode whitespace and astral letters', () => {
  const { jsWordCount } = loadWorkerLogic();
  assert.strictEqual(jsWordCount(['a\u00a0b\u3000c']), 3);
  assert.strictEqual(jsWordCount(['\ud835\udd4f y']), 2);
  assert.strictEqual(jsWordCount(['   ']), 0);
});

// --- Filters ---

test('filters build whole-word patterns', () => {
  const { buildWordPattern, splitList } = loadFiltersLogic();
  const re = buildWordPattern(splitList('coffee, C++'));
  assert.ok(re.test('I like coffee.'));
  assert.ok(!re.test('coffeebreak'));
  assert.ok(re.test('use C++ now'));
  assert.ok(!re.test('use C++x now'));
  assert.strictEqual(buildWordPattern([]), null);
});

test('filters split exceptions into accounts and terms', () => {
  const { buildExceptionSets } = loadFiltersLogic();
  const set = buildExceptionSets('@Alice, health, @bob');
  assert.ok(set.accounts.has('alice'));
  assert.ok(set.accounts.has('bob'));
  assert.ok(set.terms.test('health'));
  assert.ok(!set.terms.test('healthy'));
});

test('settings import keeps only valid values', () => {
  const { sanitize, parse, serialize } = loadSettingsLogic();
  const defaults = loadDefaults();
  const { values, rejected } = sanitize(
    {
      theme: 'night',
      size: 200,
      contrast: 10,
      targetLang: 'xx',
      keywords: 'a'.repeat(2500),
      dim: 'yes',
      evil: true
    },
    defaults
  );
  assert.strictEqual(values.theme, 'night');
  assert.strictEqual(values.size, 24);
  assert.strictEqual(values.contrast, 20);
  assert.strictEqual(values.keywords.length, 2000);
  assert.deepStrictEqual([...rejected].sort(), ['dim', 'evil', 'targetLang']);
  assert.strictEqual(values.evil, undefined);
  assert.throws(() => parse('not json', defaults));
  assert.throws(() => sanitize([], defaults));
  const roundTrip = parse(serialize({ ...defaults }), defaults);
  assert.deepStrictEqual([...roundTrip.rejected], []);
  assert.strictEqual(roundTrip.values.theme, 'night');
});

test('sepia theme meets WCAG AA contrast at default and full strength', () => {
  const { THEMES } = loadCommonLogic();
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const f = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const mix = (ink, bg, part) =>
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(ink.slice(i, i + 2), 16) * part + parseInt(bg.slice(i, i + 2), 16) * (1 - part))
          .toString(16)
          .padStart(2, '0')
      )
      .join('');
  const { bg, ink, link } = THEMES.sepia;
  assert.ok(contrast(ink, bg) >= 4.5, 'sepia text at 100%');
  assert.ok(contrast(mix(ink, bg, 0.92), bg) >= 4.5, 'sepia text at 92%');
  assert.ok(contrast(link, bg) >= 4.5, 'sepia link');
});

test('escapeMarkdown keeps readable text and escapes structure', () => {
  const { escapeMarkdown } = loadCommonLogic();
  assert.strictEqual(escapeMarkdown('well-known C++ 50%'), 'well-known C++ 50%');
  assert.strictEqual(escapeMarkdown('[link] *bold*'), '\\[link\\] \\*bold\\*');
  assert.strictEqual(escapeMarkdown('<b>tag</b>'), '\\<b\\>tag\\</b\\>');
  assert.strictEqual(escapeMarkdown('# heading'), '\\# heading');
  assert.strictEqual(escapeMarkdown('- list'), '\\- list');
  assert.strictEqual(escapeMarkdown('1. step'), '1\\. step');
  assert.strictEqual(escapeMarkdown('a #hashtag'), 'a #hashtag');
  assert.strictEqual(escapeMarkdown(''), '');
});

test('statusAuthor accepts only canonical X/Twitter status links', () => {
  const { statusAuthor } = loadFiltersLogic();
  assert.strictEqual(statusAuthor('/alice/status/1001'), 'alice');
  assert.strictEqual(statusAuthor('https://x.com/bob/status/2'), 'bob');
  assert.strictEqual(statusAuthor('https://twitter.com/carol/status/3'), 'carol');
  assert.strictEqual(statusAuthor('https://evil.example/alice/status/1'), '');
  assert.strictEqual(statusAuthor('https://x.com/alice'), '');
  assert.strictEqual(statusAuthor('https://x.com/alice/status/1001?s=20'), 'alice');
  assert.strictEqual(statusAuthor('/alice/status/1001/photo/1'), 'alice');
  assert.strictEqual(statusAuthor('https://x.com/bob/status/2#thread'), 'bob');
  assert.strictEqual(statusAuthor('https://evil.example/alice/status/1?s=20'), '');
});

// --- Summary ---

if (failed) {
  console.error('\n' + failed + ' test(s) failed.');
  process.exit(1);
}
console.log('\nAll automated tests passed.');
