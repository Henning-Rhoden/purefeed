# PureFeed für Microsoft Edge Add-ons

Dieser Ordner bereitet die Einreichung im Microsoft Edge Add-ons Store über das Partner Center vor.
Die Erweiterung ist eine normale Manifest-V3-Erweiterung; das bestehende ZIP aus `npm run pack` wird
auch für Microsoft Edge verwendet.

## Paket und Voraussetzungen

- Paket bauen: `npm run pack` → `dist/purefeed-1.2.0-extension.zip` und `dist/purefeed-1.2.0-edge-extension.zip` (gleicher Inhalt, mit `dist/SHA256SUMS`)
- Microsoft-Konto für das [Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/public/login?ref=dd)
  und Registrierung für das Microsoft Edge-Programm.
- Das Manifest hat `default_locale: "de"` und enthält `_locales/de` sowie `_locales/en`. Name und
  Kurzbeschreibung kommen aus dem Manifest und sind im Partner Center schreibgeschützt.
- Datenschutzerklärung über GitHub Pages im PureFeed-Repo veröffentlichen:
  Die Seiten liegen unter `docs/privacy.html` und `docs/privacy-edge.html` und werden
  mit GitHub Pages (`main` / `/docs`) direkt ausgeliefert. Die Edge-Fassung ist unter
  `https://henning-rhoden.github.io/purefeed/privacy-edge.html` erreichbar.
  `npm run privacy:sync` prüft, dass beide Dateien vorhanden sind.

## Ablauf im Partner Center

1. **Create new extension** öffnen und `dist/purefeed-1.2.0-edge-extension.zip` hochladen.
2. **Availability:** Visibility **Public**, Markets **Alle** (einschließlich künftiger Märkte).
3. **Properties:**
   - Category: **Productivity**
   - Website: `https://github.com/Henning-Rhoden/purefeed`
   - Support contact: `rhodenhenning@gmail.com`
   - Mature content: **Nein**
4. **Privacy:** Die Angaben aus [`privacy-answers.md`](privacy-answers.md) eintragen. Die
   Berechtigungsbegründungen stehen zusätzlich in [`permissions.md`](permissions.md).
   Privacy Policy URL: `https://henning-rhoden.github.io/purefeed/privacy-edge.html`
5. **Store listings:** Für Deutsch und Englisch jeweils die Angaben aus
   [`listing-de.md`](listing-de.md) und [`listing-en.md`](listing-en.md) eintragen:
   - Beschreibung (jeweils 250 bis 10.000 Zeichen)
   - Logo: `store/edge/logo-300.png`
   - Screenshots: `store/screenshots/01-lesen.png` bis `05-artikel.png` (1280×800, maximal 6)
   - Suchbegriffe: maximal 7 Begriffe, maximal 21 Wörter, je maximal 30 Zeichen
   - Werbekacheln sind optional und können später ergänzt werden.
6. **Notes for certification:** Text aus [`certification-notes.md`](certification-notes.md) einfügen.
7. **Publish** klicken. Die Prüfung kann bis zu sieben Werktage dauern. Danach den Store-Link im
   README ergänzen und [`checklist.md`](checklist.md) abarbeiten.

## Maßangaben des Edge-Stores

| Feld               | Vorgabe                                            |
| ------------------ | -------------------------------------------------- |
| Logo               | 1:1, empfohlen 300×300, mindestens 128×128         |
| Screenshots        | maximal 6, je 1280×800 oder 640×480                |
| Beschreibung       | je Sprache 250 bis 10.000 Zeichen                  |
| Suchbegriffe       | maximal 7 Begriffe, 21 Wörter, je 30 Zeichen       |
| Kleine Werbekachel | optional, 440×280                                  |
| Große Werbekachel  | optional, 1400×560                                 |
| Kurzbeschreibung   | aus dem Manifest, nicht im Partner Center änderbar |

## Dateien

- `listing-de.md` – Listing-Felder auf Deutsch
- `listing-en.md` – Listing-Felder auf Englisch
- `logo-300.png` – Store-Logo
- `permissions.md` – Begründung der Berechtigungen
- `privacy-answers.md` – Antworten für die Privacy-Seite im Partner Center
- `certification-notes.md` – Hinweise für die Prüfer
- `checklist.md` – Prüfliste vor dem Einreichen

Quellen: [Publish a Microsoft Edge extension](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension)
und [Developer policies](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/store-policies/developer-policies).
