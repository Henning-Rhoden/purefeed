# PureFeed

### Weniger Ablenkung. Mehr Raum für gute Gedanken.

PureFeed verwandelt X in eine ruhigere Leseumgebung: eine klare Magazinspalte, angenehme Typografie und weniger visuelles Rauschen – direkt in deinem Browser.

**Version 1.2.0** · Chrome- und Edge-Erweiterung · Deutsch & Englisch · GPLv3

> ### ⬇ [PureFeed herunterladen](https://github.com/Henning-Rhoden/purefeed/releases/latest) · [Installation](#installation)
>
> Noch nicht im Chrome Web Store oder Microsoft Edge Add-ons Store. ZIP entpacken,
> in Chrome oder Microsoft Edge den Entwicklermodus einschalten und den Ordner mit
> `manifest.json` laden.

[English documentation](README.en.md) · [Installation](#installation) · [Datenschutz](#datenschutz) · [Lizenz](#lizenz)

---

## Ein ruhigerer Feed – auf deine Art

| Lesen                                                                         | Gestalten                                                                 | Ablenkungen reduzieren                                                        |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Geladene Threads als Artikel lesen, mit Lesezeit und Fortschritt.             | Schrift, Größe, Spaltenbreite, Papierfarbe und Kontrast einstellen.       | Kennzahlen, markierte Werbung und Beiträge mit bestimmten Wörtern ausblenden. |
| Beiträge auf Wunsch vorlesen lassen oder in eine wählbare Sprache übersetzen. | Zwischen heller, Sepia- und Nacht-Leseansicht wählen. Standard ist Nacht. | Fokus-Dimming und Start im „Folge ich“-Feed aktivieren.                       |

Zen ist standardmäßig aus; der Knopf unten rechts schaltet es ein. Danach ist das Nacht-Design aktiv, und Fokus-Dimming ist aus. Die Oberfläche des Popups folgt automatisch dem hellen oder dunklen Farbschema deines Browsers. Viele Funktionen sind zunächst aktiviert und lassen sich einzeln im Popup ändern. Änderungen erscheinen auch in bereits geöffneten Einstellungsansichten; eine gerade bearbeitete Eingabe wird dabei nicht überschrieben.

## Version 1.2.0

- **Vorlesen im Feed:** Die Sprachausgabe folgt jetzt auch bei angepinnten oder anders sortierten Beiträgen der Anzeigereihenfolge.
- **Robusterer Parser:** Alte und neue X-Artikelstrukturen werden gemeinsam erkannt. Ein „Original zeigen“ in einem zitierten Beitrag unterdrückt die PureFeed-Übersetzung des Hauptbeitrags nicht mehr.
- **Weniger unnötige Scans:** Der Beobachter reagiert nur noch auf Änderungen an Artikeln, Timeline-Zellen, `main` und der Hauptspalte.
- **Bessere Lesbarkeit:** Sepia nutzt dunkleren Text (`#3b2a1a`) und dunklere Links (`#4a2506`) und erreicht damit WCAG AA bei Standard und vollem Kontrast. Ein Hinweis am Kontrastregler erklärt niedrige Werte.
- **Stabileres Popup und Aufräumen:** Schnelle Eingaben werden nicht mehr von einem verspäteten Startwert überschrieben; Übersetzer-Instanzen werden beim Wechsel freigegeben.
- **Doku:** Release-Status, Wartungshinweise und Store-Datenschutzantworten sind korrigiert.

Die Änderungen aus 1.1.8 stehen im [`CHANGELOG.md`](CHANGELOG.md).

Aus 1.1.7:

- **Zen ist standardmäßig aus:** Nach der Installation bleibt X zunächst unverändert. Der Zen-Knopf unten rechts schaltet die Leseansicht ein.
- **Farben greifen überall:** Weiß, Sepia und Nacht färben die ganze Seite einfarbig, auch Seitenkopf und Zellen. Der Themenwechsel bleibt nach dem Neuladen erhalten, und der Kontrast wirkt in jedem Thema.
- **Reposts und Anzeigen:** Die kurzen Beschriftungen werden jetzt auch erkannt, wenn X sie in Links oder Absätze setzt. Die deutsche Form „hat repostet“ ist ergänzt.

Aus 1.1.0:

- **Einstellungen sichern und laden:** Unter „Filter → Sicherung“ speichert PureFeed alle Einstellungen als JSON-Datei und lädt sie wieder. Unbekannte Werte werden ignoriert, Zahlen auf den gültigen Bereich begrenzt.
- **Artikel und Vorlesen im Feed:** Beide Schaltflächen erscheinen jetzt auch im normalen Feed. Gelesen wird in Anzeigereihenfolge; es zählen nur die bereits geladenen Beiträge.
- **Reposts und Vorschläge ausblenden:** Zwei neue Schalter im Filter entfernen erneut geteilte Beiträge und Empfehlungen aus dem Feed.

Die Korrekturen aus 1.0.1 stehen im [`CHANGELOG.md`](CHANGELOG.md).

## Funktionen seit 0.13.0

- **Zielsprache:** In „Lesen“ Deutsch, Englisch, Spanisch, Französisch, Italienisch, Portugiesisch, Japanisch oder Koreanisch auswählen. Die tatsächliche Verfügbarkeit hängt vom Browser und dem Sprachpaar ab.
- **Artikel speichern:** In der geöffneten Artikelansicht „Als Markdown speichern“ wählen. Exportiert wird eine lokale Momentaufnahme der angezeigten, bereits geladenen Beiträge. Bilder werden als HTTPS-Links eingebunden, nicht mitgespeichert; beim Öffnen können externe Server kontaktiert werden. Die Thread-Zuordnung ist heuristisch und möglicherweise unvollständig oder fehlerhaft.
- **Wortfilter-Ausnahmen:** Unter „Filter“ Begriffe oder Konten wie `@konto` kommagetrennt eintragen. Passende Beiträge umgehen nur den Wortfilter; der Anzeigenfilter bleibt unabhängig aktiv.

## Einblick

Die folgenden Aufnahmen zeigen die tatsächlich geladene Erweiterung mit deutscher Benutzeroberfläche in Chromium.

|                                  X mit Zen-Modus · dunkel                                   |                            Lesen · dunkel                             |
| :-----------------------------------------------------------------------------------------: | :-------------------------------------------------------------------: |
| ![PureFeed: Feed auf X mit eingeschaltetem Zen-Modus im dunklen Design](docs/zen-night.png) | ![PureFeed: Leseeinstellungen im dunklen Design](docs/lesen-dark.png) |

|                    Filter · dunkel                     |                             Über PureFeed · dunkel                              |
| :----------------------------------------------------: | :-----------------------------------------------------------------------------: |
| ![PureFeed: Filtereinstellungen](docs/filter-dark.png) | ![PureFeed: About-Dialog mit Autor, Lizenz und Funktionen](docs/about-dark.png) |

Weitere Ansichten findest du im Ordner [`docs/`](docs/).

## Installation

Passendes Erweiterungs-ZIP von [Releases](https://github.com/Henning-Rhoden/purefeed/releases) herunterladen und entpacken. Im entpackten Ordner muss `manifest.json` direkt sichtbar sein.

- Chrome: `purefeed-1.2.0-extension.zip`
- Microsoft Edge: `purefeed-1.2.0-edge-extension.zip` (gleicher Inhalt, nur anderer Dateiname)

### Chrome

1. `chrome://extensions` öffnen und den **Entwicklermodus** aktivieren.
2. **Entpackte Erweiterung laden** auswählen und den entpackten Ordner öffnen.
3. X neu laden und PureFeed über das Erweiterungssymbol öffnen.

### Microsoft Edge

1. `edge://extensions` öffnen und den **Entwicklermodus** einschalten.
2. **Entpackte Erweiterung laden** auswählen und den entpackten Ordner öffnen.
3. X neu laden und PureFeed über das Erweiterungssymbol öffnen.

PureFeed ist noch nicht im Microsoft Edge Add-ons Store. Die Einreichung ist unter [`store/edge/`](store/edge/) vorbereitet; bis zur Freigabe gilt die Installation über den entpackten Ordner.

**Shortcut:** Standardmäßig schaltet `Alt` + `Z` den Zen-Modus im aktiven X-Tab um. Die Belegung kann unter `chrome://extensions/shortcuts` oder in Microsoft Edge unter `edge://extensions/shortcuts` geändert werden. Das Popup zeigt den Standard, nicht zwingend deine persönliche Belegung.

## Datenschutz

PureFeed betreibt keinen eigenen Server und verwendet keine eigene Analytik. Um die Darstellung zu verändern, benötigt die Erweiterung Zugriff auf Seiten unter `https://x.com/*` und `https://twitter.com/*`. Als benannte Berechtigung wird `storage` verwendet.

Die vollständige Erklärung steht in [docs/privacy.html](docs/privacy.html) und [PRIVACY.md](PRIVACY.md). Für Microsoft Edge gibt es die Fassung [docs/privacy-edge.html](docs/privacy-edge.html) und [PRIVACY-EDGE.md](PRIVACY-EDGE.md).

- Einstellungen **einschließlich Wortfilter- und Ausnahmeliste** liegen in `chrome.storage.sync` und können bei aktivierter Chrome- oder Edge-Synchronisierung mit deinem Google- bzw. Microsoft-Konto abgeglichen werden.
- Die optionale Übersetzung nutzt die Translator-API von Chrome oder Microsoft Edge. Verfügbarkeit, Modell-Download und Verarbeitung hängen vom Browser und dem Sprachpaar ab.
- Manche Vorlesestimmen können Text an den jeweiligen Anbieter übertragen. Beitragsbilder werden von ihren jeweiligen Bildservern geladen.
- X und Browseranbieter verarbeiten Daten nach ihren eigenen Bedingungen.

## Wissenswertes & Grenzen

- Die Thread- und Anzeigenerkennung beruht auf der sichtbaren Seitenstruktur und Heuristiken. Beiträge können fehlen oder falsch zugeordnet werden; Änderungen an X können Funktionen beeinträchtigen.
- Artikelansicht, Lesezeit und Vorlesen berücksichtigen nur bereits geladene Beiträge. Die Artikelansicht weist auf die mögliche Unvollständigkeit ausdrücklich hin.
- Vorlesen und Artikelansicht nutzen nur bereits geladene Beiträge: in einem Thread dessen Beiträge, im Feed die geladene Timeline. Neue Beiträge erscheinen erst beim nächsten Öffnen.
- Die Sicherungsdatei enthält alle Einstellungen im Klartext, auch Wortfilter und Ausnahmen. Sie gehört nicht in fremde Hände.
- Reposts und Vorschläge werden an ihrer kurzen Beschriftung erkannt. Andere Oberflächensprachen als Deutsch und Englisch werden nicht erkannt.
- Die Oberfläche gibt es auf Deutsch und Englisch. Andere Browsersprachen sehen die deutsche Oberfläche.
- Der Kontrastregler reicht von 20 % bis 100 %. Niedrige Werte machen den Text heller und können den Kontrast unter WCAG AA senken; 100 % zeigt ihn in der vollen Textfarbe. Sepia erfüllt WCAG AA bei Standard und vollem Kontrast.
- Zahlen sind standardmäßig sichtbar. Die Option „Zahlen“ blendet Likes, Reposts und Aufrufe aus; die Zahl der Antworten bleibt sichtbar.
- Aktionsleisten bleiben immer sichtbar. Bei eigenen Beiträgen verschwinden nur Avatar und doppelte Autorenzeile.
- Hat X einen Beitrag bereits übersetzt, zeigt PureFeed nur noch X' eigene Zeile „Original zeigen“.
- Der Start im „Folge ich“-Feed wird pro Seitenlebensdauer einmal versucht; eine spätere bewusste Auswahl wird nicht bei jedem Scan überschrieben.
- Lesezeit ist eine grobe Wortzählung und kann für unterschiedliche Sprachen und Textformen ungenau sein.
- Scans pausieren in Hintergrund-Tabs und laufen beim Zurückkehren weiter. Das senkt die Last, ersetzt aber keinen Live-Test auf X.
- Die Übersetzung in die gewählte Zielsprache benötigt eine kompatible Chrome-Version (Translator-API, derzeit etwa ab Chrome 138), ein geladenes Sprachpaket und ein unterstütztes Sprachpaar.
- Die automatisierten Tests verwenden ein Mock-X. Ein angemeldeter Test auf dem aktuellen Live-X ist damit nicht ersetzt.

## Für Mitwirkende

Voraussetzungen: Node.js 20 oder neuer, npm und Python 3. Für `npm run icons` zusätzlich Pillow (`pip install pillow`).

```bash
npm ci
npx playwright install chromium
npm run lint
npm run test:all
npm run pack
```

Der Build erzeugt ein schlankes Erweiterungs-ZIP unter `dist/`. Die vollständige Release-Anleitung steht in [`RELEASE.md`](RELEASE.md). Der Integrationstest lädt die echte Erweiterung in Chromium und ersetzt die X-Seite durch eine lokale Test-Fixture. Regressionstests decken unter anderem Textänderungen, Thread-Nachbarschaft, Bildbeiträge und gleichzeitige Einstellungsansichten ab. Unit-Tests prüfen zusätzlich Filter, Wortzählen und Status-Links. Ein Live-X-Test, vollständiger Screenreader-Test und ein Test mit Chrome 111 bleiben offen. Neue Screenshots der echten Oberfläche können mit `node scripts/screenshots.js` erstellt werden. Details zu Architektur und Tests stehen in [`MAINTAINERS.md`](MAINTAINERS.md).

## Autor & Entwickler

**Henning Rhoden (Henne)**

## Lizenz

PureFeed ist freie Software unter der **GNU General Public License, Version 3 (GPL-3.0-only)**. Der vollständige Lizenztext steht in [`LICENSE.md`](LICENSE.md). Die Software wird ohne Gewährleistung bereitgestellt.

---

PureFeed ist ein unabhängiges Projekt und steht in keiner Verbindung zu X.
