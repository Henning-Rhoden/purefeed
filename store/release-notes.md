# Was ist neu? – 1.1.8

Fehlerbehebungen und ein sauberer Build.

- **Kontrast in den Einstellungen:** Der Regler reicht jetzt auch in der Optionsseite von 20 % bis 100 %. Gespeicherte Werte unter 70 % werden nicht mehr als 70 % angezeigt.
- **Popup speichert sofort:** Texteingaben gehen beim schnellen Schließen nicht mehr verloren.
- **Feed-Reihenfolge:** Artikelansicht und Vorlesen folgen der Anzeigereihenfolge, auch wenn X neue Beiträge oben einfügt. Ein Wechsel der Suchanfrage leert alte Treffer.
- **Status-Links:** Links mit `?s=20`, `/photo/1` oder `/i/status/<id>` werden erkannt; Thread und Autor bleiben korrekt.
- **Build und CI:** Das ZIP ist reproduzierbar, `dist/SHA256SUMS` wird automatisch erzeugt und das Lockfile nutzt die offizielle npm-Registry.

## Grenzen

Reposts, Vorschläge und Anzeigen erkennt PureFeed an kurzen Beschriftungen. Das ist eine Heuristik und keine Garantie. Vorschläge von X konnten nicht mit echten Daten geprüft werden.

## Enthalten aus 1.1.7

- Zen ist standardmäßig aus; der Knopf unten rechts schaltet die Leseansicht ein.
- Weiß, Sepia und Nacht färben die ganze Seite einfarbig; der Kontrast wirkt in jedem Thema.
- Reposts und Anzeigen werden auch in Links oder Absätzen erkannt; „hat repostet“ ist ergänzt.

## Enthalten aus 1.1.0

- Einstellungen als JSON-Datei sichern und wieder laden.
- Artikelansicht und Vorlesen im normalen Feed.
- Schalter für Reposts und Vorschläge.
