# Stand Blood Notes (2027-01-01)

Alle acht zuvor notierten Mängel sind behoben. Maßgeblich ist der Code; der Plan unter `docs/superpowers/plans` nennt teils alte Namen (`notes.main` statt `blood_notes.main`).

## Geprüft

- `blood check`, `blood test` (36 Tests) und `blood lint` enden mit 0, der `--release`-Build ebenso.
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
