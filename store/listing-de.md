# Chrome Web Store – Deutsch

## Name

PureFeed

## Kurzbeschreibung (max. 132 Zeichen)

Ruhiger lesen auf X: Magazinspalte, Zen-Modus, Filter, Artikelansicht und Vorlesen. Ohne eigene Server.

## Detaillierte Beschreibung

PureFeed macht X zu einer ruhigeren Leseumgebung. Statt einer vollen Timeline mit Navigation,
Trends und Werbeelementen siehst du eine klare Magazinspalte mit angenehmer Typografie.

**Was PureFeed besser macht**

- **Magazinspalte:** Beiträge stehen in einer ruhigen, zentrierten Spalte. Schrift, Größe, Breite,
  Papierfarbe und Kontrast lassen sich anpassen.
- **Zen-Modus:** Ein Klick auf „Zen“ oder `Alt` + `Z` blendet Ablenkungen aus. Der Button ist grün,
  wenn Zen aktiv ist, und rot, wenn er aus ist.
- **Artikelansicht:** Bereits geladene Threads und der geladene Feed lassen sich als zusammenhängender
  Artikel lesen – mit Lesezeit, Fortschritt und Markdown-Export.
- **Vorlesen:** Beiträge können vorgelesen werden, im Thread und im Feed. Die Stimme kommt vom Browser
  oder Betriebssystem.
- **Übersetzen:** Fremdsprachige Beiträge lassen sich in eine wählbare Zielsprache übersetzen, wenn
  Chrome das Sprachpaar unterstützt.
- **Filter:** Wörter, Werbung, Reposts, Vorschläge und Zahlen ausblenden. Ausnahmen für Konten und
  Begriffe sind möglich.
- **Sicherung:** Alle Einstellungen als JSON-Datei sichern und auf einem anderen Gerät wieder laden.
- **Ruhiger starten:** Optional startet X direkt im „Folge ich“-Feed.

**So funktioniert es**

PureFeed arbeitet lokal auf `x.com` und `twitter.com`. Die Einstellungen liegen in
`chrome.storage.sync` und können über Chrome mit dem Google-Konto abgeglichen werden. Es gibt keinen
eigenen PureFeed-Server, keine eigene Analytik und keine Werbung.

**Grenzen**

Die Thread- und Anzeigenerkennung nutzt die sichtbare Seitenstruktur und Heuristiken. Beiträge können
fehlen oder falsch zugeordnet werden. Änderungen an X können Funktionen beeinträchtigen. Artikel,
Lesezeit und Vorlesen berücksichtigen nur bereits geladene Beiträge. Die Übersetzung hängt von Chrome
und dem Sprachpaar ab.

**Open Source**

PureFeed ist freie Software unter der GNU GPLv3. Der Quellcode und die Datenschutzerklärung sind im
Repository verfügbar. PureFeed ist ein unabhängiges Projekt und steht in keiner Verbindung zu X.

## Kategorie

Tools

## Sprache

Deutsch (zusätzlich Englisch)

## Links

- Homepage: `https://github.com/Henning-Rhoden/purefeed`
- Support: `https://github.com/Henning-Rhoden/purefeed/issues`
- Datenschutz: `https://henning-rhoden.github.io/purefeed/privacy.html`

## Screenshots

1. `screenshots/01-lesen.png` – Magazinspalte mit Zen-Button im dunklen Design
2. `screenshots/02-x-mit-zen.png` – x.com mit eingeschaltetem Zen-Modus im dunklen Design
3. `screenshots/03-lesen.png` – Leseeinstellungen im dunklen Design
4. `screenshots/04-filter.png` – Filter und Ausnahmen im dunklen Design
5. `screenshots/05-artikel.png` – Artikelansicht im dunklen Design

## Was ist neu?

Version 1.2.0: Vorlesen im Feed hält die Anzeigereihenfolge ein, der Parser erkennt alte und neue
X-Strukturen gemeinsam, und Zitate stören die eigene Übersetzung nicht mehr. Der Beobachter scannt
nur noch bei relevanten Änderungen. Sepia erreicht mit dunklerem Text WCAG AA; ein Hinweis am
Kontrastregler erklärt niedrige Werte. Popup-Start und Übersetzer-Aufräumen sind stabiler.
