# PureFeed 1.2.0 – Release-Anleitung

**Stand:** 26. Dezember 2026  
**Status:** Version 1.2.0 mit Tag `v1.2.0`; der Release-Workflow erzeugt ZIPs und Prüfsumme.

## Feste Angaben

- Version: **1.2.0**
- Git-Tag: **v1.2.0**
- Kategorie: **Tools**
- Sprachen: **Deutsch, Englisch**
- Sichtbarkeit: **Öffentlich**
- Preis: **Kostenlos**
- Trader: **Privatperson / Non-Trader**
- Kontakt: **rhodenhenning@gmail.com**
- Lizenz: **GPL-3.0-only**

## Dateien

- `dist/purefeed-1.2.0-extension.zip` – Store- und GitHub-ZIP (Chrome)
- `dist/purefeed-1.2.0-edge-extension.zip` – gleiches ZIP mit Edge-Dateinamen für die GitHub-Release
- `dist/SHA256SUMS` – Prüfsumme, wird von `npm run pack` erzeugt
- `store/screenshots/01-lesen.png`, `02-x-mit-zen.png`, `03-lesen.png`, `04-filter.png`, `05-artikel.png` – 1280×800, Nacht-Design
- `store/listing-de.md`, `store/listing-en.md` – Store-Texte
- `store/permissions.md` – Berechtigungsbegründung
- `store/privacy-answers.md` – Datenschutz-Antworten
- `docs/privacy.html` – öffentliche Datenschutzseite
- `docs/privacy-edge.html` – Datenschutzseite für Microsoft Edge
- `PRIVACY.md` – Datenschutz im Repository
- `PRIVACY-EDGE.md` – Datenschutz für Microsoft Edge
- `store/checklist.md` – kurze Prüfliste
- `store/edge/` – Unterlagen für den Microsoft Edge Add-ons Store

## 1. Adressen

Der GitHub-Name `Henning-Rhoden` steht in den Listing-Dateien, in
`privacy-answers.md` und in der Prüfliste. Das Repository ist öffentlich.

Die Datenschutz-URL prüfen:

```text
https://Henning-Rhoden.github.io/purefeed-privacy/
```

## 2. Lokal prüfen

```bash
npm ci
npx playwright install chromium
npm run format:check
npm run lint
npm run test:all
npm run pack
```

Die ZIPs und die Prüfsumme liegen unter `dist/`. `npm run pack` erzeugt beides
reproduzierbar; bei unverändertem Inhalt ist der SHA-256-Wert gleich:

```bash
cat dist/SHA256SUMS
cd dist && sha256sum -c SHA256SUMS
```

ZIP-Inhalt prüfen:

```bash
unzip -l dist/purefeed-1.2.0-extension.zip
```

Es dürfen keine Tests, Screenshots, `store/`, `node_modules/` oder interne Dateien enthalten sein.

## 3. ZIP in Chromium testen

```bash
rm -rf /tmp/purefeed-release
mkdir -p /tmp/purefeed-release
unzip -q dist/purefeed-1.2.0-extension.zip -d /tmp/purefeed-release
PF_EXTENSION_DIR=/tmp/purefeed-release npx playwright test tests/e2e/extension.spec.js tests/e2e/regressions.spec.js
```

Danach in `chrome://extensions` als entpackte Erweiterung laden und X öffnen. Prüfen:

- Zen-Button ist sichtbar und wechselt grün/rot.
- „Vorlesen“ und „Artikel“ liegen über X' Chat- und Grok-Buttons.
- Popup und Optionsseite sind 420 px breit.
- Der Kontrastregler reicht in Popup und Optionsseite von 20 % bis 100 %; der Hinweis erklärt niedrige Werte.
- Sepia nutzt dunkleren Text und dunklere Links (WCAG AA bei Standard und vollem Kontrast).
- Eine Texteingabe im Popup bleibt auch beim schnellen Schließen gespeichert.
- Keine Konsolenfehler.

## 4. GitHub-Repository

Das Repository ist öffentlich und `main` ist gepusht. Nach dem lokalen Commit:

```bash
git push origin main
git tag -a v1.2.0 -m "PureFeed 1.2.0"
git push origin v1.2.0
```

Der Tag startet `.github/workflows/release.yml`. Der Workflow:

1. prüft Tag und Manifest-Version,
2. führt die Tests aus,
3. baut das ZIP samt `dist/SHA256SUMS`,
4. prüft die Prüfsumme und testet das entpackte ZIP,
5. erstellt das GitHub-Release und hängt ZIP und Prüfsumme an.

Nach dem Lauf prüfen: Release `v1.2.0`, ZIP und `SHA256SUMS` vorhanden, Release-Text korrekt.

Falls der Workflow nicht läuft, das ZIP manuell an ein Release `v1.2.0` anhängen und den Inhalt von `dist/SHA256SUMS` als Text in die Release-Notes aufnehmen.

## 5. Datenschutzseite

Die Datenschutzseiten liegen unter `docs/privacy.html` und `docs/privacy-edge.html` und müssen mit `PRIVACY.md` beziehungsweise `PRIVACY-EDGE.md` inhaltlich übereinstimmen. `npm run privacy:sync` kopiert beide Seiten als `index.html` und `edge.html` in das Repository `purefeed-privacy` und pusht sie direkt; vorher prüfen, ob die Änderungen freigegeben sind.

Nach dem Deployment öffnen:

```text
https://Henning-Rhoden.github.io/purefeed-privacy/
```

Die Seite muss ohne Login erreichbar sein.

## 6. Chrome Web Store

1. Im [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) anmelden.
2. `dist/purefeed-1.2.0-edge-extension.zip` hochladen.
3. Store-Listing aus `store/listing-de.md` und `store/listing-en.md` eintragen.
4. Screenshots aus `store/screenshots/` in dieser Reihenfolge hochladen.
5. Berechtigungen mit `store/permissions.md` begründen.
6. Datenschutz-Tab mit `store/privacy-answers.md` ausfüllen.
7. Datenschutz-URL eintragen.
8. Trader-Status **Privatperson** wählen.
9. Sichtbarkeit **Öffentlich**, Preis **Kostenlos**, Regionen **Alle**.
10. Einreichen und die Prüfung abwarten.

Der Store prüft das ZIP und die Angaben. Es gibt keinen automatischen Upload aus diesem Projekt.

## 7. Nach der Freigabe

- Store-Link notieren.
- Installation aus dem Store in einem frischen Chrome-Profil testen.
- GitHub-Release und Store-Link im README ergänzen.
- `store/checklist.md` abarbeiten.
- Erste Rückmeldungen und Fehlerberichte beobachten.

## 8. Microsoft Edge Add-ons

Die Einreichung im Microsoft Edge Add-ons Store ist unter [`store/edge/README.md`](store/edge/README.md) beschrieben. Das ZIP aus `npm run pack` wird auch dort verwendet; `purefeed-1.2.0-edge-extension.zip` ist dieselbe Datei mit Edge-Dateinamen. Vor dem Absenden `npm run privacy:sync` ausführen, damit die Edge-Datenschutzseite unter `https://Henning-Rhoden.github.io/purefeed-privacy/edge.html` erreichbar ist.

## Bekannte Grenzen

- Thread- und Anzeigenerkennung sind heuristisch.
- Artikel, Lesezeit und Vorlesen nutzen nur geladene Beiträge.
- Übersetzung hängt von Chrome und dem Sprachpaar ab.
- X-Änderungen können die Selektoren brechen.
- Die Store-Screenshots zeigen eine deutsche Oberfläche im Nacht-Design. Das englische Listing nutzt dieselben Bilder.
