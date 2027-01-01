#include <windows.h>
#include <stdio.h>
#include <stdint.h>
#include <wchar.h>

#ifndef WITHOUT_SESSION_GUARD
uint8_t blood_notes_session_dirty(uint8_t dirty);
uint8_t blood_notes_german(void);
#endif

static unsigned close_count;

static LRESULT CALLBACK test_window(HWND hwnd, UINT msg, WPARAM w, LPARAM l) {
    if (msg == WM_CLOSE) {
        ++close_count;
        return 0;
    }
    return DefWindowProcW(hwnd, msg, w, l);
}

static void set_dirty(uint8_t dirty) {
#ifndef WITHOUT_SESSION_GUARD
    if (!blood_notes_session_dirty(dirty)) {
        fprintf(stderr, "Installieren/Aktualisieren des Hooks fehlgeschlagen\n");
        ExitProcess(3);
    }
#else
    (void)dirty;
#endif
}

static BOOL query(HWND hwnd, LPARAM flags) {
    BOOL answer = SendMessageW(hwnd, WM_QUERYENDSESSION, 0, flags) != 0;
    MSG msg;
    while (PeekMessageW(&msg, hwnd, WM_CLOSE, WM_CLOSE, PM_REMOVE)) {
        DispatchMessageW(&msg);
    }
    return answer;
}

static BOOL has_reason(HWND hwnd) {
    WCHAR reason[256];
    DWORD size = ARRAYSIZE(reason);
    return ShutdownBlockReasonQuery(hwnd, reason, &size) && size != 0 && reason[0] != L'\0';
}

#define CHECK(expr) do { if (!(expr)) { fprintf(stderr, "FEHLER: %s\n", #expr); return 1; } } while (0)

int main(void) {
    HINSTANCE instance = GetModuleHandleW(NULL);
    WNDCLASSW cls = {0};
    cls.hInstance = instance;
    cls.lpfnWndProc = test_window;
    cls.lpszClassName = L"BloodUiWindowClass";
    if (!RegisterClassW(&cls)) return 3;
    HWND hwnd = CreateWindowW(cls.lpszClassName, L"Blood Notes", WS_OVERLAPPEDWINDOW,
                             0, 0, 100, 100, NULL, NULL, instance, NULL);
    if (!hwnd) return 3;

    set_dirty(0);
    CHECK(query(hwnd, 0) && close_count == 0 && !has_reason(hwnd));
    set_dirty(1);
    set_dirty(1);
    CHECK(!query(hwnd, 0) && close_count == 1);
    WCHAR reason[256];
    DWORD size = ARRAYSIZE(reason);
    CHECK(ShutdownBlockReasonQuery(hwnd, reason, &size));
#ifndef WITHOUT_SESSION_GUARD
    CHECK(wcscmp(reason, blood_notes_german() ? L"Ungespeicherte \u00c4nderungen in Blood Notes" : L"Unsaved changes in Blood Notes") == 0);
#endif
    CHECK(!query(hwnd, ENDSESSION_LOGOFF) && close_count == 2);
    set_dirty(0);
    CHECK(!has_reason(hwnd));
    CHECK(query(hwnd, ENDSESSION_LOGOFF) && close_count == 2);
    CHECK(DestroyWindow(hwnd));
    puts("OK: Sauber, dirty, Abmeldung und Freigabe der Sperre");
    return 0;
}
