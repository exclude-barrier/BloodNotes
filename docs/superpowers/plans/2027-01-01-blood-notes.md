# Blood Notes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine lokale Desktop-Notizen-App in Blood für Windows 10/11 x86-64 bauen, mit Liste, Suche, Erstellen, Bearbeiten und Löschen von Notizen und dauerhafter Ablage in einer JSON-Datei.

**Architecture:** Drei Schichten mit klarer Grenze: reiner Kern (`notes.core`: Daten, Validierung, Suche, Sortierung, JSON), Persistenz (`notes.store`: Datei lesen/schreiben, atomar-artig mit `.bak`), Oberfläche (`notes.app`/`notes.main`: `ui`-Fenster mit `draw`/`on`). Der Kern kennt weder UI noch Dateisystem und ist ohne Fenster testbar. Ist `pkg/ui` auf Windows nicht lauffähig (Gate in Task 1), wird nur die UI-Schicht durch `pkg/tui` ersetzt — Kern und Store bleiben unverändert.

**Tech Stack:** Blood **v0.0.30** (pre-alpha, Default-Branch `dev`; Release enthält `blood-0.0.30-windows-x86_64.zip`, SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`), `pkg/ui` + `ui.app`, `std.json` (`@derive(std.Json)`), `std.sys.Fs`, `std.sys.Env`, `std.time`. Keine Datenbank, kein Cloud-/Sync-Backend, keine zusätzlichen Pakete, solange nicht nötig.

**Spec:** Dieser Plan ist zugleich die Spezifikation. Annahmen und Defaults stehen in „Design-Entscheidungen“ und dürfen erst nach Nutzerfreigabe geändert werden.

## Global Constraints

- Blood ist early pre-alpha: keine Abwärtskompatibilität vor 1.0. Compiler- und Paketversionen in `workspace.blood`/`package.blood` pinnen und nach jeder Änderung `blood pkg lock` ausführen.
- Windows x86-64 ist experimentell. `pkg/ui` wurde nach dem Store-Rewrite auf Windows noch nicht erneut getestet ([Windows-Guide](https://raw.githubusercontent.com/anomalyco/blood/dev/docs/windows-bootstrap.md)). Task 1 ist ein hartes Gate: kein UI-Code, bevor `ui.checklist.main` auf dieser Maschine läuft oder der Fallback auf `tui` entschieden ist.
- Auf Windows werden Toolchain-Downloads und `blood toolchain default` noch nicht unterstützt — jede benötigte Version muss manuell installiert werden ([packages-Guide](https://raw.githubusercontent.com/anomalyco/blood/dev/docs/guide/packages.md)).
- Keine Cloud, kein Konto, kein Sync, keine Verschlüsselung, kein Markdown-Rendering, keine Anhänge, keine Mehrbenutzer-Unterstützung in V1.
- Persistenz nur lokal: Standardpfad `%LOCALAPPDATA%\Blood-Notes\notes.json`, Überschreibung per Umgebungsvariable `BLOOD_NOTES_PATH`. Eine defekte Datei wird nie still überschrieben; `.bak` wird vor jedem Schreiben angelegt.
- Tests zuerst für Kern und Store. UI-Logik wird über `ui.FakeShell` getestet; `draw` darf keine I/O, Mutation oder Zufall enthalten.
- Workspace ist noch kein Git-Repo. Commits erst, wenn der Nutzer ein Repo will; bis dahin sind Verifikationsläufe der Nachweis.
- Vor jedem neuen Helper: `blood pkg search <kw>` und `blood map --sig 'std.*<kw>*'` prüfen, statt etwas neu zu schreiben (Blood-Skill).
- Sichtbare Texte auf Deutsch.

## Änderungen nach letzter Recherche (2027-01-01)

- **Version festgezogen:** v0.0.30 statt „latest“. Das Windows-ZIP existiert und wurde im Release per Cold-Bootstrap verifiziert; `pkg/ui` auf Windows bleibt trotzdem ungetestet seit dem Store-Rewrite, daher Gate in Task 1 unverändert.
- **Lokaler Stand:** Visual Studio Build Tools 2022 (17.14.45) ist installiert; fehlen nur LLVM/Clang/`lld-link` und Blood selbst. PowerShell 5.1 läuft `install.ps1` auch.
- **`.bak` ohne Rename:** `std.sys.Fs` wird nicht als Rename-/Copy-API vorausgesetzt. `save` liest die alte Datei (`read_text`) und schreibt sie als `.bak` (`std.sys.write_text`), dann die neue Datei; Elterverzeichnis über `std.path.parent`.
- **Fallback gestärkt:** `pkg/tui` hat keine C-Quellen, `TestApp` und `tui.kit.confirm_dialog` — die `tui`-Alternative ist damit testbar, nicht nur eine Notlösung.
- **Tests bestätigt:** `std.r#test.TempDir.with_prefix` und `provide { std.sys.MemFs }` sind die vorgesehenen Test-Layer ([testing-Guide](https://raw.githubusercontent.com/anomalyco/blood/dev/docs/guide/testing.md)).

## Design-Entscheidungen (Defaults, korrigierbar)

| Entscheidung | Default | Begründung |
|---|---|---|
| Oberfläche | Native `ui` (`ui.app.run`), Fenster 900×600 | Blood-Standard für Desktop-Apps; `draw`/`on`-Muster aus `pkg/ui/examples/checklist.blood` |
| Fallback, falls UI-Gate scheitert | `pkg/tui` (Terminal), gleiche Kern-/Store-Schicht | Kleinster Eingriff, gleiche Features, lauffähig ohne GPU |
| Speicherformat | JSON-Datei mit Hülle `{ next_id, notes }` | Einfach, lesbar, `std.json` vorhanden; SQLite (`bsqlite`) erst nach erfolgreichem UI-Gate als Option |
| Notiz-Felder | `id: u64`, `title: str`, `body: str`, `tags: Vec<str>`, `created: i64`, `modified: i64` (Unix-Sekunden) | Genügt für V1; Zeitstempel aus `std.time` |
| IDs | Sequenz aus `next_id`, nie wiederverwendet | Deterministisch testbar, keine Zufallsabhängigkeit |
| Suche | Case-insensitive `contains` über Titel, Text und Tags; leere Anfrage = alle | Kein Index, kein Fuzzy in V1 |
| Sortierung | `modified` absteigend | Jüngste Notiz oben |
| Speichern | Explizit per „Speichern“-Button (kein Autosave des Entwurfs) | Entwurfs- und gespeicherte Daten bleiben getrennt; Fehler sichtbar |
| Löschen | Bestätigung im UI (`pending_delete`), dann Speichern der Datei | Kein versehentliches Datenverlust |
| Validierung | Titel darf nach `trim()` nicht leer sein; Text und Tags dürfen leer sein | Mindestqualität ohne Übersteuerung |
| Leere Tags-Eingabe | Komma-getrennt, Leerzeichen trimmen, Duplikate entfernen | Einfache, vorhersagbare Eingabe |

## Review Focus

1. **Defekte `notes.json`** (kaputte JSON, falsche Typen): App zeigt Fehlermeldung und schreibt nichts. Test in Task 4.
2. **Leerzeichen-Titel / nur-Leerzeichen-Tags:** Wird abgelehnt bzw. normalisiert. Test in Task 3.
3. **Neustart-Persistenz:** Nach `Save` + Neustart muss die Notiz wieder da sein, mit gleicher `id`. Akzeptanztest in Task 7.
4. **Löschen ohne Bestätigung:** `Delete` ohne vorheriges `ConfirmDelete` darf nichts entfernen. Test in Task 5.
5. **Unicode im Text:** UTF-8-Rundreise über JSON muss Zeichen unverändert halten. Test in Task 3/4.

---

## Datei-Struktur (nach `blood new`, Layout wird in Task 2 verifiziert)

- `package.blood` — Manifest: `name: "blood-notes"`, `entry: "notes.main"`, Dep `ui` (`allow_ffi: true`, Callback `blood_ui_live_relayout_cb`), `caps: [.Fs, .Env, .Clock]`; ggf. `ui.app` als Dep.
- `main.blood` — `namespace notes.main`: lädt Store, startet `ui.app.run`.
- `core.blood` — `namespace notes.core`: Typen, Validierung, Suche, Sortierung, Tags-Parsing.
- `core_tests.blood` — Tests für Kern (Sibling-`_tests.blood`-Konvention).
- `store.blood` — `namespace notes.store`: Laden/Speichern, Pfad-Logik, `.bak`.
- `store_tests.blood` — Tests für Store (`MemFs`/`TempDir`).
- `app.blood` — `namespace notes.app`: `State`, `Msg`, `draw`, `on` (UI-Schicht).
- `app_tests.blood` — FakeShell-Tests für Auswahl, Entwurf, Speichern, Löschen.
- `README.md` — Installation, Start, Datenpfad, Features.
- `docs/spike.md` — Ergebnis des Gates aus Task 1 (Versionen, Befehle, Exit-Codes, Entscheidung native UI vs. `tui`).

---

### Task 1: Gate — Blood installieren und native UI auf Windows verifizieren

**Files:**
- Create: `docs/spike.md`

**Interfaces:**
- Produces: Entscheidung `UI = native` oder `UI = tui`, eingetragen in `docs/spike.md` und in Task 5/6 verwendet.

- [ ] **Step 1: Voraussetzungen prüfen**

Run (PowerShell):
```powershell
winget install LLVM.LLVM
# Visual Studio Build Tools 2022 (17.14.45) ist auf dieser Maschine bereits installiert
clang --version; lld-link --version; pwsh --version
```
Expected: Clang 16+ und `lld-link.exe` vorhanden. PowerShell 5.1 ist für `install.ps1` ausreichend. Falls Clang fehlt: installieren und neu prüfen.

- [ ] **Step 2: Blood installieren und Version pinnen**

Inspeziere zuerst `https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.ps1`, dann:
```powershell
pwsh -File install.ps1 -Version 0.0.30
blood --version
```
Expected: `blood --version` läuft und meldet 0.0.30. Das Windows-ZIP `blood-0.0.30-windows-x86_64.zip` existiert (SHA-256 oben). Nur wenn die Installation scheitert: Build aus Quelle nach [Windows-Guide](https://raw.githubusercontent.com/anomalyco/blood/dev/docs/windows-bootstrap.md) — dann ist das Gate „nicht bestanden“, Entscheidung `UI = tui`, Kern/Store trotzdem weiter.

- [ ] **Step 3: `blood new` Smoke-Test**

```powershell
blood new hello
cd hello
blood test
blood build hello.main -o hello.exe
.\hello.exe
```
Expected: Tests grün, Programm läuft. Fehler hier = Toolchain-Problem, kein App-Problem; beheben, bevor weitergegangen wird.

- [ ] **Step 4: `ui`-Smoke-Test**

```powershell
git clone -c core.autocrlf=false -c core.eol=lf -c core.symlinks=false https://github.com/anomalyco/blood.git blood-upstream
cd blood-upstream
blood run ui.checklist.main
```
Expected: Fenster mit Checkliste öffnet sich und reagiert. Schlägt es fehl (`ui.run` gibt `2` zurück oder Build-Fehler), `UI = tui` entscheiden und in `docs/spike.md` dokumentieren.

- [ ] **Step 5: Ergebnis festhalten**

Schreibe `docs/spike.md`: installierte Blood-Version, Clang-Version, Befehle mit Exit-Codes, UI-Entscheidung. Keine App-Dateien in diesem Task.

---

### Task 2: Projekt scaffolden und Manifest setzen

**Files:**
- Create: `package.blood`, `main.blood` (aus `blood new`, danach angepasst)
- Modify: `package.blood`

**Interfaces:**
- Produces: Entry `notes.main` (`pub fn main() -> u8`), Manifest mit `ui`-Dep und `caps: [.Fs, .Env, .Clock]`.

- [ ] **Step 1: Gerüst erzeugen**

```powershell
blood new blood-notes
```
Expected: Projekt entsteht. Falls `blood new` in den leeren Workspace-Ordner `.` erwartet oder ablehnt: im übergeordneten Ordner erzeugen und generierte Dateien in den Workspace ziehen; tatsächliches Layout (Dateinamen, Namespace, `entry`) in diesem Task verifizieren und oben in „Datei-Struktur“ korrigieren.

- [ ] **Step 2: Manifest anpassen**

`package.blood` setzen:
```blood
Package {
    name: "blood-notes"
    entry: "notes.main"
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    ]
    caps: [.Fs, .Env, .Clock]
}
```
`blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb` verwenden, falls das Manifest-Format abweicht. `blood pkg lock` ausführen.

- [ ] **Step 3: Verifizieren**

Run: `blood check` — Expected: grün. Run: `blood test` — Expected: grün (generierter Smoke-Test).

---

### Task 3: Kern — Notiz-Typen, Validierung, Suche, Sortierung

**Files:**
- Create: `core.blood`, `core_tests.blood`

**Interfaces:**
- Produces:
  - `pub struct Note { id: u64, title: str, body: str, tags: Vec<str>, created: i64, modified: i64 }` mit `@derive(std.Json, Eq, Show)`
  - `pub struct StoreFile { next_id: u64, notes: Vec<Note> }` mit `@derive(std.Json)`
  - `pub fn validate_title(title: str) -> bool` (nach `trim()` nicht leer)
  - `pub fn parse_tags(input: str) -> Vec<str>` (Komma, trim, Duplikate entfernen, Reihenfolge behalten)
  - `pub fn search(notes: [Note], query: str) -> Vec<Note>` (case-insensitive über Titel/Text/Tags; leere Anfrage = alle)
  - `pub fn sort_by_modified(notes: Vec<Note>) -> Vec<Note>` (absteigend)
  - `pub fn next_id(store: StoreFile) -> u64` (gibt `store.next_id` zurück; Aufrufer erhöht danach)

- [ ] **Step 1: Failing Tests schreiben** (`core_tests.blood`)

Tests: leere/Leerzeichen-Titel abgelehnt, gültiger Titel akzeptiert; `parse_tags(" b, a, b, ") == ["b", "a"]`; Suche findet „Milch“ in Titel, Text und Tag case-insensitiv; leere Suche gibt alle; Sortierung nach `modified` absteigend; Unicode-Rundreise (Titel „Grüße ✓“ bleibt erhalten).

- [ ] **Step 2: Tests laufen lassen und Fehlschlag bestätigen**

Run: `blood test core_tests.blood` — Expected: FAIL (Typen/Funktionen fehlen).

- [ ] **Step 3: Kern implementieren** (`core.blood`)

Vorher `blood map --sig 'std.text.*'` und `blood map --sig 'std.json.*'` prüfen. Case-insensitiv: ASCII-Lowercasing über `std.text.ascii_lower_str` (Unicode-Faltung in V1 nicht nötig — im Plan als bekannte Grenze vermerken). Keine I/O im Kern.

- [ ] **Step 4: Tests grün**

Run: `blood test core_tests.blood` — Expected: PASS. Run: `blood check` — Expected: grün.

---

### Task 4: Persistenz — Laden und Speichern der JSON-Datei

**Files:**
- Create: `store.blood`, `store_tests.blood`

**Interfaces:**
- Consumes: `notes.core.StoreFile`, `Note`.
- Produces:
  - `pub fn default_path() -> str` — `BLOOD_NOTES_PATH` aus `std.sys.Env`, sonst `%LOCALAPPDATA%\Blood-Notes\notes.json` (Fallback `notes.json` im Arbeitsverzeichnis, wenn Env fehlt).
  - `pub fn load(path: str) -> Result<StoreFile, std.sys.IoError>` — fehlende Datei = leere `StoreFile { next_id: 1, notes: [] }`; kaputte JSON = Fehler (kein stilles Leeren).
  - `pub fn save(path: str, store: StoreFile) -> Result<(), std.sys.IoError>` — vorhandene Datei zuerst als `path + ".bak"` schreiben (Inhalt via `read_text`/`write_text`, kein Rename vorausgesetzt), dann neue Datei schreiben; Elterverzeichnis über `std.path.parent` + `std.sys.Fs.make_dir_all` anlegen.
  - `pub fn encode(store: StoreFile) -> str` / `pub fn decode(text: str) -> Result<StoreFile, std.json.Bad>` (JSON über `std.json`).

- [ ] **Step 1: Failing Tests schreiben** (`store_tests.blood`)

Tests: fehlende Datei → leeres Store; Rundreise `save`/`load` mit zwei Notizen; kaputte JSON → Fehler, Datei unverändert; `.bak` existiert nach zweitem Speichern; Pfad aus `BLOOD_NOTES_PATH` wird verwendet. Tests mit `std.r#test.TempDir` (TempDir-Konvention aus dem Blood-Skill) bzw. `MemFs` — je nachdem, was `blood guide testing` vorgibt.

- [ ] **Step 2: Fehlschlag bestätigen**

Run: `blood test store_tests.blood` — Expected: FAIL.

- [ ] **Step 3: Store implementieren**

Zuerst `blood map --sig 'std.sys.Fs.*'` und `blood map --sig 'std.path.*'` prüfen. `.bak` wird über `read_text` + `write_text` erzeugt (kein Rename vorausgesetzt); Grenze im Code mit `shortcut:`-Kommentar markieren: „kein atomares Rename auf Windows; `.bak` schützt vor Verlust, nicht vor Teilschreibfehlern“.

- [ ] **Step 4: Tests grün**

Run: `blood test store_tests.blood` — Expected: PASS. Run: `blood lint` — Expected: keine Fehler.

---

### Task 5: UI — State, Nachrichten und Fenster

**Files:**
- Create: `app.blood`, `app_tests.blood`

**Interfaces:**
- Consumes: `notes.core.*`, `notes.store.*`.
- Produces:
  - `pub enum Msg { Select(u64), New, Save, Delete, ConfirmDelete, CancelDelete, Search(str), TitleChange(str), BodyChange(str), TagsChange(str) }`
  - `pub struct State { notes: Vec<Note>, query: str, selected_id: Option<u64>, draft_title: str, draft_body: str, draft_tags: str, pending_delete: Option<u64>, status: str }`
  - `pub fn draw(s: State, mut v: ui.View<Msg>)` — links: Suchfeld + scrollbare Liste (Titel, Datum); rechts: Titel-Feld, Text-Editor (`v.editor`, falls Gate-API vorhanden), Tags-Feld, Buttons Neu/Speichern/Löschen; Lösch-Bestätigung als Overlay.
  - `pub fn on(mut s: State, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg>` — reine Zustandsübergänge; Persistenz nur über `Save`/`ConfirmDelete` (Dateizugriff im `on`-Closure bzw. in `main`, nicht in `draw`).

- [ ] **Step 1: Editor-API verifizieren** (nur falls `UI = native`)

`blood guide ui` und `blood show --sig ui.editor`-Äquivalent prüfen (`SharedDocument`, `EditorSpec`, `apply_change`). Falls `v.editor` auf Windows nicht lauffähig ist: Body als `v.text_field` (eingleitig) mit Hinweis im `docs/spike.md` — Features bleiben, nur Mehrzeiligkeit wird eingeschränkt. Bei `UI = tui`: `blood guide tui` lesen und dieselben `Msg`/`State`-Übergänge in `tui`-Widgets abbilden.

- [ ] **Step 2: Failing Tests schreiben** (`app_tests.blood`)

FakeShell-Tests: `Select` lädt Entwurf aus gespeicherter Notiz; `New` leert Entwurf; `Save` mit leerem Titel setzt `status` auf Fehler und speichert nichts; `Save` mit gültigem Titel erzeugt neue Notiz mit `next_id` und aktualisiert `modified`; `Delete` ohne Bestätigung entfernt nichts; `ConfirmDelete` entfernt und speichert.

- [ ] **Step 3: Fehlschlag bestätigen**

Run: `blood test app_tests.blood` — Expected: FAIL.

- [ ] **Step 4: UI implementieren**

Muster wie `pkg/ui/examples/checklist.blood`: `ui.Theme.dark()`, `v.col`/`v.row` mit stabilen Keys, `v.on_click`, `v.key` für `Ctrl+N` (Neu), `Ctrl+S` (Speichern), `Escape` (Bestätigung abbrechen). `draw` ohne I/O. `on` nutzt Kern-Funktionen; Speichern ruft `notes.store.save`.

- [ ] **Step 5: Tests grün**

Run: `blood test app_tests.blood` — Expected: PASS. Run: `blood lint` — Expected: keine Fehler.

---

### Task 6: Main verdrahten und Binary bauen

**Files:**
- Modify: `main.blood`

**Interfaces:**
- Consumes: `notes.app.draw`, `notes.app.on`, `notes.store.load`, `notes.store.default_path`.
- Produces: `pub fn main() -> u8` — lädt Store (Fehler → Statusmeldung statt Abbruch), startet `ui.app.run("Blood Notes", 900.0, 600.0, initial_state, draw, on)`.

- [ ] **Step 1: Verdrahtung schreiben**

`provide { ui.WindowHost } { ... }` wie im Checklist-Beispiel. `main` gibt `ui.app.run`-Ergebnis zurück (`0` sauber, `2` Fenster konnte nicht geöffnet werden). Fehler beim Laden: leeres Store + `status = "Daten konnten nicht gelesen werden"` (Datei bleibt unangetastet).

- [ ] **Step 2: Bauen**

Run: `blood build notes.main -o blood-notes.exe` — Expected: Exit 0, `blood-notes.exe` existiert.

- [ ] **Step 3: Manuell starten**

Run: `.\blood-notes.exe` — Expected: Fenster öffnet sich; Notiz anlegen, speichern, schließen, erneut starten → Notiz ist wieder da.

---

### Task 7: Akzeptanz, README und Abschlussprüfung

**Files:**
- Create: `README.md`

**Interfaces:**
- Produces: Verifizierbare Abnahme (alle Punkte manuell einmal durchspielen).

- [ ] **Step 1: README schreiben**

Installation (Voraussetzungen aus Task 1), `blood test` / `blood build notes.main -o blood-notes.exe`, Start, Datenpfad (`%LOCALAPPDATA%\Blood-Notes\notes.json`, `BLOOD_NOTES_PATH`), Features V1, bekannte Grenzen (pre-alpha, Windows-Experiment, ASCII-Suche, kein Autosave).

- [ ] **Step 2: Vollständige Prüfung**

Run: `blood check` — Expected: grün. Run: `blood test` — Expected: alle Tests grün. Run: `blood lint` — Expected: keine Fehler. Run: `blood build --release notes.main -o blood-notes.exe` — Expected: Exit 0.

- [ ] **Step 3: Manuelle Akzeptanzcheckliste**

1. Notiz erstellen, speichern, neu starten → vorhanden. 2. Suchen (Titel/Text/Tag, andere Schreibweise). 3. Bearbeiten → `modified` aktualisiert. 4. Löschen mit Bestätigung; ohne Bestätigung nichts passiert. 5. `notes.json` kaputt schreiben → App startet mit Fehlermeldung und überschreibt nichts. 6. Leerer Titel → Speichern verweigert.

- [ ] **Step 4: Ergebnis melden**

Falls ein Punkt scheitert: Ursache in `docs/spike.md` bzw. als bekannte Grenze in README dokumentieren, nicht als „fertig“ melden.
