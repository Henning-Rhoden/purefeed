# Prüfliste – Microsoft Edge Add-ons

## Vor dem Einreichen

- [ ] `npm run pack` ausgeführt; `dist/purefeed-1.2.0-extension.zip` und `dist/SHA256SUMS` geprüft.
- [ ] `npm run privacy:sync` ausgeführt; `docs/privacy-edge.html` ist unter der Datenschutz-URL erreichbar.
- [ ] Partner-Center-Konto für das Microsoft Edge-Programm ist aktiv.
- [ ] Manifest-Version ist `1.2.0`; `_locales/de` und `_locales/en` sind im ZIP.
- [ ] ZIP im Partner Center hochgeladen und ohne Validierungsfehler angenommen.
- [ ] Availability: Öffentlich, alle Märkte.
- [ ] Properties: Kategorie `Productivity`, Website, Support-Kontakt, Mature Content `Nein`.
- [ ] Privacy: Einzelzweck, Berechtigungen, Remote-Code `Nein`, Datennutzung und Datenschutz-URL
      `https://henning-rhoden.github.io/purefeed/privacy-edge.html` eingetragen.
- [ ] Store-Listing Deutsch aus `listing-de.md` und Englisch aus `listing-en.md` eingetragen.
- [ ] Logo `store/edge/logo-300.png` bei beiden Sprachen hochgeladen.
- [ ] Fünf Screenshots aus `store/screenshots/` (je 1280×800) hochgeladen.
- [ ] Suchbegriffe je Sprache geprüft (maximal 7 Begriffe, 21 Wörter, je 30 Zeichen).
- [ ] Notes for certification aus `certification-notes.md` eingefügt.
- [ ] Angaben im Privacy-Tab stimmen mit der Edge-Datenschutzseite überein.
- [ ] Keine Verweise auf andere Browser in den Edge-Listing-Texten.
- [ ] ZIP enthält keine Tests, Screenshots, `store/` oder interne Dateien.
- [ ] Publish geklickt und Bestätigung geprüft.

## Nach der Freigabe

- [ ] Store-Link notieren und im README ergänzen.
- [ ] Installation aus dem Edge Add-ons Store in einem frischen Profil testen.
- [ ] GitHub-Release und Datenschutzseite verlinken.
- [ ] Erste Rückmeldungen und Fehlerberichte beobachten.
