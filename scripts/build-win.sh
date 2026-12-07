#!/bin/sh
# Build the Windows NSIS installers (x64 + arm64) on an Apple Silicon Mac.
# electron-builder's bundled makensis is an Intel binary, which fails with
# "spawn Unknown system error -86" when Rosetta is not installed. This uses the
# native Homebrew makensis instead (brew install makensis).
set -e
command -v makensis >/dev/null || { echo "Run: brew install makensis"; exit 1; }
NSIS_PREFIX="$(brew --prefix makensis)/share/nsis"
OVERRIDE="$HOME/build-out/nsis-native"
# The override dir needs electron-builder's NSIS bundle (elevate.exe etc.);
# run a normal build once first if the cache is empty.
CACHED="$(ls -d "$HOME"/Library/Caches/electron-builder/nsis-3.0.4.1/nsis-3.0.4.1-* 2>/dev/null | head -1)"
[ -n "$CACHED" ] || { echo "electron-builder NSIS cache missing: run 'npm run dist:win' once to download it"; exit 1; }
rm -rf "$OVERRIDE" && cp -R "$CACHED" "$OVERRIDE" && rm -f "$OVERRIDE/mac/makensis"
cat > "$OVERRIDE/mac/makensis" <<WRAP
#!/bin/sh
export NSISDIR="$NSIS_PREFIX"
# NSIS 3.13 warns about missing Finnish strings; electron-builder passes -WX, which makes that fatal.
for a in "\$@"; do shift; [ "\$a" = "-WX" ] || set -- "\$@" "\$a"; done
exec "$(command -v makensis)" "\$@"
WRAP
chmod +x "$OVERRIDE/mac/makensis"
ELECTRON_BUILDER_NSIS_DIR="$OVERRIDE" npm run dist:win
