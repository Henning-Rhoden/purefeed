# Chrome Web Store – Veröffentlichungshinweise

PureFeed 1.2.0 bietet eine ruhige Leseansicht für X mit Typografie, Filtern und Ausnahmen, Artikelansicht für bereits geladene Thread-Beiträge, Markdown-Export sowie optionaler Übersetzung in eine wählbare Zielsprache. PureFeed ist unabhängig von X.

## Zugriff und Datenschutz

Die Extension benötigt Seitenzugriff auf `https://x.com/*` und `https://twitter.com/*`, um Inhalte lokal zu lesen und die Darstellung zu verändern; die benannte Berechtigung ist `storage`. Einstellungen einschließlich Wortfilter und Ausnahmen können über `chrome.storage.sync` mit einem Google-Konto synchronisiert werden. Kein eigener PureFeed-Server und keine eigene Analytik. Übersetzung und Vorlesen verwenden Browser-/Stimmendienste; einige Stimmen können Text an den Anbieter senden. Die vollständige Erklärung steht in `docs/privacy.html` und `PRIVACY.md`; sie wird über GitHub Pages veröffentlicht.

## Version 1.2.0

- Vorlesen im Feed hält auch bei angepinnten oder anders sortierten Beiträgen die Anzeigereihenfolge.
- Parser erkennt alte und neue Artikelstrukturen gemeinsam; Übersetzungs-Umschalter in zitierten Beiträgen stören die eigene Übersetzung nicht mehr.
- MutationObserver scannt nur bei Änderungen an Artikeln, Timeline-Zellen, `main` oder Hauptspalte.
- Sepia-Kontrast verbessert (WCAG AA bei Standard und vollem Kontrast) und Hinweis am Kontrastregler.
- Schnelle Popup-Eingaben werden nicht vom initialen Laden überschrieben; Übersetzer werden freigegeben.
- Doku und Store-Datenschutzantworten korrigiert.

Aus 1.1.8:

- Kontrastregler in Optionsseite und Popup einheitlich von 20 % bis 100 %.
- Popup-Eingaben werden beim schnellen Schließen sofort gespeichert.
- Artikelansicht und Vorlesen halten die Feed-Reihenfolge; Suchwechsel leert alte Treffer.
- Status-Links mit Query, Foto-Pfad oder `/i/status/<id>` werden erkannt.
- Reproduzierbares ZIP und `dist/SHA256SUMS`; Lockfile nutzt die offizielle npm-Registry.

Aus 1.1.7:

- Zen ist standardmäßig aus; der Knopf unten rechts schaltet die Leseansicht ein.
- Weiß, Sepia und Nacht färben die ganze Seite einfarbig, auch Seitenkopf und Zellen; der Kontrast wirkt in jedem Thema.
- Reposts und Anzeigen werden auch erkannt, wenn X die Beschriftung in Links oder Absätze setzt; „hat repostet“ ist ergänzt.
- Einstellungen als JSON-Datei sichern und wieder laden.
- Artikelansicht und Vorlesen auch im normalen Feed, in Anzeigereihenfolge der geladenen Beiträge.
- Reposts und Vorschläge lassen sich ausblenden.
- Zahlen sind standardmäßig sichtbar; Antwort-Zahl bleibt immer sichtbar.
- Aktionsleisten bleiben sichtbar, auch bei eigenen Beiträgen.

## Vor Veröffentlichung

- Aktuelle Store-Vorgaben für Screenshots, Datenschutz und Assets prüfen. Die Dateien unter `docs/` zeigen aktuelle Chromium-Aufnahmen; Store-Abmessungen und Vorgaben vor Veröffentlichung prüfen.
- `npm run test:all` und `npm run pack` ausführen und die entpackte ZIP in Chrome testen.
- Zusätzlich angemeldet auf echtem X prüfen; die automatisierten Tests verwenden ein Mock-DOM.
- Chrome-Shortcut kann in `chrome://extensions/shortcuts` umgestellt werden; Alt+Z ist nur der Standard.
- Thread- und Anzeigen-Erkennung sind heuristisch und keine Vollständigkeitsgarantie.
- Vollständigen Quellcode entsprechend der GPL und der eigenen Veröffentlichung bereitstellen; Laufzeit-ZIP und Projektquelle sind verschiedene Pakete.
