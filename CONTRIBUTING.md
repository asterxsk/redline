# Contributing to Redline

Thank you for your interest in contributing to **Redline**.

## Scope

Redline is intentionally focused on **concrete terminal emulator features only**. Pull requests adding non-terminal surfaces (AI chat/agents, cloud sync, user accounts, telemetry, or file-tree sidebars) are out of scope.

## Development Setup

1. Install the **Blood `0.0.26`** toolchain (on Windows, ensure `%LOCALAPPDATA%\Programs\Blood\bin` and its bundled LLVM/WinSDK `BLOOD_CC`, `INCLUDE`, and `LIB` variables are configured, or use `scripts/build-installer.ps1`).
2. Clone the repository and run the validation suite:

```powershell
blood check
blood test
blood lint
blood build
```

3. Run the built-in non-interactive self-test:

```powershell
.\redline.exe --verify-script
```

## Guidelines

- Add unit tests in the matching `*_tests.blood` file for every behavior change or bug fix.
- Keep `blood check`, `blood test`, and `blood lint` passing with zero findings before opening a PR.
- Keep commits focused and descriptive.
- If you change CLI flags, keybindings, or configuration options, update [the Redline guide](docs/guide.md) and [CHANGELOG.md](CHANGELOG.md).

## Windows Installer Changes

If you modify `installer/redline.iss` or `scripts/build-installer.ps1`, rebuild the installer with Inno Setup 6 and verify a silent install/uninstall cycle into a temporary directory.
