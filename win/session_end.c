#include <windows.h>
#include <commctrl.h>
#include <stdint.h>
#include <wchar.h>

static HWND window;

/* Whether Windows is displayed in German. */
uint8_t blood_notes_german(void) {
    return PRIMARYLANGID(GetUserDefaultUILanguage()) == LANG_GERMAN;
}

static LRESULT CALLBACK session_end(HWND hwnd, UINT msg, WPARAM w, LPARAM l,
                                    UINT_PTR id, DWORD_PTR dirty) {
    if (msg == WM_QUERYENDSESSION && dirty) {
        ShutdownBlockReasonCreate(hwnd, blood_notes_german()
            ? L"Ungespeicherte \u00c4nderungen in Blood Notes"
            : L"Unsaved changes in Blood Notes");
        PostMessageW(hwnd, WM_CLOSE, 0, 0);
        return FALSE;
    }
    if (msg == WM_NCDESTROY) {
        ShutdownBlockReasonDestroy(hwnd);
        RemoveWindowSubclass(hwnd, session_end, id);
        window = NULL;
    }
    return DefSubclassProc(hwnd, msg, w, l);
}

static BOOL CALLBACK find_window(HWND hwnd, LPARAM result) {
    WCHAR name[64], title[64];
    DWORD pid;
    if (GetWindowThreadProcessId(hwnd, &pid) == GetCurrentThreadId() &&
        pid == GetCurrentProcessId() &&
        GetClassNameW(hwnd, name, ARRAYSIZE(name)) && wcscmp(name, L"BloodUiWindowClass") == 0 &&
        GetWindowTextW(hwnd, title, ARRAYSIZE(title)) && wcscmp(title, L"Blood Notes") == 0) {
        *(HWND *)result = hwnd;
        return FALSE;
    }
    return TRUE;
}

uint8_t blood_notes_session_dirty(uint8_t dirty) {
    if (!window) EnumThreadWindows(GetCurrentThreadId(), find_window, (LPARAM)&window);
    if (!window || GetWindowThreadProcessId(window, NULL) != GetCurrentThreadId()) return 0;
    DWORD_PTR previous;
    BOOL installed = GetWindowSubclass(window, session_end, 0, &previous);
    if (installed && previous == dirty) return 1;
    if (!SetWindowSubclass(window, session_end, 0, dirty)) {
        if (!installed) window = NULL;
        return 0;
    }
    if (installed && !dirty) ShutdownBlockReasonDestroy(window);
    return 1;
}
