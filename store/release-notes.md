# Was ist neu? – 1.0.1

Fehlerbehebungen und kleinere Verbesserungen.

- Die unsichtbare Navigation nimmt keine Klicks mehr an. Eine schmale Kante am linken Rand blendet sie ein.
- Die Zahl der Antworten bleibt sichtbar, auch wenn die übrigen Zahlen ausgeblendet sind.
- Der Markdown-Export escaped nur noch, was nötig ist. Wörter wie „well-known“ bleiben lesbar.
- Unveränderte Beiträge werden nicht mehr bei jedem Scan neu gelesen. Das senkt die Last auf langen Timelines.
- Sortieren, Wortzählen und Sprach-Chunks liegen in einer gemeinsamen Datei. Weniger doppelter Code, gleiches Verhalten.
- Kontrast-Minimum 70 %. Popup und Optionsseite nutzen dieselbe Zeilenzahl für den Wortfilter.

## Grenzen

- Thread- und Anzeigenerkennung sind heuristisch.
- Vorlesen und Artikelansicht erscheinen nur in Beitrags-Threads, nicht im normalen Feed.
- Artikel, Lesezeit und Vorlesen nutzen nur bereits geladene Beiträge.
- Übersetzung hängt von Chrome und dem Sprachpaar ab.
- Änderungen an X können Funktionen beeinträchtigen.
