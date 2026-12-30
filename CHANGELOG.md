# Changelog

All notable changes to **Vein** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-30

### Added
- Native Windows desktop terminal emulator written in Blood `0.0.26` with Direct3D 12 / DirectWrite rendering, ConPTY (`pwsh`, `powershell.exe`, `cmd.exe`), frameless Windows 11 chrome with custom window controls, and zero console window flash (`SUBSYSTEM:WINDOWS`).
- Multi-tab bar with overflow chevrons, recursive horizontal/vertical split panes with minimal pane headers and active corner indicator, draggable split dividers, pane maximize and synchronized tab input indicators, collapsible files sidebar (`Ctrl+Shift+B`, `--sidebar`), and bottom context chips (CWD, Git status, clock).
- Full Windows/Linux default keyboard shortcut set, including global workspace shortcuts while Find is open and alt-screen passthrough for `Ctrl+V`, block navigation, and scrollback chords.
- Segmented command blocks with OSC 133 PowerShell integration and Enter-key fallback for unmarked shells, `clear` block preservation, non-zero exit error styling, hover Copy action, block navigation, scrolling, block-scoped Find, and output copy.
- Floating top-right pane- and block-scoped Find with Unicode case-folding, regex support, undo stack, and responsive narrow-pane layout.
- Smart double-click, triple-click line, and `Ctrl+Alt+Drag` rectangular selection, SGR mouse reporting with `Shift` bypass, OSC 8 hyperlinks, and clickable URL / local path hover pills.
- Dark and Light themes with WCAG AA/AAA contrast enforcement and persistent TOML settings (`settings.toml`).
- Strict CLI flag validation (`--cwd`, `--shell`, `--theme`, `--position`, `--startup-bench`, `--bench-exit`, `--verify-script`) with non-zero error exit codes.
- Windows Inno Setup 6 installer (`installer/vein.iss`) and build script (`scripts/build-installer.ps1`).
