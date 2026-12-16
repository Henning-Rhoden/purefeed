/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Web Worker bridge for sorting, word counting and speech chunking. */
const pfWorker = (() => {
  let w = null;
  let seq = 0;
  const pending = new Map();
  // Generation counter: ignore stale async results
  let wcGen = 0;
  const THRESHOLD = 12; // message overhead not worth it below this
  // Main-thread fallback. worker-core.js is loaded before this file.
  const core = self.PF_WORKER_CORE;

  function ensure() {
    if (w) return w;
    try {
      w = new Worker(chrome.runtime.getURL('content/thread-worker.js'));
      w.onmessage = (e) => {
        const { id, result, error } = e.data || {};
        if (id == null) return;
        const job = pending.get(id);
        if (!job) return;
        pending.delete(id);
        if (error) job.reject(new Error(error));
        else job.resolve(result);
      };
      w.onerror = () => {
        // fail all pending and drop worker
        for (const [, job] of pending) job.reject(new Error('worker error'));
        pending.clear();
        w = null;
      };
      // pre-warm: one cheap round-trip
      const warmId = ++seq;
      pending.set(warmId, {
        resolve: () => {},
        reject: () => {}
      });
      w.postMessage({ type: 'ping', id: warmId });
    } catch {
      w = null;
    }
    return w;
  }

  function call(type, payload) {
    const worker = ensure();
    if (!worker) return Promise.reject(new Error('no worker'));
    const id = ++seq;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      worker.postMessage({ type, payload, id });
      setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id);
          reject(new Error('worker timeout'));
        }
      }, 1500);
    });
  }

  return {
    THRESHOLD,
    /** Start worker early (e.g. when Zen turns on) so first large job is warm */
    prewarm() {
      ensure();
    },
    sortIds(ids) {
      if (!ids || ids.length < THRESHOLD) return Promise.resolve(core.sortIds(ids || []));
      return call('sortIds', ids).catch(() => core.sortIds(ids));
    },
    /**
     * Each job has a generation token so callers can discard stale results.
     */
    wordCount(texts) {
      const gen = ++wcGen;
      if (!texts || texts.length < THRESHOLD) {
        return Promise.resolve({ n: core.wordCount(texts || []), gen });
      }
      return call('wordCount', texts)
        .then((n) => ({ n, gen }))
        .catch(() => ({ n: core.wordCount(texts), gen }));
    },
    currentWcGen() {
      return wcGen;
    },
    invalidateWordCount() {
      wcGen++;
    },
    chunkSpeech(entries) {
      if (!entries || entries.length < THRESHOLD) return Promise.resolve(core.chunkSpeech(entries));
      return call('chunkSpeech', { entries, maxLen: 200 }).catch(() => core.chunkSpeech(entries));
    },
    /** Synchronous fallback for hot paths such as the article snapshot. */
    sync: {
      sortIds: (ids) => core.sortIds(ids || []),
      wordCount: (texts) => core.wordCount(texts || []),
      chunkSpeech: (entries) => core.chunkSpeech(entries)
    }
  };
})();

if (typeof self !== 'undefined') self.PF_WORKER = pfWorker;
