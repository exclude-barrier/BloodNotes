# Blood Notes

[English](README.md) | **Deutsch**

Lokale Notizen-App für Windows und Linux, geschrieben in [Blood](https://github.com/anomalyco/blood) mit dem nativen Paket `ui`. Website: [bloodnotes.cloudfiebig.de](https://bloodnotes.cloudfiebig.de/de/)

## Funktionen

- Notizen mit Titel, mehrzeiligem Text und Tags anlegen, bearbeiten und löschen
- Suche über Titel, Text und Tags, ohne Unterscheidung von Groß- und Kleinschreibung
- Liste nach letzter Änderung sortiert
- Rückfrage vor dem Löschen und bevor ungespeicherte Änderungen verloren gehen (Notizwechsel, neue Notiz, Fenster schließen)
- Oberfläche auf Deutsch und Englisch: Deutsch bei deutscher Systemsprache, sonst Englisch

Tasten: `Strg+N` neue Notiz, `Strg+S` speichern, `Esc` Dialog abbrechen.

## Bauen und starten

### Windows

Voraussetzungen: Blood 0.0.30, LLVM/Clang mit `lld-link`, Visual Studio Build Tools und Windows SDK. Die geprüften Versionen stehen in [docs/spike.md](docs/spike.md).

```powershell
blood test
blood build --release blood_notes.main -o blood-notes.exe
.\blood-notes.exe
```

### Linux

Voraussetzungen: Blood 0.0.30, Clang 19 oder neuer, `wgpu-native` v29 in `/usr/local`, ein Vulkan-Treiber und einige Entwicklungspakete. [linux.yml](.github/workflows/linux.yml) installiert alles auf Ubuntu 24.04 und baut die App bei jeder Änderung. Nur dort ist sie unter Linux getestet, noch nicht von Hand.

```sh
blood build --release blood_notes.main -o blood-notes
./blood-notes
```

## Daten

Die Notizen liegen unter Windows in `%LOCALAPPDATA%\Blood-Notes\notes.json` und unter Linux in `~/.local/share/blood-notes/notes.json` (oder unter `XDG_DATA_HOME`). Die Umgebungsvariable `BLOOD_NOTES_PATH` legt einen anderen Pfad fest.

Vor jedem Speichern wird der vorige Stand nach `notes.json.bak` kopiert. Ist die Datei nicht lesbar, startet die App leer und sperrt das Speichern, damit nichts überschrieben wird. Dann die App schließen, `notes.json` reparieren oder durch die `.bak` ersetzen und neu starten.

## Grenzen

- Kein automatisches Speichern.
- Die App am besten nur einmal öffnen. Hat ein zweites Fenster oder ein anderes Programm die Datei geändert, verweigert die App das Speichern, statt sie zu überschreiben.
- Beim Herunterfahren, Neustarten oder Abmelden hält Blood Notes das Sitzungsende bei ungespeicherten Änderungen an und zeigt die Verwerfen-Rückfrage. Mit „Trotzdem herunterfahren“ kann Windows die App dennoch beenden; der ungespeicherte Entwurf geht dann verloren. Unter Linux fehlt dieser Schutz noch: Beim Abmelden geht ein ungespeicherter Entwurf verloren.
- Der Texteditor scrollt mit dem Cursor, nicht mit dem Mausrad. `Bild auf`/`Bild ab` fehlen. Beides ist eine Lücke in `ui` 0.1.0.
- Datumsangaben nutzen die beim Start gültige Zeitzone, auch für Notizen aus der anderen Hälfte des Jahres (Sommer-/Winterzeit).
- Blood ist pre-alpha, Windows wird dort als experimentell geführt.

## Stand

Version 0.1. In Arbeit ist 0.2: Markdown direkt im Text, eine `.md`-Datei je Notiz und ein neues Design. Der Entwurf steht in [docs/superpowers/specs](docs/superpowers/specs/2027-01-01-roter-faden-design.md).

## Lizenz

[MIT](LICENSE). Blood Notes ist ein unabhängiges Projekt und gehört nicht zu Anomaly, den Entwicklern der Sprache Blood.
