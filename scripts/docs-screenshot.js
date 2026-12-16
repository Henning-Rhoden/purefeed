/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/**
 * Baut docs/zen-night.png: der Feed mit eingeschaltetem Zen-Modus im Nacht-Design.
 *
 * Start: node scripts/docs-screenshot.js
 *
 * Die Seite kommt aus store/fixtures/feed.html. Zusätzliche Beiträge werden
 * erst im Browser ergänzt, damit die Store-Bilder unverändert bleiben.
 */
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const fixture = fs.readFileSync(path.join(root, 'store/fixtures/feed.html'), 'utf8');
const out = path.join(root, 'docs/zen-night.png');

const extra = [
  [
    'Klara Behrens',
    '@klarab',
    '4 Std.',
    'Ich lese morgens zwanzig Minuten. Ohne Zahlen, ohne Vorschläge. Danach ist der Kopf ruhiger.'
  ],
  [
    'Jonas Feld',
    '@jonasfeld',
    '5 Std.',
    'Weniger Rahmen heißt nicht weniger Inhalt. Es heißt nur: weniger Ablenkung am Rand.'
  ],
  ['Timo Sander', '@timosander', '6 Std.', 'Zum ersten Mal seit Langem habe ich einen Beitrag bis zum Ende gelesen.'],
  [
    'Mira Voss',
    '@miravoss',
    '7 Std.',
    'Abends noch ein Kapitel im Buch statt im Feed. Kleine Entscheidung, große Wirkung.'
  ]
];

(async () => {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    locale: 'de-DE',
    viewport: { width: 1280, height: 1200 },
    deviceScaleFactor: 1,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`, '--no-sandbox', '--lang=de']
  });
  try {
    let [worker] = context.serviceWorkers();
    if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 15000 });
    const ext = worker.url().split('/')[2];
    const popup = await context.newPage();
    await popup.goto(`chrome-extension://${ext}/popup/popup.html`);
    await popup.evaluate(() =>
      chrome.storage.sync.set({
        on: true,
        theme: 'night',
        font: 'serif',
        size: 19,
        width: 680,
        contrast: 92,
        nometrics: true
      })
    );

    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.route('https://x.com/**', (route) => route.fulfill({ contentType: 'text/html', body: fixture }));
    await page.goto('https://x.com/home', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#pf-host', { state: 'attached', timeout: 15000 });
    await page.waitForTimeout(1200);

    await page.evaluate((rows) => {
      // Das Bild im dritten Beitrag kleiner zeigen, damit mehr Beiträge passen.
      document.querySelectorAll('img.photo').forEach((img) => {
        img.style.maxHeight = '300px';
        img.style.objectFit = 'cover';
      });
      const list = document.querySelector('main ul');
      const template = list.children[0];
      for (const [name, handle, time, text] of rows) {
        const item = template.cloneNode(true);
        const author = item.querySelector('[data-anchor-to-hovered-child]');
        author.querySelectorAll('a')[0].textContent = name;
        author.querySelectorAll('a')[1].textContent = handle;
        author.querySelector('time').textContent = time;
        item.querySelector('.text').textContent = text;
        // Kürzel im Avatar und die Zahlen an den neuen Beitrag anpassen.
        const initials = name
          .split(' ')
          .map((part) => part[0])
          .join('');
        const avatar = item.querySelector('[data-post-avatar] text');
        if (avatar) avatar.textContent = initials;
        const counts = item.querySelectorAll('[role="group"] .x-animated-count-visual');
        counts.forEach((node, index) => (node.textContent = String(3 + index * 4)));
        list.appendChild(item);
      }
    }, extra);

    await page.waitForTimeout(1200);
    await page.screenshot({ path: out, animations: 'disabled' });
    console.log(`${out} geschrieben`);
  } finally {
    await context.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
