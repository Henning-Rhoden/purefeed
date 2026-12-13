# PureFeed

### Weniger Ablenkung. Mehr Raum für gute Gedanken.

PureFeed verwandelt X in eine ruhigere Leseumgebung: eine klare Magazinspalte, angenehme Typografie und weniger visuelles Rauschen – direkt in deinem Browser.

**Version 1.0.0** · Chrome-Erweiterung · Deutsch & Englisch · GPLv3

[English documentation](README.en.md) · [Installation](#installation) · [Datenschutz](#datenschutz) · [Lizenz](#lizenz)

---

## Ein ruhigerer Feed – auf deine Art

| Lesen                                                                         | Gestalten                                                           | Ablenkungen reduzieren                                                        |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Geladene Threads als Artikel lesen, mit Lesezeit und Fortschritt.             | Schrift, Größe, Spaltenbreite, Papierfarbe und Kontrast einstellen. | Kennzahlen, markierte Werbung und Beiträge mit bestimmten Wörtern ausblenden. |
| Beiträge auf Wunsch vorlesen lassen oder in eine wählbare Sprache übersetzen. | Zwischen heller, Sepia- und Nacht-Leseansicht wählen.               | Fokus-Dimming und Start im „Folge ich“-Feed aktivieren.                       |

Die Oberfläche folgt automatisch dem hellen oder dunklen Farbschema deines Browsers. Viele Funktionen sind zunächst aktiviert und lassen sich einzeln im Popup ändern. Änderungen erscheinen auch in bereits geöffneten Einstellungsansichten; eine gerade bearbeitete Eingabe wird dabei nicht überschrieben.

## Version 1.0.0

Der erste öffentliche Release bündelt die ruhige Magazinspalte, den Zen-Button mit Grün/Rot-Zustand, Glas-Pillen, Artikelansicht, Vorlesen, Übersetzung, Filter und Ausnahmen. Popup und Optionsseite sind gleich breit und zentriert. Details stehen im [`CHANGELOG.md`](CHANGELOG.md).

## Änderungen in 0.15.4

Popup und Optionsseite sind jetzt beide **420 px** breit. Der Inhalt bleibt mit 20 px Rand zentriert; die Optionsseite steht im Browserfenster mittig. Das Popup-Fenster selbst setzt Chrome unter das Erweiterungssymbol.

## Änderungen in 0.15.3

Der Zen-Button zeigt seinen Zustand jetzt mit Farbe: **grün** bei aktivem Zen, **rot** bei aus. Form, Glas-Effekt und Position bleiben gleich. Der Zustand steht weiterhin in `aria-pressed`.

## Änderungen in 0.15.2

„Vorlesen“ und „Als Artikel lesen“ sitzen jetzt oberhalb von X' Chat- und Grok-Buttons. „Zen“ bleibt direkt darunter. So sind alle drei Bedienelemente sichtbar. Der Glas-Pillen-Stil bleibt unverändert.

## Änderungen in 0.15.1

Die Bedienelemente auf der Seite nutzen einen Glas-Look mit vollständig runden Pillen. Eine feine Linie, ein weicher Schatten und ein leichter Weichzeichner heben sie vom Inhalt ab. Zen zeigt den aktiven Zustand in der Akzentfarbe. Auch die Buttons im Artikel nutzen dieselbe Form. Positionen und Verhalten bleiben gleich.

## Änderungen in 0.15.0

Ein sichtbarer „Zen“-Button unten rechts schaltet den Zen-Modus ein und aus. Er bleibt auch bei ausgeschaltetem Zen sichtbar; die übrigen Bedienelemente erscheinen erst mit aktivem Zen. Der Button zeigt seinen Zustand über `aria-pressed`, hat den Tooltip „Alt+Z“ und nutzt denselben Speicher wie Popup und Tastenkürzel. Der Shortcut bleibt verfügbar.

## Änderungen in 0.14.1

PureFeed unterstützt die aktuelle X-Oberfläche ohne `data-testid`-Attribute. Die Lesespalte wird zentriert, Navigation und rechte Spalte werden ausgeblendet, und Beitragstexte nutzen die gewählte Schrift. Auch von X automatisch übersetzte Beiträge ohne `lang`-Attribut werden erkannt. Threads werden über die neue Listenstruktur verbunden, Avatare und Aktionsleisten eigener Beiträge ausgeblendet und Zahlen in der Aktionsleiste versteckt. Der Start im „Folge ich“-Feed wird wiederholt, bis die Auswahl hält.

## Änderungen in 0.14.0

Der Inhaltsteil ist jetzt in klare Module geteilt: gemeinsame Helfer, Worker-Anbindung, Übersetzung, Filter, Oberfläche und Artikelansicht. Scans pausieren in Hintergrund-Tabs und laufen beim Zurückkehren weiter. Jeder Beitrag wird pro Scan nur einmal gelesen. Das Wortzählen ist schneller, der Übersetzer-Cache wird bei Seitenwechsel geleert und die Sprachausgabe nutzt nur gültige Sprachcodes. Die Filter-Helfer sind zentralisiert und mit Unit-Tests abgedeckt. ESLint und Prettier gehören jetzt zum Projekt.

## Funktionen seit 0.13.0

- **Zielsprache:** In „Lesen“ Deutsch, Englisch, Spanisch, Französisch, Italienisch, Portugiesisch, Japanisch oder Koreanisch auswählen. Die tatsächliche Verfügbarkeit hängt von Chrome und dem Sprachpaar ab.
- **Artikel speichern:** In der geöffneten Artikelansicht „Als Markdown speichern“ wählen. Exportiert wird eine lokale Momentaufnahme der angezeigten, bereits geladenen Beiträge. Bilder werden als HTTPS-Links eingebunden, nicht mitgespeichert; beim Öffnen können externe Server kontaktiert werden. Die Thread-Zuordnung ist heuristisch und möglicherweise unvollständig oder fehlerhaft.
- **Wortfilter-Ausnahmen:** Unter „Filter“ Begriffe oder Konten wie `@konto` kommagetrennt eintragen. Passende Beiträge umgehen nur den Wortfilter; der Anzeigenfilter bleibt unabhängig aktiv.

## Einblick

Die folgenden Aufnahmen zeigen die tatsächlich geladene Erweiterung mit deutscher Benutzeroberfläche in Chromium.

|                                     Aussehen · hell                                      |                            Lesen · dunkel                             |
| :--------------------------------------------------------------------------------------: | :-------------------------------------------------------------------: |
| ![PureFeed: Einstellungen für die Leseansicht im hellen Design](docs/aussehen-light.png) | ![PureFeed: Leseeinstellungen im dunklen Design](docs/lesen-dark.png) |

|                    Filter · dunkel                     |                               Über PureFeed · hell                               |
| :----------------------------------------------------: | :------------------------------------------------------------------------------: |
| ![PureFeed: Filtereinstellungen](docs/filter-dark.png) | ![PureFeed: About-Dialog mit Autor, Lizenz und Funktionen](docs/about-light.png) |

Weitere Ansichten findest du im Ordner [`docs/`](docs/).

## Installation

1. Das Erweiterungs-ZIP entpacken. Im entpackten Ordner muss `manifest.json` direkt sichtbar sein.
2. In Chrome `chrome://extensions` öffnen und den **Entwicklermodus** aktivieren.
3. **Entpackte Erweiterung laden** auswählen und den entpackten Ordner öffnen.
4. X neu laden und PureFeed über das Erweiterungssymbol öffnen.

**Shortcut:** Standardmäßig schaltet `Alt` + `Z` den Zen-Modus im aktiven X-Tab um. Die Belegung kann unter `chrome://extensions/shortcuts` geändert werden. Das Popup zeigt den Standard, nicht zwingend deine persönliche Belegung.

## Datenschutz

PureFeed betreibt keinen eigenen Server und verwendet keine eigene Analytik. Um die Darstellung zu verändern, benötigt die Erweiterung Zugriff auf Seiten unter `https://x.com/*` und `https://twitter.com/*`. Als benannte Berechtigung wird `storage` verwendet.

Die vollständige Erklärung steht in [docs/privacy.html](docs/privacy.html) und [PRIVACY.md](PRIVACY.md).

- Einstellungen **einschließlich Wortfilter- und Ausnahmeliste** liegen in `chrome.storage.sync` und können bei aktivierter Chrome-Synchronisierung mit deinem Google-Konto abgeglichen werden.
- Die optionale Übersetzung nutzt Chromes Translator-API. Verfügbarkeit, Modell-Download und Verarbeitung hängen von Chrome und dem Sprachpaar ab.
- Manche Vorlesestimmen können Text an den jeweiligen Anbieter übertragen. Beitragsbilder werden von ihren jeweiligen Bildservern geladen.
- X und Browseranbieter verarbeiten Daten nach ihren eigenen Bedingungen.

## Wissenswertes & Grenzen

- Die Thread- und Anzeigenerkennung beruht auf der sichtbaren Seitenstruktur und Heuristiken. Beiträge können fehlen oder falsch zugeordnet werden; Änderungen an X können Funktionen beeinträchtigen.
- Artikelansicht, Lesezeit und Vorlesen berücksichtigen nur bereits geladene Beiträge. Die Artikelansicht weist auf die mögliche Unvollständigkeit ausdrücklich hin.
- Der Start im „Folge ich“-Feed wird pro Seitenlebensdauer einmal versucht; eine spätere bewusste Auswahl wird nicht bei jedem Scan überschrieben.
- Lesezeit ist eine grobe Wortzählung und kann für unterschiedliche Sprachen und Textformen ungenau sein.
- Scans pausieren in Hintergrund-Tabs und laufen beim Zurückkehren weiter. Das senkt die Last, ersetzt aber keinen Live-Test auf X.
- Die Übersetzung in die gewählte Zielsprache benötigt eine kompatible Chrome-Version, die verfügbare Translator-API und ein unterstütztes Sprachpaar.
- Die automatisierten Tests verwenden ein Mock-X. Ein angemeldeter Test auf dem aktuellen Live-X ist damit nicht ersetzt.

## Für Mitwirkende

Voraussetzungen: Node.js 20 oder neuer, npm und Python 3.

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
