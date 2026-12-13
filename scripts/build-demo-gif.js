/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// Records a short GIF of the Zen view switching on. Runs the real extension
// against the local feed fixture, so the frames are the extension's own work.
// Usage: npm run demo-gif
const { chromium } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const fixture = fs.readFileSync(path.join(root, 'store/fixtures/feed.html'), 'utf8');
const output = path.join(root, 'docs/demo-zen.gif');
const frames = path.join(root, 'store/.demo-frames');

const BASE = {
  theme: 'night',
  font: 'serif',
  size: 19,
  width: 680,
  contrast: 92,
  following: false,
  translate: false,
  ads: true,
  keywords: '',
  exceptions: '',
  nometrics: true,
  dim: false
};

fs.rmSync(frames, { recursive: true, force: true });
fs.mkdirSync(frames, { recursive: true });

(async () => {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    locale: 'de-DE',
    viewport: { width: 1000, height: 700 },
    deviceScaleFactor: 1,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`, '--no-sandbox', '--lang=de']
  });
  try {
    let [worker] = context.serviceWorkers();
    if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 15000 });
    const ext = worker.url().split('/')[2];

    const control = await context.newPage();
    await control.goto(`chrome-extension://${ext}/popup.html`);
    const setSettings = (patch) =>
      control.evaluate((value) => chrome.storage.sync.set(value), { on: false, ...BASE, ...patch });
    await setSettings({});

    const feed = await context.newPage();
    await feed.emulateMedia({ colorScheme: 'dark' });
    await feed.route('https://x.com/**', (route) => route.fulfill({ contentType: 'text/html', body: fixture }));
    await feed.goto('https://x.com/home', { waitUntil: 'domcontentloaded' });
    await feed.waitForSelector('#pf-host', { state: 'attached', timeout: 15000 });
    await feed.waitForTimeout(2000);
    await feed.evaluate(() => window.scrollTo(0, 0));

    let index = 0;
    const shot = async () => {
      await feed.screenshot({
        path: path.join(frames, `frame-${String(index).padStart(3, '0')}.png`),
        animations: 'disabled'
      });
      index += 1;
    };

    // Vorher: unveraenderter Feed, drei Bilder fuer einen kurzen Halt.
    await shot();
    await feed.waitForTimeout(250);
    await shot();

    // Umschalten und den echten Uebergang aufnehmen.
    await setSettings({ on: true });
    for (let i = 0; i < 8; i += 1) {
      await feed.waitForTimeout(140);
      await shot();
    }
    await feed.waitForTimeout(600);
    await shot();
  } finally {
    await context.close();
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-framerate',
    '6',
    '-i',
    path.join(frames, 'frame-%03d.png'),
    '-vf',
    'scale=760:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3',
    '-loop',
    '0',
    output
  ]);
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`${path.relative(root, output)} (${Math.round(fs.statSync(output).size / 1024)} KB)`);
})().catch((error) => {
  fs.rmSync(frames, { recursive: true, force: true });
  console.error(error);
  process.exit(1);
});
