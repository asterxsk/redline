#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:?usage: package-linux.sh <version> [arch]}"
ARCH="${2:-x64}"
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="$REPO_ROOT/dist"
PKG_NAME="Redline-${VERSION}-linux-${ARCH}"
STAGE="$DIST/$PKG_NAME"

rm -rf "$STAGE" "$DIST/${PKG_NAME}.tar.gz"
mkdir -p "$STAGE"

cp "$REPO_ROOT/redline" "$STAGE/redline"
chmod +x "$STAGE/redline"
cp "$REPO_ROOT/demo/redline_icon.png" "$STAGE/redline.png"
cp "$REPO_ROOT/LICENSE" "$REPO_ROOT/README.md" "$STAGE/"

cat > "$STAGE/redline.desktop" <<'EOF'
[Desktop Entry]
Name=Redline
Comment=Fast terminal emulator written in Blood
Exec=redline
Icon=redline
Terminal=false
Type=Application
Categories=System;TerminalEmulator;
StartupWMClass=redline
EOF

cat > "$STAGE/install.sh" <<'EOF'
#!/usr/bin/env sh
set -eu
DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
BIN_DIR="${HOME}/.local/bin"
ICON_DIR="${HOME}/.local/share/icons/hicolor/512x512/apps"
APP_DIR="${HOME}/.local/share/applications"
mkdir -p "$BIN_DIR" "$ICON_DIR" "$APP_DIR"
install -m 755 "$DIR/redline" "$BIN_DIR/redline"
install -m 644 "$DIR/redline.png" "$ICON_DIR/redline.png"
install -m 644 "$DIR/redline.desktop" "$APP_DIR/redline.desktop"
echo "Installed Redline to $BIN_DIR/redline"
EOF
chmod +x "$STAGE/install.sh"

tar -C "$DIST" -czf "$DIST/${PKG_NAME}.tar.gz" "$PKG_NAME"
rm -rf "$STAGE"
sha256sum "$DIST/${PKG_NAME}.tar.gz"
