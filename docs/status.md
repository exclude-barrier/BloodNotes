# Stand Blood Notes (2027-01-01)

Alle acht zuvor notierten Mängel sind behoben. Maßgeblich ist der Code; der Plan unter `docs/superpowers/plans` nennt teils alte Namen (`notes.main` statt `blood_notes.main`).

## Geprüft

- `blood check`, `blood test` (38 Tests) und `blood lint` enden mit 0, der `--release`-Build ebenso.
- Im echten Fenster: Tippen mit Umlauten, Zeilenumbruch im Text, Tags, Speichern, Anzeige in der Liste, kein Konsolenfenster.
- Nur automatisiert, über die gezeichnete Oberfläche ohne echtes Fenster: Notizwechsel mit Rückfrage, Löschdialog, Suche, `Strg+S`, `Esc`.
- Nur als Logiktest: Schließen mit Rückfrage, Sperre bei defekter Datei, fehlgeschlagenes Speichern, Schutz vor fremden Änderungen an der Datei.
- Starttest der EXE mit gültiger und mit defekter Datei: Fenster öffnet sich, Datei bleibt unverändert.
- Windows-Sitzungsende per gezielter Testnachricht: Das Win32-Testfenster blockiert mit Entwurf, meldet Windows den Grund und gibt die Sperre im sauberen Zustand frei. Das saubere Fenster der Release-EXE stimmt zu.

## Noch von Hand zu prüfen

1. App neu starten: Notizen sind wieder da.
2. Fenster mit ungespeicherten Änderungen über das X schließen: Rückfrage erscheint.
3. `notes.json` absichtlich beschädigen: App startet mit Hinweis, Speichern ist gesperrt.
4. Echtes Herunterfahren, Neustarten oder Abmelden mit ungespeichertem Entwurf: Windows zeigt den Sperrgrund und Blood Notes die Verwerfen-Rückfrage.

Dafür `BLOOD_NOTES_PATH` auf eine Testdatei setzen.

## Technische Hinweise

- Dokument und Pane eines `ui.SharedDocument` liegen in derselben Registry und brauchen verschiedene Schlüssel, sonst liefert `mount` `None`.
- Die Fenster-ID beim `mount` muss zur Szene passen; das erste Fenster von `ui.app.Runner` hat die ID 1.
- `ui.run` kann das Schließen nicht abfangen, deshalb `ui.app.Runner` mit `Shell.on_close`.

## Übergabe (2027-01-01, abends)

- Oberfläche, READMEs und Website sind zweisprachig. Neue Texte in `app.blood` immer über `say(s, de, en)`.
- Linux: `.github/workflows/linux.yml` baut, testet und öffnet das Fenster unter Xvfb auf Ubuntu 24.04. Nicht geprüft: Tippen und Speichern von Hand, Wayland, echte Grafikkarte. Ein Schutz beim Abmelden fehlt (`linux/session.c`).

Teile für 0.2 liegen in Kopien unter `%TEMP%` und sind noch nicht eingebaut:

- `bn-demo`: Schriften, `fonts.blood`, `tools/capture-window.ps1`. Laut Agent fertig, Abnahme fehlt.
- `bn-editor`: Kern des Markdown-Editors, 195 Tests. Es fehlen Zeichnen, Cursor, roter Faden, Scrollen und Demo. `editor/paths` wird nicht gebraucht.
- `bn-store`: `vault.blood`. Der Übernahmetest kompiliert nicht (`vault_tests.blood:69`, `Vec<Note>` angeben). Es fehlen Abbruchtest der Übernahme, Fuzz-Test und automatisches Sichern.

Der neue Code muss auch unter Linux laufen.

## Website

Der Quelltext liegt in `website/`: `public/` sind die Seiten (Englisch unter `/`, Deutsch unter `/de/`), `compose.yaml` startet nginx hinter dem Nginx Proxy Manager. `blood.js` zeichnet Titel, Faden und Becken, `demo.js` die schreibende Notiz. Nach Änderungen an CSS oder JS die Zahl hinter `?v=` in beiden `index.html` erhöhen, weil der Proxy diese Dateien zwischenspeichert. Ein Push aktualisiert nur GitHub, nicht den Server.
