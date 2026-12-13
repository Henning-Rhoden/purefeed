/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/**
 * Pure helpers for settings export and import.
 *
 * Imported files are untrusted: only known keys are accepted, values must match
 * the type of the default, numbers are clamped to the UI range, and text is cut
 * to the field limit. Unknown keys are reported and skipped.
 */
/* exported PF_SETTINGS */
const PF_SETTINGS = (() => {
  const RANGES = {
    size: [15, 24],
    width: [560, 860],
    contrast: [20, 100]
  };
  const CHOICES = {
    theme: ['paper', 'sepia', 'night'],
    font: ['serif', 'sans', 'mono'],
    targetLang: ['de', 'en', 'es', 'fr', 'it', 'pt', 'ja', 'ko']
  };
  const MAX_TEXT = 2000;

  const isPlainObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

  /** Keep only valid settings. Returns the accepted values and the rejected keys. */
  function sanitize(raw, defaults) {
    if (!isPlainObject(raw)) throw new Error('settings-not-an-object');
    const values = {};
    const rejected = [];
    for (const key of Object.keys(raw)) {
      if (!Object.hasOwn(defaults, key)) {
        rejected.push(key);
        continue;
      }
      const def = defaults[key];
      const value = raw[key];
      if (typeof def === 'boolean') {
        if (typeof value === 'boolean') values[key] = value;
        else rejected.push(key);
      } else if (typeof def === 'number') {
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          rejected.push(key);
          continue;
        }
        const [min, max] = RANGES[key] || [-Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER];
        values[key] = Math.min(max, Math.max(min, Math.round(value)));
      } else if (CHOICES[key]) {
        if (CHOICES[key].includes(value)) values[key] = value;
        else rejected.push(key);
      } else if (typeof value === 'string') {
        values[key] = value.slice(0, MAX_TEXT);
      } else {
        rejected.push(key);
      }
    }
    return { values, rejected };
  }

  /** Parse a JSON text. Accepts the exported wrapper or a plain settings object. */
  function parse(text, defaults) {
    let raw;
    try {
      raw = JSON.parse(String(text));
    } catch {
      throw new Error('invalid-json');
    }
    return sanitize(isPlainObject(raw) && isPlainObject(raw.settings) ? raw.settings : raw, defaults);
  }

  function serialize(current) {
    const settings = {};
    for (const key of Object.keys(current)) settings[key] = current[key];
    return JSON.stringify({ app: 'PureFeed', version: 1, exportedAt: new Date().toISOString(), settings }, null, 2);
  }

  return { sanitize, parse, serialize, RANGES, CHOICES, MAX_TEXT };
})();

if (typeof self !== 'undefined') self.PF_SETTINGS = PF_SETTINGS;
