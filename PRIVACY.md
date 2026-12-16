# PureFeed – Datenschutzerklärung

**Stand:** 16. Dezember 2026  
**Verantwortlich:** Henning Rhoden, rhodenhenning@gmail.com  
**Gilt für:** PureFeed, Chrome-Erweiterung, Version 1.1.8

## Kurzfassung

PureFeed verarbeitet die sichtbaren Inhalte auf X lokal im Browser. Es gibt keinen eigenen PureFeed-Server, keine eigene Analytik, keine Werbung und keinen Verkauf von Daten.

## Welche Daten verarbeitet PureFeed?

- **Sichtbare X-Inhalte:** Beiträge, Namen, Profilbilder, Links, Bilder und Zähler werden lokal gelesen, um die Darstellung zu ändern, Filter anzuwenden, Threads zu verbinden und die Artikelansicht zu füllen. Diese Inhalte werden nicht an den Entwickler gesendet und nicht dauerhaft von PureFeed gespeichert.
- **Einstellungen:** Zen-Modus, Schrift, Größe, Breite, Papierfarbe, Kontrast, Filter, Ausnahmen und Zielsprache liegen in `chrome.storage.sync`. Bei aktivierter Chrome-Synchronisierung gleicht Chrome sie mit dem Google-Konto ab. PureFeed hat keinen Zugriff auf das Passwort des Kontos.
- **Lokale Zwischenspeicher:** Geladene Beiträge werden während der Seitensitzung im Arbeitsspeicher gehalten, damit Threads und Lesezeit funktionieren. Bei Navigation oder Neuladen werden sie verworfen.
- **Markdown-Export:** Nur auf ausdrücklichen Klick wird eine lokale Datei erstellt. Sie bleibt auf dem Gerät.
- **Sicherung:** Auf Klick entsteht eine JSON-Datei mit allen Einstellungen, auch Wortfilter und Ausnahmen. Sie bleibt auf dem Gerät und wird nicht hochgeladen.

PureFeed fragt keine X-Passwörter, Zahlungsdaten, Standortdaten oder Gesundheitsdaten ab.

## Übersetzung und Vorlesen

- **Übersetzung:** PureFeed nutzt die Translator-API von Chrome. Ob ein Sprachpaket verfügbar ist, wie es geladen wird und wo die Verarbeitung stattfindet, bestimmt Chrome. Es kann vom Sprachpaar abhängen. Ist die automatische Übersetzung eingeschaltet (Standard), startet die Übersetzung nach dem Aktivieren von Zen automatisch, sobald Chrome das Sprachpaket als verfügbar meldet; sonst erst auf Klick.
- **Vorlesen:** PureFeed nutzt die Sprachausgabe des Browsers. Manche Stimmen arbeiten lokal, andere können Text an den jeweiligen Anbieter übertragen. Das Vorlesen startet nur auf Klick.
- **Bilder und Links:** Beitragsbilder werden von X- bzw. CDN-Servern geladen. Links führen zu den jeweiligen Zielseiten.

## Weitergabe und Verkauf

PureFeed verkauft keine Daten und nutzt sie nicht für Werbung oder Profilbildung. Eine Weitergabe erfolgt nur, soweit sie für die genannten Funktionen technisch nötig ist:

- Chrome-Synchronisierung für Einstellungen,
- Chrome-Übersetzung für die Übersetzung,
- Browser- oder Systemstimmen für das Vorlesen,
- X-Server für die angezeigten Inhalte,
- GitHub Pages für diese Datenschutzseite.

GitHub Pages kann beim Aufruf technische Zugriffsdaten wie die IP-Adresse protokollieren. Dafür gilt die Datenschutzerklärung von GitHub.

## Speicherdauer

- Einstellungen bleiben gespeichert, bis du sie änderst, löschst oder die Erweiterung entfernst. Bei Chrome-Synchronisierung können sie zusätzlich im Google-Konto liegen.
- Seiteninhalte und Thread-Daten bleiben nur im Arbeitsspeicher der geöffneten Seite.
- Exportdateien bleiben an dem Ort, den du beim Speichern wählst.

## Deine Rechte

Du hast nach der DSGVO das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Widerspruch und Beschwerde bei einer Aufsichtsbehörde. Die meisten Daten kannst du selbst löschen:

- Einstellungen im Popup oder auf der Optionsseite zurücksetzen,
- die Erweiterung deinstallieren,
- synchronisierte Einstellungen im Google-Konto entfernen.

Für Fragen oder Löschungsanfragen: **rhodenhenning@gmail.com**

## Kinder

PureFeed richtet sich nicht an Kinder unter 13 Jahren. Für Nutzer unter 16 Jahren gilt zusätzlich das jeweilige Recht des Landes.

## Änderungen

Wenn sich die Datenverarbeitung ändert, wird diese Seite aktualisiert und das Datum oben angepasst. Die aktuelle Fassung ist immer über die Store- und Repository-Links erreichbar.

## English summary

PureFeed processes visible X content locally in your browser. There is no PureFeed server, no analytics, no advertising, and no sale of data.

- **Settings** are stored in `chrome.storage.sync` and may sync through your Google account.
- **Page content** stays in memory for the current page and is not sent to the developer.
- **Translation** uses Chrome's Translator API; **narration** uses browser voices. Some voices may send text to their provider. Narration starts only when you click it. When automatic translation is on (the default), translation starts after Zen is enabled as soon as Chrome reports the language pack as available; otherwise it starts on click.
- **Markdown export** creates a local file only when you click it.
- **Backup** writes a JSON file with all settings, including the word filter and exceptions, only when you click export. It stays on your device.
- **No sale or advertising use.** Technical providers are Chrome sync, Chrome translation, browser voices, X image servers, and GitHub Pages for this policy.
- **Contact:** rhodenhenning@gmail.com

This summary is for convenience. The German text above is the authoritative version.
