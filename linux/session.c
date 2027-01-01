#include <stdint.h>
#include <stdlib.h>
#include <string.h>

/* shortcut: no logout guard on Linux, add one via the desktop session manager if drafts get lost */
uint8_t blood_notes_session_dirty(uint8_t dirty) {
    (void)dirty;
    return 0;
}

/* Whether the locale asks for German messages. */
uint8_t blood_notes_german(void) {
    const char *names[] = {"LC_ALL", "LC_MESSAGES", "LANG"};
    for (int i = 0; i < 3; i++) {
        const char *value = getenv(names[i]);
        if (value && *value) return strncmp(value, "de", 2) == 0;
    }
    return 0;
}
