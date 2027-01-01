# Spike-Ergebnisse — Blood Notes (Task 1)

Datum: 2027-01-01

## Entscheidung

**UI = native (`pkg/ui`).** Das Gate ist bestanden: `ui.checklist.main` lief auf dieser Windows-Maschine stabil (Fenster im Event-Loop, keine Fehler). Der `tui`-Fallback ist nicht nötig.

## Umgebung

| Komponente | Stand |
|---|---|
| Blood | 0.0.30 (`blood 0.0.30 (#29ac5249, store vintage #0a10e4f8)`), installiert per `install.ps1 -Version 0.0.30 -ExpectedSha256 cd2afe5…` |
| Clang / LLD | 23.1.7 (`C:\Program Files\LLVM\bin`), via `winget install LLVM.LLVM` |
| Visual Studio Build Tools | 2022, 17.14.45 (bereits vorhanden) |
| Windows SDK | 10.0.26100.0 (x64) |
| MSVC Tools | 14.44.35207 (x64) |
| PowerShell | 5.1 |

Toolchain-Check des Installers: alle Punkte `[ok]` (clang.exe, lld-link.exe, LLVM-C.dll, Windows SDK, MSVC Tools).

## Verifikation

- `blood new hello` → Layout: `main.blood` + `package.blood` im Paketroot, Namespace = Paketname, `entry: "hello.main"`.
- `blood test` → `ok … passed=1 failed=0` (Exit 0).
- `blood build hello.main -o hello.exe` → `ok: built` (Exit 0).
- `.\hello.exe` → `hello from hello` (Exit 0).
- `blood run ui.checklist.main` (aus geklontem `anomalyco/blood`, Branch `dev`) → Prozess lief stabil über 14+ Minuten ohne Fehler; CPU stand nach der Kompilierung (48 s) — Fenster im Event-Loop. Danach per Job-Kill beendet.

## Konsequenzen für den Plan

- Task 5 nutzt native `ui` (`ui.app.run`, `draw`/`on`, `v.editor` falls verfügbar, sonst `v.text_field`).
- Toolchain-Pin: `0.0.30`.
