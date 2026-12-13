# Berechtigungen – Begründung für den Store

## Einzelzweck

PureFeed macht das Lesen auf X ruhiger: eine zentrierte Magazinspalte, weniger Ablenkung, Filter,
Artikelansicht und Vorlesen. Die Erweiterung hat keinen anderen Zweck.

## `storage`

**Begründung:** PureFeed speichert die Einstellungen der Nutzer, darunter Zen-Modus, Schrift, Größe,
Breite, Papierfarbe, Kontrast, Filter, Ausnahmen und Zielsprache. `chrome.storage.sync` sorgt dafür,
dass diese Einstellungen auf Wunsch über Chrome synchronisiert werden. Es werden keine Passwörter
oder Zahlungsdaten gespeichert.

## Host-Berechtigung `https://x.com/*` und `https://twitter.com/*`

**Begründung:** Der Content-Script liest die sichtbare X-Oberfläche, um Beiträge zu erkennen, die
Darstellung zu ändern, Filter anzuwenden, Threads zu verbinden und die Artikelansicht zu füllen.
Ohne diese Berechtigung kann PureFeed auf X nicht arbeiten. Andere Websites werden nicht gelesen.

## `web_accessible_resources`: `thread-worker.js`, `worker-core.js`

**Begründung:** Der Worker sortiert größere Beitragsmengen und zählt Wörter, ohne die Seite zu
blockieren. `worker-core.js` enthält die gemeinsamen, reinen Helfer für Worker und Haupt-Thread. Beide
Dateien sind nur für X- und Twitter-Seiten freigegeben. Es wird kein externer Code geladen.

## `commands`

**Begründung:** Der Befehl `toggle-zen` bildet den Standard-Shortcut `Alt` + `Z`. Nutzer können die
Belegung in `chrome://extensions/shortcuts` ändern. Der Befehl benötigt keine zusätzliche
Berechtigung.

## Kein Remote-Code

PureFeed lädt keinen JavaScript-Code von Servern. Alle Skripte liegen im Paket. Es gibt kein `eval`
und keine dynamische Codeausführung.

## Keine Analytik

PureFeed enthält keine Analyse-, Werbe- oder Tracking-Dienste. Es gibt keinen eigenen Server.
