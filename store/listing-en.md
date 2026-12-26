# Chrome Web Store – English

## Name

PureFeed

## Short description (max. 132 characters)

A calmer X reading view: magazine column, Zen mode, filters, article view and narration. No own servers.

## Detailed description

PureFeed turns X into a calmer reading space. Instead of a busy timeline with navigation, trends and
promoted cards, you get a clear magazine column with comfortable typography.

**What PureFeed does**

- **Magazine column:** posts sit in a calm, centered column. Font, size, width, paper colour and
  contrast are adjustable.
- **Zen mode:** one click on “Zen” or `Alt` + `Z` hides distractions. The button is green when Zen is
  on and red when it is off.
- **Article view:** loaded threads and the feed can be read as one article, with reading time,
  progress and Markdown export.
- **Narration:** posts can be read aloud with a browser or system voice.
- **Translation:** foreign-language posts can be translated into a selected target language when
  Chrome supports the language pair.
- **Filters:** hide words, ads and numbers. Exceptions for accounts and terms are available.
- **Calmer start:** optionally open X directly in the Following feed.

**How it works**

PureFeed runs locally on `x.com` and `twitter.com`. Settings are stored in `chrome.storage.sync` and
may sync through Chrome with your Google account. There is no PureFeed server, no first-party
analytics and no advertising.

**Limits**

Thread and ad detection use the visible page structure and heuristics. Posts may be missing or
assigned incorrectly. Changes to X can affect features. Article view, reading time and narration only
use posts that are already loaded. Translation depends on Chrome and the language pair.

**Open source**

PureFeed is free software under the GNU GPLv3. The source code and privacy policy are available in
the repository. PureFeed is an independent project and is not affiliated with X.

## Category

Tools

## Language

English (German is also available)

## Links

- Homepage: `https://github.com/Henning-Rhoden/purefeed`
- Support: `https://github.com/Henning-Rhoden/purefeed/issues`
- Privacy: `https://henning-rhoden.github.io/purefeed/privacy.html`

## Screenshots

1. `screenshots/01-lesen.png` – magazine column with Zen button in dark mode
2. `screenshots/02-x-mit-zen.png` – x.com with Zen mode switched on, dark mode
3. `screenshots/03-lesen.png` – reading settings in dark mode
4. `screenshots/04-filter.png` – filters and exceptions in dark mode
5. `screenshots/05-artikel.png` – article view in dark mode

## What's new?

Version 1.2.0: Narration in the feed keeps the display order, the parser finds legacy and current
X structures together, and quoted posts no longer interfere with PureFeed's translation offer. The
observer scans only for relevant changes. Sepia meets WCAG AA with darker text, and a hint at the
contrast slider explains low values. Popup startup and translator cleanup are steadier.
