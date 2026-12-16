# PureFeed – Wartung

## Architektur 1.1.8

- `defaults.js` → `parser.js` → `common.js` → `worker-core.js` → `worker-bridge.js` → `translation.js` → `filters.js` → `ui.js` → `reader.js` → `content.js` laufen als klassische Content Scripts in derselben isolierten Welt auf X.
- `parser.js` zentralisiert Selektoren und liefert normalisierte Posts. Die Erkennung ist heuristisch und kein Ersatz für eine Thread-API. Descriptoren werden pro Artikel in einer `WeakMap` gecacht; `invalidate(target)` löscht einen Artikel, `invalidateAll()` erhöht die Generation. `content.js` ruft die Invalidierung aus dem MutationObserver und bei Pfadwechsel auf, sodass unveränderte Beiträge nicht neu gelesen werden. Die Anzeige-Erkennung liegt am Descriptor (`ad`). Die aktuelle X-Oberfläche hat fast keine `data-testid`-Attribute: Texte liegen in `div[lang][dir]` oder `div[dir][class*="whitespace-pre-wrap"]`, Avatare in `[data-post-avatar]`, Beiträge in `article` innerhalb von `li`, die rechte Spalte ist `aside` und die linke Navigation `nav[aria-label="Primär"]`.
- `content.js` erkennt Thread-Nachbarn über `li`-Geschwister und wiederholt den Klick auf „Folge ich“, bis `aria-selected="true"` gesetzt ist. `zen.css` blendet Navigation und rechte Spalte aus, zentriert `main` und setzt Schrift, Avatar- und Zählerregeln für die neue Struktur.
- `common.js` enthält Schriftliste, `t()`, `make()` und `escapeMarkdown()`. `worker-core.js` enthält die reinen Helfer für Sortieren, Wortzählen und Sprach-Chunks; `thread-worker.js` lädt sie per `importScripts` und enthält nur die Nachrichtenbrücke. `worker-bridge.js` nutzt dieselben Helfer synchron über `pfWorker.sync` und asynchron über den Worker. `translation.js` kapselt die Translator-API und leert ihren Cache bei Seitenwechsel.
- `filters.js` enthält die reinen Filter-Helfer (`splitList`, `buildWordPattern`, `buildExceptionSets`, `statusAuthor`). Sie sind über `self.PF_FILTERS` testbar.
- `ui.js` ist die einzige Quelle für `PF_SHADOW_CSS` und verwaltet den `div#pf-host` mit Shadow DOM. Die Bedienelemente nutzen Pillen (`border-radius: 999px`), `color-mix` und `backdrop-filter`; ohne Weichzeichner bleibt die halbtransparente Fläche lesbar. Die unsichtbare Navigation ist `pointer-events: none`; nur ihr `::before` mit 16 px Breite nimmt Zeiger an und blendet sie über `:hover` beziehungsweise `:focus-within` ein. `zen.css` blendet bei `pf-nometrics` alle Zahlen außer der Antwort-Zahl aus (erste Aktion in `[role='group']`, alte Struktur: `[data-testid='reply']`). Der Zen-Button ist bei `aria-pressed="false"` rot (`#b91c1c`) und bei `true` grün (`#166534`); der Zustand bleibt zusätzlich über `aria-pressed` und die Beschriftung erkennbar. Die Aktionsbuttons sitzen bei `bottom: 240px` (Vorlesen) und `192px` (Artikel), Zen bei `144px`; damit liegen sie über X' Chat- und Grok-Buttons (Grok beginnt bei `bottom: 84px`). Der `#pf-zen`-Button bleibt immer sichtbar; `data-zen-off` blendet nur die übrigen Elemente aus. `setActive()` setzt `aria-pressed` und die Beschriftung. `toggleZen()` in `content.js` schreibt `on` in den Sync-Speicher; Shortcut und Popup nutzen denselben Weg. `reader.js` enthält Artikelansicht, Markdown-Export und Vorlesen; Reader und Vorlesen nutzen dieselbe Momentaufnahme. Anzeigen werden bei aktivem Filter aus der Thread-Sammlung ausgeschlossen.
- `settings.js` enthält die reinen Helfer für Export und Import (`sanitize`, `parse`, `serialize`). Sie prüfen Schlüssel, Typen, Wertebereiche und Textlängen; `popup.js` nutzt sie für die Schaltflächen unter „Filter → Sicherung“.
- Der Feed-Modus sammelt geladene Beiträge in `feed` (maximal `MAX_FEED`, 200 Einträge, DOM-Reihenfolge; neu oben eingefügte Beiträge stehen zuerst). Ein Wechsel von Pfad oder Suchanfrage leert die Sammlung. `getAllPosts()` in `reader.js` liefert je nach Seite den Thread (nach ID sortiert) oder den Feed; Reader, Vorlesen und Export nutzen dieselbe Quelle.
- `parser.js` erkennt eine Übersetzung von X selbst über den Umschalter „Original zeigen“ beziehungsweise „Show original“ (`translated` am Descriptor). `labelInfo()` liest in einem Durchlauf Anzeigenmarker, Repost-Zeilen und Vorschlagshinweise (`ad`, `social`); `content.js` setzt `data-pf-social` und blendet über die Klassen `pf-hide-reposts` und `pf-hide-suggest` aus. `translation.js` bietet dann keine eigene Übersetzung an und entfernt ein vorhandenes `pf-tr`-Feld. Die Aktionsleisten werden nie ausgeblendet, nur Avatare und doppelte Autorenzeilen; `nometrics` ist standardmäßig aus, blendet bei Aktivierung aber weiterhin alles außer der Antwort-Zahl aus.
- `content.js` verwaltet Zustand, Scans, Threads, Einstellungen und Seiten-Lebenszyklus. Scans pausieren bei `document.hidden` und werden bei `visibilitychange` nachgeholt.
- Ein MutationObserver auf `document.body` erfasst den Austausch der Hauptspalte sowie relevante Zeichen- und Attributänderungen; eigene Übersetzungs-Widgets werden ignoriert und Scans zusammengefasst. Nach `pagehide`/`pageshow` wird er erneut verbunden. Auf sehr dynamischen Seiten sollte die Last gemessen werden.
- `background.js` empfängt den von Chrome konfigurierten Command und sendet ihn an den aktiven Tab. Kein global fest verdrahteter Keydown-Handler.
- `thread-worker.js` bearbeitet größere Aufgaben in JavaScript; die synchronen Fallbacks in `pfWorker.sync` nutzen dieselbe Datei `worker-core.js`. Das vorherige WASM-Binary ohne mitgelieferten Quellcode wurde entfernt.
- `popup.js`, Popup und Optionsseite verwenden `chrome.storage.sync`. Bei Speicherfehlern erscheint eine Meldung. Geöffnete Ansichten übernehmen Storage-Änderungen; aktive lokale Eingaben haben bis zum Speichern Vorrang und werden bei `blur`, `pagehide` und im Hintergrund sofort gespeichert. Das Markup von Popup und Optionsseite ist bewusst dupliziert; das Shadow-CSS hat nur eine Quelle in `ui.js`. Beide nutzen `popup.css` mit 420 px Breite; die Optionsseite zentriert `body.options` zusätzlich im Fenster.

## Release

Der aktuelle Release ist **1.1.8** mit Tag `v1.1.8`. Die vollständige Anleitung steht in [`RELEASE.md`](RELEASE.md). Store-Texte und Screenshots liegen unter `store/`, die Datenschutzseite unter `docs/privacy.html`; `npm run privacy:sync` kopiert sie in das Repository `purefeed-privacy` und pusht sie (veröffentlicht unter https://rhodenhenning-commits.github.io/purefeed-privacy/). Das Store-ZIP wird mit `npm run pack` reproduzierbar gebaut und mit `dist/SHA256SUMS` geprüft und mit `npm run screenshots:store` werden die fünf 1280×800-Bilder erzeugt.

## Tests und Build

```bash
npm ci
npx playwright install chromium
npm run lint
npm run test:all
npm run pack
```

Wenn das initiale Laden der Einstellungen fehlschlägt, verändert die Extension die Seite nicht, schreibt keine Standardwerte und zeigt einen Hinweis. `lifecycle-mock.spec.js` simuliert diesen Fehler sowie die Sprachausgabe; `translation-mock.spec.js` simuliert den Übersetzer.

Der Integrationstest lädt die reale Extension samt Service Worker und verwendet eine lokal abgefangene X-URL mit Mock-DOM. Er prüft Start, Wort-/Anzeigenfilter, Speichern, Ersetzung der Hauptspalte, Ein/Aus und Artikelansicht. `regressions.spec.js` ergänzt Textknoten, Nachbarschaft, Bild-Alttext und gleichzeitige Einstellungen. Parser-/Popup-Tests ergänzen ihn. Es gibt **keinen Live-X-Login und keinen Beleg für korrektes Verhalten auf allen X-Layouts**. Für die reale Seite insbesondere Thread-Verzweigungen, Virtualisierung, Übersetzung, Sprachausgabe, Shortcut-Konflikte, Touch und Tastaturbedienung manuell prüfen.

`PF_FILTERS`, `PF_WORKER` und `PF_UI` werden ebenfalls über `self` bereitgestellt. `PF_PARSER` befindet sich in der isolierten Welt des Content Scripts. In DevTools muss gegebenenfalls der Ausführungskontext der Extension gewählt werden; die normale Seitenkonsole sieht die Variable nicht zwingend. `PF_PARSER.diagnose()` liefert `count` und `sample`.

CI und Release verwenden das eingecheckte Lockfile und führen alle Tests vor dem Paketieren aus. Der Release-Tag muss `v` plus Manifest-Version entsprechen. `scripts/build.py` erstellt ein allowlist-basiertes Laufzeit-ZIP; vollständige Quelltexte separat verteilen. Die aktuellen Screenshots unter `docs/` lassen sich mit `node scripts/screenshots.js` aus der geladenen Erweiterung neu erzeugen. Die Icons entstehen mit `npm run icons` aus `scripts/icon-source.png` (benötigt Pillow).

## Offene Prüfungen

Thread-Zuordnung bleibt eine DOM-Heuristik. Übersetzungsmodelle, Sprachstimmen, Navigation auf echtem X, Screenreader und Chrome 111 wurden nicht vollständig automatisiert geprüft. Die Body-Beobachtung sollte auf echten Timelines profiliert werden; die Performance ist nicht benchmark-basiert garantiert.
