# PureFeed

### Less noise. More room for good ideas.

PureFeed gives X a calmer reading experience: a focused magazine-style column, comfortable typography, and fewer distractions – right in your browser.

**Version 1.2.0** · Chrome and Edge extension · English & German · GPLv3

[Deutsche Dokumentation](README.md) · [Installation](#installation) · [Privacy](#privacy) · [License](#license)

---

## Version 1.2.0

- **Narration in the feed:** Read-aloud now keeps the display order even for pinned or differently sorted posts.
- **More robust parser:** Legacy and current X article structures are found together. A “Show original” control in a quoted post no longer suppresses PureFeed's translation offer for the main post.
- **Fewer unnecessary scans:** The observer now reacts only to changes in articles, timeline cells, `main` and the primary column.
- **Better readability:** Sepia uses darker text (`#3b2a1a`) and links (`#4a2506`), meeting WCAG AA at the default and full contrast. A hint at the contrast slider explains low values.
- **Steadier popup and cleanup:** Fast edits are no longer overwritten by a late initial read, and translator instances are released on change.
- **Docs:** Release status, maintenance notes and store privacy answers are corrected.

The 1.1.8 changes are listed in [`CHANGELOG.md`](CHANGELOG.md).

From 1.1.7:

- **Zen is off by default:** After installation X stays unchanged. The Zen button at the bottom right turns the reading view on.
- **Colours reach the whole page:** White, sepia and night colour the page evenly, including the page header and the cells. A theme change survives a reload, and contrast works in every theme.
- **Reposts and ads:** The short labels are now found when X puts them in links or paragraphs. The German label “hat repostet” is added.

From 1.1.0:

- **Export and import settings:** In “Filter → Backup” PureFeed saves all settings as a JSON file and loads them again. Unknown values are ignored and numbers are clamped to the valid range.
- **Article and narration in the feed:** Both buttons now appear in the normal feed too. They read the loaded posts in display order.
- **Hide reposts and suggestions:** Two new switches in the filter remove reposted posts and recommendations from the feed.

The 1.0.1 fixes are in [`CHANGELOG.md`](CHANGELOG.md).

## Features since 0.13.0

- Select a target language in Reading; availability depends on Chrome and the language pair.
- Save the displayed, loaded article as a local Markdown snapshot. Images are HTTPS links, not embedded; opening them may contact external servers. Thread matching is heuristic and may be incomplete or incorrect.
- Add comma-separated terms or accounts such as `@account` as word-filter exceptions. Ad filtering remains independent.

## A calmer feed, made yours

| Read                                                                 | Personalize                                                         | Find your focus                                                 |
| -------------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------- |
| Read loaded threads as articles, with reading time and progress.     | Adjust font, size, column width, paper color, and contrast.         | Hide metrics, labeled ads, and posts containing selected words. |
| Listen to posts or optionally translate them into a chosen language. | Choose light, sepia, or night reading themes. Night is the default. | Enable focus dimming and start in the Following feed.           |

Zen is off by default; the button at the bottom right turns it on. Then the night theme is active and focus dimming is off. The interface follows your browser's light or dark color scheme. Many features are enabled initially and can be adjusted individually in the popup. Open settings views stay in sync without overwriting an actively edited field.

## A closer look

These screenshots show the actual extension loaded in Chromium with its German interface. The English interface is also included.

|                            X with Zen mode · dark                            |                         Reading · dark                         |
| :--------------------------------------------------------------------------: | :------------------------------------------------------------: |
| ![PureFeed: X feed with Zen mode switched on, dark mode](docs/zen-night.png) | ![PureFeed reading settings in dark mode](docs/lesen-dark.png) |

|                  Filters · dark                   |                              About PureFeed · dark                               |
| :-----------------------------------------------: | :------------------------------------------------------------------------------: |
| ![PureFeed filter settings](docs/filter-dark.png) | ![PureFeed About dialog with author, license, and features](docs/about-dark.png) |

More views are available in the [`docs/`](docs/) folder.

## Installation

Download and unzip the matching package from [Releases](https://github.com/Henning-Rhoden/purefeed/releases). The extracted folder should directly contain `manifest.json`.

- Chrome: `purefeed-1.2.0-extension.zip`
- Microsoft Edge: `purefeed-1.2.0-edge-extension.zip` (same content, only a different file name)

### Chrome

1. Open `chrome://extensions` in Chrome and enable **Developer mode**.
2. Select **Load unpacked** and choose the extracted folder.
3. Reload X and open PureFeed using its extension icon.

### Microsoft Edge

1. Open `edge://extensions` in Microsoft Edge and enable **Developer mode**.
2. Select **Load unpacked** and choose the extracted folder.
3. Reload X and open PureFeed using its extension icon.

PureFeed is not yet in the Microsoft Edge Add-ons store. The submission files are prepared in [`store/edge/`](store/edge/); until approval, use the unpacked installation.

**Shortcut:** By default, `Alt` + `Z` toggles Zen mode while an X tab is active. You can change it at `chrome://extensions/shortcuts` or in Microsoft Edge at `edge://extensions/shortcuts`. The popup shows the default shortcut, not necessarily your customized binding.

## Privacy

PureFeed has no server or analytics of its own. It needs access to `https://x.com/*` and `https://twitter.com/*` to read and change the page. Its named extension permission is `storage`.

The full policy is available in [docs/privacy.html](docs/privacy.html) and [PRIVACY.md](PRIVACY.md). For Microsoft Edge, see [docs/privacy-edge.html](docs/privacy-edge.html) and [PRIVACY-EDGE.md](PRIVACY-EDGE.md).

- Settings, **including keyword filters and exceptions**, are stored in `chrome.storage.sync` and may sync with your Google or Microsoft account when Chrome or Edge sync is enabled.
- Optional translation uses the Translator API of Chrome or Microsoft Edge. Availability, model downloads, and processing depend on the browser and the language pair.
- Some speech voices may send text to their providers. Post images load from their respective image servers.
- X and browser providers process data under their own terms.

## Good to know

- Thread and ad recognition rely on the visible page structure and heuristics. Posts may be missed or misidentified; changes to X can affect functionality.
- The article view, reading time, and speech include only posts that are already loaded; the article view displays an explicit limitation notice.
- Narration and the article view use only posts that are already loaded: a thread's posts on a status page, the loaded timeline in the feed. New posts appear only when you open it again.
- The backup file holds all settings in plain text, including the word filter and exceptions. Keep it private.
- Reposts and suggestions are recognised by their short label. Interface languages other than German and English are not detected.
- The interface is German and English. Other browser languages see the German interface.
- The contrast slider ranges from 20 % to 100 %. Lower values make the text lighter and can drop contrast below WCAG AA; 100 % shows it in the full text colour. Sepia meets WCAG AA at the default and full contrast.
- Counts are visible by default. The “Metrics” option hides likes, reposts and views; the reply count stays visible.
- Action bars always stay visible. On your own posts only the avatar and the repeated author line are hidden.
- When X already translated a post, PureFeed shows only X's own “Show original” row.
- The Following tab is selected at most once per page lifetime, so a later manual choice is not repeatedly overridden.
- Reading time is an estimate and may be inaccurate for different languages and text formats.
- Scans pause in background tabs and resume when the tab returns. This reduces load but does not replace a live X test.
- Translation into the selected language requires a compatible Chrome version (Translator API, currently about Chrome 138 or newer), a downloaded language pack, and a supported language pair.
- Automated tests use a mock X page; they do not replace a logged-in test against live X.

## For contributors

Requirements: Node.js 20 or newer, npm, and Python 3. `npm run icons` also needs Pillow (`pip install pillow`).

```bash
npm ci
npx playwright install chromium
npm run lint
npm run test:all
npm run pack
```

The build creates a lean extension ZIP in `dist/`. Integration tests load the actual extension in Chromium with a local mock X page. Regression tests cover text changes, thread adjacency, image-only posts, and concurrent settings views. Unit tests also cover filters, word counting and status links. Live X, a complete screen-reader audit, and Chrome 111 have not been verified. Run `node scripts/screenshots.js` to capture fresh screenshots of the real interface. See [`MAINTAINERS.md`](MAINTAINERS.md) for architecture and testing details.

## Author & developer

**Henning Rhoden (Henne)**

## License

PureFeed is free software under the **GNU General Public License, version 3 (GPL-3.0-only)**. The full license text is in [`LICENSE.md`](LICENSE.md). The software is provided without warranty.

---

PureFeed is an independent project and is not affiliated with X.
