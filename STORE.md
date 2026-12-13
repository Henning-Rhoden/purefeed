# Chrome Web Store – Veröffentlichungshinweise

PureFeed 1.0.0 bietet eine ruhige Leseansicht für X mit Typografie, Filtern und Ausnahmen, Artikelansicht für bereits geladene Thread-Beiträge, Markdown-Export sowie optionaler Übersetzung in eine wählbare Zielsprache. PureFeed ist unabhängig von X.

## Zugriff und Datenschutz

Die Extension benötigt Seitenzugriff auf `https://x.com/*` und `https://twitter.com/*`, um Inhalte lokal zu lesen und die Darstellung zu verändern; die benannte Berechtigung ist `storage`. Einstellungen einschließlich Wortfilter und Ausnahmen können über `chrome.storage.sync` mit einem Google-Konto synchronisiert werden. Kein eigener PureFeed-Server und keine eigene Analytik. Übersetzung und Vorlesen verwenden Browser-/Stimmendienste; einige Stimmen können Text an den Anbieter senden. Die vollständige Erklärung steht in `docs/privacy.html` und `PRIVACY.md`; sie wird über GitHub Pages veröffentlicht.

## Version 1.0.0

Erster öffentlicher Release. Enthält die ruhige Magazinspalte, Zen-Button, Glas-Pillen, Artikelansicht, Vorlesen, Übersetzung, Filter und Ausnahmen. Popup und Optionsseite sind 420 px breit und zentriert.

## Änderungen in 0.15.4

Popup und Optionsseite sind gleich breit (420 px) und zentriert. Der Inhalt behält 20 px Rand.

## Änderungen in 0.15.3

Der Zen-Button ist grün bei aktivem Zen und rot bei aus. Form, Glas-Effekt und Position bleiben gleich.

## Änderungen in 0.15.2

„Vorlesen“ und „Als Artikel lesen“ sitzen jetzt oberhalb von X' Chat- und Grok-Buttons. „Zen“ bleibt darunter. Der Glas-Pillen-Stil bleibt gleich.

## Änderungen in 0.15.1

Die Bedienelemente auf der Seite haben jetzt einen Glas-Look mit runden Pillen, feiner Linie und weichem Schatten. Zen zeigt den aktiven Zustand in der Akzentfarbe. Positionen und Verhalten bleiben gleich.

## Änderungen in 0.15.0

Ein sichtbarer „Zen“-Button unten rechts schaltet den Zen-Modus ein und aus. Er bleibt auch bei ausgeschaltetem Zen sichtbar. Popup, Shortcut und Button nutzen denselben Speicher; der Button zeigt seinen Zustand über `aria-pressed`.

## Änderungen in 0.14.1

Anpassung an die aktuelle X-Oberfläche ohne `data-testid`: zentrierte Lesespalte, neue Text-, Avatar- und Aktionsleisten-Selektoren, Erkennung automatisch übersetzter Beiträge und ein wiederholter Start im „Folge ich“-Feed. Neue Mock-Tests decken diese Struktur ab.

## Änderungen in 0.14.0

Der Inhaltsteil ist in Module geteilt. Scans pausieren in Hintergrund-Tabs, das Wortzählen ist schneller und der Übersetzer-Cache wird bei Seitenwechsel geleert. ESLint und Prettier sind Teil des Projekts; die Doku nennt die neue Modulstruktur.

## Vor Veröffentlichung

- Aktuelle Store-Vorgaben für Screenshots, Datenschutz und Assets prüfen. Die Dateien unter `docs/` zeigen aktuelle Chromium-Aufnahmen; Store-Abmessungen und Vorgaben vor Veröffentlichung prüfen.
- `npm run test:all` und `npm run pack` ausführen und die entpackte ZIP in Chrome testen.
- Zusätzlich angemeldet auf echtem X prüfen; die automatisierten Tests verwenden ein Mock-DOM.
- Chrome-Shortcut kann in `chrome://extensions/shortcuts` umgestellt werden; Alt+Z ist nur der Standard.
- Thread- und Anzeigen-Erkennung sind heuristisch und keine Vollständigkeitsgarantie.
- Vollständigen Quellcode entsprechend der GPL und der eigenen Veröffentlichung bereitstellen; Laufzeit-ZIP und Projektquelle sind verschiedene Pakete.
