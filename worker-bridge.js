/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Web Worker bridge for sorting, word counting and speech chunking. */
const pfWorker = (() => {
  let w = null;
  let seq = 0;
  const pending = new Map();
  // Generation counters: ignore stale async results
  let wcGen = 0;
  const THRESHOLD = 12; // message overhead not worth it below this

  function ensure() {
    if (w) return w;
    try {
      w = new Worker(chrome.runtime.getURL('thread-worker.js'));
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

  function syncSortIds(ids) {
    const list = [];
    for (let i = 0; i < (ids || []).length; i++) {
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

  function syncWordCount(texts) {
    let n = 0;
    for (let i = 0; i < (texts || []).length; i++) {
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

  const validLang = (lang) => typeof lang === 'string' && /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(lang);

  function syncChunkSpeech(entries, maxLen = 200) {
    const re = new RegExp('[\\s\\S]{1,' + maxLen + '}(?=\\s|$)|\\S{1,' + maxLen + '}', 'g');
    const sorted = (entries || []).filter((e) => e && e.id != null);
    const order = syncSortIds(sorted.map((e) => e.id));
    const byId = new Map(sorted.map((e) => [String(e.id), e]));
    const parts = [];
    for (let i = 0; i < order.length; i++) {
      const e = byId.get(order[i]);
      if (!e) continue;
      re.lastIndex = 0;
      const lang = validLang(e.lang) ? e.lang : '';
      let m;
      const text = e.text || '';
      while ((m = re.exec(text)) !== null) {
        parts.push({ chunk: m[0], lang });
        if (m[0].length === 0) re.lastIndex++;
      }
    }
    return parts;
  }

  return {
    THRESHOLD,
    /** Start worker early (e.g. when Zen turns on) so first large job is warm */
    prewarm() {
      ensure();
    },
    sortIds(ids) {
      if (!ids || ids.length < THRESHOLD) return Promise.resolve(syncSortIds(ids));
      return call('sortIds', ids).catch(() => syncSortIds(ids));
    },
    /**
     * Each job has a generation token so callers can discard stale results.
     */
    wordCount(texts) {
      const gen = ++wcGen;
      if (!texts || texts.length < THRESHOLD) {
        return Promise.resolve({ n: syncWordCount(texts), gen });
      }
      return call('wordCount', texts)
        .then((n) => ({ n, gen }))
        .catch(() => ({ n: syncWordCount(texts), gen }));
    },
    currentWcGen() {
      return wcGen;
    },
    invalidateWordCount() {
      wcGen++;
    },
    chunkSpeech(entries) {
      if (!entries || entries.length < THRESHOLD) return Promise.resolve(syncChunkSpeech(entries));
      return call('chunkSpeech', { entries, maxLen: 200 }).catch(() => syncChunkSpeech(entries));
    },
    _sync: { sortIds: syncSortIds, wordCount: syncWordCount, chunkSpeech: syncChunkSpeech }
  };
})();

if (typeof self !== 'undefined') self.PF_WORKER = pfWorker;
