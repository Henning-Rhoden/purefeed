/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
// Builds five 1280x800 Chrome Web Store screenshots from the real extension UI.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const version = require(path.join(root, 'package.json')).version;
const output = path.join(root, 'store/screenshots');
const raw = path.join(root, 'store/.raw');
const fixture = fs.readFileSync(path.join(root, 'store/fixtures/feed.html'), 'utf8');
const icon = fs.readFileSync(path.join(root, 'icons/128.png')).toString('base64');

fs.mkdirSync(output, { recursive: true });
fs.mkdirSync(raw, { recursive: true });

(async () => {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    locale: 'de-DE',
    viewport: { width: 420, height: 800 },
    deviceScaleFactor: 2,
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
        following: false,
        translate: false,
        ads: true,
        keywords: '',
        exceptions: '',
        nometrics: true,
        dim: false
      })
    );

    const options = await context.newPage();
    await options.setViewportSize({ width: 420, height: 800 });
    await options.goto(`chrome-extension://${ext}/options/options.html`);
    await options.waitForTimeout(500);

    await options.emulateMedia({ colorScheme: 'dark' });
    await options.locator('#t2').check();
    await options.waitForTimeout(250);
    await options.screenshot({
      path: path.join(raw, 'lesen.png'),
      fullPage: false,
      scale: 'device',
      animations: 'disabled'
    });

    await options.emulateMedia({ colorScheme: 'dark' });
    await popup.evaluate(() => chrome.storage.sync.set({ keywords: 'Werbung, Kaffee', exceptions: '@mira' }));
    await options.locator('#t3').check();
    await options.waitForTimeout(400);
    await options.screenshot({
      path: path.join(raw, 'filter.png'),
      fullPage: false,
      scale: 'device',
      animations: 'disabled'
    });

    const feed = await context.newPage();
    await feed.emulateMedia({ colorScheme: 'dark' });
    const errors = [];
    feed.on('pageerror', (e) => errors.push(e.message));
    await feed.route('https://x.com/**', (route) => route.fulfill({ contentType: 'text/html', body: fixture }));
    await feed.setViewportSize({ width: 1280, height: 800 });
    await feed.goto('https://x.com/home', { waitUntil: 'domcontentloaded' });
    await feed.waitForSelector('#pf-host', { state: 'attached', timeout: 15000 });
    await feed.waitForTimeout(2500);
    await feed.screenshot({
      path: path.join(output, '01-lesen.png'),
      fullPage: false,
      scale: 'css',
      animations: 'disabled'
    });
    await feed.screenshot({
      path: path.join(raw, 'feed.png'),
      fullPage: false,
      scale: 'css',
      animations: 'disabled'
    });

    await feed.goto('https://x.com/mira/status/1001', { waitUntil: 'domcontentloaded' });
    await feed.waitForSelector('#pf-host', { state: 'attached', timeout: 15000 });
    await feed.waitForTimeout(2500);
    const article = feed.locator('#pf-host #pf-open');
    if ((await article.count()) === 0) throw new Error('Article button is missing');
    await article.click();
    await feed.waitForTimeout(700);
    await feed.screenshot({
      path: path.join(output, '05-artikel.png'),
      fullPage: false,
      scale: 'css',
      animations: 'disabled'
    });
    if (errors.length) throw new Error(errors.join('\n'));

    const b64 = (file) => fs.readFileSync(path.join(raw, file)).toString('base64');
    const template = (image, dark) => `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; }
  html, body { width: 1280px; height: 800px; margin: 0; overflow: hidden; }
  body {
    background:
      radial-gradient(900px 620px at 18% 12%, #2a5b50 0%, transparent 60%),
      radial-gradient(700px 500px at 92% 92%, #163c35 0%, transparent 66%),
      linear-gradient(135deg, #0d2521 0%, #12342d 52%, #0b1f1c 100%);
    color: #fff;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    position: relative;
  }
  body::after {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background-image: linear-gradient(#ffffff08 1px, transparent 1px), linear-gradient(90deg, #ffffff08 1px, transparent 1px);
    background-size: 44px 44px; mask-image: linear-gradient(90deg, #000, transparent 62%);
  }
  .brand { position: absolute; left: 108px; top: 96px; display: flex; align-items: center; gap: 16px; z-index: 2; }
  .brand img { width: 64px; height: 64px; border-radius: 18px; box-shadow: 0 12px 30px #0004; }
  .brand h1 { margin: 0; font: 700 42px/1 Georgia, serif; letter-spacing: -0.04em; }
  .brand p { margin: 7px 0 0; color: #ffffffa8; font-size: 14px; letter-spacing: 0.02em; }
  .aa { position: absolute; left: 70px; bottom: 30px; font: 700 250px/0.8 Georgia, serif; color: #fff; opacity: 0.055; z-index: 1; }
  .rule { position: absolute; left: 110px; top: 214px; width: 92px; height: 2px; background: #8fd1bd; opacity: .7; z-index: 2; }
  .version { position: absolute; left: 110px; bottom: 58px; color: #ffffff70; font-size: 12px; letter-spacing: .14em; z-index: 2; }
  .panel {
    position: absolute; right: 92px; top: 0; width: 420px; height: 800px; z-index: 2;
    border-radius: 20px; overflow: hidden; border: 1px solid #ffffff2b;
    box-shadow: 0 30px 80px #0006, 0 2px 0 #ffffff12 inset;
    background: ${dark ? '#1b2829' : '#fff'};
  }
  .panel img { display: block; width: 420px; height: 800px; }
</style></head><body>
  <div class="brand"><img src="data:image/png;base64,${icon}" alt=""><div><h1>PureFeed</h1><p>Ruhig lesen auf X</p></div></div>
  <div class="rule"></div><div class="aa">Aa</div><div class="version">VERSION ${version}</div>
  <div class="panel"><img src="data:image/png;base64,${image}" alt=""></div>
</body></html>`;

    const compose = async (file, out, dark) => {
      const page = await context.newPage();
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.setContent(template(b64(file), dark), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(output, out), scale: 'css', animations: 'disabled' });
      await page.close();
    };

    await compose('lesen.png', '03-lesen.png', true);
    await compose('filter.png', '04-filter.png', true);

    // 02: der Feed mit eingeschaltetem Zen-Modus im Browserfenster.
    const browser = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; }
  html, body { width: 1280px; height: 800px; margin: 0; overflow: hidden; }
  body {
    background:
      radial-gradient(900px 620px at 18% 12%, #2a5b50 0%, transparent 60%),
      radial-gradient(700px 500px at 92% 92%, #163c35 0%, transparent 66%),
      linear-gradient(135deg, #0d2521 0%, #12342d 52%, #0b1f1c 100%);
    display: grid; place-items: center;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  }
  .window {
    width: 1160px; border-radius: 14px; overflow: hidden;
    border: 1px solid #ffffff2b; box-shadow: 0 30px 80px #0007;
    background: #161a20;
  }
  .bar {
    height: 46px; display: flex; align-items: center; gap: 8px; padding: 0 16px;
    background: #20262c; border-bottom: 1px solid #ffffff14; color: #c9d1d9;
  }
  .dot { width: 11px; height: 11px; border-radius: 50%; background: #ffffff2e; }
  .url {
    flex: 1; margin: 0 14px 0 10px; height: 28px; border-radius: 999px;
    background: #11161b; display: flex; align-items: center; padding: 0 14px;
    font-size: 13px; color: #9aa7b3;
  }
  .bar img { width: 22px; height: 22px; border-radius: 6px; }
  .shot img { display: block; width: 1160px; height: auto; }
  .tag {
    position: absolute; left: 60px; bottom: 34px; display: flex; align-items: center; gap: 10px;
    background: #0b1210cc; border: 1px solid #ffffff26; border-radius: 999px;
    padding: 10px 18px; color: #fff; font-size: 15px; font-weight: 600;
  }
  .on { width: 9px; height: 9px; border-radius: 50%; background: #35c26a; }
</style></head><body>
  <div class="window">
    <div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span>
      <div class="url">x.com/home</div><img src="data:image/png;base64,${icon}" alt=""></div>
    <div class="shot"><img src="data:image/png;base64,${b64('feed.png')}" alt=""></div>
  </div>
  <div class="tag"><span class="on"></span>Zen-Modus an · Nacht</div>
</body></html>`;

    const composeBrowser = async (out) => {
      const page = await context.newPage();
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.setContent(browser, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(output, out), scale: 'css', animations: 'disabled' });
      await page.close();
    };
    await composeBrowser('02-x-mit-zen.png');

    fs.rmSync(raw, { recursive: true, force: true });
    for (const file of fs.readdirSync(output).filter((f) => f.endsWith('.png'))) {
      const stat = fs.statSync(path.join(output, file));
      console.log(`${file} ${(stat.size / 1024).toFixed(0)} KB`);
    }
  } finally {
    await context.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
