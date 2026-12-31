#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <windowsx.h>
#include <dwmapi.h>
#include <stdbool.h>
#include <stdio.h>

#pragma comment(linker, "/SUBSYSTEM:WINDOWS /ENTRY:mainCRTStartup")

void redline_win_stdio(void) {
    HANDLE out = GetStdHandle(STD_OUTPUT_HANDLE);
    HANDLE err = GetStdHandle(STD_ERROR_HANDLE);
    // AttachConsole can overwrite redirected handles inherited from cmd.exe.
    if (out && err && out != INVALID_HANDLE_VALUE && err != INVALID_HANDLE_VALUE) return;
    if (!AttachConsole(ATTACH_PARENT_PROCESS)) return;
    if (!out || out == INVALID_HANDLE_VALUE) freopen("CONOUT$", "w", stdout);
    else SetStdHandle(STD_OUTPUT_HANDLE, out);
    if (!err || err == INVALID_HANDLE_VALUE) freopen("CONOUT$", "w", stderr);
    else SetStdHandle(STD_ERROR_HANDLE, err);
}

static HWND window;
static WNDPROC previous;
static float drag_left, drag_right;
static bool tracking_leave = false;
static bool hover_cleared = false;
static int last_corner = -1;

static BOOL CALLBACK find_window(HWND h, LPARAM out) {
    WCHAR name[64];
    if (GetWindow(h, GW_OWNER) || !GetClassNameW(h, name, 64) ||
        lstrcmpW(name, L"BloodUiWindowClass")) return TRUE;
    *(HWND *)out = h;
    return FALSE;
}

static LRESULT CALLBACK chrome(HWND h, UINT msg, WPARAM wp, LPARAM lp) {
    switch (msg) {
    case WM_SIZE: {
        int corner = IsZoomed(h) ? 1 : 2;
        if (corner != last_corner) {
            DwmSetWindowAttribute(h, 33, &corner, sizeof(corner));
            last_corner = corner;
        }
        break;
    }
    case WM_NCCALCSIZE:
        if (IsZoomed(h)) {
            RECT *r = wp ? &((NCCALCSIZE_PARAMS *)lp)->rgrc[0] : (RECT *)lp;
            MONITORINFO info = {sizeof(info)};
            if (GetMonitorInfoW(MonitorFromRect(r, MONITOR_DEFAULTTONEAREST), &info))
                IntersectRect(r, r, &info.rcWork);
        }
        return 0;
    case WM_NCPAINT: return 0;
    case WM_NCACTIVATE: return DefWindowProcW(h, msg, wp, -1);
    case WM_NCHITTEST: {
        POINT p = {GET_X_LPARAM(lp), GET_Y_LPARAM(lp)};
        ScreenToClient(h, &p);
        RECT r;
        GetClientRect(h, &r);
        UINT dpi = GetDpiForWindow(h);
        if (!IsZoomed(h)) {
            int edge = MulDiv(4, dpi, 96);
            bool l = p.x < edge, t = p.y < edge;
            bool b = p.y >= r.bottom - edge, right = p.x >= r.right - edge;
            if (t) return l ? HTTOPLEFT : right ? HTTOPRIGHT : HTTOP;
            if (b) return l ? HTBOTTOMLEFT : right ? HTBOTTOMRIGHT : HTBOTTOM;
            if (l) return HTLEFT;
            if (right) return HTRIGHT;
        }
        float x = p.x * 96.0f / dpi;
        return p.y >= 0 && p.y < MulDiv(34, dpi, 96) &&
               x >= drag_left && x < drag_right ? HTCAPTION : HTCLIENT;
    }
    case WM_MOUSEMOVE:
        hover_cleared = false;
        if (!tracking_leave) {
            POINT cp;
            if (GetCursorPos(&cp) && WindowFromPoint(cp) == h) {
                TRACKMOUSEEVENT tme = {sizeof(tme), TME_LEAVE, h, 0};
                if (TrackMouseEvent(&tme)) tracking_leave = true;
            }
        }
        break;
    case WM_MOUSELEAVE:
        tracking_leave = false;
        hover_cleared = true;
        break;
    case WM_NCMOUSEMOVE:
        hover_cleared = true;
        break;
    case WM_NCDESTROY: {
        WNDPROC proc = previous;
        SetWindowLongPtrW(h, GWLP_WNDPROC, (LONG_PTR)proc);
        window = NULL;
        previous = NULL;
        tracking_leave = false;
        hover_cleared = false;
        last_corner = -1;
        return CallWindowProcW(proc, h, msg, wp, lp);
    }
    }
    return CallWindowProcW(previous, h, msg, wp, lp);
}

bool redline_win_attach(void) {
    if (window) return true;
    HWND h = NULL;
    EnumThreadWindows(GetCurrentThreadId(), find_window, (LPARAM)&h);
    if (!h) return false;
    RECT client;
    GetClientRect(h, &client);
    previous = (WNDPROC)SetWindowLongPtrW(h, GWLP_WNDPROC, (LONG_PTR)chrome);
    if (!previous) return false;
    window = h;
    int corner = IsZoomed(h) ? 1 : 2;
    COLORREF border = 0xfffffffe; // DWMWA_COLOR_NONE
    DwmSetWindowAttribute(h, 34, &border, sizeof(border));
    DwmSetWindowAttribute(h, 33, &corner, sizeof(corner));
    last_corner = corner;
    MARGINS margins = {0, 0, 0, 1};
    DwmExtendFrameIntoClientArea(h, &margins);
    return SetWindowPos(h, NULL, 0, 0, client.right, client.bottom,
        SWP_FRAMECHANGED | SWP_NOMOVE | SWP_NOZORDER | SWP_NOACTIVATE | SWP_NOREDRAW) != 0;
}

void redline_win_wake(void) {
    HWND h = window;
    if (h) PostMessageW(h, WM_APP + 1, 0, 0);
}

void redline_win_set_drag_span(float left, float right) { drag_left = left; drag_right = right; }
void redline_win_set_pos(float x, float y) {
    if (window) SetWindowPos(window, NULL, (int)x, (int)y, 0, 0, SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE);
}
void redline_win_minimize(void) { if (window) ShowWindow(window, SW_MINIMIZE); }
bool redline_win_is_maximized(void) { return window && IsZoomed(window); }
void redline_win_toggle_maximize(void) {
    if (window) ShowWindow(window, IsZoomed(window) ? SW_RESTORE : SW_MAXIMIZE);
}
void redline_win_close(void) { if (window) PostMessageW(window, WM_CLOSE, 0, 0); }
bool redline_win_hover_cleared(void) {
    if (!hover_cleared) return false;
    hover_cleared = false;
    return true;
}
#include <stdint.h>

void redline_local_hhmm(uint8_t *out) {
    SYSTEMTIME st;
    GetLocalTime(&st);
    out[0] = '0' + st.wHour / 10; out[1] = '0' + st.wHour % 10;
    out[2] = ':';
    out[3] = '0' + st.wMinute / 10; out[4] = '0' + st.wMinute % 10;
}

void redline_local_ymd(uint8_t *out) {
    SYSTEMTIME st;
    GetLocalTime(&st);
    out[0] = '0' + (st.wYear / 1000) % 10;
    out[1] = '0' + (st.wYear / 100) % 10;
    out[2] = '0' + (st.wYear / 10) % 10;
    out[3] = '0' + st.wYear % 10;
    out[4] = '-';
    out[5] = '0' + st.wMonth / 10; out[6] = '0' + st.wMonth % 10;
    out[7] = '-';
    out[8] = '0' + st.wDay / 10; out[9] = '0' + st.wDay % 10;
}
