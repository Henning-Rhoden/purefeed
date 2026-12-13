/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/** Article reader, Markdown export and read-aloud. */
/* exported openArticle, saveArticle, toggleSpeech */
let articleSnapshot = null;

const say = Object.assign(document.createElement('button'), { type: 'button' });
say.setAttribute('data-pf-action', 'speech');

function openArticle() {
  const line = make('div', { id: 'pf-line' });
  const close = make('button', { textContent: t('close'), type: 'button' });
  close.setAttribute('data-pf-action', 'close-reader');
  const save = make('button', { textContent: t('saveArticle'), type: 'button' });
  save.setAttribute('data-pf-action', 'save-article');
  const actions = make('div', { className: 'pf-actions' });
  const article = make('article', {});
  const handle = path.split('/')[1] || '';
  const posts = pfWorker._sync
    .sortIds([...thread.keys()])
    .map((id) => {
      const entry = thread.get(id);
      if (!entry) return null;
      return { id, ...entry, imgs: [...entry.imgs], imgAlts: [...(entry.imgAlts || [])] };
    })
    .filter(Boolean);
  articleSnapshot = { handle, path, posts };
  article.setAttribute('role', 'document');
  article.append(
    make('h1', { textContent: t('threadOf', [handle]) }),
    make('small', { textContent: read.textContent.split(' · ')[0] }),
    make('p', { className: 'pf-note', textContent: t('threadNotice') })
  );
  for (const post of posts) {
    if (post.text) article.append(make('p', { textContent: post.text, lang: post.lang }));
    article.append(...post.imgs.map((src, i) => make('img', { src, alt: post.imgAlts?.[i] || t('postImage') })));
  }
  syncSay();
  say.hidden = !wordCount;
  actions.append(close, save, say);
  reader.setAttribute('aria-label', t('threadOf', [handle]));
  reader.replaceChildren(line, actions, article);
  reader.showModal();
  reader.scrollTop = 0;
}

// Export exactly the snapshot shown in the article dialog. Images are HTTPS links,
// not embedded files; external image servers may be contacted when opened.
function saveArticle() {
  if (!articleSnapshot || !reader.open) return;
  const { handle, posts, path: sourcePath } = articleSnapshot;
  const escape = (value) => String(value || '').replace(/[\\`*_{}[\]<>#+.!|~-]/g, '\\$&');
  const lines = [
    `# ${escape(t('threadOf', [handle]))}`,
    '',
    `> ${escape(t('threadNotice'))}`,
    '',
    `${escape(t('exportSource'))}: https://x.com${sourcePath}`,
    ''
  ];
  for (const post of posts) {
    if (post.text) lines.push(escape(post.text).replace(/\r?\n/g, '  \n'), '');
    for (let i = 0; i < post.imgs.length; i++) {
      try {
        const url = new URL(post.imgs[i]);
        if (url.protocol === 'https:')
          lines.push(`![${escape(post.imgAlts?.[i] || t('postImage'))}](<${url.href.replace(/>/g, '%3E')}>)`, '');
      } catch (_) {
        /* Skip malformed or non-HTTPS image URLs. */
      }
    }
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `purefeed-${handle.replace(/[^a-z0-9_-]/gi, '') || 'thread'}-${sourcePath.split('/').pop()}.md`;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

reader.onscroll = () => {
  const line = reader.firstElementChild;
  if (!line) return;
  const max = reader.scrollHeight - reader.clientHeight;
  line.style.width = max > 0 ? (reader.scrollTop / max) * 100 + '%' : '100%';
};

// Vorlesen in der Artikelansicht
let speechGeneration = 0,
  speechActive = false;
const syncSay = () => {
  say.textContent = speechActive ? t('stopReading') : t('readAloud');
};

function cancelSpeech() {
  speechGeneration++;
  speechActive = false;
  speechSynthesis.cancel();
  syncSay();
  if (read) {
    read.textContent = t('readAloud');
    read.setAttribute('aria-label', t('readAloud'));
  }
}

reader.addEventListener('close', cancelSpeech);

function toggleSpeech() {
  if (speechActive || speechSynthesis.speaking || speechSynthesis.pending) {
    cancelSpeech();
    scheduleScan(true);
    return;
  }
  const entries =
    reader.open && articleSnapshot
      ? articleSnapshot.posts.filter((post) => post.text).map(({ id, text, lang }) => ({ id, text, lang }))
      : [...thread]
          .filter(([id, value]) => id != null && value.text)
          .map(([id, value]) => ({ id, text: value.text, lang: value.lang }));
  if (!entries.length) return;
  const generation = ++speechGeneration;
  speechActive = true;
  read.textContent = t('stopReading');
  read.setAttribute('aria-label', t('stopReading'));
  syncSay();
  const speakParts = (parts) => {
    if (generation !== speechGeneration || !s.on) return;
    if (!parts.length) {
      cancelSpeech();
      scheduleScan(true);
      return;
    }
    parts.forEach(({ chunk, lang }, i) => {
      const u = new SpeechSynthesisUtterance(chunk);
      if (lang) u.lang = lang;
      if (i === parts.length - 1)
        u.onend = u.onerror = () => {
          if (generation !== speechGeneration) return;
          speechActive = false;
          syncSay();
          scheduleScan(true);
        };
      speechSynthesis.speak(u);
    });
  };
  pfWorker
    .chunkSpeech(entries)
    .then(speakParts)
    .catch(() => speakParts(pfWorker._sync.chunkSpeech(entries)));
}
