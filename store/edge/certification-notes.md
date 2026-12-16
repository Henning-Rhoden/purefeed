# Notes for certification (Microsoft Edge)

Copies of the notes in German and English. Paste one version into **Notes for certification** in
Partner Center before publishing.

## English

> PureFeed changes the reading view on X. It needs no test account from the developer: open
> `https://x.com/home` in Microsoft Edge after signing in with your own X account.
>
> How to test:
>
> 1. Install the extension. Zen mode is off by default, so the page looks unchanged at first.
> 2. Click the **Zen** button at the bottom right, or press `Alt` + `Z`. The timeline becomes a calm
>    reading column. The Zen button is green when Zen is active and red when it is off.
> 3. Open the popup and the options page from the toolbar to test typography, contrast (20–100 %),
>    filters, exceptions, backup, narration and translation. The options page is also available from
>    `edge://extensions`.
> 4. Click **Article** (Artikel) at the bottom right to open the article view for the loaded feed or a
>    loaded thread. **Read aloud** starts narration only on click. Translation uses the Microsoft Edge
>    Translator API when a language pack is available.
> 5. On `https://x.com/home`, filters can hide words, ads, reposts and suggestions. Test text can be
>    added in Settings → Filter (Wortfilter) and exceptions in the same tab.
>
> Notes:
>
> - Permissions used: `storage`, host access to `https://x.com/*` and `https://twitter.com/*`,
>   web-accessible scripts for local sorting/counting, and the `Alt` + `Z` command.
> - No remote code is loaded. No analytics, no advertising, no developer server.
> - Thread and ad detection are heuristics based on X's visible page structure. X can change its
>   layout, so a feature may occasionally miss a post.
> - Settings can sync through Microsoft Edge when sync is enabled.
> - Privacy policy: https://rhodenhenning-commits.github.io/purefeed-privacy/edge.html
> - Source code (GPL-3.0-only): https://github.com/rhodenhenning-commits/purefeed

## Deutsch

> PureFeed ändert die Leseansicht auf X. Es ist kein Testkonto des Entwicklers nötig: Öffne
> `https://x.com/home` in Microsoft Edge und melde dich mit deinem eigenen X-Konto an.
>
> So testest du:
>
> 1. Installiere die Erweiterung. Zen ist standardmäßig aus, die Seite bleibt zunächst unverändert.
> 2. Klicke unten rechts auf **Zen** oder drücke `Alt` + `Z`. Die Timeline wird zur ruhigen
>    Lesespalte. Der Zen-Knopf ist grün, wenn Zen aktiv ist, und rot, wenn es aus ist.
> 3. Öffne das Popup und die Optionsseite über die Symbolleiste, um Schrift, Kontrast (20–100 %),
>    Filter, Ausnahmen, Sicherung, Vorlesen und Übersetzen zu testen. Die Optionsseite ist auch unter
>    `edge://extensions` erreichbar.
> 4. Klicke unten rechts auf **Artikel**, um die Artikelansicht für den geladenen Feed oder einen
>    geladenen Thread zu öffnen. **Vorlesen** startet nur auf Klick. Die Übersetzung nutzt die
>    Translator-API von Microsoft Edge, wenn ein Sprachpaket verfügbar ist.
> 5. Auf `https://x.com/home` blenden Filter Wörter, Werbung, Reposts und Vorschläge aus. Testwörter
>    trägst du unter Einstellungen → Filter (Wortfilter) ein, Ausnahmen im selben Tab.
>
> Hinweise:
>
> - Berechtigungen: `storage`, Seitenzugriff auf `https://x.com/*` und `https://twitter.com/*`,
>   Web-Ressourcen für lokales Sortieren/Zählen und der Befehl `Alt` + `Z`.
> - Es wird kein Remote-Code geladen. Keine Analytik, keine Werbung, kein Entwickler-Server.
> - Thread- und Anzeigenerkennung sind Heuristiken auf Basis der sichtbaren X-Seitenstruktur. X kann
>   sein Layout ändern; dadurch kann eine Funktion einen Beitrag gelegentlich übersehen.
> - Einstellungen können über Microsoft Edge synchronisiert werden, wenn die Synchronisierung aktiv ist.
> - Datenschutzerklärung: https://rhodenhenning-commits.github.io/purefeed-privacy/edge.html
> - Quellcode (GPL-3.0-only): https://github.com/rhodenhenning-commits/purefeed
