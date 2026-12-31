#define _POSIX_C_SOURCE 200809L
#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>

void redline_win_stdio(void) {}
bool redline_win_attach(void) { return true; }
void redline_win_set_drag_span(float left, float right) { (void)left; (void)right; }
void redline_win_set_pos(float x, float y) { (void)x; (void)y; }
void redline_win_minimize(void) {}
bool redline_win_is_maximized(void) { return false; }
void redline_win_toggle_maximize(void) {}
void redline_win_close(void) {}
bool redline_win_hover_cleared(void) { return false; }
void redline_win_wake(void) {}

bool redline_win_launch_detached(const uint8_t *path, uint64_t path_len, const uint8_t *args, uint64_t args_len) {
    if (!path || path_len == 0 || path_len > 32768 || args_len > 32768) return false;
    char *prog = (char *)malloc((size_t)path_len + 1u);
    if (!prog) return false;
    memcpy(prog, path, (size_t)path_len);
    prog[path_len] = '\0';

    char *arg_buf = NULL;
    if (args && args_len > 0) {
        arg_buf = (char *)malloc((size_t)args_len + 1u);
        if (!arg_buf) { free(prog); return false; }
        memcpy(arg_buf, args, (size_t)args_len);
        arg_buf[args_len] = '\0';
    }

    pid_t pid = fork();
    if (pid < 0) {
        free(prog);
        free(arg_buf);
        return false;
    }
    if (pid == 0) {
        (void)setsid();
        if (arg_buf) {
            char *argv[4];
            argv[0] = prog;
            argv[1] = arg_buf;
            argv[2] = NULL;
            execvp(prog, argv);
        } else {
            char *argv[2];
            argv[0] = prog;
            argv[1] = NULL;
            execvp(prog, argv);
        }
        _exit(127);
    }
    free(prog);
    free(arg_buf);
    return true;
}

void redline_local_hhmm(uint8_t *out) {
    time_t now = time(NULL);
    struct tm lt;
    if (!localtime_r(&now, &lt)) {
        memcpy(out, "00:00", 5);
        return;
    }
    out[0] = (uint8_t)('0' + (lt.tm_hour / 10) % 10);
    out[1] = (uint8_t)('0' + lt.tm_hour % 10);
    out[2] = ':';
    out[3] = (uint8_t)('0' + (lt.tm_min / 10) % 10);
    out[4] = (uint8_t)('0' + lt.tm_min % 10);
}

void redline_local_ymd(uint8_t *out) {
    time_t now = time(NULL);
    struct tm lt;
    if (!localtime_r(&now, &lt)) {
        memcpy(out, "1970-01-01", 10);
        return;
    }
    int year = lt.tm_year + 1900;
    int mon = lt.tm_mon + 1;
    int day = lt.tm_mday;
    out[0] = (uint8_t)('0' + (year / 1000) % 10);
    out[1] = (uint8_t)('0' + (year / 100) % 10);
    out[2] = (uint8_t)('0' + (year / 10) % 10);
    out[3] = (uint8_t)('0' + year % 10);
    out[4] = '-';
    out[5] = (uint8_t)('0' + (mon / 10) % 10);
    out[6] = (uint8_t)('0' + mon % 10);
    out[7] = '-';
    out[8] = (uint8_t)('0' + (day / 10) % 10);
    out[9] = (uint8_t)('0' + day % 10);
}
