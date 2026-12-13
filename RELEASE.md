# PureFeed 1.1.7 – Release-Anleitung

**Stand:** 13. Dezember 2026  
**Status:** vorbereitet, nicht veröffentlicht.

## Feste Angaben

- Version: **1.1.7**
- Git-Tag: **v1.1.7**
- Kategorie: **Tools**
- Sprachen: **Deutsch, Englisch**
- Sichtbarkeit: **Öffentlich**
- Preis: **Kostenlos**
- Trader: **Privatperson / Non-Trader**
- Kontakt: **rhodenhenning@gmail.com**
- Lizenz: **GPL-3.0-only**

## Dateien

- `dist/purefeed-1.1.7-extension.zip` – Store- und GitHub-ZIP
- `dist/SHA256SUMS` – Prüfsumme
- `store/screenshots/01-lesen.png`, `02-x-mit-zen.png`, `03-lesen.png`, `04-filter.png`, `05-artikel.png` – 1280×800, Nacht-Design
- `store/listing-de.md`, `store/listing-en.md` – Store-Texte
- `store/permissions.md` – Berechtigungsbegründung
- `store/privacy-answers.md` – Datenschutz-Antworten
- `docs/privacy.html` – öffentliche Datenschutzseite
- `PRIVACY.md` – Datenschutz im Repository
- `store/checklist.md` – kurze Prüfliste

## 1. Adressen

Der GitHub-Name `rhodenhenning-commits` steht in den Listing-Dateien, in
`privacy-answers.md` und in der Prüfliste. Das Repository ist öffentlich.

Die Datenschutz-URL prüfen:

```text
https://rhodenhenning-commits.github.io/purefeed/privacy.html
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

Das ZIP liegt unter `dist/`. Prüfsumme erzeugen:

```bash
sha256sum dist/purefeed-1.1.7-extension.zip > dist/SHA256SUMS
cat dist/SHA256SUMS
```

ZIP-Inhalt prüfen:

```bash
unzip -l dist/purefeed-1.1.7-extension.zip
```

Es dürfen keine Tests, Screenshots, `store/`, `node_modules/` oder interne Dateien enthalten sein.

## 3. ZIP in Chromium testen

```bash
rm -rf /tmp/purefeed-release
mkdir -p /tmp/purefeed-release
unzip -q dist/purefeed-1.1.7-extension.zip -d /tmp/purefeed-release
PF_EXTENSION_DIR=/tmp/purefeed-release npx playwright test tests/e2e/extension.spec.js tests/e2e/regressions.spec.js
```

Danach in `chrome://extensions` als entpackte Erweiterung laden und X öffnen. Prüfen:

- Zen-Button ist sichtbar und wechselt grün/rot.
- „Vorlesen“ und „Artikel“ liegen über X' Chat- und Grok-Buttons.
- Popup und Optionsseite sind 420 px breit.
- Keine Konsolenfehler.

## 4. GitHub-Repository

Lokal liegt ein Git-Repository mit Commit vor. Der Tag `v1.1.0` wird vor dem Push gesetzt. Es wurde **nicht** gepusht.

Auf GitHub ein leeres Repository anlegen, dann:

```bash
git remote add origin https://github.com/rhodenhenning-commits/purefeed.git
git push -u origin main
git push origin v1.1.0
```

Der Tag startet `.github/workflows/release.yml`. Der Workflow:

1. prüft Tag und Manifest-Version,
2. führt die Tests aus,
3. baut das ZIP,
4. testet das entpackte ZIP,
5. erstellt das GitHub-Release und hängt das ZIP an.

Nach dem Lauf prüfen: Release `v1.1.0`, ZIP vorhanden, Release-Text korrekt.

Falls der Workflow nicht läuft, das ZIP manuell an ein Release `v1.1.0` anhängen und `dist/SHA256SUMS` als Text in die Release-Notes aufnehmen.

## 5. GitHub Pages

Im Repository: **Settings → Pages**

- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/docs**

Nach dem Deployment öffnen:

```text
https://rhodenhenning-commits.github.io/purefeed/privacy.html
```

Die Seite muss ohne Login erreichbar sein. Diese URL in die Store-Texte und in `store/privacy-answers.md` eintragen.

## 6. Chrome Web Store

1. Im [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) anmelden.
2. Neues Element anlegen und `dist/purefeed-1.1.7-extension.zip` hochladen.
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

## Bekannte Grenzen

- Thread- und Anzeigenerkennung sind heuristisch.
- Artikel, Lesezeit und Vorlesen nutzen nur geladene Beiträge.
- Übersetzung hängt von Chrome und dem Sprachpaar ab.
- X-Änderungen können die Selektoren brechen.
- Die Store-Screenshots zeigen eine deutsche Oberfläche im Nacht-Design. Das englische Listing nutzt dieselben Bilder.
