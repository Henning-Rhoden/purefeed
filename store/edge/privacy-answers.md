# Privacy-Tab im Partner Center – empfohlene Antworten (Microsoft Edge)

Diese Datei ist eine Vorlage. Prüfe jede Angabe vor dem Absenden.

## Single purpose description

> PureFeed makes X easier to read by providing a calm magazine layout, Zen mode, filters, an article
> view, narration and translation.

## Permission justification

- `storage`: saves the extension settings (Zen mode, typography, contrast, filters, exceptions,
  target language and switches) and syncs them through Microsoft Edge if sync is enabled.
- Host permissions `https://x.com/*` and `https://twitter.com/*`: reads and restyles the visible X
  page to detect posts, apply filters, build threads and fill article view and narration. No other
  websites are read.
- Web-accessible resources `thread-worker.js` and `worker-core.js`: run local sorting and word
  counting for X pages only; no external code is loaded.
- `commands`: provides the `toggle-zen` shortcut (`Alt` + `Z`); no additional permission is needed.

Detailed wording: [`permissions.md`](permissions.md).

## Are you using remote code?

**No.** All JavaScript files are included in the package. There is no `eval` and no dynamic code
execution.

## Data usage

| Data type                           | Answer  | Note                                                                                                                                            |
| ----------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Website content                     | **Yes** | Read locally to change the layout, apply filters, build threads and create the article view. Not sent to the developer, not stored permanently. |
| Personally identifiable information | **No**  | Not collected by the developer.                                                                                                                 |
| Authentication information          | **No**  | No passwords, cookies or tokens are read or stored.                                                                                             |
| Personal communications             | **No**  | Posts are processed locally and are not sent to the developer.                                                                                  |
| Financial information               | **No**  | –                                                                                                                                               |
| Health information                  | **No**  | –                                                                                                                                               |
| Location                            | **No**  | –                                                                                                                                               |
| Browsing history                    | **No**  | No history is stored by the developer.                                                                                                          |
| User activity                       | **No**  | Settings are not activity profiles.                                                                                                             |

## Data usage certifications

- Data is **not sold**.
- Data is **not used for advertising** or profiling.
- Data is **not used for creditworthiness**.
- There is **no human access** to content by the developer.

## Privacy policy URL

`https://henning-rhoden.github.io/purefeed/privacy-edge.html`

Die Seite liegt unter `docs/privacy-edge.html`, wird über GitHub Pages im PureFeed-Repo veröffentlicht und muss vor dem Absenden erreichbar sein (`npm run privacy:sync` prüft die Dateien).

## Availability, properties and listing

- Availability: **Public**
- Markets: **All markets**
- Category: **Productivity**
- Website: `https://github.com/Henning-Rhoden/purefeed`
- Support contact: `rhodenhenning@gmail.com`
- Mature content: **No**
- Languages: **German (de), English (en)**
- Price: **Free**

## Note on translation and narration

Die Datenschutzerklärung nennt die Übersetzung von Microsoft Edge, Stimmen von Microsoft Edge oder
dem System und X-Bildserver. Diese Dienste können je nach Einstellung und Anbieter Daten verarbeiten.
PureFeed sendet keine Seiteninhalte an einen eigenen Server.
