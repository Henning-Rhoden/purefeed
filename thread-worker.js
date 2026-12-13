/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/**
 * PureFeed thread worker – CPU offload for sorting, word counting and speech chunks.
 */
'use strict';

const chunkRegexCache = new Map();

function getChunkRegex(maxLen) {
  let re = chunkRegexCache.get(maxLen);
  if (!re) {
    re = new RegExp('[\\s\\S]{1,' + maxLen + '}(?=\\s|$)|\\S{1,' + maxLen + '}', 'g');
    chunkRegexCache.set(maxLen, re);
  }
  re.lastIndex = 0;
  return re;
}

function sortIds(ids) {
  const list = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    if (id != null && id !== '') list.push(String(id));
  }
  if (list.length < 2) return list;
  let sameLen = true;
  const len0 = list[0].length;
  for (let i = 1; i < list.length; i++) {
    if (list[i].length !== len0) {
      sameLen = false;
      break;
    }
  }
  if (sameLen) list.sort();
  else
    list.sort((a, b) =>
      /^\d+$/.test(a) && /^\d+$/.test(b)
        ? BigInt(a) < BigInt(b)
          ? -1
          : BigInt(a) > BigInt(b)
            ? 1
            : 0
        : a.localeCompare(b)
    );
  return list;
}

function isWhitespaceCode(code) {
  return (
    code === 32 ||
    code === 9 ||
    code === 10 ||
    code === 13 ||
    code === 12 ||
    code === 11 ||
    code === 0xa0 ||
    code === 0x1680 ||
    (code >= 0x2000 && code <= 0x200a) ||
    code === 0x2028 ||
    code === 0x2029 ||
    code === 0x202f ||
    code === 0x205f ||
    code === 0x3000 ||
    code === 0xfeff
  );
}

function jsWordCount(texts) {
  let n = 0;
  for (let i = 0; i < texts.length; i++) {
    const text = texts[i];
    if (!text) continue;
    let inWord = false;
    for (let j = 0; j < text.length; j++) {
      if (isWhitespaceCode(text.charCodeAt(j))) inWord = false;
      else if (!inWord) {
        inWord = true;
        n++;
      }
    }
  }
  return n;
}

function wordCount(texts) {
  return jsWordCount(texts);
}

const validLang = (lang) => typeof lang === 'string' && /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(lang);

function chunkSpeech(payload) {
  const maxLen = (payload && payload.maxLen) || 200;
  const re = getChunkRegex(maxLen);
  const raw = (payload && payload.entries) || [];
  const entries = [];
  for (let i = 0; i < raw.length; i++) {
    const e = raw[i];
    if (e && e.id != null) entries.push(e);
  }
  const order = sortIds(entries.map((e) => String(e.id)));
  const byId = new Map(entries.map((e) => [String(e.id), e]));
  const parts = [];
  for (let i = 0; i < order.length; i++) {
    const e = byId.get(order[i]);
    if (!e) continue;
    const text = e.text || '';
    re.lastIndex = 0;
    let m;
    const lang = validLang(e.lang) ? e.lang : '';
    while ((m = re.exec(text)) !== null) {
      parts.push({ chunk: m[0], lang });
      if (m[0].length === 0) re.lastIndex++;
    }
  }
  return parts;
}

self.onmessage = (e) => {
  const data = e.data || {};
  const type = data.type;
  const id = data.id;
  const payload = data.payload;

  const reply = (result, error) => {
    self.postMessage(error ? { type, id, error } : { type, id, result });
  };

  const run = () => {
    try {
      let result;
      switch (type) {
        case 'sortIds':
          result = sortIds(payload || []);
          break;
        case 'wordCount':
          result = wordCount(payload || []);
          break;
        case 'chunkSpeech':
          result = chunkSpeech(payload);
          break;
        case 'ping':
          result = 'pong';
          break;
        default:
          throw new Error('unknown type: ' + type);
      }
      reply(result);
    } catch (err) {
      reply(null, String((err && err.message) || err));
    }
  };

  run();
};
