# Änderungen

## 1.2.0

- Vorlesen im Feed hält die Anzeigereihenfolge auch bei angepinnten oder anders sortierten Beiträgen ein; nach ID sortiert werden nur noch Threads.
- Der Parser sammelt alte und neue Artikelstrukturen gemeinsam, damit bei einem gemischten X-Aufbau keine Beiträge fehlen. Ein Übersetzungs-Umschalter in einem zitierten Beitrag unterdrückt die PureFeed-Übersetzung des Hauptbeitrags nicht mehr.
- Der MutationObserver startet Scans nur noch bei Änderungen an Artikeln, Timeline-Zellen, `main` oder der Hauptspalte. Unabhängige Seitenänderungen lösen keine vollständigen Scans mehr aus.
- Popup: Sehr schnelle Eingaben oder Storage-Änderungen werden nicht mehr von einem verspäteten initialen Lesevorgang überschrieben.
- Sepia: Textfarbe `#3b2a1a` und Linkfarbe `#4a2506` verbessern den Kontrast auf mindestens 6:1 bei Standardeinstellung (WCAG AA); die Popup-Vorschau nutzt dieselben Farben.
- Neuer Hinweis am Kontrastregler in Popup und Optionen: Niedrige Werte hellen den Text auf und können WCAG AA unterschreiten.
- Übersetzer-Instanzen werden beim Seiten- oder Sprachwechsel per `destroy()` freigegeben.
- Doku: Release-Status auf 1.2.0 aktualisiert, `background/service-worker.js` in MAINTAINERS korrigiert und `worker-core.js` in den Store-Datenschutzantworten ergänzt.

## 1.1.8

- Der Kontrastregler in der Optionsseite reicht jetzt wie im Popup von 20 % bis 100 %; gespeicherte Werte unter 70 % werden korrekt angezeigt.
- Texteingaben im Popup gehen beim schnellen Schließen nicht mehr verloren: Ausstehende Änderungen werden bei `blur`, `pagehide` und beim Wechsel im Hintergrund sofort gespeichert.
- Artikelansicht und Vorlesen folgen im Feed der DOM-Anzeigereihenfolge, auch wenn neue Beiträge oben eingefügt werden. Der Wechsel der Suchanfrage leert die Feed-Sammlung.
- Status-Links mit Query, `/photo/1` oder `/i/status/<id>` werden erkannt; der Thread und die Autorenzuordnung funktionieren auch bei `/i/status/<id>`.
- `scripts/build.py` erzeugt ein reproduzierbares ZIP mit festen Zeitstempeln und schreibt `dist/SHA256SUMS`; der Release-Workflow prüft die Prüfsumme.
- CI und Release nutzen `actions/checkout@v5` und `actions/setup-node@v5`.
- `package-lock.json` nutzt wieder die offizielle npm-Registry; `npm ci` läuft damit auch in CI und Release.
- Demo-GIF, Generator und npm-Befehl entfernt; README, Datenschutz, Store-Texte und Release-Anleitung aktualisiert.

## 1.1.7

- Die Linien in „Weiß“ sind kräftiger: 45 % statt 30 % Deckkraft. Sie sind damit auch auf einem hellen Bildschirm klar zu sehen.

## 1.1.6

- In „Weiß“ waren Trennlinien und Knöpfe zu schwach: Die Linie hatte nur 16 % Deckkraft, die Knopf-Fläche war fast weiß auf fast weiß. Jetzt 30 % Deckkraft und eine leicht graue Knopf-Fläche (`#f2f2ec`).

## 1.1.5

- Sepia ist dunkler (`#cdb99a`). Der Unterschied zu Weiß ist jetzt deutlich; Text bleibt `#7a5332`.
- Beiträge haben wieder eine Trennlinie. Die Lesespalte hat einen Rand links und rechts, die Kopfzeile eine Linie darunter. Die Farbe kommt aus dem Thema.
- Die Knöpfe („Vorlesen“, „Als Artikel lesen“, „Zen“) haben eine feste Fläche, einen Rand und einen Schatten. Vorher war ihre Fläche durchscheinend und wirkte auf Weiß und Sepia verwaschen.
- Überschriften folgen der Textfarbe des Themas.

## 1.1.4

- Sepia nutzt jetzt `#dfd3bc` als Fläche und `#7a5332` als Textfarbe.
- Der Kontrastregler reicht von 20 % bis 100 %. Bei 20 % ist der Text sehr hell, bei 100 % voll in der Textfarbe.

## 1.1.3

- Sepia ist deutlich kräftiger (`#e9d7b6` statt `#f1e7d3`). Der Unterschied zu Weiß ist jetzt auf jedem Bildschirm zu sehen.
- Der Kontrastregler reicht von 40 % bis 100 % statt von 70 % bis 100 %. Niedrige Werte machen den Text klar heller.

## 1.1.2

- Die Themenfarben setzt der Inhaltsskript jetzt direkt am Wurzelelement. Sie gelten damit auch dann, wenn ein anderes Stylesheet oder eine zweite installierte Kopie dazwischenfunkt.
- Auch `article`, `section` und die Hülle außerhalb von `main` sind durchsichtig; Menüs und Dialoge behalten ihre Fläche.
- Die Einstellungen versuchen ein fehlgeschlagenes Speichern nach 1,2 Sekunden erneut. Das deckt die Schreibpausen von `chrome.storage.sync` ab.

## 1.1.1

- Zen ist standardmäßig aus. Nach der Installation bleibt X unverändert; der Zen-Knopf unten rechts schaltet die Leseansicht ein.
- Weiß, Sepia und Nacht färben die ganze Seite einfarbig. X setzt eigene Farben auf `html`, auf den Seitenkopf und auf die Zellen; diese werden jetzt überschrieben. Nach dem Neuladen bleibt das gewählte Thema vollständig erhalten.
- Der Kontrast wirkt in jedem Thema. X' eigene Textfarbe überstimmte bisher den berechneten Wert.
- Reposts und Anzeigen werden auch erkannt, wenn X die Beschriftung in Links oder Absätze setzt. Die deutsche Form „hat repostet“ ist ergänzt.
- Neue Browser-Tests für Farben, Standardwerte und Marker.

## 1.1.0

- Einstellungen unter „Filter → Sicherung“ als JSON-Datei sichern und wieder laden. Importierte Dateien werden geprüft: nur bekannte Schlüssel, passende Typen, begrenzte Zahlen (Schriftgröße 15–24, Breite 560–860, Kontrast 70–100) und gekürzte Texte. Ungültige Werte werden gemeldet und übersprungen.
- Artikelansicht und Vorlesen funktionieren jetzt auch im normalen Feed. Gelesen wird in Anzeigereihenfolge; die Sammlung ist auf 200 Beiträge begrenzt.
- Neue Optionen „Reposts“ und „Vorschläge“ blenden erneut geteilte Beiträge und Empfehlungen aus. Erkannt werden sie an ihrer kurzen Beschriftung außerhalb des Beitragstexts.
- About-Dialog nennt die neuen Funktionen; Popup und Optionsseite haben den neuen Sicherungsbereich.
- Neue Unit- und Browser-Tests für Import, Feed-Artikel und die beiden neuen Filter.

## 1.0.1

- Die unsichtbare Navigationsleiste in Zen nimmt keine Klicks mehr an. Eine 16 px breite Kante am linken Rand blendet sie ein; auf Touch-Geräten bleibt sie sichtbar.
- Zahlen sind standardmäßig sichtbar. Die Option „Zahlen“ ist aus und blendet bei Bedarf Likes, Reposts und Aufrufe aus; die Zahl der Antworten bleibt dabei sichtbar.
- Die Aktionsleiste eigener Beiträge wird nie mehr ausgeblendet. Auf Statusseiten verschwanden bisher Leiste und Grok-Zeile. Ausgeblendet werden nur noch Avatare und doppelte Autorenzeilen.
- Hat X einen Beitrag bereits mit Grok übersetzt, bietet PureFeed keine eigene Übersetzung an. Die X-Zeile „Original zeigen“ bleibt sichtbar und bedienbar.
- Der Markdown-Export escaped nur noch, was nötig ist. Wörter wie „well-known“ oder „C++“ bleiben lesbar, Listen- und Überschriftenzeichen am Zeilenanfang bleiben escaped.
- Der Parser cached normalisierte Beiträge pro Artikel und wird über den MutationObserver gezielt invalidiert. Unveränderte Beiträge werden nicht mehr bei jedem Scan neu gelesen.
- Sortieren, Wortzählen und Sprach-Chunks liegen in `worker-core.js`; Worker und Haupt-Thread teilen eine Implementierung. Die private `_sync`-API heißt jetzt `pfWorker.sync`.
- Kontrast-Minimum von 65 % auf 70 % angehoben.
- Neue Standards: Nacht-Design ist voreingestellt, Fokus-Dimming ist aus. Gespeicherte Einstellungen bleiben unverändert.
- Popup und Optionsseite nutzen dieselbe Zeilenzahl für den Wortfilter.
- CI und Release führen zusätzlich `format:check` und `lint` aus.
- Toter Code in `ui.js` entfernt; neue Tests für Escaper, Navigationskante und Antwort-Zahl.

## 1.0.0

Erster öffentlicher Release.

- Ruhige Magazinspalte für X mit Typografie, Breite, Papierfarbe und Kontrast.
- Zen-Button (grün bei aktiv, rot bei aus), Alt+Z und Popup-Schalter.
- Artikelansicht für geladene Threads, Lesezeit, Fortschritt und Markdown-Export.
- Vorlesen und optionale Übersetzung in eine wählbare Zielsprache.
- Wort-, Werbe- und Zahlenfilter mit Ausnahmen für Konten und Begriffe.
- Popup und Optionsseite sind 420 px breit und zentriert.
- Store-Paket, Datenschutzerklärung und Release-Anleitung liegen bei.

## 0.15.4

- Popup und Optionsseite sind beide 420 px breit.
- Beide Inhalte bleiben mit 20 px Rand zentriert; die Optionsseite steht im Browserfenster mittig.
- Neuer UI-Test prüft Breite und Zentrierung; Screenshots auf 420 px umgestellt.

## 0.15.3

- Zen ist grün bei aktivem Zen und rot bei aus.
- Form, Glas-Effekt und Position bleiben gleich; `aria-pressed` und die Beschriftung nennen den Zustand weiterhin.
- Neuer E2E-Test prüft die Farben; Doku und Screenshots aktualisiert.

## 0.15.2

- „Vorlesen“ und „Als Artikel lesen“ sitzen jetzt über X' Chat- und Grok-Buttons.
- „Zen“ bleibt darunter; der Abstand zwischen allen drei Buttons ist gleich.
- Neue E2E-Prüfung für die Positionen; Doku und Screenshots aktualisiert.

## 0.15.1

- Die Bedienelemente auf der Seite nutzen jetzt Glas-Pillen: runde Form, feine Linie, weicher Schatten und leichter Weichzeichner.
- Zen zeigt den aktiven Zustand in der Akzentfarbe; die Buttons im Artikel nutzen dieselbe Pillenform.
- Positionen, Größenordnung und Verhalten bleiben unverändert.
- Neuer E2E-Test prüft Radius und Weichzeichner.

## 0.15.0

- Sichtbarer „Zen“-Button unten rechts. Er bleibt auch bei ausgeschaltetem Zen sichtbar und schaltet den Modus ein und aus.
- Der Button zeigt den Zustand über `aria-pressed`, hat den Tooltip „Alt+Z“ und nutzt denselben Speicher wie Popup und Shortcut.
- Bei Zen aus werden nur die übrigen PureFeed-Elemente ausgeblendet; der Button bleibt erreichbar.
- Neue E2E-Tests für den Button und für Anzeigen ohne Status-Link; Doku und Screenshots aktualisiert.

## 0.14.1

- Anpassung an die aktuelle X-Oberfläche ohne `data-testid`-Attribute: zentrierte Lesespalte, neue Text-, Avatar- und Metrik-Selektoren.
- Automatisch von X übersetzte Beiträge ohne `lang`-Attribut werden erkannt.
- Thread-Nachbarn werden über die neue `li`-Struktur verbunden; Avatare und Aktionsleisten eigener Beiträge werden ausgeblendet.
- „Folge ich“-Start wiederholt den Klick, bis die Auswahl hält.
- Neuer Mock-Test (`new-dom.spec.js`) und erweiterte Parser-Tests für die aktuelle Struktur.
- Live mit angemeldetem X geprüft; Übersetzung bleibt von Chromes Sprachpaketen abhängig.

## 0.14.0

- Inhaltsteil in Module geteilt: `common.js`, `worker-bridge.js`, `translation.js`, `filters.js`, `ui.js` und `reader.js`.
- Scans pausieren in Hintergrund-Tabs und laufen beim Zurückkehren weiter; jeder Beitrag wird pro Scan nur einmal gelesen.
- Wortzählen ohne Regex pro Zeichen beschleunigt; Übersetzer-Cache wird bei Seitenwechsel geleert.
- Sprachausgabe nutzt nur gültige Sprachcodes und fällt sonst auf die Browsersprache zurück.
- Filter-Helfer zentralisiert, Status-Links abgesichert und mit Unit-Tests abgedeckt.
- Doppelte Shadow-CSS-Quelle entfernt; `ui.js` ist die einzige Quelle.
- ESLint, Prettier, Node-Engines und neue Skripte (`lint`, `format`, `format:check`) ergänzt.
- Doku, About-Dialog und Versionsangaben aktualisiert.

## 0.13.2

- Absolute X-/Twitter-Status-Links für die Thread-Erkennung normalisiert.
- Gefilterte Anzeigen aus Artikelansicht und Export ausgeschlossen.
- Vorlesen in der Artikelansicht an deren Momentaufnahme gebunden.
- Fehler beim Laden der Einstellungen mit Hinweis und sicherem Nichtstart abgefangen.
- Regressionstests, Dokumentation und deutsche Screenshots aktualisiert.

## 0.13.1

- Anklickbares X-Profil @Henne_Real im About-Dialog ergänzt; Screenshots aktualisiert.

## 0.13.0

- Übersetzungs-Zielsprache auswählen; Sprachpaar-Caching und Schutz vor veralteten Ergebnissen.
- Angezeigte Artikelansicht als lokale Markdown-Datei speichern.
- Wortfilter-Ausnahmen für Konten und Begriffe, unabhängig vom Anzeigenfilter.
- Deutsche Screenshots, Dokumentation und Regressionstests aktualisiert.

## 0.12.0

- Relevante Text- und Attributänderungen lösen einen zusammengefassten Scan aus; Thread-Nachbarschaft wird neu bewertet.
- Geöffnete Einstellungsseiten synchronisieren sich; aktive lokale Eingaben bleiben erhalten.
- Artikelansicht funktioniert für Bildbeiträge und übernimmt verfügbare Alternativtexte; ein Hinweis erläutert die Grenzen der Thread-Erkennung.
- Vorleseaufträge werden bei Stoppen, Navigation und Deaktivierung invalidiert; Übersetzungen prüfen, ob ihr Quelltext noch aktuell ist.
- Dynamische ARIA-Beschriftungen, Unicode-Leerzeichen bei der Wortzählung und Entfernen veralteter Thread-Stile verbessert.
- Regressionstests, expliziter Chrome-Mock für UI-Tests, Build-Referenzprüfung und Test der gepackten Erweiterung in CI ergänzt.
- Deutsche Screenshots ohne Übergangsanimationen neu erstellt. Kein Live-X-Test oder vollständiges Accessibility-Audit erfolgt.

## 0.11.1

- Kompaktere Oberfläche mit Navigationssymbolen, angepasstem Logo und verbesserter Fußzeile.
- Wortfilter für Screenreader passend zur Oberflächensprache beschriftet.
- Screenshots in deutscher Chromium-Oberfläche neu aufgenommen und visuell geprüft.

## 0.11.0

- Popup und Optionsseite mit neuem Hell-/Dunkeldesign und überarbeitetem About-Dialog.
- Neue zweisprachige READMEs und aktuelle Chromium-Screenshots der geladenen Erweiterung.
- Autor, Lizenz und Funktionsliste im About-Dialog; GPLv3-Volltext bleibt erhalten.

## 0.10.1

- Start in Chromes isolierter Content-Script-Welt repariert: Shadow-DOM-Host statt Custom-Element-Registry.
- Konfigurierbarer Chrome-Command via Service Worker statt fest codiertem Tastatur-Handler.
- Beobachtung robuster bei ausgetauschter X-Hauptspalte und Rückkehr aus dem Back-Forward-Cache.
- Veraltete asynchrone Wortzählung bei Seitenwechsel/kleinen Threads invalidiert; geänderte Bild- und Sprachdaten aktualisiert.
- Weniger starkes Dimming, einfachere Touch-Navigation, Bildbeschreibung in der Artikelansicht und Meldungen für Speicherfehler.
- Parser-Auswahl und defekte Parser-/UI-Tests korrigiert. Neuer Integrationstest lädt die echte Extension in Chromium gegen Mock-X.
- Worker-Wortzählung auf JavaScript vereinfacht; nicht reproduzierbares WASM-Binary ohne Quellcode entfernt. Keine Performance-Verbesserung behauptet.
- Lockfile, aktuelle Playwright-Testabhängigkeiten, getesteter CI-/Release-Ablauf mit Tag-Prüfung und allowlist-basiertes ZIP.
- Datenschutz, Installation, About und verbleibende Grenzen aktualisiert. Keine Live-X-Kompatibilität garantiert.
