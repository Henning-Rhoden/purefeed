/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/**
 * PureFeed thread worker – CPU offload for sorting, word counting and speech chunks.
 *
 * The pure functions live in worker-core.js. This file only contains the message
 * bridge, so the main thread and the worker cannot drift apart.
 */
'use strict';

importScripts('worker-core.js');

const core = self.PF_WORKER_CORE;

self.onmessage = (e) => {
  const data = e.data || {};
  const type = data.type;
  const id = data.id;
  const payload = data.payload;

  const reply = (result, error) => {
    self.postMessage(error ? { type, id, error } : { type, id, result });
  };

  try {
    let result;
    switch (type) {
      case 'sortIds':
        result = core.sortIds(payload || []);
        break;
      case 'wordCount':
        result = core.wordCount(payload || []);
        break;
      case 'chunkSpeech':
        result = core.chunkSpeech(payload?.entries || [], payload?.maxLen);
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
