# Was ist neu? – 1.2.0

Fehlerbehebungen und Verbesserungen für Stabilität und Lesbarkeit.

- **Vorlesen im Feed:** Die Sprachausgabe folgt auch bei angepinnten oder anders sortierten Beiträgen der Anzeigereihenfolge.
- **Robusterer Parser:** Alte und neue X-Artikelstrukturen werden gemeinsam erkannt. Ein Übersetzungs-Umschalter in einem zitierten Beitrag unterdrückt die PureFeed-Übersetzung des Hauptbeitrags nicht mehr.
- **Weniger unnötige Scans:** Der Beobachter reagiert nur auf Änderungen an Artikeln, Timeline-Zellen, `main` und der Hauptspalte.
- **Sepia und Kontrast:** Dunklerer Text (`#3b2a1a`) und dunklere Links (`#4a2506`) erreichen WCAG AA bei Standard und vollem Kontrast. Ein Hinweis am Kontrastregler erklärt niedrige Werte.
- **Stabileres Popup:** Sehr schnelle Eingaben werden nicht mehr von einem verspäteten Startwert überschrieben.
- **Übersetzer:** Instanzen werden beim Seiten- oder Sprachwechsel freigegeben.
- **Doku:** Release-Status, Wartungshinweise und Store-Datenschutzantworten sind korrigiert.

## Grenzen

Reposts, Vorschläge und Anzeigen erkennt PureFeed an kurzen Beschriftungen. Das ist eine Heuristik und keine Garantie. X-Änderungen können Selektoren brechen; ein Live-Test auf echtem angemeldetem X ist nicht automatisiert.

## Enthalten aus 1.1.8

- Kontrastregler in Optionsseite und Popup einheitlich von 20 % bis 100 %.
- Popup-Eingaben werden beim schnellen Schließen sofort gespeichert.
- Artikelansicht und Vorlesen halten die Feed-Reihenfolge; Suchwechsel leert alte Treffer.
- Status-Links mit Query, Foto-Pfad oder `/i/status/<id>` werden erkannt.
- Reproduzierbares ZIP, `dist/SHA256SUMS` und offizielle npm-Registry im Lockfile.

## Enthalten aus 1.1.7

- Zen ist standardmäßig aus; der Knopf unten rechts schaltet die Leseansicht ein.
- Weiß, Sepia und Nacht färben die ganze Seite einfarbig; der Kontrast wirkt in jedem Thema.
- Reposts und Anzeigen werden auch in Links oder Absätzen erkannt; „hat repostet“ ist ergänzt.

## Enthalten aus 1.1.0

- Einstellungen als JSON-Datei sichern und wieder laden.
- Artikelansicht und Vorlesen im normalen Feed.
- Schalter für Reposts und Vorschläge.
