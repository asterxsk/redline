# Redline guide

## Keyboard Shortcuts (Windows / Linux)

| Category | Shortcut | Action |
| :--- | :--- | :--- |
| **Tabs** | `Ctrl+Shift+T` | New tab |
| | `Ctrl+Alt+T` | Reopen closed session |
| | `Ctrl+Shift+W` | Close active pane / tab (exits on last pane) |
| | `Ctrl+Tab` / `Ctrl+PgDn` | Next tab |
| | `Ctrl+Shift+Tab` / `Ctrl+PgUp` | Previous tab |
| | `Ctrl+1`..`8` / `Ctrl+9` | Switch to tab 1–8 / last tab |
| | `Ctrl+Shift+PgUp` / `Ctrl+Shift+Left` | Move tab left |
| | `Ctrl+Shift+PgDn` / `Ctrl+Shift+Right` | Move tab right |
| **Panes** | `Ctrl+Shift+D` / `Ctrl+Shift+E` | Split right / Split down |
| | `Ctrl+Shift+{` / `Ctrl+Shift+[` | Previous pane |
| | `Ctrl+Shift+}` / `Ctrl+Shift+]` | Next pane |
| | `Ctrl+Alt+Arrow` | Spatial pane focus |
| | `Ctrl+Shift+Enter` | Maximize / restore active pane |
| | `Ctrl+Alt+I` | Toggle synchronized input across tab panes |
| | `Ctrl+Shift+B` | Toggle files sidebar (or bookmark selected block) |
| | `Ctrl+,` | Open / close Settings tab |
| **Find** | `Ctrl+Shift+F` | Open Find (block-scoped when a block is selected) |
| | `Alt+C` / `Alt+R` | Toggle case sensitivity / regex |
| | `Enter` / `Shift+Enter` | Next / previous match |
| | `Esc` | Close Find |
| **Clipboard & Clear** | `Ctrl+Shift+C` | Copy selection or selected block |
| | `Ctrl+C` | Copy if selection/block active, else send `SIGINT` (`0x03`) |
| | `Ctrl+Shift+V` / `Ctrl+V` | Paste (`Ctrl+V` passes through to PTY in alt-screen) |
| | `Ctrl+Shift+K` | Clear viewport and blocks |
| **Blocks & Scroll** | `Ctrl+Up` / `Ctrl+Down` | Select command block above / below |
| | `Ctrl+Shift+Up` / `Ctrl+Shift+Down` | Scroll to top / bottom of selected block |
| | `Ctrl+Shift+Alt+C` | Copy selected block output |
| | `Shift+PgUp` / `Shift+PgDn` / `Shift+Home` / `Shift+End` | Scrollback navigation |
| **Zoom & Selection** | `Ctrl+=` / `Ctrl+-` / `Ctrl+0` | Zoom in / Zoom out / Reset font size |
| | Double-click / Triple-click | Smart selection (URL/path/word) / full-line selection |
| | `Ctrl+Alt+Drag` | Rectangular (column) selection |
| | `Shift+Drag` | Bypass terminal mouse reporting |
| | `Ctrl+Click` | Open URL or reveal local file path |

## CLI Options

```text
redline.exe [OPTIONS]

  --cwd <DIR>             Start shell in the specified working directory
  --shell <PATH|NAME>     Override the shell executable (e.g. pwsh, cmd.exe)
  --theme <dark|light>    Override theme for this session without modifying settings.toml
  --sidebar               Open with the files sidebar expanded
  --position <X,Y>        Initial window position in pixels
  --startup-bench         Print time-to-first-frame in milliseconds
  --bench-exit            Exit immediately after first frame (used with --startup-bench)
  --verify-script         Run built-in non-interactive verification self-test
```

Invalid flags, values, paths, or non-executable shells print a clear diagnostic to `stderr` and exit with code `2`.

## Configuration

Redline creates `settings.toml` on first launch at `%LOCALAPPDATA%\redline\config\settings.toml` (Windows) or `~/.config/redline/settings.toml` (Unix):

```toml
[appearance]
theme = "dark"
font_name = "JetBrainsMono NFM"
font_size = 13.0
line_height_ratio = 1.2
cursor = "block"
cursor_blink = true
dim_inactive_panes = true
focus_pane_on_hover = false
window_padding = 8.0
alt_screen_padding = 0.0

[window]
width = 1280.0
height = 712.0

[terminal]
scrollback_lines = 10000
osc52_mode = "write_only"
copy_on_select = false
mouse_reporting = true
smart_selection = true
```

## Building from Source

### Prerequisites

- **Blood `0.0.26`** toolchain with LLVM and Windows SDK (installed by default at `%LOCALAPPDATA%\Programs\Blood`)
- **Inno Setup 6** (`ISCC.exe`) for building the Windows installer

### Check, Test, Lint, and Build

```powershell
blood check
blood test
blood lint
blood build
```

This produces `redline.exe` in the repository root.

### Build the Windows Installer

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-installer.ps1
```

This compiles `installer\redline.iss` into `dist\Redline-Setup-<version>-x64.exe` with optional Start Menu shortcut, Desktop shortcut, user `PATH` registration, and Windows Explorer **"Open in Redline"** context menu integration.
