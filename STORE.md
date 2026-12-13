# Chrome Web Store – Veröffentlichungshinweise

PureFeed 1.0.1 bietet eine ruhige Leseansicht für X mit Typografie, Filtern und Ausnahmen, Artikelansicht für bereits geladene Thread-Beiträge, Markdown-Export sowie optionaler Übersetzung in eine wählbare Zielsprache. PureFeed ist unabhängig von X.

## Zugriff und Datenschutz

Die Extension benötigt Seitenzugriff auf `https://x.com/*` und `https://twitter.com/*`, um Inhalte lokal zu lesen und die Darstellung zu verändern; die benannte Berechtigung ist `storage`. Einstellungen einschließlich Wortfilter und Ausnahmen können über `chrome.storage.sync` mit einem Google-Konto synchronisiert werden. Kein eigener PureFeed-Server und keine eigene Analytik. Übersetzung und Vorlesen verwenden Browser-/Stimmendienste; einige Stimmen können Text an den Anbieter senden. Die vollständige Erklärung steht in `docs/privacy.html` und `PRIVACY.md`; sie wird über GitHub Pages veröffentlicht.

## Version 1.0.1

Fehlerbehebungen und kleinere Verbesserungen. Die ruhige Magazinspalte, der Zen-Button, die Artikelansicht, das Vorlesen, die Übersetzung, die Filter und die Ausnahmen bleiben unverändert.

- Die unsichtbare Navigation nimmt keine Klicks mehr an; eine 16 px breite Kante blendet sie ein.
- Zahlen sind standardmäßig sichtbar; die Zahl der Antworten bleibt auch bei ausgeblendeten Zahlen sichtbar.
- Aktionsleisten bleiben immer sichtbar, auch bei eigenen Beiträgen. Bisher verschwand dort die Grok-Zeile.
- Hat X einen Beitrag schon übersetzt, bietet PureFeed keine zweite Übersetzung an.
- Der Markdown-Export escaped nur, was nötig ist.
- Sortieren, Wortzählen und Sprach-Chunks liegen in einer gemeinsamen Datei.
- Kontrast-Minimum 70 %.

## Vor Veröffentlichung

- Aktuelle Store-Vorgaben für Screenshots, Datenschutz und Assets prüfen. Die Dateien unter `docs/` zeigen aktuelle Chromium-Aufnahmen; Store-Abmessungen und Vorgaben vor Veröffentlichung prüfen.
- `npm run test:all` und `npm run pack` ausführen und die entpackte ZIP in Chrome testen.
- Zusätzlich angemeldet auf echtem X prüfen; die automatisierten Tests verwenden ein Mock-DOM.
- Chrome-Shortcut kann in `chrome://extensions/shortcuts` umgestellt werden; Alt+Z ist nur der Standard.
- Thread- und Anzeigen-Erkennung sind heuristisch und keine Vollständigkeitsgarantie.
- Vollständigen Quellcode entsprechend der GPL und der eigenen Veröffentlichung bereitstellen; Laufzeit-ZIP und Projektquelle sind verschiedene Pakete.
