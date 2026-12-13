# PureFeed

### Less noise. More room for good ideas.

PureFeed gives X a calmer reading experience: a focused magazine-style column, comfortable typography, and fewer distractions – right in your browser.

**Version 1.0.0** · Chrome extension · English & German · GPLv3

[Deutsche Dokumentation](README.md) · [Installation](#installation) · [Privacy](#privacy) · [License](#license)

---

## Version 1.0.0

The first public release combines the calm magazine column, the Zen button with green/red state, glass pills, article view, narration, translation, filters and exceptions. Popup and options page share one width and stay centered. See [`CHANGELOG.md`](CHANGELOG.md) for details.

## Changes in 0.15.4

Popup and options page are now both **420 px** wide. The content stays centered with 20 px margins; the options page is centered in the browser window. Chrome places the popup window itself under the extension icon.

## Changes in 0.15.3

The Zen button now shows its state with color: **green** when Zen is on, **red** when off. Shape, glass effect and position stay the same. The state is still in `aria-pressed`.

## Changes in 0.15.2

“Narration” and “Read as article” now sit above X's Chat and Grok buttons. “Zen” stays directly below them. All three controls are visible. The glass pill style is unchanged.

## Changes in 0.15.1

The on-page controls use a glass look with fully rounded pills. A fine border, a soft shadow and a light blur separate them from the content. Zen shows its active state in the accent color. The article buttons use the same shape. Positions and behavior stay the same.

## Changes in 0.15.0

A visible “Zen” button at the bottom right turns Zen mode on and off. It stays visible when Zen is off; the other controls appear only with Zen on. The button shows its state with `aria-pressed`, has the tooltip “Alt+Z”, and uses the same storage as the popup and the shortcut. The shortcut stays available.

## Changes in 0.14.1

PureFeed supports the current X interface without `data-testid` attributes. The reading column is centered, navigation and the right column are hidden, and post text uses the selected font. Posts that X translated automatically without a `lang` attribute are recognized too. Threads use the new list structure, avatars and action bars of own posts are hidden, and action-bar counts are suppressed. The Following start retries until the selection sticks.

## Changes in 0.14.0

The content script is now split into clear modules: shared helpers, worker bridge, translation, filters, interface and article reader. Scans pause in background tabs and resume when the tab returns. Each post is read only once per scan. Word counting is faster, the translator cache is cleared on navigation, and narration uses only valid language codes. Filter helpers are centralized and covered by unit tests. ESLint and Prettier are now part of the project.

## Features since 0.13.0

- Select a target language in Reading; availability depends on Chrome and the language pair.
- Save the displayed, loaded article as a local Markdown snapshot. Images are HTTPS links, not embedded; opening them may contact external servers. Thread matching is heuristic and may be incomplete or incorrect.
- Add comma-separated terms or accounts such as `@account` as word-filter exceptions. Ad filtering remains independent.

## A calmer feed, made yours

| Read                                                                 | Personalize                                                 | Find your focus                                                 |
| -------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------- |
| Read loaded threads as articles, with reading time and progress.     | Adjust font, size, column width, paper color, and contrast. | Hide metrics, labeled ads, and posts containing selected words. |
| Listen to posts or optionally translate them into a chosen language. | Choose light, sepia, or night reading themes.               | Enable focus dimming and start in the Following feed.           |

The interface follows your browser's light or dark color scheme. Many features are enabled initially and can be adjusted individually in the popup. Open settings views stay in sync without overwriting an actively edited field.

## A closer look

These screenshots show the actual extension loaded in Chromium with its German interface. The English interface is also included.

|                           Appearance · light                           |                         Reading · dark                         |
| :--------------------------------------------------------------------: | :------------------------------------------------------------: |
| ![PureFeed appearance settings in light mode](docs/aussehen-light.png) | ![PureFeed reading settings in dark mode](docs/lesen-dark.png) |

|                  Filters · dark                   |                              About PureFeed · light                               |
| :-----------------------------------------------: | :-------------------------------------------------------------------------------: |
| ![PureFeed filter settings](docs/filter-dark.png) | ![PureFeed About dialog with author, license, and features](docs/about-light.png) |

More views are available in the [`docs/`](docs/) folder.

## Installation

1. Unzip the extension package. The extracted folder should directly contain `manifest.json`.
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Select **Load unpacked** and choose the extracted folder.
4. Reload X and open PureFeed using its extension icon.

**Shortcut:** By default, `Alt` + `Z` toggles Zen mode while an X tab is active. You can change it at `chrome://extensions/shortcuts`. The popup shows the default shortcut, not necessarily your customized binding.

## Privacy

PureFeed has no server or analytics of its own. It needs access to `https://x.com/*` and `https://twitter.com/*` to read and change the page. Its named extension permission is `storage`.

The full policy is available in [docs/privacy.html](docs/privacy.html) and [PRIVACY.md](PRIVACY.md).

- Settings, **including keyword filters and exceptions**, are stored in `chrome.storage.sync` and may sync with your Google account when Chrome sync is enabled.
- Optional translation uses Chrome's Translator API. Availability, model downloads, and processing depend on Chrome and the language pair.
- Some speech voices may send text to their providers. Post images load from their respective image servers.
- X and browser providers process data under their own terms.

## Good to know

- Thread and ad recognition rely on the visible page structure and heuristics. Posts may be missed or misidentified; changes to X can affect functionality.
- The article view, reading time, and speech include only posts that are already loaded; the article view displays an explicit limitation notice.
- The Following tab is selected at most once per page lifetime, so a later manual choice is not repeatedly overridden.
- Reading time is an estimate and may be inaccurate for different languages and text formats.
- Scans pause in background tabs and resume when the tab returns. This reduces load but does not replace a live X test.
- Translation into the selected language requires a compatible Chrome version, the Translator API, and a supported language pair.
- Automated tests use a mock X page; they do not replace a logged-in test against live X.

## For contributors

Requirements: Node.js 20 or newer, npm, and Python 3.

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
