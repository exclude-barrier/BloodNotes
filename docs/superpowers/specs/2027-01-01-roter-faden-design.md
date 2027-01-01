# Blood Notes 0.2: Markdown-Editor mit rotem Faden

Vom Nutzer gewählt am 2027-01-01: Entwurf „roter Faden“, Markdown direkt im Text, einzelne `.md`-Dateien.

## Ziel

Eine ruhige, dunkle und eigenständige Notizen-App für Windows, in der Markdown beim Schreiben schon fertig aussieht. Die Notizen bleiben normale Dateien, die auch andere Programme öffnen.

## Aussehen

Nachtrag 2027-01-01: Die Optik folgt auf Wunsch des Nutzers der Designsprache von blood-lang.org. Sie ersetzt Serifen und warme Töne des ersten Entwurfs, der Aufbau bleibt.

- Farben: Grund `#0a0a0a`, Flächen `#141414`, Auswahl `#1c1c1c`, Linien `#262626`, Text `#f2f2f2`, leiser Text `#8a8a8a`, Rot `#dc1f3a`.
- Schrift: OpenMono Kinky überall, Überschriften in der schmalen Variante, groß geschrieben und leicht gesperrt (nur Darstellung, der Text bleibt unverändert). Schriftzug „BLOOD NOTES“ in Anton mit Tropfen. Beide Schriften liegen unter der OFL mit Lizenztext bei.
- Eckige Kanten, dünne Linien, viel Abstand. Keine Verläufe, kein Leuchten.
- Roter Faden links neben dem Text: ein Knoten je Überschrift, der aktuelle Abschnitt größer. Klick auf einen Knoten springt dorthin.
- Rot sonst nur für Schriftzug, erledigte Aufgaben, Cursor und gestempelte Marken (`==Text==` und Tags: schwarze Großbuchstaben auf Rot).
- Auswahl in der Liste durch eine hellere Fläche, nicht durch Rot.
- Links: Schriftzug, Suche, Knopf für neue Notiz, Liste mit Titel, Datum und einer Vorschauzeile.
- Unten: Speicherstand, Wortzahl, erledigte Aufgaben, Tags.

## Verhalten

- Nur der Block mit dem Cursor zeigt seine Markdown-Zeichen, alles andere erscheint fertig.
- Überschriften, Listen, Aufgaben zum Anklicken, Zitate, Code, Links, fett und kursiv.
- Automatisches Sichern nach einer Schreibpause, beim Notizwechsel und beim Schließen. Die Rückfrage bleibt nur, wenn das Sichern scheitert.
- Suchen und Ersetzen in der Notiz, Schnellwechsel mit `Strg+K`.

## Ablage

- Ordner `%LOCALAPPDATA%\Blood-Notes\notes`, `BLOOD_NOTES_PATH` zeigt künftig auf einen Ordner.
- Eine Datei je Notiz, Dateiname aus dem Titel, für Windows bereinigt, bei Gleichstand nummeriert.
- Tags und Erstelldatum im YAML-Kopf. Unbekannte Felder bleiben unverändert erhalten.
- Gelöschte Notizen wandern in den Unterordner `.trash`.
- Beim ersten Start wird eine vorhandene `notes.json` übernommen. Die alte Datei bleibt unverändert liegen.
- Von außen geänderte Dateien werden nie still überschrieben.

## Ansätze für den Editor

1. Kern von Barkdown (MIT, mit Lizenzhinweis) übernehmen und anpassen. **Gewählt.** In einer Testkopie bestanden unter Blood 0.0.30 auf Windows 154 von 156 ausgeführten Kern-Tests; die zwei Abweichungen betreffen `Cmd+Backspace`.
2. Eigener Block-Editor auf `md` und `View.on_input`. Ausweichweg, mehr Aufwand und mehr eigene Fehlerquellen.
3. `v.editor` mit getrennter Leseansicht. Vom Nutzer nicht gewählt.

## Nicht enthalten

KI, Cloud, Konten, Plugins, Graph. Erst danach: Links zwischen Notizen, Tabs, Tabellen bearbeiten, Bilder.

## Abnahme

- Bestehende Notizen sind nach dem Umstieg vollständig vorhanden.
- Zufällige Eingaben und Rückgängig verlieren keinen Text (Fuzz-Test).
- Eine in der App gespeicherte und extern gelesene Datei enthält exakt den geschriebenen Markdown-Text.
- Das echte Fenster entspricht dem Entwurf; Tippen, Umlaute, Auswahl, Kopieren und Einfügen sind dort geprüft.
