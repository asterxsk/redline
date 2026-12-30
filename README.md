# Redline

A fast, focused, native desktop terminal emulator written in the [Blood](https://blood-lang.org) programming language.

Redline implements concrete terminal features only — tabs, recursive split panes, synchronized input, command blocks, pane- and block-scoped Find, smart and rectangular selection, clickable links, and modern VT/xterm + ConPTY emulation — with zero cloud accounts, AI sidebars, telemetry, or non-terminal bloat.

## Demo

Watch [demo/redline-demo.mp4](demo/redline-demo.mp4) (`1920×1080 @ 60 fps`, rendered natively in Blood with [bloodmotion](https://github.com/bikinmotion/bloodmotion)):

```sh
bloodmotion render demo/ -o demo/redline-demo.mp4 --fps 60 --quality high
```

## Features

- **Native Performance & Custom Chrome:** Built in Blood `0.0.26` with Direct3D 12 + DirectWrite rendering, native Windows ConPTY (`pwsh`, `powershell.exe`, Git Bash, `cmd.exe`, WSL), default home directory (`~`) startup, frameless Windows 11 chrome with custom Segoe Fluent window controls, and zero console window flash (`SUBSYSTEM:WINDOWS`).
- **Multi-Shell Launcher, Tabs, Split Panes & Files Sidebar:** Flat bordered multi-tab bar with overflow chevrons, `+ v` session launcher (detected shells, Git worktrees, local TOML tab launch configs, colored tab groups, and reopen closed session), recursive horizontal/vertical splits with minimal pane headers and active corner indicator, draggable split dividers, pane maximize/restore and synchronized input tab indicators, collapsible local files sidebar (`Ctrl+Shift+B`), and bottom context chips (CWD, clickable Git status/worktree chip, clock).
- **Dedicated Settings Tab & Deep Customization:** Top-right Settings gear menu (`Ctrl+,`) opens a dedicated single-instance **Settings** tab with live search and 6 categories (**Appearance**, **Sidebar**, **Bottom Bar**, **Features**, **Keyboard Shortcuts**, and **Configuration**). Customize theme, font family/size/line height, cursor, compact mode, block dividers, tab close side, dockable Left/Right sidebar width & sections (Files, Hidden files, Dirs-first, Git status, Worktrees, Tab configs, Bookmarks), bottom bar visibility & chips (Working directory, Git branch/dirty, Shell, Username, Hostname, Date, 12h/24h Clock, Pane info), default shell, new-tab placement, scroll lines, middle-click paste, and OSC 52.
- **Segmented Command Blocks:** Visually separated command blocks with vertical padding and crisp dividers, automatic PowerShell OSC 133 tracking (plus Enter-key fallback for unmarked shells like `cmd.exe`), selectable `clear` block preservation, full-width selected block highlight, failed-command left error bar and tint, clean hover Copy and `⋮` block context menu (bookmark, copy prompt/command/output, filter, find within block, open CWD), block selection, scrolling, block-scoped Find, and direct output copy.
- **Pane- & Block-Scoped Find:** Floating top-right incremental literal (Unicode case-folding) and regex search, match counter, clean `Block` scope pill, undo history, and keyboard/mouse query editing while keeping global workspace shortcuts active.
- **Modern Terminal Emulation:** 256-color and 24-bit truecolor, Unicode wide characters and grapheme clusters, Nerd Font glyph support, `DECSCUSR` cursor shapes & blink, alternate screen (`?1049h/l`) with primary buffer restoration, bracketed paste (`?2004h/l`), Kitty keyboard protocol progressive enhancement, and SGR mouse reporting with `Shift` bypass.
- **OSC Protocols & Links:** OSC 0/2 tab and OS window titles, OSC 7 working directory tracking, OSC 8 hyperlinks, write-only OSC 52 clipboard (read queries rejected by default), hover preview pill, and `Ctrl+Click` for URLs and absolute/relative file paths.
- **Themes & Configuration:** Built-in Dark and Light themes with WCAG AA/AAA contrast enforcement and persistent TOML configuration (`%LOCALAPPDATA%\redline\config\settings.toml` on Windows; `$XDG_CONFIG_HOME/redline/settings.toml` or `~/.config/redline/settings.toml` on Unix).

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

## Contributing & Security

- Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening issues or pull requests.
- To report a security vulnerability privately, see [SECURITY.md](SECURITY.md).

## License

Redline is licensed under the [MIT License](LICENSE).
