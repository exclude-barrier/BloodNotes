# Blood Notes

**English** | [Deutsch](README.de.md)

A local notes app for Windows and Linux, written in [Blood](https://github.com/anomalyco/blood) with its native `ui` package. Website: [bloodnotes.cloudfiebig.de](https://bloodnotes.cloudfiebig.de/en/)

## Features

- Create, edit and delete notes with a title, multi-line text and tags
- Case-insensitive search across titles, text and tags
- List sorted by last change
- Asks before deleting and before unsaved changes are lost (switching notes, new note, closing the window)
- Interface in English and German: German when the system language is German, English otherwise

Keys: `Ctrl+N` new note, `Ctrl+S` save, `Esc` cancel a dialog.

## Build and run

### Windows

You need Blood 0.0.30, LLVM/Clang with `lld-link`, the Visual Studio Build Tools and the Windows SDK. The versions we tested are listed in [docs/spike.md](docs/spike.md) (German).

```powershell
blood test
blood build --release blood_notes.main -o blood-notes.exe
.\blood-notes.exe
```

### Linux

You need Blood 0.0.30, Clang 19 or newer, `wgpu-native` v29 in `/usr/local`, a Vulkan driver and a few development packages. [linux.yml](.github/workflows/linux.yml) installs all of them on Ubuntu 24.04 and builds the app on every change. On Linux the app has been tested only there, not yet by hand.

```sh
blood build --release blood_notes.main -o blood-notes
./blood-notes
```

## Data

Notes are stored in `%LOCALAPPDATA%\Blood-Notes\notes.json` on Windows and in `~/.local/share/blood-notes/notes.json` on Linux (or under `XDG_DATA_HOME`). Set the environment variable `BLOOD_NOTES_PATH` to use a different path.

Before every save, the previous state is copied to `notes.json.bak`. If the file cannot be read, the app starts empty and blocks saving so that nothing is overwritten. In that case close the app, repair `notes.json` or replace it with the `.bak` file, and start again.

## Limitations

- No autosave.
- Open the app only once if possible. If a second window or another program has changed the file, the app refuses to save instead of overwriting it.
- When Windows shuts down, restarts or signs out, Blood Notes holds it back if there are unsaved changes and asks whether to discard them. "Shut down anyway" can still end the app, and the unsaved draft is then lost. On Linux there is no such guard yet: signing out loses an unsaved draft.
- The text editor scrolls with the cursor, not with the mouse wheel. `Page Up`/`Page Down` are missing. Both are gaps in `ui` 0.1.0.
- Dates use the time zone offset at startup, also for notes from the other half of the year (daylight saving time).
- Blood is pre-alpha and lists Windows as experimental.

## Status

Version 0.1. Version 0.2 is in progress: Markdown rendered while you write, one `.md` file per note and a new design. The design document is in [docs/superpowers/specs](docs/superpowers/specs/2027-01-01-roter-faden-design.md) (German).

## License

[MIT](LICENSE). Blood Notes is an independent project and not part of Anomaly, the makers of the Blood language.
