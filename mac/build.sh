#!/bin/zsh
# Compila Mi Oraculo para Mac, lo instala en ~/Applications y carga tu perfil local.
set -e
cd "$(dirname "$0")"
ROOT="$(cd .. && pwd)"
swift build -c release
STAGE="${TMPDIR:-/tmp}/mioraculo-build"; rm -rf "$STAGE"; mkdir -p "$STAGE"
APP="$STAGE/Mi Oraculo.app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/web"
cp .build/release/MiOraculo "$APP/Contents/MacOS/MiOraculo"
cp Info.plist "$APP/Contents/Info.plist"
cp -R "$ROOT/app/." "$APP/Contents/Resources/web/"
ICONSET="$STAGE/AppIcon.iconset"; mkdir -p "$ICONSET"
for s in 16 32 128 256 512; do
  sips -z $s $s "$ROOT/app/icons/icon-512.png" --out "$ICONSET/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) "$ROOT/app/icons/icon-512.png" --out "$ICONSET/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"
xattr -cr "$APP"
codesign --force --sign - "$APP"
# Perfil privado: se copia a Application Support (nunca al repo). La app lo carga si aun no tiene perfil.
if [ -f "$ROOT/mi-perfil.json" ]; then
  mkdir -p "$HOME/Library/Application Support/MiOraculo"
  cp "$ROOT/mi-perfil.json" "$HOME/Library/Application Support/MiOraculo/mi-perfil.json"
fi
mkdir -p "$HOME/Applications"
rm -rf "$HOME/Applications/Mi Oraculo.app"
cp -R "$APP" "$HOME/Applications/Mi Oraculo.app"
echo "Listo: ~/Applications/Mi Oraculo.app"
