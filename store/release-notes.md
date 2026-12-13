# Was ist neu? – 1.1.6

Fehlerbehebungen und ein neuer Standard.

- **Zen ist standardmäßig aus:** Nach der Installation bleibt X unverändert. Der Zen-Knopf unten rechts schaltet die Leseansicht ein.
- **Farben greifen überall:** Weiß, Sepia und Nacht färben die ganze Seite einfarbig, auch Seitenkopf und Zellen. Der Themenwechsel bleibt nach dem Neuladen erhalten.
- **Kontrast:** Der Regler wirkt jetzt in jedem Thema.
- **Sepia und Kontrast deutlicher:** Sepia ist dunkler (`#cdb99a`, Text `#7a5332`); der Kontrastregler reicht von 20 % bis 100 %.
- **Rahmen und Knöpfe:** Beiträge haben Trennlinien, die Spalte einen Rand. Die Knöpfe haben eine feste Fläche mit Rand und Schatten, auch in „Weiß“ sichtbar.
- **Robuster:** Die Farben werden direkt gesetzt, damit kein anderes Stylesheet sie überschreibt. Fehlgeschlagenes Speichern wird einmal wiederholt.
- **Reposts und Anzeigen:** Die Beschriftungen werden auch erkannt, wenn X sie in Links oder Absätze setzt. Die deutsche Form „hat repostet“ ist ergänzt.

## Grenzen

Reposts, Vorschläge und Anzeigen erkennt PureFeed an kurzen Beschriftungen. Das ist eine Heuristik und keine Garantie. Vorschläge von X konnten nicht mit echten Daten geprüft werden.

## Enthalten aus 1.1.0

- Einstellungen als JSON-Datei sichern und wieder laden.
- Artikelansicht und Vorlesen im normalen Feed.
- Schalter für Reposts und Vorschläge.
