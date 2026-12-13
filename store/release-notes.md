# Was ist neu? – 1.1.0

Drei neue Funktionen und die Korrekturen aus 1.0.1.

- **Sicherung:** Unter „Filter → Sicherung“ alle Einstellungen als JSON-Datei speichern und wieder laden. Unbekannte Werte werden ignoriert, Zahlen auf den gültigen Bereich begrenzt.
- **Artikel und Vorlesen im Feed:** Beide Schaltflächen erscheinen jetzt auch im normalen Feed. Gelesen wird in Anzeigereihenfolge.
- **Reposts und Vorschläge:** Zwei neue Schalter blenden erneut geteilte Beiträge und Empfehlungen aus.

Aus 1.0.1:

- Die unsichtbare Navigation nimmt keine Klicks mehr an. Eine schmale Kante am linken Rand blendet sie ein.
- Zahlen sind standardmäßig sichtbar. Die Zahl der Antworten bleibt immer sichtbar.
- Aktionsleisten bleiben sichtbar, auch bei eigenen Beiträgen.
- Hat X einen Beitrag schon mit Grok übersetzt, bietet PureFeed keine zweite Übersetzung an.
- Nacht-Design und Fokus-Dimming aus sind die neuen Standards.
- Der Markdown-Export escaped nur, was nötig ist.
- Unveränderte Beiträge werden nicht mehr bei jedem Scan neu gelesen.

## Grenzen

- Thread- und Anzeigenerkennung sind heuristisch.
- Artikel, Lesezeit und Vorlesen nutzen nur bereits geladene Beiträge.
- Die Sicherungsdatei enthält alle Einstellungen im Klartext.
- Reposts und Vorschläge werden an ihrer Beschriftung erkannt; nur Deutsch und Englisch.
- Übersetzung hängt von Chrome und dem Sprachpaar ab.
- Änderungen an X können Funktionen beeinträchtigen.
