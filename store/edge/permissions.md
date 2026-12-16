# Berechtigungen – Begründung für das Partner Center (Microsoft Edge)

## Single purpose

> PureFeed makes X easier to read by providing a calm magazine layout, Zen mode, filters, an article
> view, narration and translation.

## Permission justification

### `storage`

PureFeed speichert die Einstellungen der Nutzer: Zen-Modus, Schrift, Größe, Breite, Papierfarbe,
Kontrast, Filter, Ausnahmen, Zielsprache und Schalter. Die Einstellungen liegen im synchronisierten
Erweiterungsspeicher von Microsoft Edge und können über das Microsoft-Konto abgeglichen werden. Es
werden keine Passwörter oder Zahlungsdaten gespeichert.

### Host permission `https://x.com/*` and `https://twitter.com/*`

Das Content-Script liest die sichtbare X-Oberfläche, um Beiträge zu erkennen, die Darstellung zu
ändern, Filter anzuwenden, Threads zu verbinden und Artikelansicht sowie Vorlesen zu füllen. Ohne
diese Berechtigung kann PureFeed auf X nicht arbeiten. Andere Websites werden nicht gelesen.

### `web_accessible_resources`: `thread-worker.js`, `worker-core.js`

Der Worker sortiert größere Beitragsmengen und zählt Wörter, ohne die Seite zu blockieren.
`worker-core.js` enthält die gemeinsamen, reinen Helfer für Worker und Haupt-Thread. Beide Dateien
sind nur für X- und Twitter-Seiten freigegeben. Es wird kein externer Code geladen.

### `commands`

Der Befehl `toggle-zen` bildet den Standard-Shortcut `Alt` + `Z`. Nutzer können die Belegung in
`edge://extensions/shortcuts` ändern. Der Befehl benötigt keine zusätzliche Berechtigung.

## Remote code

**Nein.** PureFeed lädt keinen JavaScript-Code von Servern. Alle Skripte liegen im Paket. Es gibt
kein `eval` und keine dynamische Codeausführung.

## Analytics

PureFeed enthält keine Analyse-, Werbe- oder Tracking-Dienste. Es gibt keinen eigenen Server.
