# Playwright-Tests

```bash
npm ci
npx playwright install chromium
npm run lint
npm run test:unit
npm run test:e2e
```

Die Tests laden die Content-Skripte in dieser Reihenfolge: `defaults.js`, `parser.js`, `common.js`, `worker-bridge.js`, `translation.js`, `filters.js`, `ui.js`, `reader.js`, `content.js`. `PW_CHROME_PATH` setzt optional einen eigenen Chromium-Pfad; das mitgelieferte Playwright-Chromium lädt die Erweiterung zuverlässig.

`extension.spec.js` lädt die echte entpackte Extension in Chromium, prüft deren Service Worker und fängt die X-Seite mit einer lokalen Fixture ab. Getestet werden Start, Filter, Einstellungen, Austausch der Hauptspalte, Ein/Aus und Artikelansicht. `regressions.spec.js` prüft dynamischen Text, Thread-Nachbarschaft, Bildbeiträge und parallele Einstellungsansichten. `parser-mock.spec.js` prüft den Parser gegen Mock-DOM; `ui.spec.js` prüft mit ausdrücklich simulierter Chrome-API die GUI und reagiert auf Seitenfehler. `PW_WORKERS=4` überschreibt die Worker-Zahl. Es werden weder echtes X noch Login, alle Chrome-Versionen oder ein vollständiges Accessibility-Audit getestet.

`lifecycle-mock.spec.js` simuliert fehlgeschlagenes Laden der Einstellungen und Vorlesen einer Reader-Momentaufnahme. `translation-mock.spec.js` simuliert die Translator-API. Zusätzliche Regressionen decken absolute Status-Links und Anzeigen im Reader/Export ab. `new-dom.spec.js` lädt die echte Erweiterung gegen `fixtures/mock-x-new.html` und prüft die aktuelle X-Struktur ohne `data-testid`-Attribute: Layout, Typografie, Filter, Anzeigen, Thread-Stil, Reader, „Folge ich“-Start, der immer sichtbare Zen-Button, der Glas-Pillen-Stil, die Zen-Farben (grün/rot) und der Abstand zu X' Chat-/Grok-Buttons. `node tests/run.js` prüft Manifest, Versionen, Sprachen, Worker-Logik und die Filter-Helfer ohne Browser.
